# Dubai Sunset

Die Zuordnung gilt für den District in `districts/dubai.js`. Bei `forma=0` oder fehlendem Modell greifen für den ursprünglichen Bestand die bisherigen Bauteile. Die folgenden Ergänzungen werden ausschließlich aus dem Dubai-Paket geladen und entfallen ohne das jeweilige Modell.

| Ortsansicht | Forma-Modelle | Platzierung |
| --- | --- | --- |
| 55 m | Coast Party Yacht, Coast Twin Motorboat, Harbour Gull | Vier Boote im Startbecken und je fünf Möwen am Start und an der Hochstraße |
| 145 und 2.830 m | Sole Scooter Courier, Cairo Carpet Shop, Coast Cafe Set | Zwei Roller fahren zwischen Geschäften und Publikum. Stände säumen die Zielkurve. |
| 430 und 703 m | Coast Dancer Berry und Azure, Coast Festival Deck, Cairo Sunrise Balloon | Sechs Terrassen mit 36 Tänzern, drei Ballons und ein Propellerflugzeug |
| 650 m | Dubai Palm Jumeirah | Insel mit 16 Wedeln, Villen und Hotel bei X 598, Z −246 |
| 835 und 2.570 m | Cairo Visitors, Cairo Spectator, Cairo Vendor, Cairo Lantern, Cairo Clay Jars, Cairo Bunting | 46 feste Platzierungen und sieben animierte Zuschauer |
| 948 und 1.290 m | Rio Juice Kiosk, Rio Ticket Queue, Rio Bus Passenger | 17 Terrassen vor dem Einkaufszentrum und 14 Fahrgäste auf den Rolltreppen |
| 1.544 und 1.650 m | Dubai Passenger Jet, Dock Cargo Forklift, Dock Banded Freight | Drei Vorfelder mit einem geparkten Jet und zwei fahrenden Staplern |
| 2.060 und 2.170 m | Cairo Cafe, Rio Promenade Blossom Tree, Rio Flower Bed | Cafés, Taxistände und Gärten vor dem Museum |
| 2.220 m | Coast Day Sailer, Clara Regatta Buoy, Coast Water Jet | Vier Segler, fünf Bojen und 19 Fontänen in der Südbucht |
| 2.350 m | Dubai Museum of the Future | Eigene Insel bei X 195, Z 318 |
| 2.480 m | Cairo Dromedary, Cairo Rope Barrier | Neun Kamele zwischen Gewürzständen |
| 2.710 m | Dubai Frame | Die Durchfahrt liegt bei 2.805 m, die Pfeiler stehen je 34 m von der Mittellinie entfernt |

Die Ortsansicht öffnet sich über `strecken.html?track=dubai&m=650&view=4&pause&live`. Bei stehender Kamera laufen die Animationen weiter. „Weiter“ wechselt zur Fahrt auf Fahrerhöhe.

## Bestand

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
