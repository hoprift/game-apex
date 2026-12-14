use axum::{
    Router,
    extract::{
        State,
        ws::{Message, WebSocket, WebSocketUpgrade},
    },
    response::IntoResponse,
    routing::get,
};
use serde_json::{Value, json};
use std::{
    collections::HashMap,
    sync::{Arc, Mutex, OnceLock},
    time::{Duration, Instant},
};
use tokio::sync::mpsc;

type Tx = mpsc::Sender<String>;
type Rooms = Arc<Mutex<HashMap<String, Room>>>;
const MAX: usize = 6;
#[derive(Clone, Copy, Default)]
struct Motion {
    x: f64,
    speed: f64,
    lift: f64,
}
struct Player {
    motion: Motion,
    id: u32,
    name: String,
    car: Value,
    tx: Tx,
    ready: bool,
    distance: f64,
    last: Option<Instant>,
    result: Option<usize>,
}
struct Room {
    collisions: bool,
    cooldown: HashMap<(u32, u32), Instant>,
    players: Vec<Player>,
    track: String,
    laps: u64,
    phase: &'static str,
    start: Instant,
    race: u64,
    places: usize,
}

fn course_len(track: &str) -> Option<f64> {
    static DATA: OnceLock<Value> = OnceLock::new();
    DATA.get_or_init(|| serde_json::from_str(include_str!("../tracks.json")).unwrap())[track]
        .as_f64()
}
fn send(tx: &Tx, v: Value) {
    let _ = tx.try_send(v.to_string());
}
fn error(tx: &Tx, msg: &str) {
    send(tx, json!({"type":"error","message":msg}));
}
fn settings(v: &Value) -> Option<(String, u64)> {
    let track = v["track"].as_str()?;
    course_len(track)?;
    let laps = v["laps"].as_u64()?;
    (1..=3).contains(&laps).then(|| (track.to_owned(), laps))
}
impl Room {
    fn notify(&self, v: Value, except: Option<u32>) {
        let s = v.to_string();
        for p in &self.players {
            if Some(p.id) != except {
                let _ = p.tx.try_send(s.clone());
            }
        }
    }
    fn sync(&self) {
        let players: Vec<_> = self
            .players
            .iter()
            .map(|p| json!({"id":p.id,"name":p.name,"car":p.car,"ready":p.ready,"place":p.result}))
            .collect();
        self.notify(json!({"type":"room","collisions":self.collisions,"players":players,"track":self.track,"laps":self.laps,"phase":self.phase,"race":self.race}),None);
    }
    fn update(&mut self) {
        if self.phase == "loading" && self.players.iter().all(|p| p.ready) {
            self.phase = "racing";
            self.start = Instant::now() + Duration::from_secs(3);
            self.notify(json!({"type":"go","delay":3000,"race":self.race}), None);
        }
        if self.phase == "racing" && self.players.iter().all(|p| p.result.is_some()) {
            self.phase = "results";
        }
        self.sync()
    }
    fn lobby(&mut self) {
        self.phase = "lobby";
        for p in &mut self.players {
            p.ready = false;
            p.result = None;
            p.distance = 0.;
            p.last = None;
        }
        self.cooldown.clear();
        self.places = 0;
        self.sync();
    }
    // Compare at the same instant, including when a faster driver laps another one.
    fn resolve_contacts(&mut self, i: usize, now: Instant) {
        let lap = course_len(&self.track).unwrap();
        let a = &self.players[i];
        for b in &self.players {
            if a.id == b.id || b.result.is_some() {
                continue;
            }
            let Some(last) = b.last else { continue };
            let age = now.saturating_duration_since(last).as_secs_f64();
            if age > 0.25 || (a.motion.lift - b.motion.lift).abs() > 1.35 {
                continue;
            }
            let key = (a.id.min(b.id), a.id.max(b.id));
            if self.cooldown.get(&key).is_some_and(|t| *t > now) {
                continue;
            }
            let dx = a.motion.x - b.motion.x;
            let gap = (b.distance + b.motion.speed * age - a.distance + lap / 2.).rem_euclid(lap)
                - lap / 2.;
            let relative = a.motion.speed - b.motion.speed;
            let previous = gap + relative * 0.06;
            // Swept longitudinal check catches a fast pass between two snapshots.
            if dx.abs() >= 2.32 || (gap.abs() >= 4.2 && previous * gap >= 0.) {
                continue;
            }
            let closing = relative * previous.signum();
            let rear = closing > 0. && previous.abs() > 3.25 && dx.abs() < 2.12;
            let side = if dx == 0. {
                if a.id < b.id { 1. } else { -1. }
            } else {
                dx.signum()
            };
            let push = if rear {
                0.
            } else {
                side * (2.36 - dx.abs()) * 0.52
            };
            let impulse = if rear { relative * 0.56 } else { 0. };
            let correction = if rear {
                (4.22 - gap * previous.signum()).clamp(0., 6.)
            } else {
                0.
            };
            for (p, dir) in [(a, 1.), (b, -1.)] {
                let dv = -dir * impulse;
                let back = if rear && dir * previous.signum() * p.motion.speed > 0. {
                    correction
                } else {
                    0.
                };
                send(
                    &p.tx,
                    json!({"type":"impact","race":self.race,"dx":push*dir,"dv":dv,"back":back,"hard":rear&&closing>6.}),
                );
            }
            self.cooldown.insert(
                key,
                now + Duration::from_millis(if rear { 175 } else { 95 }),
            );
        }
    }
    fn handle(&mut self, id: u32, v: &Value) {
        let Some(i) = self.players.iter().position(|p| p.id == id) else {
            return;
        };
        let tx = &self.players[i].tx;
        let cmd = v["type"].as_str().unwrap_or("");
        if matches!(cmd, "setup" | "start" | "cancel") && i != 0 {
            return error(tx, "Nur der Host darf das.");
        }
        match cmd {
            "emote" if self.phase == "lobby" => {
                if let Some(name @ ("wheelie" | "spin" | "lowrider" | "bounce")) = v["move"].as_str() {
                    self.notify(json!({"type":"emote","id":id,"move":name}), Some(id));
                }
            }
            "car" if self.phase == "lobby" => {
                self.players[i].car = read_car(v);
                self.sync()
            }
            "setup" if self.phase == "lobby" => {
                let Some((track, laps)) = settings(v) else {
                    return error(tx, "Ungültige Einstellungen.");
                };
                if let Some(on) = v["collisions"].as_bool() {
                    self.collisions = on;
                }
                self.track = track;
                self.laps = laps;
                self.sync()
            }
            "start" if self.phase == "lobby" => {
                if self.players.len() < 2 {
                    return error(tx, "Warte auf einen Mitspieler.");
                }
                self.race += 1;
                self.phase = "loading";
                self.sync()
            }
            "cancel" => self.lobby(),
            "ready" if self.phase == "loading" && v["race"] == self.race => {
                self.players[i].ready = true;
                self.update()
            }
            "state" if self.phase == "racing" && v["race"] == self.race => {
                let now = Instant::now();
                if now < self.start {
                    return;
                }
                let goal = course_len(&self.track).unwrap() * self.laps as f64;
                let p = &mut self.players[i];
                if p.result.is_some() {
                    return;
                }
                let Some(a) = v["pose"].as_array() else {
                    return;
                };
                let bounds = [goal + 5., 22., 110., 2., 25., 2., 2., 2., 1., 1.];
                if a.len() != bounds.len()
                    || a.iter()
                        .zip(bounds)
                        .any(|(n, max)| !n.as_f64().is_some_and(|x| x.abs() <= max))
                {
                    return;
                }
                let d = a[0].as_f64().unwrap();
                let delta = now
                    .duration_since(p.last.unwrap_or(self.start))
                    .as_secs_f64();
                let elapsed = now.duration_since(self.start).as_secs_f64();
                let finished = d >= goal - 0.001;
                let speed = a[2].as_f64().unwrap();
                if speed < -12.01
                    || d < -course_len(&self.track).unwrap() - 0.01
                    || p.distance - d > delta * 16. + 7.
                    || d > elapsed * 122. + 5.
                    || d - p.distance > delta * 130. + 25.
                    || (!finished && delta < 0.022)
                {
                    return;
                }
                p.last = Some(now);
                p.distance = d;
                p.motion = Motion {
                    x: a[1].as_f64().unwrap(),
                    lift: a[4].as_f64().unwrap(),
                    speed,
                };
                if finished {
                    self.places += 1;
                    p.result = Some(self.places);
                }
                self.notify(
                    json!({"type":"pose","id":id,"pose":a,"race":self.race}),
                    Some(id),
                );
                if self.collisions && !finished {
                    self.resolve_contacts(i, now);
                }
                if finished {
                    self.update()
                }
            }
            _ => {}
        }
    }
}

