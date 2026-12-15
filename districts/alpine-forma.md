# Glacier Pass mit Forma

## Zuordnung

Die IDs und Revisionen stehen im lokalen Paket forma-sync/alpine.json.

| Bereich | Modelle |
| --- | --- |
| Seilbahn und Galerie | Alpine Lift Terminal, Alpine Lift Cabin, Glacier Gallery Bay |
| Dorf | Glacier Timber Chalet, Glacier Chalet Roof, Alpine Chalet Chimney, Chalet Ribbon Window, Chalet Balcony |
| Straßenrand | Glacier Snow Cabin, Glacier Snow Fir, Alpine Snow Rocks, Alpine Rail Fence |
| Abzweig und Eis | Glacier Bypass Ridge, Glacier Crystal Spire, Alpine Ice Blocks |
| Bewegung | Glacier Snowplow, Glacier Downhill Racer |

Je sechs Gondeln folgen den beiden Seilen jeder der fünf Anlagen. Skifahrer und Räumfahrzeug verwenden weiterhin die Bewegungsfunktionen des Spiels. Zaunfelder richten sich nach den bisherigen Endpunkten entlang der Steigung. Lawinenkugeln, Eisschirm und Eiszapfen kommen aus Forma. Wegweiser und Bruchstücke erzeugt das Spiel. Ski und Teile der Stationen sind bereits in größeren Modellen enthalten.

## Prüfung

Die Talstation lässt sich mit strecken.html?track=alpine&m=115&pause öffnen. Bei 845 m zeigt &lane=right die Schneegalerie und die linke Spur den Grat. Für die alte Darstellung &forma=0 ergänzen. Der gemeinsame Test in forma-districts.test.js prüft die Welt mit dem lokalen Paket, 30 bewegte Gondeln und die zerstörbaren Eisblöcke.
