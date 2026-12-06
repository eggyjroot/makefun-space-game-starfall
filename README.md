# STARFALL SURVEY — Deep Space Exploration

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/eggyjroot/makefun-space-game-starfall/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/eggyjroot/makefun-space-game-starfall/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)


A complete, offline space-exploration game in a single HTML file. Pilot the
survey ship **SSV Starfall** across the Kepler-442 sector: chart 12 procedurally
placed planets, scan their surfaces, harvest resources, refuel at Waystation
Meridian, and recover the 3 Ancient Artifacts hidden among the worlds.

## Play

Open `game/index.html` in a desktop browser (Chrome recommended), or build first:

```sh
node main.ts          # copies game/ -> out/
# then open out/index.html, or serve it:
python3 -m http.server 8000 --directory out
```

No network requests, no external assets — everything (art, physics, UI) is
generated in code with Canvas 2D.

## Controls

| Input | Action |
|---|---|
| `W A S D` / Arrow keys | Thrust |
| Mouse click | Set course (autopilot waypoint); click a planet to target it |
| `E` / `Space` | Survey-scan a nearby planet, then collect its resources |
| `F` | Refuel, patch hull, and sell cargo at Waystation Meridian |
| `Shift` | Boost (burns fuel faster) |

## Objective

- **Win:** recover all **3 Ancient Artifacts** and chart at least **8 planets**.
- **Lose:** run out of fuel away from the station and drift to a stop.
- Watch the HUD: fuel, hull, and cargo are finite. Volcanic and gas-giant
  approaches are profitable but rough on the hull. The Discovery Log records
  every find; the sector minimap (bottom-right) tracks charted worlds.

## Features

- Seeded procedural sector: 12 named planets across 8 world types (ocean,
  rocky, gas giant, ice, volcanic, crystal, jungle, desert), each with its
  own resource, hazard profile, and survey text.
- Smooth Newtonian ship handling with engine particles and click-to-fly autopilot.
- Scanning with progress ring, resource collection, credits economy, station refuel/sell loop.
- Parallax starfield (3 layers), nebula gradients, glowing banded planets with rings.
- Deterministic demo scenes for screenshots: `index.html?shot=1..4` (flight,
  scanning, discovery log, victory), `?seed=N` for a different sector.

## Structure

```
main.ts                  build entry — copies game/ to out/
game/index.html          the entire game (HTML + CSS + JS, no dependencies)
screenshots/             real renders of the running game
vendor/makefun-game.ts   placeholder — replace with the kit file before submitting
```