fn read_car(v: &Value) -> Value {
    let mut car = json!({});
    for key in [
        "type", "paint", "stripe", "rim", "tint", "finish", "wheel", "wing", "neon",
        "kit", "detail", "lamps", "brake", "pattern",
    ] {
        if let Some(value) = v["car"][key]
            .as_str()
            .filter(|s| s.len() <= 16 && s.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'#'))
        {
            car[key] = json!(value);
        }
    }
    car
}

fn enter(rooms: &mut HashMap<String, Room>, tx: &Tx, id: u32, v: &Value) -> Option<String> {
    let name = v["name"].as_str().unwrap_or("").trim();
    if name.is_empty() || name.chars().count() > 16 || name.chars().any(char::is_control) {
        error(tx, "Bitte gib einen Fahrernamen ein.");
        return None;
    }
    let code = if v["type"] == "create" {
        let Some((track, laps)) = settings(v) else {
            error(tx, "Unbekannte Strecke oder Rundenzahl.");
            return None;
        };
        let chars = b"ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let key = loop {
            let s: String = (0..6)
                .map(|_| chars[rand::random_range(0..chars.len())] as char)
                .collect();
            if !rooms.contains_key(&s) {
                break s;
            }
        };
        rooms.insert(
            key.clone(),
            Room {
                collisions: true,
                cooldown: HashMap::new(),
                players: vec![],
                track,
                laps,
                phase: "lobby",
                race: 0,
                places: 0,
                start: Instant::now(),
            },
        );
        key
    } else {
        v["code"].as_str().unwrap_or("").trim().to_ascii_uppercase()
    };
    let Some(room) = rooms.get_mut(&code) else {
        error(tx, "Party nicht gefunden. Prüfe den Code.");
        return None;
    };
    if room.phase != "lobby" {
        error(tx, "Das Rennen läuft bereits.");
        return None;
    }
    if room.players.len() >= MAX {
        error(tx, "Die Party ist voll.");
        return None;
    }
    let car = read_car(v);
    room.players.push(Player {
        motion: Motion::default(),
        id,
        name: name.to_owned(),
        tx: tx.clone(),
        car,
        ready: false,
        result: None,
        last: None,
        distance: 0.,
    });
    send(tx, json!({"type":"welcome","id":id,"code":code}));
    room.sync();
    Some(code)
}
async fn session(mut socket: WebSocket, rooms: Rooms) {
    let id = rand::random::<u32>();
    let (tx, mut rx) = mpsc::channel::<String>(128);
    let mut code: Option<String> = None;
    let mut heartbeat = tokio::time::interval(Duration::from_secs(12));
    let mut last = Instant::now();
    loop {
        tokio::select! {
         _=heartbeat.tick()=>{
          if last.elapsed()>Duration::from_secs(40)||socket.send(Message::Ping(Default::default())).await.is_err(){break}
         }
         Some(text)=rx.recv()=>{
          if !matches!(tokio::time::timeout(Duration::from_secs(4),socket.send(Message::Text(text.into()))).await,Ok(Ok(()))){break}
         }
         msg=socket.recv()=>{
          last=Instant::now();
          let Some(Ok(msg))=msg else{break};
          if matches!(msg,Message::Close(_)){break}
          let Message::Text(s)=msg else{continue};
          let Ok(v)=serde_json::from_str::<Value>(&s) else{continue};
          if v["type"]=="ping"{send(&tx,json!({"type":"pong","at":v["at"].as_u64()}));continue}
          let mut list=rooms.lock().unwrap();
          if let Some(key)=&code{
           if let Some(room)=list.get_mut(key){room.handle(id,&v)}
          }else if v["type"]=="create"||v["type"]=="join"{code=enter(&mut list,&tx,id,&v)}
         }
        }
    }
    if let Some(key) = code {
        let mut list = rooms.lock().unwrap();
        if let Some(room) = list.get_mut(&key) {
            room.players.retain(|p| p.id != id);
            if room.players.is_empty() {
                list.remove(&key);
            } else if room.players.len() < 2 && room.phase == "loading" {
                room.lobby()
            } else {
                room.update()
            }
        }
    }
}
async fn upgrade(ws: WebSocketUpgrade, State(rooms): State<Rooms>) -> impl IntoResponse {
    ws.max_frame_size(4096)
        .max_message_size(4096)
        .on_upgrade(move |s| session(s, rooms))
}
#[tokio::main]
async fn main() {
    let addr = format!(
        "{}:{}",
        std::env::var("BIND_HOST").unwrap_or("127.0.0.1".into()),
        std::env::var("PORT").unwrap_or("8788".into())
    );
    let app = Router::new()
        .route("/party-ws", get(upgrade))
        .route("/health", get(|| async { "ok" }))
        .with_state(Rooms::default());
    let listener = tokio::net::TcpListener::bind(&addr).await.unwrap();
    println!("Apex Party listening on {addr}");
    axum::serve(listener, app).await.unwrap();
}

