mod simulation;
use axum::{
    Router,
    extract::{
        State,
        ws::{CloseFrame, Message, WebSocket, WebSocketUpgrade},
    },
    http::{HeaderMap, StatusCode},
    response::IntoResponse,
    routing::get,
};
use rquickjs::{CatchResultExt, Context, Function, Runtime};
use std::{
    cell::RefCell,
    collections::HashMap,
    rc::Rc,
    sync::{
        Arc, OnceLock,
        atomic::{AtomicU32, Ordering},
        mpsc,
    },
    time::{Duration, Instant},
};
use tokio::sync::{Semaphore, mpsc as channel};

type Out = channel::Sender<Message>;
type Bus = channel::Sender<Event>;
enum Event {
    Open(u32, String, Out),
    Message(u32, &'static str, String),
    Worker(u32, String),
    Drain,
    Poll,
}
fn clock() -> f64 {
    static ZERO: OnceLock<Instant> = OnceLock::new();
    ZERO.get_or_init(Instant::now).elapsed().as_secs_f64() * 1000.
}
fn close(code: u16) -> Message {
    Message::Close(Some(CloseFrame {
        code,
        reason: "".into(),
    }))
}
async fn session(mut ws: WebSocket, bus: Bus, account: String) {
    static NEXT: AtomicU32 = AtomicU32::new(1);
    let id = NEXT.fetch_add(1, Ordering::Relaxed);
    let (tx, mut rx) = channel::channel(64);
    if bus.send(Event::Open(id, account, tx)).await.is_err() {
        return;
    }
    let mut code = 1006;
    let mut budget = kern_multiplayer::Budget::new(120, 90);
    loop {
        let msg = tokio::select! {
            m=rx.recv()=>match m{Some(m)=>m,None=>break},
            m=ws.recv()=>{
                match m{
                    Some(Ok(Message::Close(frame)))=>{code=frame.map_or(1005,|f|f.code);break}
                    Some(Ok(Message::Text(t))) if budget.admit()=>{
                        if bus.send(Event::Message(id,"message",t.to_string())).await.is_err(){break}
                        continue
                    }
                    Some(Ok(Message::Pong(b)))=>{
                        if bus.send(Event::Message(id,"pong",String::from_utf8_lossy(&b).into_owned())).await.is_err(){break}
                        continue
                    }
                    Some(Ok(Message::Ping(_)))=>continue,
                    Some(Ok(_))=>close(1008),
                    _=>break,
                }
            }
        };
        let end = if let Message::Close(Some(f)) = &msg {
            code = f.code;
            true
        } else {
            false
        };
        if !kern_multiplayer::send(&mut ws, msg).await || end {
            break;
        }
    }
    let _ = bus
        .send(Event::Message(id, "close", code.to_string()))
        .await;
}
#[derive(Clone)]
struct Gateway {
    key: String,
    bus: Bus,
    slots: Arc<Semaphore>,
}
async fn upgrade(
    State(state): State<Gateway>,
    headers: HeaderMap,
    ws: WebSocketUpgrade,
) -> impl IntoResponse {
    if headers.get("x-gateway").and_then(|v| v.to_str().ok()) != Some(state.key.as_str()) {
        return StatusCode::FORBIDDEN.into_response();
    }
    let Ok(slot) = state.slots.try_acquire_owned() else {
        return StatusCode::SERVICE_UNAVAILABLE.into_response();
    };
    let account = headers
        .get("x-player")
        .and_then(|v| v.to_str().ok())
        .unwrap_or_default()
        .to_owned();
    let protocol = headers
        .get("sec-websocket-protocol")
        .and_then(|v| v.to_str().ok())
        .unwrap_or_default()
        .to_owned();
    kern_multiplayer::upgrade(ws)
        .protocols([protocol])
        .on_upgrade(move |s| async move {
            let _slot = slot;
            session(s, state.bus, account).await
        })
}
fn lobby(bus: Bus, mut rx: channel::Receiver<Event>, private: bool, grace: u32, port: u16) {
    let rt = Runtime::new().unwrap();
    rt.set_memory_limit(128 << 20);
    rt.set_max_stack_size(1024 * 1024);
    let context = Context::full(&rt).unwrap();
    context.with(|ctx| {
        let run = || -> rquickjs::Result<()> {
            let g = ctx.globals();
            let peers = Rc::new(RefCell::new(HashMap::<u32, Out>::new()));
            let workers = Rc::new(RefCell::new(HashMap::<u32, mpsc::SyncSender<String>>::new()));
            let backlog = peers.clone();
            g.set(
                "queuedBytes",
                Function::new(ctx.clone(), move |id: u32| {
                    // Estimate buffered bytes using a 4 KiB snapshot per occupied slot.
                    backlog
                        .borrow()
                        .get(&id)
                        .map_or(0, |tx| ((tx.max_capacity() - tx.capacity()) * 4096) as u32)
                })?,
            )?;
            let sockets = peers.clone();
            g.set(
                "transmit",
                Function::new(ctx.clone(), move |id: u32, kind: u16, data: String| {
                    let mut peers = sockets.borrow_mut();
                    if let Some(tx) = peers.get(&id) {
                        let msg = match kind {
                            0 => Message::Text(data.into()),
                            1 => Message::Ping(data.into_bytes().into()),
                            _ => close(kind),
                        };
                        if tx.try_send(msg).is_err() {
                            peers.remove(&id);
                        }
                    }
                })?,
            )?;
            g.set("clock", Function::new(ctx.clone(), clock)?)?;
            g.set(
                "randomHex",
                Function::new(ctx.clone(), |n: u32| -> String {
                    (0..n)
                        .map(|_| format!("{:02x}", rand::random::<u8>()))
                        .collect()
                })?,
            )?;
            g.set(
                "report",
                Function::new(ctx.clone(), |s: String| println!("event {s}"))?,
            )?;
            let map = workers.clone();
            g.set(
                "launch",
                Function::new(ctx.clone(), move |id: u32, data: String| {
                    let (tx, rx) = mpsc::sync_channel(256);
                    map.borrow_mut().insert(id, tx);
                    let bus = bus.clone();
                    std::thread::spawn(move || {
                        simulation::run(id, data, rx, bus.clone());
                        let _ = bus.blocking_send(Event::Worker(id, String::new()));
                    });
                })?,
            )?;
            let map = workers.clone();
            g.set(
                "command",
                Function::new(ctx.clone(), move |id: u32, data: String| {
                    let mut w = map.borrow_mut();
                    if let Some(tx) = w.get(&id)
                        && tx.try_send(data).is_err()
                    {
                        w.remove(&id);
                    }
                })?,
            )?;
            g.set(
                "stopWorker",
                Function::new(ctx.clone(), move |id: u32| {
                    workers.borrow_mut().remove(&id);
                })?,
            )?;
            ctx.eval::<(), _>(include_str!("../target/lobby.js"))?;
            g.get::<_, Function>("boot")?
                .call::<_, ()>((private, grace))?;
            let dispatch: Function = g.get("dispatch")?;
            let poll: Function = g.get("poll")?;
            let stats: Function = g.get("stats")?;
            println!("ready {port}");
            let mut last = String::new();
            while let Some(event) = rx.blocking_recv() {
                match event {
                    Event::Open(id, account, tx) => {
                        peers.borrow_mut().insert(id, tx);
                        dispatch.call::<_, ()>(("open", id, account))?;
                    }
                    Event::Message(id, kind, data) => {
                        if kind == "close" {
                            peers.borrow_mut().remove(&id);
                        }
                        dispatch.call::<_, ()>((kind, id, data))?;
                    }
                    Event::Worker(id, data) => dispatch.call::<_, ()>(("worker", id, data))?,
                    Event::Drain => g.set("draining", true)?,
                    Event::Poll => poll.call::<_, ()>(())?,
                }
                let current: String = stats.call(())?;
                if current != last {
                    println!("stats {current}");
                    last = current
                }
            }
            Ok(())
        };
        if let Err(e) = run().catch(&ctx) {
            eprintln!("lobby: {e:?}");
            std::process::exit(1)
        }
    });
}
#[tokio::main(worker_threads = 2)]
async fn main() {
    let key = std::env::var("APEX_GATEWAY").expect("missing gateway");
    assert!(key.len() >= 32);
    let private = std::env::var("APEX_PRIVATE").as_deref() == Ok("1");
    let grace = std::env::var("APEX_GRACE").unwrap().parse().unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let port = listener.local_addr().unwrap().port();
    let (bus, rx) = channel::channel(512);
    let events = bus.clone();
    std::thread::spawn(move || lobby(events, rx, private, grace, port));
    let events = bus.clone();
    std::thread::spawn(move || {
        for line in std::io::stdin().lines() {
            if line.as_deref().is_ok_and(|s| s == "drain") {
                let _ = events.blocking_send(Event::Drain);
            }
        }
        std::process::exit(0)
    });
    let events = bus.clone();
    tokio::spawn(async move {
        let mut timer = kern_multiplayer::interval(Duration::from_millis(20));
        loop {
            timer.tick().await;
            if events.send(Event::Poll).await.is_err() {
                break;
            }
        }
    });
    let app = Router::new()
        .route("/party-ws", get(upgrade))
        .with_state(Gateway {
            key,
            bus,
            slots: Arc::new(Semaphore::new(128)),
        });
    axum::serve(listener, app).await.unwrap()
}
