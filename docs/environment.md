# Apex Rush · Umgebungen

Die Messung in diesem Bericht entstand vor der geometrischen Überarbeitung.
Der [Modellvergleich](../progress/props/index.html) zeigt die folgenden
Forma-Revisionen bei gleichbleibendem Umgebungsprofil.

Die 21 Strecken verwenden sieben Lichtprofile aus Forma. Die Zuordnung in
`race-environment.js` liest jeweils `environment.style` aus dem synchronisierten
`lights.json`. KERN 0.38 löst das Profil beim Strecken- und Qualitätswechsel auf.

| Profil | Strecken |
| --- | --- |
| riviera | Monte Sole, Dubai, Santorini, Medieval |
| lagoon | Neon Coast, Hawaii, Pirate, Jungle, Atlantis |
| sunset | Rio, Lava |
| glacier | Alpine, Moon |
| neon | Vegas, Port |
| desert | Mesa, Savanna, Cairo |
| daylight | Leipzig, Sakura, Factory |

## Umfang

Die sieben Einträge in `forma.config.json` sind reine Umgebungsprofile auf Revision 2.
Das Spiel lädt davon nur die Lichtdaten. Der Standardboden der leeren Forma-Welten
wird weder gezeichnet noch als Collider verwendet. Die Strecken selbst und ihre
Platzierungen sind weiterhin im alten Racing-Format. Die Messwerte aus
`world_performance` beschreiben deshalb nur die Profilpakete.

Die Forma-Modelle der Strecke erhalten über ihre vorhandenen Materialien eine
Abdunklung am Fuß oder eine Windanimation mit Helligkeitsverlauf.
High und Ultra nutzen zusätzliche Schatten der nahen starren Modelle und einen
gemeinsamen Renderdurchgang für Kontaktverschattung, Bloom, Nitro und Farbkorrektur.
Medium begrenzt den Schattenradius auf 19 m. Die generischen Wasserflächen verwenden
die vorhandene Streckenfarbe, Profilfarben, Blickwinkel und bewegte Glanzlichter.
Die eigenständigen Fluss-Shader bleiben erhalten. Die Wasserflächen besitzen keine
Tiefenkarte wie die Lagune in Castaway.

Die Modellpakete in `forma-sync` behalten ihren bisherigen Revisionsstand.
`progress/environment/models.csv` zählt alle drei Detailstufen einschließlich
beweglicher Teilgruppen. Die Datenprüfung ersetzt keine Einzelabnahme in Forma.
Die Überarbeitung der Modellgeometrien, ihre Prüfung im Studio und der Umstieg
von den bisherigen Streckenpaketen auf vollständige Forma-Welten stehen aus.

## Reproduktion

Im Forma-Verzeichnis nutzt die Bridge das separate Register
`progress/racing-environment/projects.json` über `FORMA_PROJECTS`. Die sieben
JSON-Protokolle daneben dokumentieren Messung, Diff und Sync. Die globale
Projektauswahl bleibt unverändert. `sync.mts` dient der Ersteinrichtung.

Die Ausgangsbilder stammen aus Racing bei `9c9b3f6`. Für eine erneute Messung
dort auch das Prüfskript aus dem neuen Stand bereitstellen. Im jeweiligen
Racing-Verzeichnis mit installierten Abhängigkeiten ausführen.

```sh
node tools/environment-check.mjs before sole rio alpine dubai
```

Auf dem neuen Stand die vorhandenen Vorher-Dateien beibehalten und ausführen.

```sh
node tools/environment-check.mjs after sole rio alpine dubai
node tools/environment-check.mjs high sole dubai
node tools/environment-models.mjs
node tools/environment-report.mjs
```

Der Bericht liegt in [progress/environment/index.html](../progress/environment/index.html).
Der Browser läuft mit SwiftShader und 960 × 540 Pixeln. Ein synchroner Pixelabruf
wartet auf die Grafikausgabe. Pro Strecke werden vier Bilder zum Aufwärmen
verworfen und elf gemessen. Der Test setzt Zeit, Geschwindigkeit und Strecke des
Fahrers fest. Die Simulation der Gegner und die Kamera können zwischen Läufen
abweichen. Die Werte sind keine Hardware-FPS.

## Streckenprüfung im Browser

`node tools/environment-check.mjs smoke sole` startet ein lokales Rennen und
wechselt dann alle 21 Strecken im selben Browserkontext. Die Prüfung überspringt
das Intro und rendert ein Bild bei 640 × 360 Pixeln. Port nutzt Ultra, die
übrigen Strecken Low. Die Dateien in `progress/environment/smoke` enthalten
die gemeldeten WebGL-Fehlercodes, Dreieckszahlen und eine Stichprobe der sichtbaren
Instanzen aus dem jeweiligen Streckenpaket. Diese Liste enthält keine verschachtelten
Rig-Komponenten und keine Modelle aus dem gemeinsam genutzten Paket.
