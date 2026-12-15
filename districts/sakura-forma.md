# Sakura Hills

Die Zuordnung gilt für `districts/sakura.js`. Alle Modellnamen beginnen mit `Sakura `.

| Bereich | Modell | Verwendung |
| --- | --- | --- |
| Unterstadt und Markt | Merchant Hall | 127 eingeschossige Häuser, Breite und Tiefe an die Dachfläche angepasst |
| Tempel | Five Tier Pagoda | Ein vollständiges Modell auf dem Sockel bei (168, −466) |
| 70 zweigeschossige Hallen | Shrine Window, Lattice Screen, Pagoda Eaves | Je Geschoss zwei Fensterfronten, zwei Seitengitter und ein Dach |
| Teich | Spring Basin | Neun Becken einschließlich Steinen und Blüten, Wasserspiegel bei Modellhöhe 1,297 |
| Teich ohne Spring Basin | Pond Rock, Water Lily | Je 18 Einzelmodelle am prozeduralen Becken |
| Fischschwarm | Pond Koi | 18 bewegliche LODs mit gemeinsamer Geometrie, Modellmitte auf der bisherigen Bahn |
| Gegenüberliegendes Ufer | Tea Pavilion, Pavilion Lantern, Tea Bench | Drei offene Pavillons mit je einer Lampe und einer längs ausgerichteten Bank |

Die 198 Gebäudesockel und drei Pavillonfundamente gleichen die Geländehöhe aus. Die Wände und Holzleisten der zweigeschossigen Hallen bleiben variabel. Dafür gibt es kein passendes Komplettmodell. Insgesamt bleiben 481 prozedurale Bauteile von ursprünglich 4417.

Fehlende Komplettmodelle nutzen den bisherigen Aufbau mit verfügbaren Einzelteilen. Ohne Paket oder mit `forma=0` bleiben sämtliche ursprünglichen Formen einschließlich des instanzierten Fischschwarms erhalten. Die Platzprüfung, die Freiräume für Bahn und Straße sowie die Schwimmbewegung bleiben gleich.

## Prüfung

`node --test sakura-forma.test.js` prüft Stückzahlen, fehlende Becken und Dächer sowie Position und Ausrichtung aller Fische zu drei Zeitpunkten. Für den Sichtvergleich auf der Brücke `strecken.html?track=sakura&pause&m=970` mit und ohne `&forma=0` öffnen. Aus Fahrerhöhe sieht man die Hallen rechts der Strecke, die Brücke verdeckt die Fische.

Die gemeinsame Szene ergänzt unter anderem den Zug, die Tore und 48 fliegende Laternen mit drei Detailstufen. Die zerstörbare Shoji-Wand behält ihre einzelnen Felder. Beim Treffer zerfällt die Sakura Fruit Crate in die bisherigen Bruchstücke.
