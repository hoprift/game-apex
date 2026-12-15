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
const POINTS: [u32; MAX] = [10, 8, 6, 4, 2, 1];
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
    lobby_ready: bool,
    ready: bool,
    distance: f64,
    last: Option<Instant>,
    result: Option<usize>,
    points: u32,
}
struct Room {
    action: bool,
    items: HashMap<u32, u8>,
    powers: HashMap<u32, Instant>,
    boxes: HashMap<u64, Instant>,
    collisions: bool,
    cooldown: HashMap<(u32, u32), Instant>,
    players: Vec<Player>,
    track: String,
    laps: u64,
    phase: &'static str,
    start: Instant,
    race: u64,
    places: usize,
    series: Vec<(String, u64)>,
    completed: usize,
    standings: Vec<Value>,
}

fn item_for_roll(mut roll: u8) -> u8 {
    static CHANCES: OnceLock<[u8; 5]> = OnceLock::new();
    let chances = CHANCES.get_or_init(|| {
        serde_json::from_str(include_str!("../item-chances.json")).unwrap()
    });
    for (kind, &chance) in chances.iter().enumerate() {
        if roll < chance {
            return kind as u8;
        }
        roll -= chance;
    }
    unreachable!("Invalid item roll")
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
            .map(|p| {
                let time = p.result.and(p.last).map(|t| t.duration_since(self.start).as_secs_f64());
                json!({"id":p.id,"name":p.name,"car":p.car,"lobbyReady":p.lobby_ready,
                       "ready":p.ready,"place":p.result,"time":time,"points":p.points})
            })
            .collect();
        let series: Vec<_> = self
            .series
            .iter()
            .map(|(track, laps)| json!({"track":track,"laps":laps}))
            .collect();
        self.notify(json!({
            "type":"room","action":self.action,"collisions":self.collisions,"players":players,
            "track":self.track,"laps":self.laps,"phase":self.phase,"race":self.race,
            "series":series,"completed":self.completed,"standings":self.standings,"points":POINTS
        }),None);
    }
    fn reset_scores(&mut self) {
        self.completed = 0;
        self.standings.clear();
        for p in &mut self.players {
            p.points = 0;
        }
    }
    fn score_race(&mut self) {
        // Snapshot the table so later joins and departures cannot change a result.
        let start = self.start;
        self.standings = self
            .players
            .iter_mut()
            .map(|p| {
                let place = p.result.unwrap();
                let earned = POINTS[place - 1];
                p.points += earned;
                let time = p.last.unwrap().duration_since(start).as_secs_f64();
                json!({"id":p.id,"name":p.name,"points":p.points,"earned":earned,"place":place,"time":time})
            })
            .collect();
        self.standings
            .sort_by_key(|row| std::cmp::Reverse(row["points"].as_u64()));
        self.completed += 1;
        if let Some(next) = self.series.get(self.completed) {
            (self.track, self.laps) = next.clone();
        }
    }
    fn update(&mut self) {
        if self.phase == "loading" && self.players.iter().all(|p| p.ready) {
            self.phase = "racing";
            self.start = Instant::now() + Duration::from_secs(3);
            self.notify(json!({"type":"go","delay":3000,"race":self.race}), None);
        }
        if self.phase == "racing" && self.players.iter().all(|p| p.result.is_some()) {
            if !self.series.is_empty() {
                self.score_race();
            }
            // Keep the final standings available until the next grid is built.
            self.phase = "lobby";
        }
        self.sync()
    }
    fn reset_grid(&mut self) {
        for p in &mut self.players {
            p.lobby_ready = false;
            p.ready = false;
            p.result = None;
            p.distance = 0.;
            p.last = None;
        }
        self.cooldown.clear();
        self.items.clear();
        self.powers.clear();
        self.boxes.clear();
        self.places = 0;
    }
    // Compare at the same instant, including when a faster driver laps another one.
    fn resolve_contacts(&mut self, i: usize, now: Instant) {
        let lap = course_len(&self.track).unwrap();
        let a = &self.players[i];
        if self.powers.get(&a.id).is_some_and(|t| *t > now) {
            return;
        }
        for b in &self.players {
            if a.id == b.id || b.result.is_some() || self.powers.get(&b.id).is_some_and(|t| *t > now) {
                continue;
            }
            let Some(last) = b.last else { continue };
            let age = now.saturating_duration_since(last).as_secs_f64();
            let key = (a.id.min(b.id), a.id.max(b.id));
            if age > 0.25 || (a.motion.lift - b.motion.lift).abs() > 1.35 {
                self.cooldown.remove(&key);
                continue;
            }
            let dx = a.motion.x - b.motion.x;
            let gap = (b.distance + b.motion.speed * age - a.distance + lap / 2.).rem_euclid(lap)
                - lap / 2.;
            let relative = a.motion.speed - b.motion.speed;
            let previous = gap + relative * 0.06;
            // A timer limits corrections. Only a clear gap ends the contact.
            if dx.abs() > 2.58 || (gap.abs() > 4.5 && previous * gap >= 0.) {
                self.cooldown.remove(&key);
                continue;
            }
            if self.cooldown.get(&key).is_some_and(|t| *t > now) {
                continue;
            }
            let fresh = !self.cooldown.contains_key(&key);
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
                let clearance = if fresh { 2.44 } else { 2.36 };
                side * (clearance - dx.abs()) * 0.5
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
                    json!({"type":"impact","race":self.race,"dx":push*dir,"dv":dv,"back":back,"hard":rear&&closing>6.,"fresh":fresh}),
                );
            }
            self.cooldown.insert(
                key,
                now + Duration::from_millis(if rear { 175 } else { 95 }),
            );
        }
    }
    fn item(&mut self, i: usize, v: &Value) {
        let p = &self.players[i];
        let now = Instant::now();
        if !self.action || p.result.is_some() || now < self.start || p.last.is_none() {
            return;
        }
        let id = p.id;
        let m = p.motion;
        let d = p.distance;
        if v["type"] == "throw" {
            if let Some(kind) = self.items.remove(&id) {
                if kind >= 3 {
                    let ms = if kind == 3 { 2400 } else { 5000 };
                    self.powers.insert(id, now + Duration::from_millis(ms));
                }
                let back = kind < 3 && v["back"].as_bool().unwrap_or(false);
                self.notify(json!({"type":"throw","race":self.race,"id":id,"kind":kind,
                    "back":back,"d":d,"x":m.x,"speed":m.speed,"lift":m.lift}), None);
            }
            return;
        }
        static ROWS: OnceLock<Value> = OnceLock::new();
        let rows = ROWS.get_or_init(|| serde_json::from_str(include_str!("../action.json")).unwrap());
        let Some(key) = v["box"].as_u64() else { return };
        let Some(row) = rows[&self.track][(key / 3) as usize].as_f64() else { return };
        let lane = (key % 3) as f64 * 5. - 5.;
        if self.items.contains_key(&id)
            || self.powers.get(&id).is_some_and(|t| *t > now)
            || self.boxes.get(&key).is_some_and(|t| *t > now)
            || (d % course_len(&self.track).unwrap() - row).abs() > 14.
            || (m.x - lane).abs() > 3. || m.lift > 3.
        {
            return;
        }
        let kind = item_for_roll(rand::random_range(0..100));
        self.items.insert(id, kind);
        self.boxes.insert(key, now + Duration::from_secs(3));
        self.notify(json!({"type":"pickup","race":self.race,"id":id,"kind":kind,"box":key}), None);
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
            // Lobby consent and automatic track-loading acknowledgements are independent.
            "lobbyReady" if self.phase == "lobby" && v["race"] == self.race => {
                if let Some(ready) = v["ready"].as_bool() {
                    if self.players[i].lobby_ready != ready {
                        self.players[i].lobby_ready = ready;
                        self.sync()
                    }
                }
            }
            "emote" if self.phase == "lobby" => {
                if let Some(
                    name @ ("wheelie" | "spin" | "lowrider" | "bounce" | "impatient"
                    | "sleep" | "shock" | "disco"
                    | "donut" | "breakdown" | "ufo" | "sneeze"
                    | "ko" | "festival"
                    | "superstar" | "magic"),
                ) = v["move"].as_str()
                {
                    self.notify(json!({"type":"emote","id":id,"move":name}), Some(id));
                }
            }
            "car" if self.phase == "lobby" => {
                self.players[i].car = read_car(v);
                self.sync()
            }
            "setup" if self.phase == "lobby" => {
                if self.completed > 0 && self.completed < self.series.len() {
                    return error(tx, "Der Rennplan steht bereits fest.");
                }
                let Some((track, laps)) = settings(v) else {
                    return error(tx, "Ungültige Einstellungen.");
                };
                let series = match v.get("series") {
                    None => Vec::new(),
                    Some(Value::Array(rows)) if (2..=10).contains(&rows.len()) => {
                        let Some(plan) = rows.iter().map(settings).collect::<Option<Vec<_>>>()
                        else {
                            return error(tx, "Ungültige Strecke oder Rundenzahl.");
                        };
                        plan
                    }
                    _ => return error(tx, "Wähle 2 bis 10 Rennen."),
                };
                if let Some(on) = v["collisions"].as_bool() {
                    self.collisions = on;
                }
                self.action = v["action"].as_bool().unwrap_or(self.action);
                (self.track, self.laps) = series.first().cloned().unwrap_or((track, laps));
                self.series = series;
                self.reset_scores();
                for p in &mut self.players {
                    p.lobby_ready = false;
                }
                self.sync()
            }
            "start" if self.phase == "lobby" => {
                if self.players.len() < 2 {
                    return error(tx, "Warte auf einen Mitspieler.");
                }
                if self.players.iter().any(|p| !p.lobby_ready) {
                    return error(tx, "Alle Fahrer müssen bereit sein.");
                }
                if !self.series.is_empty() && self.completed == self.series.len() {
                    self.reset_scores();
                    (self.track, self.laps) = self.series[0].clone();
                }
                self.reset_grid();
                self.race += 1;
                self.phase = "loading";
                self.sync()
            }
            "cancel" if self.phase == "loading" && v["race"] == self.race => {
                self.phase = "lobby";
                self.sync()
            }
            "ready" if self.phase == "loading" && v["race"] == self.race => {
                self.players[i].ready = true;
                self.update()
            }
            "pickup" | "throw" if self.phase == "racing" && v["race"] == self.race => {
                self.item(i, v);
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
                let lateral = if self.track == "savanna" { 36. } else { 22. };
                let bounds = [goal + 5., lateral, 110., 2., 25., 2., 2., 2., 1., 1.];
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
                    json!({"type":"pose","id":id,"pose":a,"race":self.race,"at":v["at"].as_u64()}),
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
        "type", "paint", "stripe", "rim", "tint", "finish", "wheel", "wing", "neon", "kit",
        "detail", "lamps", "brake", "pattern", "rimSize", "ride", "camber", "wingHeight",
        "frontKit", "rearKit", "hood", "intake", "seat", "steering", "steeringSize", "cage",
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
                action: v["action"].as_bool().unwrap_or(false),
                items: HashMap::new(),
                powers: HashMap::new(),
                boxes: HashMap::new(),
                cooldown: HashMap::new(),
                players: vec![],
                track,
                laps,
                phase: "lobby",
                race: 0,
                places: 0,
                series: vec![],
                completed: 0,
                standings: vec![],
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
    if !room.series.is_empty()
        && (room.phase != "lobby" || (room.completed > 0 && room.completed < room.series.len()))
    {
        error(
            tx,
            "Die Meisterschaft läuft bereits. Beitritt nach dem Finale möglich.",
        );
        return None;
    }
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
        lobby_ready: false,
        ready: false,
        result: None,
        points: 0,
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
                room.phase = "lobby";
                room.sync()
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
fn consent(room: &mut Room) {
    let ids: Vec<_> = room.players.iter().map(|p| p.id).collect();
    for id in ids {
        room.handle(id, &json!({"type":"lobbyReady","race":room.race,"ready":true}));
    }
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
    fn action_item_chances() {
        let mut counts = [0; 5];
        for roll in 0..100 {
            counts[item_for_roll(roll) as usize] += 1;
        }
        assert_eq!(counts, [30, 30, 30, 5, 5]);
    }
    #[test]
    fn action_pickups_are_exclusive_and_reset() {
        let mut r = room(2);
        r.phase = "racing";
        r.start = Instant::now();
        for p in &mut r.players {
            p.last = Some(r.start);
            p.distance = 125.;
        }
        let take = json!({"type":"pickup","race":r.race,"box":1});
        r.handle(1, &take);
        assert!(r.items.is_empty());
        r.action = true;
        r.handle(1, &take);
        r.handle(2, &take);
        assert_eq!(r.items.len(), 1);
        assert!(r.items[&1] < 5);
        r.handle(1, &json!({"type":"throw","race":r.race}));
        r.handle(1, &take);
        assert!(r.items.is_empty());
        r.reset_grid();
        assert!(r.boxes.is_empty());
    }
    #[test]
    fn everyone_consents_for_each_race_and_settings_change() {
        let mut r = room(2);
        let start = json!({"type":"start"});
        let ready = json!({"type":"lobbyReady","race":0,"id":2,"ready":true});
        r.handle(1, &ready);
        assert!(r.players[0].lobby_ready && !r.players[1].lobby_ready);
        r.handle(1, &start);
        assert_eq!(r.phase, "lobby");
        r.handle(2, &ready);
        r.handle(1, &json!({"type":"lobbyReady","race":0,"ready":false}));
        r.handle(1, &start);
        assert_eq!(r.phase, "lobby");
        r.handle(1, &ready);
        r.handle(1, &json!({"type":"setup","track":"mesa","laps":2}));
        assert!(r.players.iter().all(|p| !p.lobby_ready));
        consent(&mut r);
        r.handle(1, &start);
        assert_eq!(r.phase, "loading");
        r.handle(1, &json!({"type":"lobbyReady","race":1,"ready":true}));
        assert!(r.players.iter().all(|p| !p.lobby_ready && !p.ready));
        r.handle(1, &json!({"type":"cancel","race":1}));
        r.handle(2, &ready);
        assert!(!r.players[1].lobby_ready);
    }
    #[test]
    fn finishers_receive_live_poses_without_moving_their_own_car() {
        let mut r = room(2);
        consent(&mut r);
        r.handle(1, &json!({"type":"start"}));
        for id in 1..=2 {
            r.handle(id, &json!({"type":"ready","race":1}));
        }
        r.start = Instant::now() - Duration::from_secs(60);
        let pose = |d: f64| json!({"type":"state","race":1,"pose":[d,0,45,0,0,0,0,0,0,0]});
        let goal = course_len(&r.track).unwrap();
        r.handle(1, &pose(goal));
        let (tx, mut rx) = mpsc::channel(8);
        r.players[0].tx = tx;
        r.handle(1, &pose(goal - 1.));
        let mut sample = pose(300.);
        sample["at"] = json!(59980);
        r.handle(2, &sample);
        let msg: Value = serde_json::from_str(&rx.try_recv().unwrap()).unwrap();
        assert_eq!(msg["type"], "pose");
        assert_eq!(msg["at"], 59980);
        assert_eq!(msg["id"], 2);
        assert_eq!(r.players[0].distance, goal);
        assert_eq!(r.players[0].result, Some(1));
        r.sync();
        let snapshot: Value = serde_json::from_str(&rx.try_recv().unwrap()).unwrap();
        let players = &snapshot["players"];
        assert!(players[0]["time"].as_f64().unwrap() >= 60.);
        assert!(players[1]["time"].is_null());
        assert_eq!(players[0]["points"], 0);
    }
    #[test]
    fn lobby_emotes() {
        let mut r = room(2);
        let (tx, mut rx) = mpsc::channel(8);
        r.players[0].tx = tx;
        let msg = json!({"type":"emote","id":1,"move":"spin"});
        for name in [
            "spin", "wheelie", "bounce", "lowrider", "impatient", "sleep", "shock",
            "disco", "donut", "breakdown", "ufo",
            "sneeze", "ko", "festival",
            "superstar", "magic",
        ] {
            r.handle(2, &json!({"type":"emote","id":1,"move":name}));
            assert_eq!(
                serde_json::from_str::<Value>(&rx.try_recv().unwrap()).unwrap(),
                json!({"type":"emote","id":2,"move":name})
            );
        }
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
        consent(&mut r);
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
        consent(&mut r);
        r.handle(1, &json!({"type":"start"}));
        r.handle(2, &json!({"type":"cancel","race":1}));
        r.handle(1, &json!({"type":"ready","race":1}));
        assert_eq!(r.phase, "loading");
        r.handle(1, &json!({"type":"cancel","race":1}));
        consent(&mut r);
        r.handle(1, &json!({"type":"start"}));
        r.handle(1, &json!({"type":"cancel","race":1}));
        assert_eq!(r.phase, "loading");
        assert!(!r.players[0].ready);
        r.handle(2, &json!({"type":"ready","race":1}));
        assert!(!r.players[1].ready);
    }
    #[test]
    fn championship_validation_and_permissions() {
        let mut r = room(2);
        let stage = json!({"track":"mesa","laps":2});
        let mut setup = json!({"type":"setup","track":"mesa","laps":1,"series":[stage,stage]});
        r.handle(2, &setup);
        assert!(r.series.is_empty());
        for invalid in [
            json!([stage]),
            json!(vec![stage.clone(); 11]),
            json!([stage,{"track":"unknown","laps":1}]),
            json!([stage,{"track":"lava","laps":4}]),
        ] {
            setup["series"] = invalid;
            r.handle(1, &setup);
            assert!(r.series.is_empty());
            assert_eq!(r.track, "hawaii");
        }
    }

    fn run_stage(r: &mut Room, order: &[u32]) {
        consent(r);
        r.handle(1, &json!({"type":"start"}));
        for id in order {
            r.handle(*id, &json!({"type":"ready","race":r.race}));
        }
        assert_eq!(r.phase, "racing");
        r.start = Instant::now() - Duration::from_secs(300);
        let goal = course_len(&r.track).unwrap() * r.laps as f64;
        let finish = json!({"type":"state","race":r.race,"pose":[goal,0,56,0,0,0,0,0,0,0]});
        let before = r.completed;
        for id in order {
            assert_eq!(r.completed, before);
            r.handle(*id, &finish);
            r.handle(*id, &finish);
        }
        assert_eq!(r.phase, "lobby");
        assert!(r.players.iter().all(|p| !p.lobby_ready));
    }

    #[test]
    fn championship_locks_invites_until_final() {
        let mut r = room(1);
        r.handle(
            1,
            &json!({"type":"setup","track":"mesa","laps":1,
            "series":[{"track":"mesa","laps":1},{"track":"lava","laps":1}]}),
        );
        let mut list = HashMap::from([("ABCDEF".to_owned(), r)]);
        let (tx, _rx) = mpsc::channel(128);
        let join = json!({"type":"join","name":"guest","code":"ABCDEF"});
        assert!(enter(&mut list, &tx, 2, &join).is_some());
        let r = list.get_mut("ABCDEF").unwrap();
        consent(r);
        r.handle(1, &json!({"type":"start"}));
        assert!(enter(&mut list, &tx, 3, &join).is_none());
        let r = list.get_mut("ABCDEF").unwrap();
        r.handle(1, &json!({"type":"cancel","race":1}));
        run_stage(r, &[1, 2]);
        assert!(enter(&mut list, &tx, 3, &join).is_none());
        run_stage(list.get_mut("ABCDEF").unwrap(), &[2, 1]);
        assert!(enter(&mut list, &tx, 3, &join).is_some());
    }

    #[test]
    fn championship_scores_once_and_restarts_in_same_party() {
        let mut r = room(3);
        r.handle(
            1,
            &json!({"type":"setup","track":"hawaii","laps":1,
            "series":[{"track":"mesa","laps":2},{"track":"lava","laps":3}]}),
        );
        assert_eq!((r.track.as_str(), r.laps), ("mesa", 2));
        run_stage(&mut r, &[2, 1, 3]);
        assert_eq!(r.completed, 1);
        assert_eq!(r.standings[0]["id"], 2);
        assert!(r.standings[0]["time"].as_f64().unwrap() >= 300.);
        r.handle(1, &json!({"type":"setup","track":"hawaii","laps":1}));
        assert_eq!((r.track.as_str(), r.laps), ("lava", 3));
        consent(&mut r);
        r.handle(1, &json!({"type":"start"}));
        r.handle(1, &json!({"type":"cancel","race":r.race}));
        assert_eq!(r.completed, 1);
        run_stage(&mut r, &[3, 2, 1]);
        assert_eq!(r.completed, 2);
        assert_eq!(r.standings[0]["id"], 2);
        assert_eq!(r.standings[0]["points"], 18);
        assert_eq!(r.standings[1]["points"], 16);
        assert_eq!(r.standings[2]["points"], 14);
        run_stage(&mut r, &[1, 2, 3]);
        run_stage(&mut r, &[2, 1, 3]);
        assert_eq!(r.standings[0]["points"], 18);
        assert_eq!(r.standings[1]["points"], 18);
        r.handle(1, &json!({"type":"setup","track":"hawaii","laps":1}));
        run_stage(&mut r, &[1, 2, 3]);
        assert!(r.standings.is_empty());
        assert_eq!(r.completed, 0);
    }

    #[test]
    fn order_and_restart() {
        let mut r = room(2);
        consent(&mut r);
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
        r.handle(1, &json!({"type":"cancel","race":1}));
        r.handle(1, &json!({"type":"start"}));
        assert_eq!((r.phase, r.race), ("racing", 1));
        r.handle(1, &finish);
        assert_eq!(r.phase, "lobby");
        assert_eq!(r.players[1].result, Some(1));
        assert_eq!(r.players[0].result, Some(2));
        r.handle(1, &json!({"type":"setup","track":"mesa","laps":2}));
        consent(&mut r);
        r.handle(1, &json!({"type":"start"}));
        assert_eq!(
            (r.phase, r.race, r.track.as_str(), r.laps),
            ("loading", 2, "mesa", 2)
        );
        for id in 1..=2 {
            r.handle(id, &json!({"type":"ready","race":2}));
        }
        assert_eq!(r.phase, "racing");
        r.handle(1, &finish);
        assert_eq!(r.places, 0);
        assert!(r.players.iter().all(|p| p.result.is_none() && p.ready));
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
            consent(r);
            r.handle(1, &json!({"type":"start"}));
            for id in 1..=2 {
                r.handle(id, &json!({"type":"ready","race":r.race}));
            }
            r.start = Instant::now() - Duration::from_secs(2);
            let race = r.race;
            let pose =
                |d: f64, v: f64| json!({"type":"state","race":race,"pose":[d,0,v,0,0,0,0,0,0,0]});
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
            r.start = Instant::now() - Duration::from_secs(60);
            for id in 1..=2 {
                r.players[id as usize - 1].last = None;
                r.handle(id, &pose(course_len("mesa").unwrap(), 50.));
            }
        }
    }
}
