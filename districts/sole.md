# Monte Sole

Die Markthalle, der Brunnenplatz, die Loggia, der Blumenmarkt und der Bergpass bleiben unverändert befahrbar. Die Prüfung der 3.667 m langen Runde hat drei örtliche Probleme gezeigt.

- **430 m und 820 m** – Ein Straßenbaum stand in der Randzone der Rollerspur. Der Korridor bleibt jetzt frei. In den Weinbergen bleiben auch die Grundflächen der Gehöfte frei.
- **1.807 m, 2.077 m und 2.183 m** – Die Seilbahn fuhr durch ihre mittleren Stützen. Die Pfeiler flankieren jetzt die Kabine. An den Enden der Bahn stehen Tal- und Bergstation mit überdachten Einfahrten und Aufzugsschächten. Die Bergstation liegt über dem Ort beim Glockenturm.
- **3.343–3.480 m** – Die gestaffelten Häuserreihen sind erhalten. Die Fenster und Fensterläden verwenden instanzierte Flächen. Kleinere räumliche Gruppen lassen sich außerhalb des Blickfelds ausblenden. Die instanzierten Teile der Monte-Sole-Kulisse samt neuen Stationen umfassen rund 530.000 statt 958.000 Dreiecke vor der Sichtbarkeitsprüfung. Die Zahlen beziehen sich auf die Geometrie, die Bildrate wird separat gemessen.

Die Freiraumprüfung tastete die Fahrbahn alle 75 cm an bis zu acht seitlichen Positionen und fünf Höhen ab. Dabei gab es keine Treffer mit den geprüften Bauteilen. Die Kabine wurde 200 Sekunden in 50-ms-Schritten gegen die Stationskörper geprüft. Auch die Querproben der beiden Nebenfahrzeuge blieben nach der Änderung frei. Die visuelle Prüfung, die KI-Fahrten und der Vergleich der Bildrate erfolgen in der gemeinsamen Abnahme.

## Forma-Umstellung

Die obigen Geometriezahlen und Freiraumtests beschreiben den früheren prozeduralen Stand. Der neue Stand verwendet das [lokale Forma-Paket](../forma-sync/README.md) mit 28 Einträgen. Im regulären Betrieb kommen 27 vollständige Modelle zum Einsatz. Die Namen in der Tabelle tragen das Präfix `Sole `, außer den drei Namen mit `Mercato`.

| Ort oder Funktion | Modelle | Einbau |
| --- | --- | --- |
| Altstadt und Berghöfe | Terracotta Villa, Outskirts Apartments, Summit Campanile, Tricolore Pennants | Bestehende Grundstücke, Höhen und Farbtöne. Die Höhe der kompletten Fassaden wird skaliert, die Zahl der Fensterreihen bleibt modellbedingt fest. |
| Markthalle | Mercato Roof Truss, Mercato Produce Counter, Mercato Entrance Lettering | Zehn Dachfelder mit integrierten Lampen, zwei Reihen Verkaufsstände, Eingangsschild. Die Außenwände und der darunterliegende Spielsektor mit Tor und Ringen bleiben erhalten. |
| Plätze | Festival Fountain, Road Chevron, Piazza Lamp, Piazza Bench, Piazza Bollard | Straßenrahmen und Inselpositionen bleiben erhalten. Am Brunnen ergänzen bewegte Tropfen die modellierten Wasserbögen. |
| Gehwege und Cafés | Cafe Set, Scooter, Flower Box | Bestehende Abstände und Straßenseiten. Die Farben von Schirmen und Rollern stammen aus dem Modell. |
| Berghänge und Abzweig | Farm Cypress, Vineyard Row, Hillside Parapet, Lower Arcade | Die Brüstung folgt der Steigung. Ein Arkadenfeld umfasst zwölf Meter. |
| Seilbahn | Aerial Tram, Cable Tower, Valley Station, Plaza Lift | Die Kabine folgt dem alten Zeitverlauf. Beide Endstationen verwenden das Stationsmodell mit angepasstem Sockel. Das Seil bleibt separat. |
| Verkehr und Hindernisse | Scooter Courier, Produce Cart, Pass Rockfall | Bisherige Bewegungsgruppen, Schranken, Pfeile, Blinklichter, Treffer und Kollisionsbreiten. Die Felsen sind in der Tiefe gekürzt, damit die Pfeile sichtbar bleiben. |
| Zerbrechliche Ladung | Fruit Crate | Im Rennen bis zum Treffer instanziert. Danach fliegen die bisherigen Einzelteile. In der reinen Streckenvorschau gibt es wie bisher keine Ladung. |

