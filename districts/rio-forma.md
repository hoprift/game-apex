# Rio de Janeiro mit Forma

Im geprüften Paket verwendet der Streckenaufbau 69 Modelle plus die zerstörbare Obstkiste. Die
statischen Objekte gehen über `place` in die gemeinsamen Instanzgruppen.
Fehlt ein Modell, übernimmt seine bisherige Geometrie. Mit `?track=rio&forma=0`
bleibt die gesamte Strecke prozedural. Die separaten Modellvorschauen
benötigen weiterhin kein Paket.

## Zuordnung

Die folgenden Kurznamen lassen das gemeinsame Präfix „Rio “ weg.
Andere Modellnamen sind vollständig angegeben.

| Bereich | Modelle und Einbau |
| --- | --- |
| Küste | Coconut Palm, Copacabana Parasol, Copacabana Beach Towel, Copacabana Wave Paving, Guanabara Twin Sail, Urca Cable Station. Die beiden Sugarloaf Gondola hängen jeweils 5,13 m unter dem bewegten Aufhängepunkt. |
| Skyline | Panorama Spire, Deco Palace, Twin Link, Hanging Gardens, Coral Fins, Brick Lofts und Sail Tower übernehmen die Höhen der acht vorhandenen Bauprofile mit Ausnahme des variablen Varanda-Hauses. Dort ersetzen Varanda Bay die einzelnen Balkonfelder. |
| Hangviertel | Favela Hillside House für zwei Geschosse, sonst Canopy Door, Favela Roof Cistern, Favela Laundry und Festival Line an modularen Häusern. Hillside Steps ersetzt fünf Stufen nur bei passender Steigung und freien Einzelpositionen. |
| Stadt | Side Street Block außerhalb der Kreuzungen, Festival Cantilever, Juice Kiosk, Beach Table, Beach Chair, Promenade Bench, Shrub Pot, Flower Bed, Banner Lamp, Bus Stop, Bus Passenger, Promenade Blossom Tree, Taxi Bay und Taxi. Acht fahrende Taxis teilen sich die Geometrie. |
| Wahrzeichen und Plätze | Corcovado Cristo, Open Arena, Stadium Ticket Gate, Ticket Queue, Stadium Hedge Planter, Arena Brazil Flag, Arena Grove Tree, Lookout Rock Portal, Lookout Floral Hedge, Arena Golden Football, Arena Fan Palm, Arena Shade Canopy und Arena Blue Bleachers. Das Stadion ist in der Tiefe auf das vorhandene Oval skaliert. |
| Futsal | Futsal Court, Futsal Goal, Futsal Boundary Wall und Match Ball. Der Ball dreht sich um seine Mitte und folgt den bisherigen Pässen. |
| Wald und Fluss | Golden Ipe, Flamboyant, Quaresmeira, Heliconia, Channel Boulder, Channel Bloom Shrub, Tijuca Liana Tree, Tijuca Moss Rocks, Tijuca Bridge Deck und Tijuca Abutment. Die Brücke liegt unter der vorhandenen Fahrbahn. |
| Flug und Karneval | Blue Gold Macaw nutzt die vier Flügelposen der blau-gelben Variante mit einer gemeinsamen Geometrie. Samba Parade Bleachers und Samba Lantern Strand stehen an der Strecke. Sol Parade Float, Arara Parade Float, Bateria Drummer und Passista verwenden pro Typ und Detailstufe eine Instanzgruppe. |

## Ausnahmen

- Die Gesamtmodelle belegen bereits die Positionen von Glass Lobby Plinth, Glass Skybridge, Rooftop Pergola, Grandstand Section, Stadium Pitch, Shelter Poster, Parade Chassis, Samba Drum und Passista Feather Crown.
- Futsal Striker und Futsal Blue Runner sind starre Posen. Die Spieler behalten einzeln animierte Arme und Beine für Lauf und Schuss. Die drei weiteren Papageienfarben behalten ihr eigenes Gefieder.
- Fruit Crate gehört zur gemeinsamen Logik für zerstörbare Objekte.
- Gelände, Wasser, Gischt, Seile, windbewegte Flaggen, unregelmäßige Leinen, Fundamente, Bodenbewuchs und ferne Blütenflächen bleiben prozedural.

## Prüfung

`node --test rio-city.test.js rio-terrain.test.js rio-forma.test.js`

In `strecken.html?track=rio&pause&m=60&view=4` lässt sich mit `&forma=0`
vergleichen. Weitere Ortsansichten bei 960, 1410 und 2440 m, Fahrerhöhe
bei 1610, 2540, 3406 und 4030 m. Mit `&lane=right` führen die beiden
ersten geteilten Abschnitte durch das Felstor und unter die Überdachung.
