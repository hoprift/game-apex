use super::{Bus, Event, assets, results, session};
use axum::{
    Json, Router,
    body::Body,
    extract::{ConnectInfo, State, ws::WebSocketUpgrade},
    http::{HeaderMap, Request, StatusCode as Code},
    middleware::{self, Next},
    response::{Html, IntoResponse, Response},
    routing::{get, post},
};
use serde_json::{Value, json};
use std::{
    collections::HashMap,
    env,
    net::SocketAddr,
    path::Path,
    sync::{Arc, Mutex},
    time::{Duration, Instant},
};
use subtle::ConstantTimeEq;
use tokio::sync::Semaphore;

fn env(key: &str) -> Option<String> {
    env::var(key).ok().filter(|v| !v.is_empty())
}
fn hex(n: usize) -> String {
    (0..n)
        .map(|_| format!("{:02x}", rand::random::<u8>()))
        .collect()
}
fn header<'a>(h: &'a HeaderMap, name: &str) -> &'a str {
    h.get(name).and_then(|v| v.to_str().ok()).unwrap_or("")
}
fn matches_key(value: &str, key: &str) -> bool {
    value.as_bytes().ct_eq(key.as_bytes()).into()
}

#[derive(Default)]
struct Access {
    sessions: HashMap<String, Instant>,
    tickets: HashMap<String, (String, Instant)>,
    limits: HashMap<String, (Instant, f64)>,
    rejected: u64,
}
impl Access {
    fn permit(&mut self, id: &str, cost: f64) -> bool {
        let now = Instant::now();
        if self.limits.len() >= 4096 {
            self.limits.retain(|_, (t, _)| t.elapsed().as_secs() < 60);
            if self.limits.len() >= 4096 && !self.limits.contains_key(id) {
                return false;
            }
        }
        let (at, left) = self.limits.entry(id.to_owned()).or_insert((now, 60.));
        *left = (*left + at.elapsed().as_secs_f64()).min(60.);
        *at = now;
        if *left < cost {
            return false;
        }
        *left -= cost;
        true
    }
}

