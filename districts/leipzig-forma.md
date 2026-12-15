# Leipzig Stadtring mit Forma

Die Strecke platziert 105 statische Modelltypen über `place` und sieben bewegte über `formaActor`. Mit dem zentral verwalteten Verkehrskegel sind das 113 Typen im geprüften Paket. Wiederholungen statischer Modelle teilen sich die Instanzen pro Detailstufe. Bei fehlenden Einträgen bleibt die bisherige Geometrie des jeweiligen Objekts aktiv. Die Zufallsfolgen für nachfolgende Objekte bleiben erhalten.

| Datei | Zuordnungen | Bewusst erhalten |
| --- | --- | --- |
| leipzig.js | Sechs Rathaussegmente und Uhrturm, Gründerzeitblöcke, Markt, Linden, Laternen, Café, Besucher, parkende Autos, Tramgleise und Haltestellen, Bahnhofshallen, Messehallen und Eingänge, Doppel-M | Oberleitung, animierter Kupferbrunnen, winkende Arme und Regionalviadukt mit streckenabhängigen Pfeilerlücken |
| leipzig-centre.js | City-Hochhaus, Panorama, Oper, Gewandhaus, Paulinum, Hörsaaltrakt, Schilder, Mende-Becken mit Obelisk und Pferden, Caféausstattung, Bus, Blumenstände, Fahrradstation und Platzmöbel | Platzbelag, Fahnen, Wasserbögen, Spritzer und einzelne Texttafeln |
| leipzig-streets.js | Passage mit Portal, Läden, Leuchten und Kronleuchtern, Arkadenhäuser, Markisen, Girlanden, Zebrastreifen und Messeportale | Transparentes Glasgewölbe folgt dem Anstieg und der Kurve |
| leipzig-monument.js | Denkmal mit Bronzeportal, Michael-Relief, Figurengruppen, Stufen und Sphinxe, Beckenrand, Gartenanlagen, Hallen, Besucher und Boulevardmöbel | Spiegelung, Seidenfahnen und Tauben bleiben animiert |
| leipzig-bridges.js | Auflager, rotes Geländer mit Längsneigung, Sprungdeck, Trambrücke, Speicher, Anleger, Lastkähne und Banner | Durchgehende Fahrbahnunterseiten, Ufer, variabel breite Stützen und Wasser |
| leipzig-park.js | Eingang, Baumgruppen, Beete, Bänke, Lampen, Brückenabschlüsse, Segler, Bojen, Bootshaus, Stege, Kanus, Festzelte, Wimpel, Pavillon, Orgel und Lautsprecher | Brückenbögen, Ufer, Riesenrad mit waagerechten Gondeln, Radfahrer mit Pedalbewegung, Ruderer und Kielwasser |
| leipzig-arena.js | Spielfeld, Eckfahnen, Spielertunnel und Flutlichtmasten | Elliptische Tribünen und Dächer mit Durchfahrten, Vereinsbeschriftung, Kartenwelle und Konfetti |
| leipzig-light.js | Hauptgebäude und Bäume erhalten vereinfachte Schattenumrisse vor dem ersten Kamera-Update | Die Schattenmaske wird einmalig erzeugt und benötigt keine zusätzlichen Szenenobjekte |

Einzelteile wie Dachspitzen, Gauben, Fensterrosen, Wächter oder Flutlichtbänke sind bereits in den jeweiligen Gesamtmodellen enthalten. Die vereinfachten Fernstufen zeigen weniger Fassadendetails, besonders bei Fenstern und der Denkmalkrone.

## Bewegung und Prüfung

Die sieben bewegten Typen sind `Leipzig Articulated Tram`, `Leipzig Regional Coach`, `Elster Passenger Launch`, `Elster Racing Four`, `Clara Lake Double`, `Clara Festival Balloon` und `Park Brass Trumpet`. Position und Ausrichtung folgen der vorhandenen Rennzeit. Streckenführung, Kollisionen und zerstörbare Objekte liegen außerhalb dieser Module.

Für den Sichtvergleich in `strecken.html?track=leipzig&pause&m=1330` den Parameter `&forma=0` ergänzen. Gleiche Blickachsen bei 0, 307, 1330, 1950, 2245 und 3695 Metern vergleichen. Der zentrale Test läuft mit `node --test --test-name-pattern=leipzig forma-districts.test.js`.
