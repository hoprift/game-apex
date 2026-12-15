# Neon Coast und Forma

Der District verwendet elf statische Modelle über `place` und einen bewegten
Modelltyp über `formaActor`. Die Zahlen gelten für das aktuelle Terrain und
die Abstandsprüfung in `districts/index.js`. Alle Namen beginnen mit `Coast `.

| Bereich | Modell und Anzahl |
| --- | --- |
| Hotelviertel | Mint Apartment Block × 102, Pearl Rotunda × 25 |
| Badeterrasse | Club Gallery × 1, Cabana × 7 |
| Promenade | Lap Pool × 5, Pool Lounger × 20, Promenade Parasol × 20 |
| Wassergarten | Water Jet × 20 |
| Lobby | Terrace Hotel × 11, Hotel Porte Cochere × 1 |
| Kiesweg | Service Shelter × 22, Club Locker × 22 |

Die Hochhäuser übernehmen die bisherigen Grundstücksmaße und Dachhöhen.
Die Galerie und die Cabanas stehen auf der vorhandenen Terrasse. Das
Komplettmodell `Coast Lagoon Club` enthält beide bereits und hat einen
verkürzten Sockel. Es würde die Einzelmodelle überlagern. Die fünf
Promenadensockel, 39 Verbindungsfelder des Wassergartens und 22 Fundamente
am Kiesweg bleiben ebenfalls prozedural.

Die Fontänen teilen sich je Detailstufe eine Geometrie. In Revision 1 liegen
nur die oberen Punkte des mittleren Strahls über 1,5 m. Ein Morph-Target
steuert dessen Höhe pro Fontäne mit der bisherigen Frequenz und Phase.
Außerhalb von 575 bis 1290 m sinkt der Strahl zur Düse. Becken und seitliche
Bögen bleiben statisch. Bei einer Modellrevision die Höhen erneut prüfen.

Fehlende Modelle aktivieren lokal die bisherigen Formen. `&forma=0` schaltet
die komplette Darstellung zurück. Streckenprofil, Reservierungen und
Kollisionen bleiben unverändert. Modelle aus gemeinsamen Modulen wie
Skyline, Tunnel, Boote und Breakables werden dort verwaltet.

## Gemeinsame Spielmodule

Zusätzlich verwendet Neon Coast zwölf Modelltypen aus dem Paket coast2.json. Die Skyline nutzt Coast Drum Hotel, Coast Triple Terrace, Coast Coral Fins und Coast Ribbon Apartments. Am Abzweig stehen Coast Bypass Hotel Bay und Coast Promenade Light. Dazu kommen Neon Coast Light Tower, Coast Day Sailer, Coast Jet Ski, Coast Twin Motorboat, Coast Party Yacht und Neon Coast Cooler. Die Boote behalten ihre Wasserbewegung und Kielwellen. Klappbrücke, Pfeiler, Träger und Aquariumtunnel verwenden Forma-Modelle. Die Fahrfläche der Sprungrampen folgt dem Streckenprofil.

## Prüfung

`node --test coast2-forma.test.js` prüft die Belegung, einen Teilausfall und
die Strahlspitzen aller Detailstufen gegen die alte Animation. Zum Vergleich
in `strecken.html?track=coast2&pause&m=935` eignen sich auch 955 m mit Blick
links, 1650 m und 2345 m aus Fahrerhöhe sowie 2100 m und 3340 m im Luftbild.
