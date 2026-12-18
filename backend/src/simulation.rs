use super::{Bus, Event, clock};
use rquickjs::{CatchResultExt, Context, Ctx, Function, Runtime, TypedArray};
use std::sync::mpsc::{Receiver, RecvTimeoutError};
use std::time::Duration;

fn native_step<'js>(
    ctx: Ctx<'js>,
    op: u32,
    input: TypedArray<'js, f64>,
    stage: f64,
    dt: f64,
    event: Option<TypedArray<'js, f64>>,
) -> rquickjs::Result<Option<TypedArray<'js, f64>>> {
    let source: &[f64] = input.as_ref();
    let mut p = source.to_vec();
    let valid = match op {
        0 => engine_core::vehicle::race_motion(&mut p),
        1 => engine_core::offline::step(stage as u32, &mut p),
        2 => engine_core::race::items(&mut p),
        3 => engine_core::vehicle::road_pairs(&mut p, stage, dt),
        4 => event.is_some_and(|e| engine_core::traffic::party_impact(&mut p, e.as_ref())),
        _ => false,
    };
    if valid {
        Ok(Some(TypedArray::new_copy(ctx, p)?))
    } else {
        Ok(None)
    }
}

pub fn run(id: u32, data: String, rx: Receiver<String>, bus: Bus) {
    let rt = Runtime::new().unwrap();
    rt.set_memory_limit(96 << 20);
    rt.set_max_stack_size(1024 * 1024);
    let ctx = Context::full(&rt).unwrap();
    ctx.with(|ctx| {
        let run = || -> rquickjs::Result<()> {
            let g = ctx.globals();
            g.set("nativeStep", Function::new(ctx.clone(), native_step)?)?;
            ctx.eval::<(), _>(include_str!("../target/simulation.js"))?;
            g.get::<_, Function>("load")?.call::<_, ()>((data,))?;
            let control: Function = g.get("control")?;
            let step: Function = g.get("step")?;
            let send = |data| bus.blocking_send(Event::Worker(id, data)).is_ok();
            if !send(r#"{"type":"loaded"}"#.into()) {
                return Ok(());
            }
            let mut start = None;
            let mut tick = 0_u64;
            loop {
                let wait =
                    start.map_or(60_000.0, |t: f64| t + ((tick + 1) as f64) / 0.12 - clock());
                let message = rx.recv_timeout(Duration::from_secs_f64(wait.max(0.) / 1000.));
                if let Some(at) = start {
                    let due = (((clock() - at) * 0.12) as u64).min(tick + 24);
                    while tick < due {
                        tick += 1;
                        if let Some(frame) = step.call::<_, Option<String>>(())?
                            && !send(frame)
                        {
                            return Ok(());
                        }
                    }
                }
                match message {
                    Ok(m) => {
                        if start.is_none() {
                            if let Ok(v) = serde_json::from_str::<serde_json::Value>(&m)
                                && v["type"] == "go"
                            {
                                start = v["at"].as_f64();
                            }
                        } else {
                            control.call::<_, ()>((
                                m,
                                (start.unwrap_or_default() - clock()).max(0.) / 1000.,
                            ))?;
                        }
                    }
                    Err(RecvTimeoutError::Disconnected) => break,
                    Err(RecvTimeoutError::Timeout) => {}
                }
            }
            Ok(())
        };
        if let Err(e) = run().catch(&ctx) {
            eprintln!("race: {e:?}")
        }
    });
}

// Replay the browser's inputs through the native binding, including the JS course logic.
#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::Value;

    #[test]
    fn native_matches_wasm() {
        let reference = std::process::Command::new("node")
            .args([
                "--input-type=module",
                "-e",
                r#"
                import {createRace} from '../server/race.mjs'
                const config={players:[1,2].map(id=>({id,car:{type:'coupe'}})),
                  track:'alpine',laps:1,action:true,collisions:true,seed:42,race:1}
                const race=createRace(config)
                const frames=[]
                for(let seq=1;seq<=40;seq++){
                    const controls=[1,2].map(id=>({id,seq,type:'input',race:1,gas:1,brake:0,
                        hand:false,nitro:seq>30,axis:seq<10?(id===1?.2:-.2):0,fire:0}))
                    for(const m of controls)race.input(m.id,m,0)
                    for(let i=0;i<6;i++)race.step()
                    frames.push({controls,poses:race.snapshot().drivers.map(d=>d.pose)})
                }
                console.log(JSON.stringify({config,frames}))
            "#,
            ])
            .output()
            .unwrap();
        assert!(
            reference.status.success(),
            "{}",
            String::from_utf8_lossy(&reference.stderr)
        );
        let fixture: Value = serde_json::from_slice(&reference.stdout).unwrap();
        let rt = Runtime::new().unwrap();
        rt.set_max_stack_size(1024 * 1024);
        let context = Context::full(&rt).unwrap();
        context.with(|ctx| {
            let g = ctx.globals();
            g.set(
                "nativeStep",
                Function::new(ctx.clone(), native_step).unwrap(),
            )
            .unwrap();
            ctx.eval::<(), _>(include_str!("../target/simulation.js"))
                .catch(&ctx)
                .unwrap();
            g.get::<_, Function>("load")
                .unwrap()
                .call::<_, ()>((fixture["config"].to_string(),))
                .catch(&ctx)
                .unwrap();
            let step: Function = g.get("step").unwrap();
            let control: Function = g.get("control").unwrap();
            for frame in fixture["frames"].as_array().unwrap() {
                for m in frame["controls"].as_array().unwrap() {
                    control.call::<_, ()>((m.to_string(), 0)).unwrap();
                }
                for _ in 0..5 {
                    step.call::<_, ()>(()).catch(&ctx).unwrap();
                }
                let packet: String = step.call(()).catch(&ctx).unwrap();
                let result: Value = serde_json::from_str(&packet).unwrap();
                let state: Value =
                    serde_json::from_str(result["drivers"][0]["payload"].as_str().unwrap())
                        .unwrap();
                for i in 0..2 {
                    for j in 0..10 {
                        let a = state["field"][i]["pose"][j].as_f64().unwrap();
                        let b = frame["poses"][i][j].as_f64().unwrap();
                        assert!(
                            (a - b).abs() < 1e-6,
                            "tick {}, driver {i}, component {j}: {a} vs {b}",
                            result["tick"]
                        );
                    }
                }
            }
        });
    }
}
