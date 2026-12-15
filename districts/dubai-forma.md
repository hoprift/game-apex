# Dubai Sunset

Die Zuordnung gilt für den District in `districts/dubai.js`. Die Streckenpunkte, Geländeabfragen, Reservierungen und Fahrbewegungen bleiben erhalten. Bei `forma=0` oder fehlendem Modell greifen die ursprünglichen Bauteile pro Modellgruppe.

| Bereich | Forma-Modell | Anzahl | Einpassung |
| --- | --- | ---: | --- |
| Ufer | Creek Courtyard Villa | 56 | Hof zur lokalen +X-Seite, Höhe inklusive Windturm |
| Skyline | Dubai Office Crown | 119 | Gesamthöhe wie zuvor, vier Farbtöne. Alle Modelle tragen eine Antenne |
| Inselbahnhof bei 413 m | Creek Island Platform | 6 | Je drei 23-m-Segmente, Goldkante zum Gleis, Bahnsteigmitte bei 11 m Höhe |
| Creek | Dubai Creek Ferry | 1 | Drei LODs im bewegten Gruppenrahmen, Länge 12 m entlang X, Kiel bei −0,65 m |
| Boulevard | Dubai Boulevard Shade | 20 | Dachfelder im 4-m-Raster, eigene Stützen je Feld |
| Flughafen | Dubai Arrivals Concourse | 12 | Glasfront zur Strecke, 8-m-Raster |
| Flughafen | Dubai Boarding Bridge | 4 | Fuß auf der Vorfeldseite |
| Startbahn | Dubai Runway Bent | 11 | Beide Randlichter auf Fahrbahnniveau |
| Markt | Dune Souk Canvas Roof und Dune Souk Spice Counter | je 13 | Getrenntes Dach über der Spur und Theke am Rand |

Die 207 verbleibenden Grundkörper sind 175 Geländeplatten, die Inselbasis mit sechs verlängerten Bahnsteigstützen, zwölf Terminalfundamente und 13 Marktstützen. Pool und Windfänger, Glasfeld und Randlichter sind bereits in den jeweiligen Gesamtmodellen enthalten. Der kompakte Dune Souk Stand würde die Theke in die Fahrspur verschieben.

Der Einzeltest `node --test dubai-forma.test.js` prüft Stückzahlen, Ausfall einzelner Modellgruppen, Abmessungen und Bewegung der Fähre. Für den Sichtvergleich eignet sich `strecken.html?track=dubai&m=808&pause` mit und ohne `&forma=0`.

Die gemeinsame Szene ergänzt unter anderem Palmen, Hochhäuser und den fliegenden Dubai Passenger Jet. Beim Treffer zerfällt der Dubai Case in die bisherigen Bruchstücke.
