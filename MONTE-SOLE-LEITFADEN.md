# Strecken aufwerten nach dem Vorbild von Monte Sole

## Auftrag zum Kopieren

> Überarbeite **[Kartenname]** im bestehenden Apex-Rush-Projekt. Nutze Monte Sole als Referenz für den Weltaufbau und behalte den eigenen Stil, die markanten Orte und die beliebten Fahrpassagen deiner Karte. Die Welt soll auch dann plausibel wirken, wenn man das Rennen pausiert und quer zur Strecke schaut.
>
> Fahre zuerst die bestehende Runde ab. Notiere mit Meterangaben, wo die Welt endet, sich Kulissen wiederholen oder eine interessante Umgebung spielerisch ungenutzt bleibt. Entwirf dann zusammenhängende Orte mit eigenen Wegen, Höhen und Aktivitäten. Führe die Rennlinie durch diese Orte. Nutze ihre Bauwerke oder Geländeformen für echte Fahrentscheidungen. Setze die Änderungen im Spiel um.
>
> Prüfe beide Seiten jeder Abzweigung in der Fahrerperspektive, mit KI und aus der Luft. Liefere eine pausierbare HTML-Vorschau mit Abschnittsauswahl und nenne die besten Vergleichsstellen in Metern. Berichte, was du erhalten und verändert hast, welche Tests du ausgeführt hast und welche Probleme noch offen sind. Beschränke die Änderungen auf die zugewiesene Karte und die dafür nötige gemeinsame Technik.

## Was wir bei Monte Sole anders gemacht haben

Die bisherigen Karten haben bereits Abzweigungen, Spezialabschnitte und animierte Ereignisse. Der entscheidende Unterschied ist der **Zusammenhang zwischen den Orten**. Bei Monte Sole erklären dieselben Häuser, Plätze und Hänge, was man sieht, wohin man fährt und warum sich die Straße teilt.

| Ausgangspunkt bei vielen bisherigen Abschnitten | Vorgehen bei Monte Sole |
|---|---|
| Erst die Fahrbahn zeichnen, dann Objekte entlang beider Ränder verteilen | Stadtviertel, Querstraßen, Plätze und Felder in Weltkoordinaten anlegen. Den Platz für alle befahrbaren Linien freihalten. |
| Ein markantes Gebäude steht neben der Strecke | Die Straße führt durch die Markthalle. Dach, Stände, Licht, Boden und Ausfahrt gehören zu demselben Ort. |
| Eine Absperrung erzwingt einen Spurwechsel | Ein Brunnen besetzt die Platzmitte. Der Fahrer erkennt schon am Hallenausgang, dass er links oder rechts vorbeifahren kann. |
| Zwei Wege unterscheiden sich vor allem durch Fahrbahnbelag oder Farbe | Auf einer Seite liegen offene Caféterrassen, auf der anderen fährt man unter einer Loggia. Beide Wege haben eine eigene Silhouette und Sichtweite. |
| Die Straße steigt, die Umgebung folgt nur am Rand | Straße und Gelände verwenden denselben Hang. Weinberge, Häuser und die Seilbahn machen den Höhenunterschied sichtbar. |
| Die erste Häuserreihe sieht gut aus, dahinter endet die Welt | Versetzte weitere Reihen, unterschiedliche Dachhöhen und Bäume schließen die Sichtachsen zwischen den Häusern. |

## So gehst du beim Umbau vor

### 1. Zeichne zuerst die Orte und ihre Beziehungen

Skizziere die Karte von oben. Markiere, was früh sichtbar ist, wo man später hindurchfährt und von wo aus man darauf zurückblickt. Eine Seilbahn braucht Tal und Berg, ein Hafen braucht Zufahrten und Lagerflächen, eine Forschungsstation braucht Verbindungen zwischen den Modulen. Nutze diese Beziehungen für den Streckenverlauf.

Bei Monte Sole beginnt die Runde in der Altstadt. Auf die Enge der Markthalle folgt der offene Brunnenplatz. Danach weitet sich der Blick über die Weinberge zum Berg. Auf dem Rückweg erreicht man andere Straßen derselben Stadt. Dieser Wechsel zwischen engen und offenen Abschnitten gibt der Runde ihren Rhythmus.

### 2. Prüfe bei jedem Abschnitt drei Entfernungen

- **Direkt an der Fahrbahn** geben Bordsteine, Sitzbänke, Zuschauer, Schilder und Pflanzkübel ein Gefühl für Maßstab und Geschwindigkeit. Halte die Sicht auf Kurven, Tore und Landungen frei.
- **Hinter dem Straßenrand** zeigen Höfe, Gassen, Terrassen, Felder oder Betriebsflächen, wofür der Ort genutzt wird. Gruppiere Dinge nach ihrer Funktion. Zu einem Café gehören Tische, Schirme, Gäste und eine Fassade mit Eingang.
- **Im Hintergrund** führen weitere Häuser, Hänge oder andere Geländeformen das Bild fort. Nutze hier einfachere Modelle. Prüfe besonders die Außenseite von Kurven, Kreuzungen, Kuppen und Gebäudeausgänge.

