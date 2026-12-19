# Apex reference laps

In a solo Classic race without opponents, the purple **◇ APEX** coupe shows the lap to beat for Diamond. It appears on a fresh course and when the personal record has reached Gold. Other time trials show the driver's own saved ghost when available. Beating Diamond brings back the personal ghost. The reference car never enters the standings.

The fastest completed lap of a finished solo Classic race counts, including flying laps and races with bots. Diamond requires beating the reference time. Gold allows an extra 9% and Silver an extra 25%, each rounded up to the next whole second. These margins are initial tuning values. Bronze rewards finishing, including solo Action.

## Updating the references

Run `node tools/medal-runs.mjs` from the racing project after a course or physics change, then run `node --test medal-targets.test.js medal-progress.test.js records.test.js`. Review the changes before shipping. The console lists course ID, length in metres, lap seconds, average km/h, hit count and frame count.

The tool drives the standard coupe from rest four times per course using a deterministic controller with different braking distances and lane choices. It uses the normal launch, analog steering, throttle, brakes, nitro and 120 Hz Kern physics. The fastest run sets the reference. These are automated developer benchmarks, so wall contact and imperfect lines can occur. Existing personal laps remain separate.

`medal-runs.json` stores the track length, finish time in milliseconds and base64-encoded samples. Each 20-byte little-endian sample contains the ghost recorder's distance as int32 followed by its eight pose fields as int16. Samples start at zero and run every 100 ms. The final sample uses the exact rounded finish time. Only the active reference is decoded.
