# Red Mesa mit Forma

## Zuordnung

Die 22 Modelltypen sind in forma-sync/mesa.json mit ID und Revision hinterlegt.

| Bereich | Modelle |
| --- | --- |
| Bergwerk und Siedlung | Mesa Miners Cottage, Mesa Rain Drum, Copper Mine Headframe, Copper Mine Cage, Mesa Ore Silo, Mesa Unloading Shelter, Mesa Rail Gantry, Mesa Ore Bunker |
| Gelände und Straßenrand | Mesa Flowering Cactus, Mesa Red Scree, Mesa Sandstone Hoodoo, Red Mesa Table Butte, Mesa Layered Bluff |
| Brücke und Mine | Mesa Rope Bridge Beacon, Mesa Canyon Bridge Bluff, Mesa Ore Trolley |
| Bahn | Mesa Highline Lead Car, Mesa Highline Freight Van, Mesa Diesel Engine, Mesa Boxcar |
| Bewegliche und zerstörbare Objekte | Mesa Tumbleweed, Mesa Barrel |

Die Bergwerkssiedlung nutzt die bisherigen Höhenproben und Sockel. Zwei Förderkörbe folgen dem bisherigen Hub. Die Seillänge ergibt sich aus der Position des Korbs. Die Wagen folgen den vorhandenen Zügen. Das Signal bleibt dynamisch. Beim Treffer zerfällt das Fass in die bisherigen Bruchstücke.

Kurvenabhängige Träger, die einzeln aufklappenden Bretter, Pferde und Vögel bleiben prozedural. Einzelne Beschläge und Anbauten sind schon in den Gesamtmodellen enthalten. Das Paket enthält die 22 verwendeten Modelltypen.

## Prüfung

In strecken.html?track=mesa&m=1105&pause sind die Verladung und beide Fahrwege sichtbar. Bei 1160 m lässt sich die Durchfahrt mit &forma=0 vergleichen. Bei 2790 m beginnt der Abschnitt mit dem Förderturm. Der gemeinsame Test in forma-districts.test.js prüft die Welt mit dem lokalen Paket, den Hub beider Körbe und die zerstörbaren Fässer.