pub struct Monitor {
    db: rusqlite::Connection,
    stats: Value,
    failed: bool,
    draining: bool,
    invalid: u64,
    saved: u64,
    resumed: u64,
    bridge: bool,
}
impl Monitor {
    pub fn stats(&mut self, data: &str) {
        self.stats = serde_json::from_str(data).unwrap();
    }
    pub fn event(&mut self, s: &str) {
        match s {
            "invalid" => self.invalid += 1,
            "resume" => self.resumed += 1,
            _ => {
                let race: Value = serde_json::from_str(s).unwrap();
                match results::save(&self.db, &race) {
                    Ok(1) => {
                        self.saved += 1;
                        if self.bridge {
                            println!("result {s}")
                        }
                    }
                    Ok(_) => {}
                    Err(e) => {
                        eprintln!("storage error: {e}");
                        self.failed = true;
                    }
                }
            }
        }
    }
    fn ready(&self) -> bool {
        !self.failed && !self.draining
    }
}
pub type Shared = Arc<Mutex<Monitor>>;
struct Gateway {
    handle: axum_server::Handle<SocketAddr>,
    bus: Bus,
    monitor: Shared,
    slots: Arc<Semaphore>,
    origin: String,
    host: String,
    secure: bool,
    render: bool,
    bridge: Option<String>,
    password: Option<String>,
    closed: Option<String>,
    cookie: String,
    access: Mutex<Access>,
    metrics: Mutex<(u64, u64)>,
}
type App = Arc<Gateway>;
impl Gateway {
    fn session(&self, h: &HeaderMap) -> Option<String> {
        let id = header(h, "cookie")
            .split(';')
            .find_map(|s| s.trim().strip_prefix(&self.cookie))?;
        self.access
            .lock()
            .unwrap()
            .sessions
            .get(id)
            .filter(|&&t| t > Instant::now())
            .map(|_| id.to_owned())
    }
    fn client(&self, h: &HeaderMap, peer: SocketAddr) -> Result<String, Code> {
        let host = header(h, "host");
        let origin = header(h, "origin");
        let dev = !self.secure
            && self.password.is_none()
            && self.closed.is_none()
            && self.bridge.is_none()
            && matches!(
                host,
                "localhost:5173" | "localhost:4173" | "127.0.0.1:5173" | "127.0.0.1:4173"
            )
            && origin == format!("http://{host}");
        if !dev && (host != self.host || origin != self.origin) {
            return Err(Code::FORBIDDEN);
        }
        if let Some(key) = &self.bridge {
            let id = header(h, "x-hoprift-player");
            if !matches_key(header(h, "x-hoprift-bridge"), key) || id.is_empty() {
                return Err(Code::FORBIDDEN);
            }
            return Ok(id.to_owned());
        }
        if self.closed.is_some() {
            return self.session(h).ok_or(Code::UNAUTHORIZED);
        }
        Ok(peer.ip().to_string())
    }
}
async fn login(
    State(g): State<App>,
    ConnectInfo(peer): ConnectInfo<SocketAddr>,
    h: HeaderMap,
) -> Result<Response, Code> {
    let key = g.closed.as_ref().ok_or(Code::NOT_FOUND)?;
    if header(&h, "origin") != g.origin {
        return Err(Code::FORBIDDEN);
    }
    let mut a = g.access.lock().unwrap();
    if !a.permit(&format!("login:{}", peer.ip()), 4.) {
        return Err(Code::TOO_MANY_REQUESTS);
    }
    if !matches_key(header(&h, "authorization"), &format!("Bearer {key}")) {
        return Err(Code::UNAUTHORIZED);
    }
    let now = Instant::now();
    a.sessions.retain(|_, end| *end > now);
    if a.sessions.len() >= 512 {
        return Err(Code::SERVICE_UNAVAILABLE);
    }
    let id = hex(32);
    a.sessions
        .insert(id.clone(), now + Duration::from_secs(28800));
    let secure = if g.secure { "; Secure" } else { "" };
    let cookie = format!(
        "{}{id}; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800{secure}",
        g.cookie
    );
    Ok((Code::NO_CONTENT, [("set-cookie", cookie)]).into_response())
}
async fn ticket(
    State(g): State<App>,
    ConnectInfo(peer): ConnectInfo<SocketAddr>,
    h: HeaderMap,
) -> Result<String, Code> {
    let id = g.client(&h, peer)?;
    if !g.monitor.lock().unwrap().ready() {
        return Err(Code::SERVICE_UNAVAILABLE);
    }
    if header(&h, "x-kern") != "45" {
        return Err(Code::FORBIDDEN);
    }
    let mut a = g.access.lock().unwrap();
    let now = Instant::now();
    a.tickets.retain(|_, (_, end)| *end > now);
    if a.tickets.len() >= 1024 {
        return Err(Code::SERVICE_UNAVAILABLE);
    }
    if !a.permit(&id, 2.) {
        a.rejected += 1;
        return Err(Code::TOO_MANY_REQUESTS);
    }
    if let Some(key) = &g.password
        && !matches_key(header(&h, "authorization"), &format!("Bearer {key}"))
    {
        return Err(Code::UNAUTHORIZED);
    }
    let key = hex(24);
    a.tickets
        .insert(key.clone(), (id, now + Duration::from_secs(15)));
    Ok(key)
}
async fn upgrade(
    State(g): State<App>,
    ConnectInfo(peer): ConnectInfo<SocketAddr>,
    h: HeaderMap,
    ws: WebSocketUpgrade,
) -> Result<Response, Code> {
    let id = g.client(&h, peer)?;
    if !g.monitor.lock().unwrap().ready() {
        return Err(Code::SERVICE_UNAVAILABLE);
    }
    let slot = g
        .slots
        .clone()
        .try_acquire_owned()
        .map_err(|_| Code::SERVICE_UNAVAILABLE)?;
    let key = header(&h, "sec-websocket-protocol");
    let mut a = g.access.lock().unwrap();
    if !a.permit(&id, 3.)
        || !a
            .tickets
            .get(key)
            .is_some_and(|(client, end)| *client == id && *end > Instant::now())
    {
        a.rejected += 1;
        return Err(Code::FORBIDDEN);
    }
    a.tickets.remove(key);
    let player = if g.bridge.is_some() {
        id
    } else {
        String::new()
    };
    let bus = g.bus.clone();
    Ok(kern_multiplayer::upgrade(ws)
        .protocols([key.to_owned()])
        .on_upgrade(move |s| async move {
            let _slot = slot;
            session(s, bus, player).await
        }))
}
async fn health(State(g): State<App>, h: HeaderMap) -> Response {
    let public = g.render && g.session(&h).is_none();
    let rejected = g.access.lock().unwrap().rejected;
    let mut m = g.monitor.lock().unwrap();
    if m.db.execute_batch("SELECT id FROM races LIMIT 1").is_err() {
        m.failed = true
    }
    let ready = m.ready() && !g.bus.is_closed();
    let mut data = json!({"loginRequired":true});
    if !public {
        data = m.stats.clone();
        data["ready"] = ready.into();
        data["saved"] = m.saved.into();
        data["resumed"] = m.resumed.into();
        data["invalidInputs"] = m.invalid.into();
        data["rejected"] = rejected.into();
        if g.closed.is_some() {
            let (cpu, rss) = *g.metrics.lock().unwrap();
            data["cpu"] = cpu.into();
            data["rss"] = rss.into();
        }
    }
    (
        if ready {
            Code::OK
        } else {
            Code::SERVICE_UNAVAILABLE
        },
        Json(data),
    )
        .into_response()
}
async fn guard(State(g): State<App>, req: Request<Body>, next: Next) -> Response {
    if g.handle.connection_count() > 512 {
        return Code::SERVICE_UNAVAILABLE.into_response();
    }
    let path = req.uri().path();
    let gate = g.closed.is_some();
    let inspection =
        g.render && path == "/healthz" && matches!(req.method().as_str(), "GET" | "HEAD");
    let mut response = if g.bridge.is_some() && !matches!(path, "/party-ticket" | "/party-ws")
        || gate && !inspection && header(req.headers(), "host") != g.host
    {
        Code::FORBIDDEN.into_response()
    } else if gate
        && !inspection
        && path != "/test-login"
        && g.session(req.headers()).is_none()
        && !matches!(path, "/" | "/test")
    {
        Code::UNAUTHORIZED.into_response()
    } else {
        next.run(req).await
    };
    let h = response.headers_mut();
    for (name, value) in [
        ("x-frame-options", "DENY"),
        ("referrer-policy", "no-referrer"),
        ("x-content-type-options", "nosniff"),
        ("cache-control", "no-store"),
    ] {
        h.entry(name).or_insert(value.parse().unwrap());
    }
    response
}
async fn files(State(g): State<App>, req: Request<Body>) -> Result<Response, Code> {
    let path = req.uri().path();
    let closed = g.closed.is_some();
    if closed && (path == "/test" || path == "/" && g.session(req.headers()).is_none()) {
        return Ok(Html(include_str!("../dashboard.html")).into_response());
    }
    assets::send(path, header(req.headers(), "accept-encoding"), closed).await
}