**Der Test bei Meter 3343** hat bei uns den größten Unterschied gemacht. Von der Straße sah man links über eine Querstraße und geradeaus zwischen zwei Häusern bis zur leeren Kartenfläche. Wir haben die nahe Häuserfront ergänzt und dahinter drei versetzte Reihen mit unterschiedlichen Höhen gebaut. Die Querstraße bleibt sichtbar. Am Ende des Blicks steht jetzt ein Stadtviertel.

Freie Sicht ist erwünscht, wenn sie zu etwas führt. Ein Meer mit Horizont, ein Tal mit einem entfernten Dorf oder eine Ebene mit wandernden Herden darf offen bleiben. Eine flache, ungestaltete Fläche hinter der ersten Reihe fällt dagegen sofort auf.

### 3. Lass den Ort die Fahrentscheidung erklären

Suche nach einer plausiblen Insel, einem Gebäude oder einem Höhenunterschied. Die Einfahrt muss bei Renntempo lesbar sein. Gib den Wegen unterschiedliche Eigenschaften, etwa eine weite Außenkurve mit guter Sicht und eine engere überdachte Passage. Zeige die Zusammenführung früh genug. Eine kurze Umfahrung und eine längere Abzweigung können sich gut ergänzen.

Lege die Entscheidung so an, dass Spieler und KI beide Wege tatsächlich fahren können. Prüfe Fahrbahnkanten, Lenkung, Bremsvorschau, Kollisionen, Kamera, Minikarte und die Position von Boostfeldern und Hindernissen. Eine optisch offene Straße, die an einer unsichtbaren Grenze endet, führt den Spieler in die Irre.

### 4. Gib der Umgebung einen Alltag

Kombiniere dauerhafte Bewegung mit Reaktionen auf das Rennen. Bei Monte Sole fahren Autos auf eigenen Schleifen durch die Nebenstraßen, Wasser fällt in das Brunnenbecken und die Seilbahn fährt am Hang. Beim Annähern fliegen Tauben auf. Zuschauer winken am Straßenrand.

Wähle Aktivitäten, die zum Biom passen. Sichtbare Bewegung neben der Strecke darf die Ideallinie nicht ungewollt kreuzen. Wenn ein bewegliches Objekt ein echtes Hindernis sein soll, müssen Darstellung und Kollisionszeitpunkt übereinstimmen.

## Referenzstellen zum Anschauen

Öffne mit laufendem Entwicklungsserver den Pfad `/monte-sole.html`. Die Vorschau verwendet die Spielwelt. Wechsle zwischen Straße und Luftbild und nutze die getrennte Auswahl für Stadtwege und Bergpass.

| Meter | Was du hier prüfen kannst |
|---|---|
| 62–175 | Einfahrt, Innenraum und Ausfahrt der Markthalle |
| 179–293 | Erkennbarkeit der Wegwahl und Umfahrung des Brunnens bei 245 m |
| 530–935 | Übergang aus der Stadt über die Felder zum Hang |
| 935–1283 | Viadukt und tiefer liegende Arkaden |
| 3092–3308 | Caféterrassen und Loggia links und rechts eines Häuserblocks |
| 3343 | Tiefe der Bebauung hinter der Querstraße aus Fahrerhöhe |
| 3392–3568 | Blumenmarkt und Allee als zwei unterschiedliche Rückwege |

## Technische Orientierung im Projekt

| Dateien | Was sich daraus übernehmen lässt |
|---|---|
| `sole-map.js`, `terrain.js`, `route.js` | Gemeinsames Höhenprofil und Definition der Verkehrsinseln. Die Funktion `hillside` ist auf die Ausrichtung von Monte Sole zugeschnitten. Für andere Karten die passende Geländeform entwerfen. |
| `sole.js` | Stadtblöcke und Felder in Weltkoordinaten, Freiraumprüfung mit `clear`, vereinfachte Hintergrundhäuser in `outskirts`, räumlich gruppierte Instanzen. |
| `sole-streets.js`, `attractions.js` | Lokale Platzierung am Straßenrand, animierte Details, Reaktionen auf Annäherung und unabhängige Verkehrsschleifen. |
| `track.js`, `route.js` | Fahrbahn und Fahrzeugposition müssen denselben seitlichen Versatz verwenden. Vergleiche `strip`, `islandWidth`, `roadPoint`, `limits` und `drivingTurn`. |
| `driving.js`, `pads.js`, `obstacles.js`, `main.js` | KI-Spurwahl vor der Gabelung, Geschwindigkeitsplanung, Platzierung von Spielelementen und Minikarte. |
| `monte-sole.html`, `standalone.js` | Pausierbare Kamerafahrt und eigenständig öffnende HTML-Datei. Der bestehende Vorschaucode ist auf Monte Sole eingestellt. |
| `driving.test.js`, `specials.test.js` | Vorlagen für Tests zu Fahrbarkeit, Freiraum, KI, Rundenwechsel und kartenspezifischen Ereignissen. |

