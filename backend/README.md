# Racing auf Render

Der Web Service startet aus dem Repository-Stamm. Die Root Directory bleibt leer. Branch ist `main`.

| Einstellung | Wert |
| --- | --- |
| Runtime | Rust |
| Build Command | `npm ci && npm run build:render` |
| Start Command | `./backend/target/release/apex-party` |
| Health Check Path | `/healthz` |
| NODE_VERSION | `24` |

Vite baut das Spiel in `dist`. Danach baut `cargo build --release --locked --manifest-path backend/Cargo.toml` den Server. Cargo bündelt die gemeinsamen Spielregeln mit Node.js und bettet sie für QuickJS ein. Der laufende Rust-Prozess bedient HTTP, Login, Tickets, SQLite und WebSockets selbst.

## Konfiguration

- `KERN_CLOSED_ACCESS` als Secret mit mindestens 16 Zeichen setzen. Render stellt `RENDER=true`, `PORT` und `RENDER_EXTERNAL_URL` bereit. Der Prozess bindet an `0.0.0.0` und übernimmt den Port.
- Bei eigener Domain `KERN_ORIGIN` auf die exakte öffentliche HTTPS-Adresse ohne abschließenden Schrägstrich setzen. Render übernimmt TLS.
- Eine Instanz verwenden. Räume und Sitzungen liegen im Arbeitsspeicher. SQLite schreibt standardmäßig nach `.local/racing.sqlite`. Für dauerhafte Ergebnisse `KERN_DB` auf eine Datei auf einem persistenten Datenträger setzen.
- Das Spiel liegt unter `/`, das Dashboard unter `/test`. Der öffentliche Healthcheck liefert vor der Anmeldung nur Status und Anmeldehinweis.

## Lokal prüfen

Im Repository-Stamm mit Node.js 24+, aktuellem Rust und C-Compiler ausführen.

```sh
npm ci
npm run build:render
node backend/smoke.mjs
npm run test:party
```

Der Smoke-Test startet das Release-Binary im Render-Modus auf Port 10888 mit temporärer Datenbank und zufälligem Passwort. Er prüft Anmeldung, Spielauslieferung, WebSockets und einen Rennstart mit zwei Fahrern. Für den lokalen Spielbetrieb startet `npm run party` den Server über Cargo auf Port 5345.
