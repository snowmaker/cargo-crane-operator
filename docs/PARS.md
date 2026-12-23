# Timing the five jobs in v2

Scores use the game clock. One real second advances the crane by 1.5 seconds. Timing starts with the first movement or lock and ends with the last unlock. Menus pause the simulation. Looking through the floor, planning a lift and waiting for a gap in the fog all count.

## Method

The acceptance recordings in `tests/routes` verify repeatable completions with the arrow keys and virtual joystick. We set the pars with a separate deterministic operator in `tools/operator.mjs`. It reads a layout rounded to half metres, estimates braking with a variable safety margin and sends arrow and Shift states through the live input handler. The measurement cadence is 14–19 frames per observation on the 60 Hz simulation clock. The command queue adds 23–36 frames at that clock, equivalent to 256–400 ms of real reaction time. Each operator has a braking bias, an error in judging alignment, a tendency to overcorrect and noise on the speed and sway readings. It may lift, try again and accept a wide cover after a failed attempt. There is no search, save or access to future weather.

Outside the monitor's visibility radius the operator uses the row plan, coarse trolley marks and old bearings from the waterside signalman. Cautious operators wait for openings. Others commit once they think the load is lined up. This is a skilled controller with imperfect observations, including a mechanical estimate of where the lever will take the trolley. Its results are simulated trials. A new player may take considerably longer.

Run from the project root with Node 24.

```sh
mkdir -p work/v2
node tools/study.mjs calibration 80 work/v2/pars.csv
node tools/study.mjs validation 100 work/v2/validation.csv
```

We used [80 trials per job](v2-calibration.csv) to set the pars, then froze them and ran 100 new seeds per job. Compare the two generated CSV files with `docs/v2-calibration.csv` and `docs/v2-runs.csv`. Both sets reproduced byte for byte on Node 24.23.0. Daily calibration starts on 1 January 2027 and samples every other day. Validation uses the alternating dates starting on 2 January. No trial is discarded. A clear means all moves released within the trial horizon, with a separate 98-second limit per leg. These limits only constrain the test. The game continues after par.

| Job | Calibration median | Multiplier | Par | Trial horizon |
|---|---:|---:|---:|---:|
| Slack water | 191.17 s | 1.08 | 3:30 | 300 s |
| Westerly | 199.70 s | 1.11 | 3:45 | 330 s |
| Open the hatch | 255.62 s | 1.10 | 4:45 | 420 s |
| Out of gauge | 33.20 s | 2.60 | 1:30 | 150 s |
| Fog shift | 191.12 s | 0.96 | 3:05 | 300 s |

Round up to five seconds. The first three margins allow an extra approach. The single yacht starts under the head and has room for an extended settling period. The fog par rewards using a bearing to commit before the bank completely clears. Waiting for a gap remains a safe way to complete the shift. For the daily ship the reach and weather model has separate allowances for the last alignment. Calibration indicated about 15–19% more time than the former formula for imports, exports and relays. The new factors are 1.25 for discharge and relay, 1.31 for export and 1.11 for the hatch. The yacht has 58 additional seconds. Daily pars top out at five minutes. The 30-year calendar check found 74 four-move hatch jobs whose uncapped estimates ran from 305 to 315 seconds. We drove [these 74 dates](v2-hatch-check.csv) using `operate(dailyShip(date), operatorSeed, {limit:420})`. All 74 cleared. The median was 278.01 seconds and 60 finished within five minutes. This separate check did not replace any of the held-out trials below. Daily validation covers stack access, truck turnover and the order of the moves separately from driver timing.

## Held-out results

| Job | Cleared | Median | 90th percentile | Clean | At or under par | Three stars |
|---|---:|---:|---:|---:|---:|---:|
| Slack water | 100/100 | 190.62 s | 203.59 s | 95 | 98 | 93 |
| Westerly | 100/100 | 200.13 s | 213.20 s | 54 | 100 | 54 |
| Open the hatch | 100/100 | 259.34 s | 280.84 s | 38 | 94 | 37 |
| Out of gauge | 100/100 | 33.41 s | 39.15 s | 100 | 100 | 100 |
| Fog shift | 100/100 | 190.84 s | 220.64 s | 97 | 25 | 25 |
| Daily ships | 100/100 | 147.13 s | 230.29 s | 71 | 91 | 67 |

The [raw validation trials](v2-runs.csv) include every seed, delay, correction count, wait, impact and alarm. Fog added 16.1 game seconds of waiting on average. The hatch required the most care for a Clean star. The hardest three-star job was midnight. None of the 500 held-out shift runs reached red. One daily trial, the yacht on 9 February 2027, logged one short alarm. The browser test replays those inputs through the standalone game and checks the red square and four-point deduction.

## Swing and free motion

The sway meter combines absolute line angle with 72% of the angle corresponding to tangential speed divided by √(gL). It takes the Euclidean length of these two angles. We subtract up to 3.45° from the angle term for a lean in the direction of sustained acceleration or wind, smoothed over 0.43 s. Steady trolley speed alone contributes nothing. Amber starts above 6.2° for 1.32 s. Red starts above 11.2° for 0.76 s, above 8.3° for 3.85 s or immediately above 15.8°. It clears below 8.6° for 0.4 s. A red second costs six points, rounded once per job with a one-point minimum. Repeated alarms or more than three red seconds cost Clean. Swing time uses the shift clock.

The parity fixtures run the client's own integrator in a separate VM. The comparison uses the same input on each continuous free arc and resynchronizes when contact, a rail, a seated load or the wind shadow applies. The normal sea roll is checked separately from the 2.85-second weight transfer on the hull. We test identical exposure, rope rates, trolley motion and cargo coefficients, including a separate arc with the original 9 t cover. The working cover remains 27 t. Shoulder contact, binding, shelter and release are covered by dedicated physical fixtures.
