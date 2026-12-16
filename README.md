# Apex Rush

Apex Rush is a browser-based arcade racing game built with Three.js and a Rust server for private races. Race solo against the AI or join a private party of two to six drivers.

![Apex Rush – a red sports coupe by the Ferris wheel in Leipzig](public/apex-rush-leipzig.jpg)

Click the track name to choose from 18 tracks. Each card shows a preview image, the track layout, and its length. Races last one to three laps. In the garage, you can change your car type, paint, and accessories. Other drivers in your party see your changes immediately in the lobby.

## Creating props in Forma

All new props for every track must be modeled exclusively in **Forma**. Never generate new prop geometry procedurally in the game code, even for placeholders or fallback models. The game loads, places, and animates the synced models.

The [project rules for agents](AGENTS.md) explain the workflow and what to do if a model is missing.

## Running locally

The frontend requires Node.js 22.12 or later and npm. Run these commands from the project root, then open the URL printed by Vite.

```sh
npm ci
npm run dev
```

Solo races and the garage work without the Rust server. Party mode also requires a current stable Rust toolchain with Cargo. Open a second terminal in the project root and start the server.

```sh
npm run party
```

Select **Party → Create party** and share the link or the six-character code. The host can start the race once at least two drivers are in the lobby and everyone, including the host, has selected **Ready up**. A `localhost` link only works on the same device. To play on other devices on the same Wi-Fi network, run `npm run lan` and use the network address it displays.

## Settings

Click the gear icon to open settings. Under **Graphics**, you can switch between English and German, set the FPS cap, toggle the FPS counter, and adjust the field of view, camera shake, and HUD size. The game automatically adjusts the rendering resolution based on performance. Under **Audio**, you can turn music off independently of the five volume sliders.

Under **Controls**, click a key binding and press the new key. If the key is already assigned, the two actions swap keys. Press Esc to cancel. Your browser saves your settings and car locally in the current profile.

## Controls

| Key | Action |
| --- | --- |
| W / ↑ | Accelerate |
| S / ↓ | Brake or reverse from a standstill |
| A and D / ← and → | Steer |
| Space | Drift |
| Shift | Activate nitro |
| 1 / 2 / 3 | Chase / hood / bumper camera |
| P | Open the race menu or pause a solo race |
| Esc | Pause a solo race or leave the garage |

### Driving techniques

All cars share the same engine power, transmission, braking force, and nitro. Top speed is 240 km/h, or 280 km/h with manual nitro. In solo races, steering, suspension, and drift handling vary by car. In party mode, everyone uses the sports coupe setup.

- **Cornering** – Corner assist automatically eases off the throttle if you enter a turn too fast. Watch for the braking prompt and brake before tight turns. Release the brake as you turn in and get back on the throttle at the apex. Manual nitro overrides corner assist.
- **Drifting** – Tap Space as you turn in, then use the throttle to hold the drift angle. To correct your line, briefly countersteer and then steer back into the turn. Release the steering controls to end the drift. For an S-bend, pull the handbrake again and hold the opposite steering input longer.
- **Weight transfer** – In fast corners, briefly lift off the throttle and accelerate again to break rear traction. To start a pendulum drift, briefly steer away from the turn first.
- **Burnouts** – From a standstill, hold Space and then accelerate. Release Space to launch.
- **Jumps** – Use W and S to adjust the pitch and A and D to correct the roll. A level landing earns you nitro and a speed boost.

You can also race with a standard gamepad. Steer with the left stick, accelerate with RT/R2, and brake with LT/L2. Press A/Cross for the handbrake and X/Square for nitro.

## Hosting

You can deploy the frontend and backend from the same repository.

1. **Rust server on Render** – Create a web service with `backend` as the root directory, the Docker runtime, and one instance. The container reads `PORT`. The health check endpoint is `/health`.
2. **Frontend on Vercel** – Use the project root, set the build command to `npm run build`, and set the output directory to `dist`.
3. **Connection** – Before building, set `VITE_PARTY_URL` in Vercel to your server’s public WebSocket URL, such as `wss://your-service.onrender.com/party-ws`. Rebuild the frontend whenever you change this variable.

The server stores parties in memory. Restarting it ends all active parties. See [PARTY.md](PARTY.md) for more on LAN play, link previews, and public hosting.

## Development

| Command | Purpose |
| --- | --- |
| `npm run tracks` | Regenerate track lengths for the server and track outlines for the maps |
| `npm test` | Test driving physics and tracks |
| `cargo test --manifest-path backend/Cargo.toml` | Test party logic |
| `npm run build` | Generate the web build in `dist/` and the standalone solo version in `Apex-Rush.html` |

After changing track lengths, commit the updated `backend/tracks.json` and rebuild the server. The frontend build embeds the GT engine sounds from `samples/gt/`.