async fn shutdown(g: App) {
    let ms = if env("APEX_MANAGED").is_some() {
        tokio::task::spawn_blocking(|| {
            let mut line = String::new();
            let _ = std::io::stdin().read_line(&mut line);
            line.trim().parse::<u64>().unwrap_or(0)
        })
        .await
        .unwrap()
    } else {
        #[cfg(unix)]
        {
            let mut term =
                tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate()).unwrap();
            tokio::select! {_=term.recv()=>{},_=tokio::signal::ctrl_c()=>{}}
        }
        #[cfg(not(unix))]
        tokio::signal::ctrl_c().await.unwrap();
        960000
    };
    g.monitor.lock().unwrap().draining = true;
    let _ = g.bus.send(Event::Drain).await;
    let end = Instant::now() + Duration::from_millis(ms);
    while Instant::now() < end
        && g.monitor.lock().unwrap().stats["active"]
            .as_u64()
            .unwrap_or(0)
            > 0
    {
        tokio::time::sleep(Duration::from_millis(100)).await
    }
}

pub async fn run() -> Result<(), Box<dyn std::error::Error>> {
    let render = env("RENDER").as_deref() == Some("true");
    let managed = env("APEX_MANAGED").is_some();
    let local_test = env::args().nth(1).as_deref() == Some("--closed");
    let host = if render {
        "0.0.0.0".to_owned()
    } else {
        env("KERN_HOST").unwrap_or("127.0.0.1".into())
    };
    let local = matches!(host.as_str(), "127.0.0.1" | "localhost");
    let port: u16 = if render {
        env("PORT").unwrap_or("10000".into())
    } else {
        env("KERN_PORT").unwrap_or(if local_test { "5347" } else { "5345" }.into())
    }
    .parse()?;
    if port == 0 && (!local || !managed) {
        return Err("invalid port".into());
    }
    let mut closed = env("KERN_CLOSED_ACCESS");
    if local_test {
        use std::io::Write;
        std::fs::create_dir_all(".local")?;
        let path = ".local/zugang.txt";
        if !Path::new(path).exists() {
            let mut options = std::fs::OpenOptions::new();
            #[cfg(unix)]
            std::os::unix::fs::OpenOptionsExt::mode(&mut options, 0o600);
            options
                .write(true)
                .create_new(true)
                .open(path)?
                .write_all(hex(24).as_bytes())?;
        }
        closed = Some(std::fs::read_to_string(path)?.trim().to_owned());
        println!("Testzugang in {path}");
    }
    if render && closed.is_none()
        || closed
            .as_ref()
            .is_some_and(|s| s.trim().chars().count() < 16)
    {
        return Err("KERN_CLOSED_ACCESS fehlt oder zu kurz".into());
    }
    let bridge = env("HOPRIFT_BRIDGE");
    if bridge.is_some() && !local {
        return Err("bridge requires loopback".into());
    }
    let file = env("KERN_DB").unwrap_or_else(|| {
        if local_test {
            ".local/results.sqlite"
        } else if local || render {
            ".local/racing.sqlite"
        } else {
            ""
        }
        .into()
    });
    if file.is_empty() || !local && file == ":memory:" {
        return Err("KERN_DB fehlt".into());
    }
    let file = Path::new(&file);
    if file != Path::new(":memory:") {
        let parent = std::path::absolute(file)?.parent().unwrap().to_path_buf();
        std::fs::create_dir_all(&parent)?;
        if let Ok(root) = Path::new("dist").canonicalize()
            && (parent.canonicalize()?.starts_with(&root)
                || file.canonicalize().is_ok_and(|p| p.starts_with(root)))
        {
            return Err("Datenbank im Webverzeichnis".into());
        }
    }
    let listener = std::net::TcpListener::bind((host.as_str(), port))?;
    listener.set_nonblocking(true)?;
    let port = listener.local_addr()?.port();
    let tls = !render && (env("KERN_CERT").is_some() || env("KERN_KEY").is_some());
    let scheme = if tls || render { "https" } else { "http" };
    let default = format!("{scheme}://{host}:{port}");
    let origin = env("KERN_ORIGIN")
        .or_else(|| {
            if render {
                env("RENDER_EXTERNAL_URL")
            } else if local {
                Some(default.clone())
            } else {
                None
            }
        })
        .ok_or("KERN_ORIGIN fehlt")?;
    let uri = origin.parse::<axum::http::Uri>()?;
    let authority = uri.authority().ok_or("invalid origin")?.as_str().to_owned();
    if authority.contains('@')
        || origin != format!("{scheme}://{authority}")
        || !tls && !render && (!local || origin != default)
    {
        return Err("invalid origin or missing TLS".into());
    }
    let config = if tls {
        // rustls selects the sole provider enabled in Cargo.toml.
        Some(
            axum_server::tls_rustls::RustlsConfig::from_pem_file(
                env::var("KERN_CERT")?,
                env::var("KERN_KEY")?,
            )
            .await?,
        )
    } else {
        None
    };
    let monitor = Arc::new(Mutex::new(Monitor {
        db: results::open(file)?,
        stats: json!({}),
        failed: false,
        draining: false,
        saved: 0,
        invalid: 0,
        resumed: 0,
        bridge: bridge.is_some(),
    }));
    let private = bridge.is_some() || closed.is_some();
    let grace = env("APEX_GRACE").unwrap_or("20000".into()).parse()?;
    let (bus, rx) = tokio::sync::mpsc::channel(512);
    let events = bus.clone();
    let (started, ready) = tokio::sync::oneshot::channel();
    let shared = monitor.clone();
    std::thread::spawn(move || super::lobby(events, rx, private, grace, shared, started));
    ready.await?;
    let g = Arc::new(Gateway {
        handle: axum_server::Handle::new(),
        bus: bus.clone(),
        monitor,
        origin: origin.clone(),
        host: authority,
        bridge,
        closed,
        password: if render { None } else { env("KERN_ACCESS") },
        secure: render || tls,
        render,
        cookie: format!("kern46_{}=", hex(6)),
        slots: Arc::new(Semaphore::new(128)),
        access: Mutex::default(),
        metrics: Mutex::default(),
    });
    let observe = g.bridge.is_some() && std::env::var("APEX_OPS").as_deref() == Ok("1");
    if observe {
        let state = g.clone();
        tokio::spawn(async move {
            let mut tick = tokio::time::interval(Duration::from_secs(10));
            tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
            loop {
                tick.tick().await;
                let stats = state.monitor.lock().unwrap().stats.clone();
                let (cpu, rss) = *state.metrics.lock().unwrap();
                let report = json!({"active":stats["active"],"clients":stats["clients"],"ping":stats["ping"],
                    "hz":stats["hz"],"disconnects":stats["disconnects"],"cpu":cpu,"rss":rss});
                println!("ops {report}");
            }
        });
    }
    if g.closed.is_some() || observe {
        let state = g.clone();
        std::thread::spawn(move || {
            use sysinfo::{ProcessesToUpdate, System};
            let pid = sysinfo::get_current_pid().unwrap();
            let mut sys = System::new();
            loop {
                sys.refresh_processes(ProcessesToUpdate::Some(&[pid]), true);
                if let Some(p) = sys.process(pid) {
                    *state.metrics.lock().unwrap() =
                        (p.cpu_usage().round() as u64, p.memory() / 1048576);
                }
                std::thread::sleep(Duration::from_secs(1));
            }
        });
    }
    tokio::spawn(async move {
        let mut timer = kern_multiplayer::interval(Duration::from_millis(20));
        loop {
            timer.tick().await;
            if bus.send(Event::Poll).await.is_err() {
                std::process::exit(1)
            }
        }
    });
    let app = Router::new()
        .route("/healthz", get(health))
        .route("/test-login", post(login))
        .route("/party-ticket", post(ticket))
        .route("/party-ws", get(upgrade))
        .fallback_service(get(files).with_state(g.clone()))
        .layer(middleware::from_fn_with_state(g.clone(), guard))
        .with_state(g.clone())
        .into_make_service_with_connect_info::<SocketAddr>();
    println!("ready {origin}");
    if let Some(config) = config {
        let mut server = axum_server::from_tcp_rustls(listener, config)?;
        server
            .http_builder()
            .http1()
            .timer(hyper_util::rt::TokioTimer::new())
            .header_read_timeout(Duration::from_secs(10));
        tokio::select! {
            result=server.handle(g.handle.clone()).serve(app)=>result?,
            _=shutdown(g.clone())=>{}
        }
    } else {
        let mut server = axum_server::from_tcp(listener)?;
        server
            .http_builder()
            .http1()
            .timer(hyper_util::rt::TokioTimer::new())
            .header_read_timeout(Duration::from_secs(10));
        tokio::select! {
            result=server.handle(g.handle.clone()).serve(app)=>result?,
            _=shutdown(g.clone())=>{}
        }
    }
    Ok(())
}
