# TrueLoop SCADA (`tools/scada/`) — study + build plan (2026-12-23)

Status: PLAN, nothing built yet. Waiting for his go.

## Request
Eng. Elsayed: study this SCADA 10/10, watch the video moment by moment, work out how to build these things and apply them
for us. Source: LinkedIn post by Ahmed Tharwat, 2026-12-22, "SCADA Project with Siemens WinCC OA" (dairy plant demo
"HALIB", video 1:58). Studied from the post text and one frame every 2 s (59 frames); audio not reviewed.
Take the ideas, not the look: own code, symbols, 3D models and name.

## What the video shows (approximate video time)
| Time | Screen | What to learn from it |
|---|---|---|
| 0:00 | Plant overview | 5 plant KPIs + 8 area cards (3D picture, state, 2 values, "Open asset") |
| 0:04 | Arabic | Whole layout mirrors at runtime; tags, units and numbers stay left-to-right; the 2D/3D process is not mirrored |
| 0:08 | P&ID, 9 sheets | Prev / next / dropdown, "to sheet 06" links, grey equipment, moving lines coloured by medium, alarm frame round the symbol AND its value |
| 0:16 | Faceplates | Tabs Overview / Trend (motors add Alarms / Maintenance); "Open in Historian" |
| 0:22 | Asset search | Type `P` -> tag, name, sheet; choosing one opens the sheet zoomed 200 % on it |
| 0:26 | Commands | Mode Auto / Manual / Bypass / Maint.; permissives list; Start / Stop only enabled in Manual; confirm; speed ramps |
| 0:36 | ISO 3D | Same sheets in isometric 3D, live labels, links between sheets |
| 0:44 | 3D faceplates | The same faceplate opens from the 3D view |
| 0:52 | Floating trend | Right click -> Add to trend / Focus on its path / Open faceplate / Open in Historian; the trend window stays over the P&ID |
| 1:04 | Flow-path focus | Upstream / Both / Downstream: everything else dims, list of live values on the path |
| 1:10 | Alarms | Counters, Active / History / Shelved, details with trend, Shelve 1 h, Open P&ID, Acknowledge |
| 1:14 | Trends | Pens, saved views, limit lines, Run / Pause |
| 1:18 | Historian | 124 tags, ranges to 30 d, min / avg / max / last / samples, Export CSV |
| 1:22 | OEE | Rings, time-loss waterfall, Pareto, line states, 7-day heat map, stops with editable reason |
| 1:32 | CIP | 3 circuits, 7-step progress, supply / return / conductivity, chemical tanks, last cleans |
| 1:36 | Reports | Production, plan, losses, energy by area, Export |
| 1:40 | Equipment | Run hours, next service, work orders, faceplate |

Menu items never opened in the video: Batches, Shift logbook, Maintenance, Users & audit, Diagnostics.

## Weak points seen in it: do better here
1. 42 unacknowledged alarms, all "Cleared", most with the same time 15:45:24: looks like alarms raised at start-up. Ours: on-delay,
   deadband, SIG suppression and start-up inhibit.
2. P-201 shows Stopped while FT-201 stays near 42,000 L/h and the lines keep moving. Ours: flow is calculated from the running pumps.
3. "Downtime by reason" shows about 1 min in total, but the stops list beside it has a 6 min 20 s stop. Ours: every chart
   reads the same event list, with a test.
4. T-602 has a finished clean about every 7 min while it is also in use at 22-23 %. Ours: CIP needs the train isolated.
5. Bypass sits beside Auto with the same weight. Ours: role + reason + time limit + permanent banner + audit line.
6. Equipment shows wrong pictures (case packer = filler, air compressor = chiller). Ours: no picture rather than a wrong one.
7. Small grey text on black, right click needed. Ours: must work on a phone (long press), readable in daylight, light theme too.

## What we build
An RO water plant SCADA in the browser that runs on a process simulator: portfolio piece on the site, training for operators,
and a screen standard to copy into real projects. A banner always says SIMULATION. The site is static, so it has NO
connection to a PLC, and must never look as if it has one.

