use rusqlite::{Connection, params};
use serde_json::{Value, json};
use std::path::Path;

pub fn open(file: &Path) -> rusqlite::Result<Connection> {
    let db = Connection::open(file)?;
    db.execute_batch(
        "PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS races (
 id TEXT PRIMARY KEY, finished INTEGER NOT NULL, track TEXT NOT NULL,
 laps INTEGER NOT NULL, action INTEGER NOT NULL, results TEXT NOT NULL
 ) STRICT;",
    )?;
    Ok(db)
}

pub fn save(db: &Connection, r: &Value) -> rusqlite::Result<usize> {
    let rows: Vec<_> = r["players"]
        .as_array()
        .unwrap()
        .iter()
        .map(|p| {
            let points =
                p["points"].as_i64().unwrap_or_default() + p["earned"].as_i64().unwrap_or_default();
            json!({
                "id": p["id"], "place": p["place"], "time": p["time"],
                "earned": p["earned"], "points": points
            })
        })
        .collect();
    db.execute(
        "INSERT INTO races VALUES(?,unixepoch(),?,?,?,?) ON CONFLICT(id) DO NOTHING",
        params![
            r["run"].as_str(),
            r["track"].as_str(),
            r["laps"].as_i64(),
            r["action"].as_bool().unwrap_or(false),
            json!(rows).to_string()
        ],
    )
}
#[test]
fn durable_results() {
    let file = std::env::temp_dir().join(format!("apex-{}.sqlite", rand::random::<u128>()));
    let race = json!({"run":"a","track":"alpine","laps":1,"action":false,"players":[{"id":1,"place":1,"time":60,"earned":10,"points":8,"name":"Test"}]});
    assert_eq!(save(&open(&file).unwrap(), &race).unwrap(), 1);
    let db = open(&file).unwrap();
    assert_eq!(save(&db, &race).unwrap(), 0);
    let rows: String = db
        .query_row("SELECT results FROM races", [], |row| row.get(0))
        .unwrap();
    assert_eq!(
        serde_json::from_str::<Value>(&rows).unwrap(),
        json!([{"id":1,"place":1,"time":60,"earned":10,"points":18}])
    );
    drop(db);
    std::fs::remove_file(file).unwrap();
}