**Technische Grenze des Vorbilds.** Monte Sole verwendet weiterhin die gemeinsame Rundendistanz. Die Stadtwege sind seitlich versetzte Fahrbahnen mit getrennten Fahrgrenzen. Die Seite beim Eintritt bestimmt den Weg bis zur Zusammenführung. Es gibt keine freie Fahrt durch das gesamte Straßennetz. Für Wege mit deutlich unterschiedlicher Länge muss die Zeit- und Fortschrittsberechnung gesondert geprüft werden.

Viele Stellen prüfen heute explizit `sole`, `monteSole` oder Zone 3. Für weitere Karten sollten wiederverwendbare Eigenschaften aus der aktiven Streckendefinition kommen. Stimmen mehrere Agenten Änderungen an denselben Kerndateien ab, kann einer die gemeinsame Schnittstelle pflegen, während die übrigen an den jeweiligen Kartenmodulen arbeiten. Bestehende Spezialmechaniken und die Arbeit anderer Agenten erhalten.

## Ideen für die anderen Karten

Diese Beispiele sind Ausgangspunkte. Wähle pro Karte, was ihre bestehende Identität am besten unterstützt.

| Karte | Mögliche räumliche Verbindung und Fahrentscheidung |
|---|---|
| Neon Coast | Von der Uferpromenade durch ein Hotel zum Innenhof. Am Pool trennen sich die Wege über die Terrasse und durch die Vorfahrt. |
| Glacier Pass | Ein Bergdorf mit Talstation, Tragseilen und sichtbarer Bergstation. Am Hang zwischen Schneegalerie und offenem Grat wählen. |
| Red Mesa | Bergwerksort und Verladebahnhof verbinden. Der Weg teilt sich am Silo und führt unter dem Förderband oder um das Lager herum. |
| Midnight Port | Vom Kai durch die Lagerhalle zum Containerhof. Fahrwege um einen Kranfuß legen und die Hafenkulisse bis ans andere Ufer fortsetzen. |
| Dubai Sunset | Eine Hochbahn verbindet Einkaufszentrum und Boulevard. Eine Station teilt die Straße in eine überdachte Vorfahrt und einen offenen Platz. |
| Sakura Hills | Eine Marktgasse öffnet sich zum Tempelbezirk. Am Teich führen eine Holzbrücke und ein Gartenweg wieder zusammen. |
| Volcanic Rift | Ein Kraftwerk am Kraterrand mit Rohrleitungen und Wartungstunneln. Wahl zwischen geschützter Durchfahrt und offenem Lavafeld. |
| Hawaii Breakers | Vom Küstenort durch die Bootshalle zum Strand. Am Bootslager zwischen Steg und gezeitenabhängiger Uferlinie wählen. |
| Afrika Safari | Eine Wasserstelle mit Flussarmen, Herden und fernen Geländerücken. Eine Furt und ein trockener Höhenweg führen um dieselbe Insel. |
| Moon Drift | Eine Basis mit Druckschleusen, Gewächshäusern und Transportwegen. Am Krater zwischen Versorgungstunnel und äußerem Rand wählen. |

## Abnahme vor der Übergabe

- [ ] Die Karte ist anhand ihrer Orte und Silhouetten wiederzuerkennen. Bestehende Highlights und funktionierende Spezialpassagen sind erhalten.
- [ ] Eine komplette Runde aus Fahrerhöhe und aus der Luft wurde geprüft. An Kreuzungen, Kuppen und Kurven ist keine unbeabsichtigte leere Kartenfläche sichtbar.
- [ ] Abzweigungen wurden auf beiden Seiten gefahren. KI, Kamera, Hinweise, Minikarte, Kollisionen und Zusammenführung passen zur sichtbaren Straße.
- [ ] Animierte Objekte funktionieren auch nach einer weiteren Runde und einem Streckenwechsel. Keine schwebenden Props, abgeschnittenen Gebäude oder durch Wände fahrenden Fahrzeuge.
- [ ] Die Bildrate wurde an der dichtesten Stelle mit dem bisherigen Stand verglichen. Wiederholte Objekte verwenden nach Möglichkeit Instanzen und einfachere Modelle in der Ferne.
- [ ] Bei geänderter Streckenlänge oder Kennung wurde `npm run tracks` ausgeführt und die Änderung in `backend/tracks.json` kontrolliert. `npm test` und `npm run build` wurden ausgeführt.
- [ ] Spiel und Vorschau wurden nach dem Build neu geladen und auf Laufzeitfehler geprüft. Ein erfolgreicher Build allein erkennt fehlende Funktionen im aktiven Kartenabschnitt nicht zuverlässig.
- [ ] Die Übergabe enthält den Vorschau-Link, konkrete Meterpositionen für den Vergleich und eine ehrliche Liste noch ungeprüfter Punkte.
