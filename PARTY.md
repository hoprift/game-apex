# Apex Rush im Party-Modus

## Lokal spielen

Starte im Projektordner in zwei Terminals jeweils einen Prozess.

1. Mit `npm run party` läuft der Rust-Server auf 127.0.0.1, Port 8788.
2. Mit `npm run dev` startet das Spiel. Öffne die angezeigte Adresse im Browser.

Für zwei Geräte im gleichen vertrauenswürdigen WLAN ersetze den zweiten Befehl durch `npm run lan`. Das stellt den gebauten Spielclient im lokalen Netzwerk bereit. Öffne die von Vite angezeigte **Network-Adresse** auch auf dem Host-Gerät. So enthält der kopierte Link die erreichbare Netzwerkadresse. Der Vite-Proxy leitet nur den Party-WebSocket an Rust weiter. Diese Vorschau ist für lokale Tests gedacht.

Wähle in der Garage dein Auto und im Hauptmenü **Party**. Gib einen Namen ein und erstelle eine Party. Andere Fahrer können den Link öffnen oder den sechsstelligen Code eingeben. Der Host wählt Strecke und Runden. Der Stern markiert den Host. Wer zuerst beigetreten ist, übernimmt bei einem Ausstieg des Hosts.

Alle Fahrer einschließlich Host klicken auf **Bereit melden**. Ein erneuter Klick nimmt die Zusage zurück. Über den Autos siehst du, wer bereit ist. Sobald mindestens zwei Fahrer in der Party und alle bereit sind, kann der Host starten. Änderungen am Rennplan, der Strecke, der Rundenzahl oder den Kollisionen setzen alle Zusagen zurück. Ein Garagenbesuch setzt deine eigene Zusage zurück. Für jedes neue Rennen bestätigen alle erneut.

Der Ping in der Lobby und im Rennen zeigt die Hin- und Rücklaufzeit zum Party-Server in Millisekunden. Der Wert wird alle drei Sekunden aktualisiert.

Nach deinem Fotofinish kannst du den verbleibenden Fahrern live zusehen. Wechsle mit den Pfeiltasten links und rechts oder den Pfeilbuttons das Fahrzeug. Wenn der beobachtete Fahrer ankommt oder die Party verlässt, wechselt die Kamera automatisch. Nach dem letzten Zieleinlauf erscheint das Ergebnis. Bei Einzelrennen kannst du mit **Weiter zur Lobby** oder Esc schon während des Zuschauens zurück in dieselbe Party.

## Einzelrennen und Meisterschaft

Über **Meisterschaft planen** öffnet der Host die Moduswahl. Für eine **Meisterschaft** legt er 2 bis 10 Rennen in der gewünschten Reihenfolge fest. Pro Rennen sind 1 bis 3 Runden möglich. Strecken dürfen mehrfach vorkommen. Mit **Übernehmen** sehen alle den Plan. Bis zum ersten Start kann der Host ihn ändern.

Die Plätze 1 bis 6 bringen 10, 8, 6, 4, 2 und 1 Punkt. Zwischen den Rennen könnt ihr auf der Siegerehrung die **Rangliste** öffnen und euch mit **Bereit melden** für die nächste Strecke anmelden. Sobald alle bereit sind, startet der Host dort das nächste Rennen. Die **Einstellungen** sind in der Party und auf der Siegerehrung verfügbar.

Ab dem ersten Rennstart bis zum Ende des Finales ist der Beitritt per Link oder Code gesperrt. Das gilt auch zwischen den Rennen und für Fahrer, die die Party verlassen haben.

Nach dem letzten Rennen gewinnt die höchste Gesamtpunktzahl. Punktgleiche Spitzenreiter teilen sich den Sieg. **Neu starten** wiederholt den Plan mit null Punkten. Über **Endstand · Rennplan** kann der Host einen neuen Plan anlegen oder wieder Einzelrennen auswählen.

## Öffentliches Hosting

- Das Frontend wird aus dem Projektstamm mit `npm run build` gebaut. Auf Vercel ist das Ausgabeverzeichnis `dist`.
- Für die Linkvorschau nutzt der Build automatisch die Vercel-Produktionsdomain. Bei anderem Hosting oder eigener Domain vor dem Build `VITE_SITE_URL` auf die öffentliche HTTPS-Adresse des Spiels setzen.
- Das Backend benötigt einen durchgehend laufenden Prozess mit WebSocket-Unterstützung. Verwende den Ordner `backend` als Docker-Build-Kontext, z. B. auf Railway. Starte eine Instanz. Der Container berücksichtigt `PORT` und stellt `/health` bereit. Verwende HTTPS mit WebSocket-Unterstützung am öffentlichen Endpunkt.
- Setze im Frontend vor dem Build `VITE_PARTY_URL=wss://dein-server.example/party-ws` auf die tatsächliche öffentliche WebSocket-URL. Ohne diese Einstellung verwendet die App auf öffentlichen Hosts denselben Host und den Pfad `/party-ws`. Das erfordert dort einen eigenen WebSocket-Proxy.
- Vor öffentlichem Betrieb Zugriff und Verbindungsraten am Proxy begrenzen. Räume, Teilnehmer und Platzierungen liegen im Arbeitsspeicher. Ein Neustart beendet laufende Partys. Keine Konten, keine Wiederaufnahme laufender Rennen. Der Host kann Kollisionen vor dem Start ein- oder ausschalten. Der Server vergleicht die Fahrzeugpositionen und sendet beiden Fahrern die Auswirkungen eines Kontakts. Der Server prüft Plausibilität und entscheidet nach Eingang der Zielmeldung. Die Fahrphysik läuft im Browser.

## Entwicklung

Nach Änderungen an Streckenlängen `npm run tracks` ausführen und den Server neu bauen. Mit `npm test` die Fahrtests und mit `cargo test --manifest-path backend/Cargo.toml` die Party-Logik prüfen.
