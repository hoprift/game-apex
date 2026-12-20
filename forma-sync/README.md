# Streckenmodelle aus Forma

Das Spiel lädt pro Strecke ein Paket aus `forma-sync/<id>.json` bei Bedarf. Jedes Paket gehört ins Repository. Der normale Build braucht weder das Studio noch dessen
Abhängigkeiten. Für den automatischen Sync beide Repositories im selben Verzeichnis klonen und in beiden Ordnern die Abhängigkeiten installieren.

```sh
git clone https://github.com/mvriu5/forma.git
git clone https://github.com/mvriu5/racing.git
npm --prefix forma ci
npm --prefix racing ci
npm --prefix racing run dev
```

Das Spiel sucht zuerst in `../forma`, dann in `../agent-threejs-os`. Der Dev-Server meldet den beobachteten Bibliothekspfad beim Start. `FORMA_LIBRARY` kann eine andere Bibliothek angeben, absolut oder relativ zum Spielordner. Der Generator kommt weiterhin aus dem erkannten Studio. Der Studio-Server muss für den Sync nicht laufen. Um Props zu bearbeiten, in einem zweiten Terminal aus dem gemeinsamen Verzeichnis `npm --prefix forma run dev` ausführen.

- `npm run forma:sync` erzeugt alle Pakete vollständig neu. Im Dev-Server werden unveränderte IDs mit gleicher Revision aus der lokalen Datei übernommen. Bei einem Fehler endet der Befehl mit Status 1.
- `npm run dev` synchronisiert beim Start und beobachtet Racing-Notizen sowie
  Metadaten und Revisionen der zugehörigen IDs. Nach 300 ms Ruhe läuft ein
  Export. Weitere Änderungen währenddessen werden gesammelt. Vite reagiert
  mit einem vollständigen Seitenreload auf die geänderte JSON-Datei. Damit
  wird auch der speicherinterne Cache verworfen. Ohne Studio
  startet das Spiel mit dem lokalen Paket. Nach Installation oder Änderungen
  am Forma-Generator den Dev-Server neu starten.
- `npm run test:forma` prüft das Datenformat, einen temporären Vite-Server
  mit Testbibliothek und den bytegleichen Neuaufbau aus dem aktuellen Studio.
  Der letzte Test meldet auch einen veralteten Paketstand.

## Auswahl und Freigabe

Die Datei `models.json` nennt die Modelle pro Strecke einschließlich benötigter Ersatzteile. Die Tabellen in `library/Racing-*.md` liefern die zugehörigen IDs. Neue Props zusammen mit der Platzierung in die Modellliste aufnehmen. Die Revision je ID steht in der gepinnten Forma-Sammlung der Strecke. Unbenutzte Varianten und ähnlich benannte Objekte anderer Strecken bleiben in Forma.

Für alle 25 Pakete ist die jeweilige Sammlung aus `forma-collections/<id>/world.json`
maßgeblich. Die Rasterpositionen dienen der Prüfung in Forma. Racing übernimmt
daraus die gepinnten Rezeptreferenzen. Die Fahrbahn und die vorhandenen
Instanztransformationen bleiben unabhängig von der Anordnung im Studio.
Nach einer Modelländerung die Sammlung in Forma aktualisieren, mit
`world_performance` messen, über `game_diff` prüfen und mit `game_sync` samt
`expectedPinned` synchronisieren. Anschließend `npm run forma:sync` ausführen.
Die getrennten Fahrzeugteile und Animationsgruppen werden aus der so
gepinnten Revision erzeugt. Eine fehlende oder falsche Revision stoppt den Export.

### Bibliotheken ohne Sammlung

Wie beim Forma-Export mit `@approved` bestimmt `meta/<id>.json` über
`approvedRevision` die exakte Revisionsdatei. Neuere Entwürfe bleiben außen vor.
Für die 194 älteren Einträge in `legacy.json` gelten explizite Basisrevisionen aus Racing-02 (Revision 2) bzw. Racing-03 bis Racing-08 (Revision 1). Eine spätere
Freigabe hat Vorrang. Fehlt diese danach, verhindert der Abgleich mit dem
lokalen Paket den Rückfall auf eine ältere Basisrevision.

Neue Modelle ohne Freigabe werden übersprungen. Fehlende bisherige Modelle,
widersprüchliche IDs, ungültige Daten oder nicht lesbare freigegebene Revisionen
stoppen den Austausch des gesamten Pakets. Bei einer beabsichtigten Umbenennung
oder Entfernung müssen Spielreferenzen und Paket gemeinsam migriert werden.
Der Sync liest Forma nur. Er schreibt erst nach Validierung per atomarer
Umbenennung und nur bei geänderten Bytes.

## Geometrie