### Grenzen und Vergleich

- `Mercato Hanging Lantern` kommt nur bei fehlendem Dachmodell zum Einsatz, um doppelte Lampen zu vermeiden.
- `Sole Balcony`, `Sole Villa Shutter Pair`, `Sole Villa Sunshade`, `Summit Bell Frame`, `Summit Clock Face`, `Sole Cafe Table` und `Sole Cafe Chair` werden nicht zusätzlich aufgebaut. Ihre Funktionen decken Villa, Campanile und Cafégruppe ab. Änderungen an diesen Einzelmodellen wirken sich daher nicht auf die Komplettmodelle aus.
- Straße, Gelände, Inselränder, Loggia, Marktüberdachungen am Blumenplatz, übrige Vegetation, Zuschauer, Tauben, weitere Fahrzeuge und Spielobjekte behalten ihre bisherigen Generatoren. Es gibt keine neuen Kollisionskörper.
- `sole-forma.js` sortiert statische Props in 96-m-Felder, prüft Sichtbarkeit und verteilt sichtbare Instanzen auf drei Detailstufen. Bewegliche Gruppen und Stationen verwenden Three.js-LOD, Kisten die Streckendistanz. Fehlt ein Modell im Paket, greift der bisherige Aufbau. Die JSON-Datei selbst muss beim Build vorhanden sein. Im Web lädt das Spiel sie erst vor dem Aufbau von Monte Sole. Die [Lade- und Cache-Regeln](../forma-sync/README.md#laden-im-spiel) gelten auch für Vorschauen und Party-Rennen.
- `npm run dev` starten. `/monte-sole.html?m=202` öffnet den Brunnenplatz pausiert. Die Taste **Forma ✓** bzw. **Original ✓** wechselt die Darstellung beim selben Streckenmeter, derselben Ansicht und Seitenwahl. Das Neuladen startet die Animationen neu. Im Spiel direkt mit `/?track=sole&forma=0` oder `/?track=sole&forma=1` vergleichen. Offline nach `npm run build` die Datei `Monte-Sole-Vorschau.html` öffnen.

### Stichprobe im Spiel

Headless Edge, 960 × 540, normales Rennen mit sechs Fahrzeugen, Vite-Entwicklungsserver. Je drei Messfenster von rund 1,5 Sekunden pro Variante. Die temporäre Anzeige zählte gerenderte Bilder pro Zeit und las die WebGL-Aufrufe und Dreiecke am Ende jedes Fensters aus.

| Abschnitt | Original | Forma |
| --- | ---: | ---: |
| Am Start, FPS-Median | 162,7 | 169,2 |
| Beschleunigung bis 110 km/h, FPS-Median | 164,5 | 165,2 |
| Bei 110 km/h, Zeichenaufrufe | 426 | 397 |
| Bei 110 km/h, Dreiecke | 388.490 | 334.699 |

Die Bildrate schwankte zwischen Durchläufen. Der kurze Test zeigt eine vergleichbare Bildrate und weniger Zeichenaufwand in der Markthalle. Er deckt keine komplette Rennrunde ab. Sichtproben umfassten zusätzlich Brunnen, Marktstand-Sperre, Weinberge, Arkaden, Felsen, Gipfel, Cafés und Blumenmarkt. Die frühere automatische Freiraumprüfung wurde für die neuen Meshes nicht wiederholt.
