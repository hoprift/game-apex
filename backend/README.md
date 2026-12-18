# Geschlossener Racing-Test auf Render

Der Docker-Service verwendet weiterhin Root Directory `backend`, Dockerfile Path `Dockerfile` und Docker Build Context Directory `.` (jeweils nach dem angezeigten Präfix). Docker Command leer lassen, damit der Container `apex-party` startet. Der Health Check Path ist `/healthz`.

## Rust-Spielserver

`npm run build:party` im Racing-Ordner bündelt die Spielregeln und baut `apex-party`. Die Befehle `npm run party`, `npm run party:closed` und `npm run test:party` führen diesen Schritt automatisch aus. Voraussetzung sind Node.js 24+, ein aktuelles Rust und ein C-Compiler für QuickJS.

Rust und Axum bedienen HTTP, TLS, Login, Tickets, SQLite und WebSockets direkt im Prozess `apex-party`. Beim Build erzeugt Node.js die Browserdateien und die beiden Bundles für QuickJS. Das Laufzeitimage enthält das Rust-Binary und `dist`. Für lokale Hoprift-Integration und Tests startet `server/online.mjs` das Binary und reicht Ergebnisereignisse weiter. Der Prozessstarter öffnet keine Ports.

Den Render-Modus lokal mit `npm run build:party`, `npx vite build` und `node backend/smoke.mjs --native` testen.

Nach dem Build vergleicht `cargo test --locked --manifest-path backend/Cargo.toml` zwei Fahrzeuge über 240 Ticks mit der WASM-Referenz. Bei Änderungen an den Spielregeln das Bundle vor dem Vergleich neu bauen. Docker bezieht die Rust-Quellen und die Adapter direkt aus diesem Ordner und die gemeinsamen Spielquellen aus dem Archiv.

## Vor dem ersten Start

- Unter **Environment** das Secret `KERN_CLOSED_ACCESS` mit einem zufällig generierten Passwort von mindestens 16 Zeichen setzen. Kein Passwort ins Git schreiben. Ohne Secret bricht der Render-Start ab.
- Die automatisch bereitgestellten Werte `RENDER=true`, `PORT` und `RENDER_EXTERNAL_URL` steuern den HTTP-Listener hinter Renders TLS-Proxy. Bei eigener Domain `KERN_ORIGIN` auf die exakte öffentliche HTTPS-Adresse ohne abschließenden Schrägstrich setzen. Nur diese eine Origin für Spiel und Party verwenden. Keine lokalen Zertifikate im Container.
- Eine Instanz verwenden. Räume und Sitzungen liegen im Arbeitsspeicher. SQLite schreibt standardmäßig nach `/app/.local/racing.sqlite`. Ohne persistentes Volume können Ergebnisse bei Neustart oder Austausch verloren gehen. Für dauerhafte Ergebnisse `KERN_DB` auf einen für den Containerbenutzer mit UID 1000 beschreibbaren Pfad eines persistenten Datenträgers setzen.
- Das Spiel liegt unter `/`, das Dashboard unter `/test`. Beide benötigen eine Anmeldung. Der externe Healthcheck erhält nur den HTTP-Status und einen Anmeldehinweis. Spiel, Einladungen und Messwerte bleiben geschützt.

## Paket aktualisieren und testen

Render kann bei diesem Root Directory nicht auf das Elternverzeichnis zugreifen. Das eingecheckte Archiv enthält die ausgewählten Build-Quellen einschließlich des lokalen SDK. Die Docker-Installation verwendet den npm-Lockfile. Generierte Builds, Datenbanken und Zugangsdaten gehören nicht ins Archiv.

Im Racing-Hauptverzeichnis neue Quelldateien zuerst mit Git erfassen. Bei neuen Dateitypen oder Ordnern die Auswahl in `backend/pack.mjs` prüfen. Vor jedem Release die folgenden Befehle ausführen und die aktualisierten Dateien `backend/racing.tar.gz` und `backend/build.json` gemeinsam mit den Quellen committen.

```sh
npm run render:pack
npm run render:check
docker build -t racing-kern:phase53 backend
node backend/smoke.mjs
```

Der lokale Test verwendet einen zufälligen Loopback-Port, ein temporäres Passwort und zwei getrennte Sitzungen. Er prüft die HTTP-Seite hinter dem Proxy einschließlich WebSocket und Rennstart. Er führt kein Deployment durch. Die reale Render-Domain, TLS und die Verbindung über externe Netze sind separat zu prüfen.
