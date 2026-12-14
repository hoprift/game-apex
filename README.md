# Apex Rush

Arcade-Rennspiel im Browser mit Three.js und einem Rust-Server für private Rennen. Fahre solo gegen die KI oder in einer privaten Party mit insgesamt zwei bis sechs Fahrern.

![Apex Rush – gelbes Hypercar an der Küste](public/apex-rush-hyper.jpg)

Wähle eine von zehn Strecken und fahre eine bis drei Runden. In der Garage kannst du Fahrzeugtyp, Lackierung und Anbauteile ändern. In einer Party sehen die anderen Fahrer deine Änderungen direkt in der Lobby.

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

Wähle **Party → Party erstellen**. Teile den Link oder den sechsstelligen Code. Sobald mindestens zwei Fahrer in der Lobby sind, kann der Host das Rennen starten. Ein Link mit `localhost` funktioniert nur auf demselben Gerät. Für weitere Geräte im WLAN nutze `npm run lan` und die angezeigte Netzwerkadresse.

## Steuerung

| Taste | Aktion |
| --- | --- |
| W / ↑ | Gas geben |
| S / ↓ | Bremsen, im Stand rückwärtsfahren |
| A und D / ← und → | Lenken |
| Leertaste | Driften |
| Shift | Nitro |
| Esc | Im Solorennen pausieren oder die Garage verlassen |

## Hosting

Frontend und Backend können aus demselben Repository bereitgestellt werden.

1. **Rust-Server auf Render** – Erstelle einen Web Service mit dem Stammverzeichnis `backend`, der Docker-Laufzeit und einer Instanz. Der Container liest `PORT`. Der Healthcheck liegt unter `/health`.
2. **Frontend auf Vercel** – Verwende das Projektverzeichnis, den Build-Befehl `npm run build` und das Ausgabeverzeichnis `dist`.
3. **Verbindung** – Setze in Vercel vor dem Build `VITE_PARTY_URL` auf die öffentliche WebSocket-Adresse deines Servers, etwa `wss://dein-dienst.onrender.com/party-ws`. Nach Änderungen an der Variable ist ein neuer Frontend-Build erforderlich.

Der Server speichert die Partys im Arbeitsspeicher. Ein Neustart beendet laufende Partys. Weitere Hinweise zu LAN, Linkvorschau und öffentlichem Betrieb stehen in [PARTY.md](PARTY.md).

## Entwicklung

| Befehl | Zweck |
| --- | --- |
| `npm test` | Fahrphysik und Strecken testen |
| `cargo test --manifest-path backend/Cargo.toml` | Party-Logik testen |
| `npm run build` | Web-Build in `dist/` und lokale Soloversion `Apex-Rush.html` erzeugen |
| `npm run tracks` | Streckenlängen für den Server aktualisieren |

Nach Änderungen an den Streckenlängen die aktualisierte Datei `backend/tracks.json` mit einchecken und den Server neu bauen. Die GT-Motorsounds in `samples/gt/` werden beim Frontend-Build eingebettet.
