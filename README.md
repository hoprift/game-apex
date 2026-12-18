# Apex Rush

Apex Rush is a browser-based arcade racing game built with Three.js and the Kern Rust/WebAssembly runtime for solo and private races. Race solo against the AI or join a private party of two to six drivers.

![Apex Rush – a red sports coupe by the Ferris wheel in Leipzig](public/apex-rush-leipzig.jpg)

Click the track name to choose from 18 tracks. Each card shows a preview image, the track layout, and its length. Races last one to three laps. In the garage, you can change your car type, paint, and accessories. Other drivers in your party see your changes immediately in the lobby.

## Creating props in Forma

All new props for every track must be modeled exclusively in **Forma**. Never generate new prop geometry procedurally in the game code, even for placeholders or fallback models. The game loads, places, and animates the synced models.

The [project rules for agents](AGENTS.md) explain the workflow and what to do if a model is missing.

## Running locally

Use Node.js 24 or later and npm. The repository includes the Kern SDK pinned in package.json in `vendor/`. Its archive integrity is locked in `package-lock.json`. Solo play needs no Rust compiler. Multiplayer also requires stable Rust (edition 2024), Cargo and a C toolchain for QuickJS. Run these commands from the project root, then open the URL printed by Vite.

```sh
npm ci
npm run dev
```

For multiplayer, run `npm run party` in another terminal. Vite forwards the ticket request and WebSocket on port 5173. To run the built game and server together, use `npm run build` followed by `npm run party` and open [Racing](http://127.0.0.1:5345/).

Select **Party → Create party** and share the invitation. All drivers must be ready before the host starts. For a password-protected test, run `npm run party:closed` after building and open [the private game](http://127.0.0.1:5347/) or [the dashboard](http://127.0.0.1:5347/test). The password is in `.local/zugang.txt`. These links work on this computer only. See [PARTY.md](PARTY.md).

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

## Kern integration

The browser uses Kern WebAssembly. The Rust server uses native engine-core with the same driving rules embedded via QuickJS. The Node gateway handles HTTP, tickets and storage. The client renders with Three.js, predicts local movement and reconciles with the authoritative 120 Hz server. Each race runs on its own Rust thread. The standalone HTML embeds the WASM binary and is for solo play.

To upgrade Kern, refresh the matching native engine source in `backend/vendor/engine-core`, replace the versioned SDK archive, update the local npm dependency and version/ABI check in `kern.js`, then rerun the builds and tests. The browser build and server must use the same release. The previous Rust party protocol is incompatible.

## Development

| Command | Purpose |
| --- | --- |
| `npm run tracks` | Refresh track and action test fixtures and map outlines |
| `npm test` | Test driving, items, records and tracks |
| `npm run test:forma` | Test the Forma workflow |
| `npm run build` | Generate dist, Apex-Rush.html and previews |
| `npm run test:party` | Test the built site and multiplayer, including local TLS with OpenSSL |
| `npm run test:browser` | Test the standalone game, built multiplayer and complete solo laps in Edge. Set KERN_BROWSER for another Chromium executable |
| `node browser-cycles.mjs` | After building, start and leave four solo races in one Edge tab. Report software rendering FPS, heap after collection and canvas count |
| `node browser-benchmark.mjs` | Measure four start assets and time to menu in three fresh contexts. Set RACING_SHAPED=1 for a 2 MB/s download cap |
| `node drive-benchmark.mjs` | Measure six-driver standings and WASM call costs |
| `node render-benchmark.mjs` | Compare Sole instance updates against local Git revision 5e5d28b |
