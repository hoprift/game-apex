# Santorini und Forma

Die Szene nutzt 27 statische Modelltypen über `place` und vier bewegliche über
`formaActor`. Jedes fehlende Modell fällt lokal auf die bisherige Geometrie
zurück. `?track=santorini&forma=0` schaltet die gesamte Strecke um.

| Bereich | Statische Modelle |
| --- | --- |
| Dörfer und Kapellen | Aegean Chapel, Cyclades Roof House, Oia Blue Door, Cyclades Shutter, Oia Bougainvillea, Oia Alley Stairs |
| Durchfahrten | Oia Bell Arcade, Oia Floral Gateway |
| Markt | Santorini Saffron Canopy, Oia Produce Stand, Oia Blossom Post |
| Rückweg | Oia Hillside Bakery, Aegean Fishing Tavern, Plaka Parasol Table, Plaka Blue Cafe Chair, Plaka Cafe Patron |
| Seilbahn und Hafen | Caldera Cable Pavilion, Caldera Quay Shelter, Aegean Ferry Quay, Oia Narrow Timber Pier, Oia Harbour Sloop |
| Weinbau und Vegetation | Assyrtiko Vine Passage, Assyrtiko Storehouse, Assyrtiko Wine Cask, Volcanic Vineyard Wall, Santorini Olive, Caldera Cypress |

Die fünf **Oia Eight Sail Rotor** drehen um die Nabe. **Aegean Bell** hängt
am vorhandenen Joch. **Caldera Cable Car** folgt auf beiden Seilen den alten
Endpunkten. **Santorini Island Ferry** fährt mit der lokalen Z-Achse in
Richtung Welt-X. Die Zeitfunktionen bleiben unverändert.

## Ausnahmen

- Oia Sail Mill und Caldera Bell Tower enthalten starre bewegliche Teile.
  Mühlenkörper und Glockenturm bleiben deshalb prozedural.
- Flachdachhäuser ohne Dachzimmer, Marktfassaden, einzelne Vordächer,
  Fundamente, Stützenverlängerungen, Terrassen und Seile folgen den
  bisherigen Maßen und dem Gelände.
- Die Komplettmodelle für Kapelle, Weinpassage, Kai und Fähre enthalten
  bereits Details wie Kuppel, Trauben, Puffer und Rettungsboote.
  Im Café ersetzen separate Stühle, Gäste und Schirmtische das Komplettset.
  Santorini Jar gehört zu den gemeinsamen zerstörbaren Objekten.

Zum Sichtvergleich in `strecken.html?track=santorini&m=1283&pause` jeweils
`&forma=0` ergänzen. Weitere Positionen sind 765 m (Mühlen), 1085 m
(Seilbahn), 1800 m (Hafen), 2390 m (Blütengasse), 2750 m (Weinpassage)
und 3430 m (Café).
