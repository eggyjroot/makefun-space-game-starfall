# STARFALL SURVEY — Deep Space Exploration

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/eggyjroot/makefun-space-game-starfall/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/eggyjroot/makefun-space-game-starfall/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)


A complete, offline **3D** space-exploration game in a single HTML file —
hand-written WebGL engine, no libraries, no network requests. Pilot the
survey ship **SSV Starfall** across the Kepler-442 sector: chart 12
procedurally placed worlds, run timing-lock surveys, push **Deep Scan
Gambles** for multiplying rewards, fill your **Star Atlas** with stamps and
medals, work Meridian contracts, and out-chart a **rival surveyor fleet**
that claims worlds while you fly. Recover the 3 Ancient Artifacts, finish
with an S-rank survey.

## Play

Open `game/index.html` in a desktop browser (Chrome recommended), or build first:

```sh
node main.ts          # copies game/ -> out/
# then open out/index.html, or serve it:
python3 -m http.server 8000 --directory out
```

No network requests, no external assets — the 3D engine (shaders, planet
surfaces, nebula sky, ship and station models, particles), the synthesized
audio and all UI are generated in code. Renders in HD at your display's
pixel ratio with antialiasing.

## Controls

| Input | Action |
|---|---|
| `W A S D` / Arrow keys | Thrust |
| Mouse drag / wheel | Orbit camera / zoom |
| Mouse click | Autopilot course; click a planet to target it |
| `E` | Start survey · press in the green to lock nodes · collect |
| Hold `E` | **Deep Scan Gamble** — pot multiplies, hull drains; release to bank |
| `Q` | Vent scanner heat |
| `F` | Dock: refuel, sell cargo, repair hull at Waystation Meridian |
| `1` `2` `3` | Buy shipyard upgrades (engine / scanner / cargo) |
| `C` | Reroll contracts at the station |
| `Shift` | Boost (FOV kick, burns fuel faster) |
| `M` | Mute synthesized audio |

## Objective

- **Win:** recover all **3 Ancient Artifacts** and chart at least **8 planets**.
- **Lose:** hull breach, or run out of fuel away from the station.
- Fuel burn is tuned so route planning matters: roughly 3–4 worlds per tank.
  Repairs cost credits; solar storms warn with a countdown, then drain hull
  unless you shelter at Meridian. The rival fleet claims uncharted worlds
  over time — claimed worlds pay half.

## Features (all visible in the screenshots)

- **Real 3D WebGL engine written from scratch**: procedural GLSL planet
  surfaces (specular oceans + clouds, cratered rock, banded gas giants with
  storm spots, cracked ice, emissive lava fissures, faceted crystal, jungle
  canopy, dune seas), fresnel atmospheres, ring systems, nebula sky shader,
  parallax starfield, asteroid debris fields, primitive-built ship and
  rotating ring station, chase camera with orbit/zoom/boost-FOV/damage-shake,
  GPU particles and speed lines.
- **Signature mechanic — Deep Scan Gamble**: hold `E` on a surveyed world;
  the credit pot multiplies the longer you hold while hull drains, heat
  redlines and storms may wake. Release to bank; redline burns half the pot.
- **Active survey loop**: timing-lock minigame with scanner heat management
  (`Q` vents; overheat aborts and scorches the hull).
- **8 mechanically distinct world types**: lava = heat risk + 2x pay, ice =
  fuel siphon, crystal = artifact resonance bonus, gas = slow survey + 2.5x
  payout, ocean = hull bio-gel, jungle = reveals nearest world, desert =
  buried-cache gamble, rocky = heavy ore yields.
- **Star Atlas collection**: 12 planet stamps + 7 survey medals (First Chart,
  Storm Survivor, Deep Diver, Artifact Hunter, Contract Ace, Rival's Bane,
  Cartographer), shown at the station.
- **Rival surveyor AI**: a red rival ship races to claim worlds (minimap +
  labels); claimed worlds pay half.
- **3 rotating Meridian contracts** (hauls, type surveys, storm runs,
  anomaly hunts, cargo quotas) with credit rewards.
- 3 Ancient Artifacts with lore, 4 anomalies, sector bonuses at 4/8/12
  planets, shipyard upgrades, Surveyor Rank S/A/B/C.
- **Synthesized WebAudio**: engine hum, scan locks, dock clunks, storm
  alarms, win sting, ambient pad — zero audio files, `M` mutes.
- 30-second guided onboarding, sector seed display + **New Sector**
  regeneration for replayability, live minimap and discovery log.
- Deterministic screenshot presets: `index.html?shot=1..4` (poster flight,
  deep-scan gamble, shipyard + Atlas, victory), `?seed=N` for a new sector.

## Structure

```
main.ts                  build entry — copies game/ to out/, writes dossier.json
game/index.html          the entire 3D game (HTML + CSS + JS + GLSL, no dependencies)
screenshots/             real 1920x1080 renders of the running game
vendor/makefun-game.ts   make.fun kit library (copied unchanged from the kit)
```
