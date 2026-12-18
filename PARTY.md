# Apex Rush im Party-Modus

## Lokal spielen

Mit Node.js ab Version 24, aktuellem Rust, Cargo und C-Compiler im Projektordner `npm ci`, `npm run build` und `npm run party` ausführen. [Spiel und Server](http://127.0.0.1:5345/) sind über denselben Port erreichbar. Das HTTP-Gateway startet den Rust-Prozess `apex-party` auf einem privaten Loopback-Port. Für die Entwicklung funktioniert zusätzlich `npm run dev` auf Port 5173 mit einem Proxy für Tickets und WebSockets.

Für den geschlossenen Test nach dem Build `npm run party:closed` starten. [Geschlossenes Spiel](http://127.0.0.1:5347/) und [Dashboard](http://127.0.0.1:5347/test) nutzen das Passwort aus `.local/zugang.txt`. Hier ist der vollständige Einladungslink erforderlich. Den Link in einem weiteren Browserprofil auf demselben Rechner öffnen. Räume und Sitzungen enden beim Serverneustart.

Wähle in der Garage dein Auto und im Hauptmenü **Party**. Gib einen Namen ein und erstelle eine Party. Im normalen Modus können andere Fahrer den Link öffnen oder den sechsstelligen Code eingeben. Der Host wählt Strecke und Runden. Der Stern markiert den Host. Wer zuerst beigetreten ist, übernimmt bei einem Ausstieg des Hosts.

Alle Fahrer einschließlich Host klicken auf **Bereit melden**. Ein erneuter Klick nimmt die Zusage zurück. Über den Autos siehst du, wer bereit ist. Sobald mindestens zwei Fahrer in der Party und alle bereit sind, kann der Host starten. Änderungen am Rennplan, der Strecke, der Rundenzahl oder den Kollisionen setzen alle Zusagen zurück. Ein Garagenbesuch setzt deine eigene Zusage zurück. Für jedes neue Rennen bestätigen alle erneut.

Der Ping in der Lobby und im Rennen zeigt die Hin- und Rücklaufzeit zum Party-Server in Millisekunden. Der Wert wird alle drei Sekunden aktualisiert.

Nach deinem Fotofinish kannst du den verbleibenden Fahrern live zusehen. Wechsle mit den Pfeiltasten links und rechts oder den Pfeilbuttons das Fahrzeug. Wenn der beobachtete Fahrer ankommt oder die Party verlässt, wechselt die Kamera automatisch. Nach dem letzten Zieleinlauf erscheint das Ergebnis. Bei Einzelrennen kannst du mit **Weiter zur Lobby** oder Esc schon während des Zuschauens zurück in dieselbe Party.

## Einzelrennen und Meisterschaft

Über **Meisterschaft planen** öffnet der Host die Moduswahl. Für eine **Meisterschaft** legt er 2 bis 10 Rennen in der gewünschten Reihenfolge fest. Pro Rennen sind 1 bis 3 Runden möglich. Strecken dürfen mehrfach vorkommen. Mit **Übernehmen** sehen alle den Plan. Bis zum ersten Start kann der Host ihn ändern.

Die Plätze 1 bis 6 bringen 10, 8, 6, 4, 2 und 1 Punkt. Zwischen den Rennen könnt ihr auf der Siegerehrung die **Rangliste** öffnen und euch mit **Bereit melden** für die nächste Strecke anmelden. Sobald alle bereit sind, startet der Host dort das nächste Rennen. Die **Einstellungen** sind in der Party und auf der Siegerehrung verfügbar.

Ab dem ersten Rennstart bis zum Ende des Finales ist der Beitritt per Link oder Code gesperrt. Das gilt auch zwischen den Rennen und für Fahrer, die die Party verlassen haben.

Nach dem letzten Rennen gewinnt die höchste Gesamtpunktzahl. Punktgleiche Spitzenreiter teilen sich den Sieg. **Neu starten** wiederholt den Plan mit null Punkten. Über **Endstand · Rennplan** kann der Host einen neuen Plan anlegen oder wieder Einzelrennen auswählen.

## Betrieb

Für den geschlossenen Docker-Test auf Render gilt die [Anleitung im Backend-Ordner](backend/README.md). Die folgenden Angaben beziehen sich auf den direkten Serverbetrieb.

Kern berechnet die Rennen mit 120 Hz. Der Browser schickt Eingaben. Der Server bestätigt sie mit Zuständen bei regulär 20 Hz. Nach einem Verbindungsabbruch kann derselbe Tab seinen Platz 20 Sekunden lang wieder übernehmen. Gewertete Ergebnisse stehen in `.local/racing.sqlite`, im geschlossenen Test in `.local/results.sqlite`.

Der Standardstart bindet an Loopback. Host, Port und Origin sind über KERN_HOST, KERN_PORT und KERN_ORIGIN einstellbar. Für andere Bindungen sind HTTPS mit KERN_CERT und KERN_KEY und eine persistente Datei KERN_DB nötig. KERN_ACCESS schützt den Beitritt im normalen Modus. Spiel, POST /party-ticket und /party-ws verwenden dieselbe Origin. GET /healthz meldet die Bereitschaft. SIGINT und SIGTERM lassen laufende Rennen bis zu 16 Minuten auslaufen.