#[cfg(test)]
mod tests {
    use super::*;

    fn room(n: u32) -> Room {
        let mut list = HashMap::new();
        let (tx, _rx) = mpsc::channel(128);
        let create = json!({"name":"host","type":"create","track":"hawaii","laps":1});
        let code = enter(&mut list, &tx, 1, &create).unwrap();
        for id in 2..=n {
            let join = json!({"name":"guest","type":"join","code":code.to_lowercase()});
            assert_eq!(enter(&mut list, &tx, id, &join).is_some(), id <= 6);
        }
        list.remove(&code).unwrap()
    }
    #[test]
    fn lobby_emotes() {
        let mut r = room(2);
        let (tx, mut rx) = mpsc::channel(8);
        r.players[0].tx = tx;
        let msg = json!({"type":"emote","id":1,"move":"spin"});
        r.handle(2, &msg);
        assert_eq!(serde_json::from_str::<Value>(&rx.try_recv().unwrap()).unwrap(),
                   json!({"type":"emote","id":2,"move":"spin"}));
        r.handle(2, &json!({"type":"emote","move":"invalid"}));
        r.handle(1, &msg);
        r.phase = "racing";
        r.handle(2, &msg);
        assert!(rx.try_recv().is_err());
    }
    #[test]
    fn lobby_controls() {
        let mut r = room(2);
        for laps in [0, 4, 10] {
            r.handle(1, &json!({"type":"setup","track":"mesa","laps":laps}));
            assert_eq!(r.laps, 1);
        }
        let update = json!({"type":"car","id":1,"car":{"type":"coupe","plate":"private"}});
        r.handle(2, &update);
        assert_eq!(r.players[0].car, json!({}));
        assert_eq!(r.players[1].car, json!({"type":"coupe"}));
        r.handle(1, &json!({"type":"start"}));
        r.handle(2, &json!({"type":"car","car":{}}));
        assert_eq!(r.players[1].car, json!({"type":"coupe"}));
    }
    #[test]
    fn host_permissions_and_capacity() {
        let mut single = room(1);
        single.handle(1, &json!({"type":"start"}));
        assert_eq!(single.phase, "lobby");
        let mut r = room(7);
        assert_eq!(r.players.len(), 6);
        r.handle(2, &json!({"type":"start"}));
        r.handle(2, &json!({"type":"setup","track":"lava","laps":3}));
        assert_eq!(r.phase, "lobby");
        assert_eq!(r.track, "hawaii");
        r.handle(1, &json!({"type":"setup","track":"lava","laps":3}));
        assert_eq!(r.track, "lava");
        assert_eq!(r.laps, 3);
        r.handle(1, &json!({"type":"setup","track":"unknown","laps":11}));
        assert_eq!(r.track, "lava");
        assert_eq!(r.laps, 3);
    }
    #[test]
    fn wait_for_everyone_and_ignore_stale_packets() {
        let mut r = room(2);
        r.handle(1, &json!({"type":"start"}));
        r.handle(2, &json!({"type":"cancel"}));
        r.handle(1, &json!({"type":"ready","race":1}));
        assert_eq!(r.phase, "loading");
        r.handle(2, &json!({"type":"ready","race":1}));
        assert_eq!(r.phase, "racing");
        r.handle(1, &json!({"type":"cancel"}));
        r.handle(1, &json!({"type":"start"}));
        r.handle(2, &json!({"type":"ready","race":1}));
        assert!(!r.players[1].ready);
    }
    #[test]
    fn order_and_restart() {
        let mut r = room(2);
        r.handle(1, &json!({"type":"start"}));
        for id in 1..=2 {
            r.handle(id, &json!({"type":"ready","race":1}));
        }
        let finish = json!({"type":"state","race":1,"pose":[course_len("hawaii").unwrap(),0,56,0,0,0,0,0,0,0]});
        r.handle(1, &finish);
        assert_eq!(r.places, 0);
        r.start = Instant::now() - Duration::from_secs(60);
        r.handle(2, &finish);
        r.handle(2, &finish);
        r.handle(1, &finish);
        assert_eq!(r.phase, "results");
        assert_eq!(r.players[1].result, Some(1));
        assert_eq!(r.players[0].result, Some(2));
        r.handle(1, &json!({"type":"cancel"}));
        assert_eq!(r.phase, "lobby");
        assert_eq!(r.places, 0);
        assert!(r.players.iter().all(|p| p.result.is_none() && !p.ready));
    }
}

