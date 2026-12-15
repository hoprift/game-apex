# Apex Rush

Arcade-Rennspiel im Browser mit Three.js und einem Rust-Server für private Rennen. Fahre solo gegen die KI oder in einer privaten Party mit insgesamt zwei bis sechs Fahrern.

![Apex Rush – rotes Sportcoupé am Leipziger Riesenrad](public/apex-rush-leipzig.jpg)

Klicke auf den Streckennamen und wähle eine der 18 Strecken. Jede Karte zeigt ein Vorschaubild, den Streckenverlauf und die Länge. Fahre eine bis drei Runden. In der Garage kannst du Fahrzeugtyp, Lackierung und Anbauteile ändern. In einer Party sehen die anderen Fahrer deine Änderungen direkt in der Lobby.

## Neue Props in Forma erstellen

Für alle Strecken gilt verbindlich, dass neue Props ausschließlich in **Forma** modelliert werden. Im Spielcode darf keine neue Prop-Geometrie prozedural entstehen, auch nicht als Platzhalter oder Ersatzmodell. Das Spiel lädt, platziert und animiert die synchronisierten Modelle.

Die [Projektregeln für Agents](AGENTS.md) beschreiben den Ablauf und den Umgang mit fehlenden Modellen.

## Lokal starten

Für das Frontend brauchst du Node.js 22.12 oder neuer und npm. Führe im Projektordner diese Befehle aus und öffne die von Vite angezeigte Adresse.

```sh
npm ci
npm run dev
```

Solo und Garage funktionieren ohne Server. Für den Party-Modus brauchst du zusätzlich eine aktuelle stabile Rust-Toolchain mit Cargo. Starte den Server in einem zweiten Terminal im Projektordner.

```sh
npm run party
```

Wähle **Party → Party erstellen**. Teile den Link oder den sechsstelligen Code. Sobald mindestens zwei Fahrer in der Lobby sind und alle einschließlich Host **Bereit melden** gewählt haben, kann der Host starten. Ein Link mit `localhost` funktioniert nur auf demselben Gerät. Für weitere Geräte im WLAN nutze `npm run lan` und die angezeigte Netzwerkadresse.

## Einstellungen

Über das Zahnrad öffnest du die Einstellungen. Unter **Grafik** wählst du Deutsch oder Englisch, FPS-Limit, FPS-Anzeige, Sichtfeld, Kamerawackeln und HUD-Größe. Die Renderauflösung passt sich automatisch an die Leistung an. Unter **Audio** kannst du Musik unabhängig von den fünf Lautstärkereglern ausschalten.

Unter **Steuerung** klickst du auf eine Taste und drückst die neue. Bei einer Doppelbelegung tauschen die Aktionen ihre Tasten. Esc bricht die Eingabe ab. Die Einstellungen und dein Fahrzeug bleiben lokal im jeweiligen Browserprofil gespeichert.

## Steuerung

| Taste | Aktion |
| --- | --- |
| W / ↑ | Gas geben |
| S / ↓ | Bremsen, im Stand rückwärtsfahren |
| A und D / ← und → | Lenken |
| Leertaste | Driften |
| Shift | Nitro |
| 1 / 2 / 3 | Verfolgerkamera / Motorhaube / Stoßstange |
| P | Rennmenü oder Solopause |
| Esc | Im Solorennen pausieren oder die Garage verlassen |

### Fahrtechnik

Alle Modelle teilen sich Motorleistung, Getriebe, Bremskraft und Nitro. Die Höchstgeschwindigkeit beträgt 240 km/h und mit manuellem Nitro 280 km/h. Im Solorennen unterscheiden sich Lenkung, Federung und Driftverhalten. In einer Party fahren alle mit der Abstimmung des Sportcoupés.

- **Kurven** – Die Kurvenhilfe nimmt bei zu hohem Tempo automatisch Gas weg. Vor engen Kurven trotzdem auf den Bremshinweis achten und selbst anbremsen. Beim Einlenken die Bremse lösen und am Scheitelpunkt wieder Gas geben. Manuelles Nitro übersteuert die Kurvenhilfe.
- **Drift** – Beim Einlenken kurz die Leertaste drücken, dann mit Gas den Winkel halten. Zum Korrigieren kurz gegenlenken und wieder in die Kurve lenken. Zum Beenden die Lenkung loslassen. Für eine S-Kurve die Handbremse erneut ziehen und die Gegenrichtung länger halten.
- **Lastwechsel** – In schnellen Kurven kurz vom Gas gehen und wieder beschleunigen, um das Heck zu lösen. Für einen Pendeldrift erst kurz in die Gegenrichtung lenken.
- **Burnout** – Im Stand zuerst die Leertaste halten und Gas geben. Zum Losfahren die Leertaste lösen.
- **Sprünge** – Mit W und S die Nase ausrichten, mit A und D die Seitenneigung korrigieren. Eine gerade Landung gibt Nitro und einen Schub.

Im Rennen funktioniert auch ein Gamepad mit Standardbelegung. Der linke Stick lenkt, RT/R2 gibt Gas und LT/L2 bremst. A/Kreuz zieht die Handbremse, X/Quadrat zündet Nitro.

## Hosting

Frontend und Backend können aus demselben Repository bereitgestellt werden.

1. **Rust-Server auf Render** – Erstelle einen Web Service mit dem Stammverzeichnis `backend`, der Docker-Laufzeit und einer Instanz. Der Container liest `PORT`. Der Healthcheck liegt unter `/health`.
2. **Frontend auf Vercel** – Verwende das Projektverzeichnis, den Build-Befehl `npm run build` und das Ausgabeverzeichnis `dist`.
3. **Verbindung** – Setze in Vercel vor dem Build `VITE_PARTY_URL` auf die öffentliche WebSocket-Adresse deines Servers, etwa `wss://dein-dienst.onrender.com/party-ws`. Nach Änderungen an der Variable ist ein neuer Frontend-Build erforderlich.

Der Server speichert die Partys im Arbeitsspeicher. Ein Neustart beendet laufende Partys. Weitere Hinweise zu LAN, Linkvorschau und öffentlichem Betrieb stehen in [PARTY.md](PARTY.md).

## Entwicklung

| Befehl | Zweck |
| --- | --- |
| `npm run tracks` | Streckenlängen für den Server und Kartensilhouetten neu erzeugen |
| `npm test` | Fahrphysik und Strecken testen |
| `cargo test --manifest-path backend/Cargo.toml` | Party-Logik testen |
| `npm run build` | Web-Build in `dist/` und lokale Soloversion `Apex-Rush.html` erzeugen |
| `npm run tracks` | Streckenlängen für den Server aktualisieren |

Nach Änderungen an den Streckenlängen die aktualisierte Datei `backend/tracks.json` mit einchecken und den Server neu bauen. Die GT-Motorsounds in `samples/gt/` werden beim Frontend-Build eingebettet.
