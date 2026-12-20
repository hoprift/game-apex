![Apex Rush — Hoprift arcade racing](docs/images/apex.svg)

# Apex Rush

Race through Rio de Janeiro at sunset, take a lap around Leipzig or head for the moon. Apex Rush is a Three.js racing game with 21 tracks and a shared Kern simulation for browser and server. Drive alone, compete against AI drivers or invite up to five friends to a private race.

[Run locally](#running-locally) · [Controls](#controls) · [Driving techniques](#driving-techniques) · [Development](#development)

[![Chase camera behind the red coupe as the field leaves the starting grid in Rio](docs/images/rio-race.jpg)](docs/images/rio-race.jpg)

## Set up a race

Choose **Edit** above **Play** to change the track, set one to three laps and pick an opponent difficulty. Turn opponents off for a clear track. Choose **Classic** for a straight race or **Action** to collect and throw items. Open **Garage** to change the car, paint and accessories. The lobby scenery follows your track selection.

For multiplayer, create a party in Hoprift Social, invite the other drivers, select Apex Rush and choose **Play together**. The host can schedule a single race or a championship of 2–10 races. Everyone, including the host, must ready up before each start. After finishing, use the left and right arrows to follow drivers still on the track. Reloading the game attempts to reclaim your seat in an active party.

## Solo medals and party races

Finish a solo race with a lap at or below the bronze target to earn bronze. Races against AI and races with items count. For silver, gold and diamond, finish a Classic race. Your fastest lap in that race counts. Each course card shows four medal slots. Hover over a card or focus it to see your Classic best lap and all four targets above the grid. Beat the [Apex reference lap](docs/medal-runs.md) for diamond. Turn opponents off in Classic to see the reference car on your first attempt and when chasing diamond after gold.

After a party race, vote for the next course before marking yourself ready. You can change your vote until then. A tie favors the scheduled course if it shares the lead, then course list order. At the end of a championship the podium celebrates the overall standings with the drivers’ cars.

## Running locally

Use Node.js 24 or later and npm. The pinned Kern runtime is included in `vendor/`. Its archive integrity is locked in `package-lock.json`. Solo play needs no Rust compiler. Multiplayer also requires stable Rust (edition 2024), Cargo and a C toolchain for QuickJS. Run these commands from the project root, then open the URL printed by Vite.

```sh
npm ci
npm run dev
```

For multiplayer, run `npm run party` in another terminal. Vite forwards the ticket request and WebSocket on port 5173. To run the built game and server together, use `npm run build` followed by `npm run party` and open [Racing](http://127.0.0.1:5345/).

For a local closed test, run `npm run party:closed` after building and open [port 5347](http://127.0.0.1:5347/). See the [party guide](PARTY.md) (German) for access details and championship scoring.

## Settings

Click the gear icon to open settings. Under **Graphics**, you can switch between English and German, set the FPS cap, toggle the FPS counter, and adjust the field of view, camera shake, and HUD size. The game automatically adjusts the rendering resolution based on performance. Under **Audio**, you can turn music off independently of the five volume sliders.

Under **Controls**, click a key binding and press the new key. If the key is already assigned, the two actions swap keys. Press Esc to cancel. The game uses the Hoprift SDK for saved data and falls back to browser storage for standalone preferences.

## Controls

| Key | Action |
| --- | --- |
| W / ↑ | Accelerate |
| S / ↓ | Brake or reverse from a standstill |
| A and D / ← and → | Steer |
| Space | Drift |
| Shift | Activate nitro |
| Left / right mouse button | Throw an item forward / backward in Action mode |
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

Keep a drift going through a change of direction to increase its multiplier. Pass cleanly during a drift for extra points or skim a wall without touching it to charge nitro. Listen for the three charge levels and watch the sparks turn blue, gold and pink. In graphics settings, adjust camera dynamics or disable the nitro streaks.

Finishes within 0.2 seconds trigger a slow-motion replay when both times are available. Skip with Enter, Space, Esc or the bottom face button on a gamepad.

On the home straight, passing a rival, landing cleanly or releasing a perfect drift can set off a wave in the stands. The finish board briefly repeats special moments. Tracks without home straight bleachers skip the crowd effect. Drift Pass marks a validated drifting overtake. Late Lead requires taking first place in the final 200 metres of the race.

Hit a full roadside stack at 32 m/s (115.2 km/h) or faster to trigger Chain Reaction. Barrels and cones tumble, while ice and fruit crates scatter. These local effects do not change speed, points or race order. Stacks reset out of view for the next lap. The presentation uses Forma media pack `apex-rush@4`.

## Creating props in Forma

All new props for every track must be modeled exclusively in **Forma**. Never generate new prop geometry procedurally in the game code, even for placeholders or fallback models. The game loads, places, and animates the synced models.

The [project rules for agents](AGENTS.md) explain the workflow and what to do if a model is missing.

## Kern integration

The browser uses Kern WebAssembly. The Rust server uses native engine-core with the same driving rules embedded via QuickJS. The same Rust process handles HTTP, login, tickets, WebSockets and SQLite storage. The client renders with Three.js, predicts local movement and reconciles with the authoritative 120 Hz server. Each race runs on its own Rust thread. The standalone HTML embeds the WASM binary and is for solo play.

To upgrade Kern, refresh the matching native engine source in `backend/vendor/engine-core`, replace the versioned SDK archive, update the local npm dependency and version/ABI check in `kern.js`, then rerun the builds and tests. The browser build and server must use the same release. Kern 0.21.0 is pinned in this checkout.

## Development

Kern 0.42.0 provides drift transfers and bonuses, rival tactics, race event tracking and stable rival rows. It also handles the item packet simulation, wheel grip sampling, crowd reactions, rendering budgets and remote poses. Both the browser and the party backend use the same package. Apex chooses track-dependent limits and renders cues. Game SDK 1.9.0 saves lap ghosts under the existing storage keys, connects the audio mixer, binds the settings dialog, key hints, frame limiter and HUD, and manages the ticket request and WebSocket packet helpers. The party server retains the existing race protocol and authority.

Run `npm run test:bindings` after the build to check FPS display, key remapping and the help overlay in Edge. Run `npm run test:party` to validate the backend and party protocol.

| Command | Purpose |
| --- | --- |
| `npm run build:render` | Build the Vite client and the Rust server in release mode |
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