One file describes the plant; every screen is generated from it (the main idea to take from the video):
- `plant.js`: equipment (tag, type, area, EN / AR name, limits, service hours), sheets (x, y), lines (from, to, medium).
- P&ID, 3D, search, flow-path focus, faceplates, alarms, trends and equipment list all read it. Adding a pump = one row.

### Sheets
01 Overview; 02 Intake and raw water tank; 03 Multimedia filters + backwash; 04 Chemical dosing + cartridge filter; 05 HP pump + RO train;
06 Permeate tank, remineralisation, chlorine; 07 Distribution booster pumps; 08 CIP.

### Dairy -> water
| Video | Ours |
|---|---|
| HTST holding temperature (CCP) + divert valve | Permeate conductivity + off-spec dump valve |
| OEE rings | Availability x production x quality, named "plant performance", plus recovery, salt rejection, kWh/m3 |
| Time-loss waterfall | Lost m3: backwash, CIP, trips, low feed, high-tank stops |
| CIP 7 steps | RO CIP: flush, alkaline, soak, rinse, acid, soak, rinse |
| Bottle yield | Water balance: feed, permeate, concentrate |

### Modules (`tools/scada/`)
| File | Work | Reuse |
|---|---|---|
| `plant.js` | Plant description | `tools/pfd/` tag style |
| `sim.js` | 1 s step: tank levels, pump ramp, flow, pressure, DP, conductivity, interlocks, faults on demand | RO formulas of `ro-suite/engine.js` |
| `alarms-rt.js` | Active / cleared-unack / ack / shelved, delay, deadband, start-up inhibit | Conditions, P1-P4, Arabic text, cause and action from `alarms/engine.js` |
| `hist.js` | Ring buffer, min / avg / max, CSV; seeded history marked as simulated | - |
| `pid.js` | SVG symbols, moving lines, zoom, search, path focus (graph walk on the lines) | - |
| `faceplate.js` | One faceplate per type, commands, permissives, confirm, audit | - |
| `iso3d.js` | 3D of the same sheets with live labels | `stage`, `pipe`, `vtank`, `pumpSet`, `filterVessel`, picking in `ro-suite/scene3d.js`; `assets/three/` |
| `app.js`, `scada.css` | Shell, menu, AR / EN | `TL.init`, `assets/tl.css` |

### Colour rule
Grey = normal, running = filled, stopped = outline (never by colour alone). Red / orange / yellow only for alarms, each with a shape.
Medium colours stay pale. Values left-to-right inside Arabic.

## Phases (each one is usable and released alone)
1. Core: plant.js, sim, overview, sheets 02-08 in 2D, faceplates + commands, search, alarms, AR / EN, phone.
2. Analysis: floating trend, path focus, trends, historian + CSV, equipment hours, shift logbook.
3. 3D: isometric view, live labels, faceplate from 3D.
4. Performance: lost m3, water balance, CIP, daily report (print / PDF).
5. Training: instructor panel injects faults (pump trip, DP high, transmitter failure, membrane fouling); operator is timed and scored.

Taking it to a real project (separate decision, needs his WinCC version): tag list, alarms (already done by `tools/alarms/`),
symbols and faceplate standard. The screens themselves have to be rebuilt in WinCC; web code does not import as native screens.

## Tests before release
- `test/engine.test.js`: feed = permeate + concentrate each step; pump stopped -> flow goes to 0; interlock blocks Start; no alarms after a normal
  start-up; deadband / shelve / ack transitions; path focus on known routes; report totals = event list.
- `test/e2e.js`: every sheet AR + EN, phone + desktop, no overflow, faceplate Start / Stop, search -> zoom, offline, no console errors.

## Defaults taken (change if he says so)
Name "TrueLoop SCADA"; RO plant; dark theme first with a light option; phase 1 behind `?beta=1` until he approves it.
