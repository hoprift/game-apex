# Apex reference laps

In a solo Classic race without opponents, the purple **◇ APEX** coupe shows the lap to beat for Diamond. It appears on a fresh course and when the personal record has reached Gold. Other time trials show the driver's own saved ghost when available. Beating Diamond brings back the personal ghost. The reference car never enters the standings.

The fastest completed lap of a finished solo Classic race counts, including flying laps and races with bots. Diamond requires beating the reference time. The reference is the recorded lap closest to 1.2% above the fastest simulated time, excluding ties with the fastest. At least one simulated lap must beat it. Gold uses the fourth fastest of 16 standing starts. Silver and Bronze allow 8% and 22% over the median standing start. These three targets round up to whole seconds. Solo Action can earn Bronze within the same time limit. Existing awards remain unlocked.

## Updating the references

Run `node tools/medal-runs.mjs` from the racing project after a course or physics change, then run `node --test medal-targets.test.js medal-progress.test.js records.test.js`. Review the changes before shipping. The console lists course ID, fastest lap, Diamond reference and fastest standing start (milliseconds), followed by Gold, Silver and Bronze (seconds).

The tool drives the standard coupe for 16 two-lap runs per course using a deterministic controller with different braking distances, lane choices boost pad approaches and nitro timing. Both standing and flying laps qualify. It uses the normal launch, analog steering, throttle, brakes, nitro and 120 Hz Kern physics. These are automated developer benchmarks, so wall contact and imperfect lines can occur. Existing personal laps remain separate.

`medal-runs.json` stores the track length, finish time in milliseconds and the other three targets in seconds. `medal-ghosts/<course>.js` holds the base64-encoded samples of one reference lap, which the game loads together with the course. Each 20-byte little-endian sample contains the ghost recorder's distance as int32 followed by its eight pose fields as int16. Samples start at zero and run every 100 ms. The final sample uses the exact rounded finish time. Only the active reference is loaded and decoded.
