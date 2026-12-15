# Red Mesa mit Forma

## Zuordnung

Das Paket `forma-sync/mesa.json` enthält 41 Modelltypen mit ID und Revision.

## Westernstadt und Schluchten

Zwischen 998 und 1065 m stehen Copper Saloon, Frontier Bank, Sheriff Office,
General Store, Post House und Sunset Hotel mit Anbindebalken und Wasserturm.
Die Pferde und Fässer verwenden bestehende Forma-Modelle. Die zwei großen
Schluchten bei 325–585 und 1600–1930 m kombinieren das Höhenfeld mit den
Forma-Modellen Painted Escarpment und Split Rock. Die zehn neuen Modelle
stehen in Formas `library/Racing-Red-Mesa-Frontier.md` mit ID und Detailstufen.

Die [Ortsansicht des Saloons](../strecken.html?track=mesa&m=1022&view=4&pause)
und die Kameras bei 365 und 1720 m zeigen die neuen Abschnitte.

## Bestehende Modelle

| Bereich | Modelle |
| --- | --- |
| Bergwerk und Siedlung | Mesa Miners Cottage, Mesa Rain Drum, Copper Mine Headframe, Copper Mine Cage, Mesa Ore Silo, Mesa Unloading Shelter, Mesa Rail Gantry, Mesa Ore Bunker |
| Gelände und Straßenrand | Mesa Flowering Cactus, Mesa Red Scree, Mesa Sandstone Hoodoo, Red Mesa Table Butte, Mesa Layered Bluff |
| Brücke und Mine | Mesa Rope Bridge Beacon, Mesa Canyon Bridge Bluff, Mesa Ore Trolley |
| Bahn | Mesa Highline Lead Car, Mesa Highline Freight Van, Mesa Diesel Engine, Mesa Boxcar |
| Bewegliche und zerstörbare Objekte | Mesa Tumbleweed, Mesa Barrel |

Die Bergwerkssiedlung nutzt die bisherigen Höhenproben und Sockel. Zwei Förderkörbe folgen dem bisherigen Hub. Die Seillänge ergibt sich aus der Position des Korbs. Die Wagen folgen den vorhandenen Zügen. Das Signal bleibt dynamisch. Beim Treffer zerfällt das Fass in die bisherigen Bruchstücke.

Die Kurve bestimmt die Position der Träger und Einzelbretter. Pferde, Geier, Klappbretter, Träger und der zerbrechliche Zaun kommen aus Forma.

## Prüfung

In strecken.html?track=mesa&m=1105&pause sind die Verladung und beide Fahrwege sichtbar. Bei 1160 m lässt sich die Durchfahrt mit &forma=0 vergleichen. Bei 2790 m beginnt der Abschnitt mit dem Förderturm. Der gemeinsame Test in forma-districts.test.js prüft die Welt mit dem lokalen Paket, den Hub beider Körbe und die zerstörbaren Fässer.