#[cfg(test)]
mod contacts {
    use super::*;

    #[test]
    fn host_controls_contacts_and_reverse_is_relayed() {
        let mut list = HashMap::new();
        let (tx, mut rx) = mpsc::channel(128);
        let (guest, mut gx) = mpsc::channel(128);
        let key = enter(
            &mut list,
            &tx,
            1,
            &json!({"type":"create","name":"A","track":"mesa","laps":1}),
        )
        .unwrap();
        enter(
            &mut list,
            &guest,
            2,
            &json!({"type":"join","name":"B","code":key}),
        )
        .unwrap();
        let r = list.get_mut(&key).unwrap();
        for enabled in [false, true] {
            let setup = json!({"type":"setup","track":"mesa","laps":1,"collisions":enabled});
            r.handle(2, &setup);
            assert_ne!(r.collisions, enabled);
            r.handle(1, &setup);
            assert_eq!(r.collisions, enabled);
            r.handle(1, &json!({"type":"start"}));
            for id in 1..=2 {
                r.handle(id, &json!({"type":"ready","race":r.race}));
            }
            r.start = Instant::now() - Duration::from_secs(2);
            let pose =
                |d: f64, v: f64| json!({"type":"state","race":r.race,"pose":[d,0,v,0,0,0,0,0,0,0]});
            let front = pose(-1., -5.);
            let rear = pose(-5., 12.);
            r.handle(1, &front);
            r.handle(2, &rear);
            assert_eq!(r.players[0].distance, -1.);
            for (queue, sign) in [(&mut rx, 1.), (&mut gx, -1.)] {
                let impacts: Vec<Value> = std::iter::from_fn(|| queue.try_recv().ok())
                    .map(|s| serde_json::from_str::<Value>(&s).unwrap())
                    .filter(|v| v["type"] == "impact")
                    .collect();
                assert_eq!(impacts.len(), usize::from(enabled));
                if enabled {
                    assert!(impacts[0]["dv"].as_f64().unwrap() * sign > 0.)
                }
            }
            r.handle(1, &json!({"type":"cancel"}));
        }
    }
}