Jeder exakte Modellname führt zu `{id, revision, lods}`. Die drei Einträge
in `lods` entsprechen LOD 0, 1 und 2. Der Racing-Export in Forma
(`src/game/racing-lod.ts`) behält die Nahgeometrie bei und verwendet
`quality.ts` zur Vereinfachung der beiden Fernmodelle. Jedes Level
enthält flache Arrays `position` (XYZ in Metern, Y oben, Minimum Y = 0),
`color` (lineares RGB von 0 bis 1) und `index` (Dreiecke). Identische
Positionen mit identischer Farbe teilen einen Index. Werte sind auf fünf
Nachkommastellen gerundet. Für die Darstellung wie im Studio ein Material
mit `vertexColors`, `flatShading` und `DoubleSide` verwenden. Die LEDs,
Animationen und Spielphysik gehören zum Spiel.

## Gemeinsame und bewegliche Modelle

Beim ersten Streckenaufruf lädt prepareCourse parallel specials.json mit 27 gemeinsamen Modellen. Dazu gehören die Tore, Pickups, Arcade-Items und das Podium. Weitere Strecken verwenden das bereits geladene Paket. Insgesamt stehen 717 Modelltypen in 20 Streckenpaketen und dem gemeinsamen Paket.

Für Pferd, Stapler und Kran ordnet rigs.js Teile des Forma-Modells den beweglichen Gruppen in joints zu. Jede Gruppe erhält drei Detailstufen und einen offset im ursprünglichen Koordinatensystem. Für den Export die Forma-Version mit korrigierter Bodenhöhe in model.ts verwenden. Bei einer Änderung von Bauteiltypen oder Positionen vor der Freigabe die Zuordnung und Drehpunkte im Spiel prüfen und die Signatur aktualisieren. Farbänderungen bleiben automatisch synchronisierbar.

## Garage und Fahrzeuge

Das Hauptspiel lädt fleet.json und lobby.json parallel. Die acht Karosserien und acht Radsätze nutzen dieselben IDs wie die statischen Modelle in Forma. workshop.json enthält die 14 Werkstattmodelle und wird beim ersten Öffnen der Garage geladen.

Die Lobby verwendet „Apex Launch Plinth“ und „Apex Grid Apron“ aus der Forma-Notiz Racing-Lobby-Stage. Beide Modelle werden mit allen drei Detailstufen synchronisiert. Die Oberseite des Podests ist seit Revision 2 in Forma weiß. Sie übernimmt das Streckenmaterial des Bodens. Die Farbe `#00ffee` kennzeichnet die Leuchtstreifen, deren Farbe das Spiel je nach Strecke und Fahrer setzt.

`lobby-ground.js` definiert für jede Strecke eine kachelbare Textur für sechs mal sechs Meter. `lobby-stage.js` bildet sie auf die XZ-Weltkoordinaten beider Modelle ab. Autos, Podeste und Boden teilen sich eine perspektivische Kamera. Die Kulissen behalten ihre orthografische Kamera und liefern die Positionen ihrer Standflächen für die Bodenschatten.

Die Kulissen greifen auf die Modelle der jeweiligen Strecke zurück. `lobby-models.js` nennt pro Strecke die fünf Modellnamen in der Reihenfolge Skyline, zwei Wahrzeichen, mittlere Reihe und seitlicher Rahmen. Im Dev-Server lädt die Lobby das gewählte Streckenpaket. Beim Build kopiert `racing-build.js` nur LOD 1 der ausgewählten Modelle ins Lobby-Paket. So bleiben die vollständigen Streckenpakete bis zum Rennen oder zur Streckenvorschau ungeladen. Der Test `node --test lobby.test.js` prüft die gepackten Kulissen und den Aufbau der Bühne.

Beim Export ordnet vehicle.js die Farbslots und die Achspunkte zu. Die festen Räder, fest modellierte Dekore und das Kennzeichen entfallen für die anpassbaren Versionen. Die Spiellogik steuert Lack, Scheiben, Scheinwerfer, drehende Felgen, Bremssättel, Aufhängung und Anbauteile. Bei Änderungen der Modellstruktur die Zuordnung in vehicle.js und die Montagepunkte prüfen. Mit node --test forma-car.test.js alle 64 Rad- und Fahrzeugkombinationen prüfen. Bei fehlenden Paketen oder mit ?forma=0 verwendet das Spiel die bisherigen Modelle.

## Prüfung der Strecken

Mit `npm test` die Platzierung, Sichtbarkeit, Animationen und Treffer prüfen. Die Testdatei `forma-districts.test.js` lädt jedes geprüfte Paket über den regulären Loader und fährt die Strecken in 40-Meter-Schritten ab. Für Sichtvergleiche `strecken.html?track=atlantis&m=380&pause` öffnen und für die prozedurale Version `&forma=0` ergänzen.

| Strecke | ID | Modelle im Paket | Prüfstelle in Metern |
| --- | --- | ---: | ---: |
| Volcanic Rift | lava | 20 | 790 |
| Hawaii Breakers | hawaii | 22 | 990 |
| Afrika Safari | savanna | 32 | 645 |
| Moon Drift | moon | 21 | 990 |
| Vegas Jackpot | vegas | 37 | 1450 |
| Jungle Escape | jungle | 26 | 780 |
| Atlantis | atlantis | 27 | 380 |
| Pirate Bay | pirate | 27 | 46 |
| Mega Factory | factory | 33 | 920 |
| Medieval Madness | medieval | 30 | 729 |

Die Pakete enthalten fünf Ersatzmodelle für den Ausfall einzelner Baugruppen. In Jungle Escape sind das Canal Lime Cargo und Fruit Exchange Lamp, in Sakura Hills Sakura Pond Rock und Sakura Water Lily, in Monte Sole Mercato Hanging Lantern. Der normale Aufbau verwendet die jeweiligen Gesamtmodelle.

## Laden im Spiel

`forma-assets.js` registriert alle 20 Strecken. Jede Strecke bekommt eine eigene, von Vite mit einem Inhaltshash versehene JSON-Datei. Der gemeinsame Web-Einstieg enthält nur die URL. Das Menü, Streckenkarten, andere Strecken und die Party-Lobby lösen keinen Abruf aus. `?forma=0` überspringt das Laden auf der gesamten Seite, auch in den Vorschauen.

- **Solo** lädt vor dem Aufbau der Welt. Während der Auswahl bleibt die letzte Strecke aktiv, die Startknöpfe für den Rennmodus sind vorübergehend gesperrt. Eine neue Auswahl oder das Verlassen der Ansicht verwirft den ausstehenden Wechsel.
- **Party** lädt bei der Serverphase `loading`. Erst nach Aufbau der aktuellen Startaufstellung sendet der Client `ready`. Änderungen der Spielerliste werden berücksichtigt. Abbruch, Verlassen und ein neues Rennen machen ältere Ladevorgänge für die Startaufstellung ungültig.
- **Vorschauen** warten vor `world()` auf die gewählte Strecke. Die allgemeine Streckenvorschau lädt beim Wechsel die Seite neu. Die Einzelauswahl in der Monte-Sole-Vorschau behält beim Vergleich Streckenmeter, Ansicht und Seitenwahl bei.
- **Cache** bündelt gleichzeitige Abrufe pro ID. Erfolgreich geprüfte Daten bleiben für die Lebensdauer der Seite im Speicher, auch nach einem Wechsel. Ein abgewählter Abruf darf den Cache füllen. Bei einem Neuladen gilt der HTTP-Cache des Browsers. Für sehr viele zukünftige Strecken wäre eine Speichergrenze sinnvoll.
- **Fehler** bei HTTP, ungültigem JSON, komplett unbrauchbarem Paket oder nach zehn Sekunden Wartezeit führen zum prozeduralen Aufbau. Die nächste Auswahl versucht den Abruf erneut. Bei einem teilweise gültigen Paket werden nur gültige Modelle gespeichert. Fehlende Modelle bleiben bis zum Neuladen prozedural. Der Wechsel zwischen beiden Darstellungen betrifft keine Kollisionsdaten.
- **Standalone** enthält die JSON-Daten in inaktiven HTML-Scriptblöcken. `inline-forma.js` ersetzt beim Build die Vite-URLs durch Verweise auf diese Blöcke. Der Browser liest die komplette HTML-Datei inklusive aller enthaltenen Pakete. Erst vor Verwendung werden die jeweiligen Daten als JSON geparst. Kein Server und keine separaten Paketdateien sind erforderlich.

Für eine weitere Strecke das geprüfte Paket im Sync bereitstellen, eine wörtliche `new URL('./forma-sync/<id>.json', import.meta.url)` in der Map registrieren und im zugehörigen Szenenbauer `formaAssets(id)` mit prozeduraler Ersatzdarstellung verwenden. Für sehr kleine Pakete Vites Inlining unterbinden. Die Strecke mit ihren Modellnamen in `forma-sync/models.json` eintragen. Im District nutzt `place` automatisch die Instanzen und die Kamera der gewählten Strecke. Bei Rückgabewert false bleibt die bisherige Darstellung aktiv. Bewegte Modelle hängen als `formaActor` am bisherigen Träger. Die 20 zerstörbaren Modelle in `breakables.js` verwenden bis zum Treffer das Forma-Modell und danach die vorhandenen Bruchstücke.

### Erste Vergleichsmessung mit Monte Sole

Im Web-Build vom 15.12.2026 sank der gemeinsame JS-Einstieg von 3.265 auf 1.665 kB, gzip von 969 auf 734 kB. Die separate Datei umfasst 1.604 kB, gzip etwa 233 kB. Die Vite-Warnung für den weiterhin über 500 kB großen Einstieg bleibt bestehen.

Im lokalen Edge-Test zeigte das Netzwerkprotokoll bei Red Mesa keinen Paketabruf, nach der ersten Monte-Sole-Auswahl genau einen. Ein Wechsel zu Red Mesa und zurück sowie der Rennstart blieben bei einem Abruf. Geprüft wurden auch eine verzögerte Auswahl, HTTP 503 mit erfolgreichem zweiten Versuch, `forma=0`, die beiden Vite-Vorschauen und zwei Clients am lokalen Party-Server mit Ladeabbruch und Neustart. Alle drei HTML-Exporte wurden mit offline geschaltetem Browser über `file://` geöffnet, einschließlich Wechsel von Red Mesa zu Monte Sole im Spiel.
