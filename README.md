# STARFALL SURVEY 3D — 36 worlds, 3 sectors, 3 hulls, 1 eclipse boss, rover landings, 36 specimens, 90 medal tiers

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/eggyjroot/makefun-space-game-starfall/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/eggyjroot/makefun-space-game-starfall/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)


A complete, offline **3D** space-exploration game in a single HTML file —
hand-written WebGL engine, no libraries, no network requests. Chart
**36 worlds across 3 sectors**, push **Deep Scan Gambles** with a rising
chain multiplier, land a **rover** on alien surfaces, out-chart **three
rival captains**, and break the **Eclipse Warden** guarding the final
artifact. All names, lore, mechanics and visuals are original.

## Play

Open `game/index.html` in a desktop browser (Chrome recommended), or build first:

```sh
node main.ts          # copies game/ -> out/
# then open out/index.html, or serve it:
python3 -m http.server 8000 --directory out
```

No network requests, no external assets — the 3D engine (shaders, planet
surfaces, nebula sky, smooth lathe-built ships/station/boss, rover terrain,
particles), the synthesized audio and all UI are generated in code. Renders
in HD at your display's pixel ratio with antialiasing.

## Controls

| Input | Action |
|---|---|
| `W A S D` / Arrow keys | Thrust (drive in rover mode) |
| Mouse drag / wheel | Orbit camera / zoom |
| Mouse click | Autopilot course; click a planet to target it |
| `E` | Survey · lock nodes · collect · pulse-lock drones/boss nodes |
| Hold `E` | **Deep Scan Gamble** — pot × chain multiplies, hull drains; release to bank |
| `Q` | Vent scanner / boss-channel heat |
| `F` | Dock (refuel, sell at market, repair) · jump at a sector gate |
| `L` | Land rover on a surveyed landable world · lift off |
| `1` `2` `3` | Buy shipyard upgrades (engine / scanner / cargo) |
| `C` | Reroll contracts at the station |
| `Shift` | Boost (FOV kick; dodge Warden pulses at speed) |
| `M` | Mute synthesized audio |

Station shop (hulls, crew, crafting) is mouse-driven in the dock panel.

## Objective

- **Win:** recover all **3 Ancient Artifacts** and chart at least **18 worlds**
  within the 12-day expedition (Endless Drift continues after victory).
- **Lose:** hull breach, stranded without fuel, or Day 12 ends short of the goal.
- Artifacts open sector gates: Kepler-442 Reach → Vesperine Drift → Cinder
  Expanse, where the Eclipse Warden seals Artifact III.
- Fuel, lane wear, market prices and three rival captains make every route
  a decision. Claimed worlds pay half.

## Features (all visible in the screenshots)

- **Smooth modern 3D engine from scratch**: 96×64-segment procedural GLSL
  planets (4-octave FBM: specular oceans + clouds, cratered rock, banded
  gas giants, cracked ice, emissive lava, crystal, jungle, dunes),
  two-layer fresnel atmospheres, feathered rings, domain-warped nebula
  skies per sector, cinematic teal/orange grade with dither anti-banding,
  distance haze. Ships, station, drones and the Warden are smooth
  lathe/grid-built with per-vertex normals, PBR-style fresnel/soft-specular/
  env-reflection shading, shader panel lines, ribbon engine trails and a
  critically-damped chase camera. No flat shading anywhere.
- **Signature mechanic — Deep Scan Gamble + chain**: hold `E`; the pot
  multiplies while hull drains and heat redlines. Consecutive banks build a
  ×2/×3/×4 chain that docking resets.
- **Boss — the Eclipse Warden**: scan-lock 3 orbiting shield nodes while
  dodging telegraphed eclipse pulses at speed, then channel its exposed
  core under pressure. HP bar + glowing nodes.
- **Rover landings**: 3 landable worlds with procedural heightfield terrain
  (lava pools, crystal flats, ocean shores), six-wheel rover, 3 sample
  cores each, your ship holding orbit overhead.
- **3 hulls**: SSV Starfall (Surveyor), Mule of Meridian (Prospector —
  big cargo, slow, tough), Tern Dart (Interceptor — fast, fragile), each
  with a distinct smooth silhouette.
- **Living economy**: daily-moving cargo market with price-war crashes,
  lane wear on busy routes, 3 hireable crew (engineer / cartographer /
  gambler), 8 craftable survey modules from cargo combos, bidding
  contracts against the captains.
- **3 rival captains**: Ilya Brandt (Claimant), Noor Haddad (Broker),
  Cass Vane (Saboteur) — claims, price wars, magpie-drone sabotage and
  scanner jams, with taunt ticker.
- **Enemies & weather**: magpie scavenger drones strip uncharted worlds
  (pulse-lock to stop them), ion-veil wraiths drain heat capacity; solar
  storms, ion veils (heat ×2, payout +50%) and void calms (fuel ×0.5).
- **Collection**: 36 specimens (one per world, rare variants via deep
  banks and rover cores) and 30 medals in Bronze/Silver/Gold tiers —
  90 tiers in the Star Atlas.
- **12-day expedition clock** with end-of-day summaries; modes:
  Expedition, Endless Drift, Daily Seed, Ironman. Projected S/A/B/C rank
  live in the HUD.
- **Synthesized WebAudio**: engine hum, scan locks, dock clunks, weather
  alarms, boss pulses, win sting, ambient pad — zero audio files.
- Deterministic screenshot presets: `index.html?shot=1..4` (sector-2
  poster, Warden boss + Deep Scan, station shipyard/market/crafting/Atlas,
  rover surface), `?seed=N`, `?mode=expedition|endless|daily|ironman`.

## Structure

```
main.ts                  build entry — copies game/ to out/, writes dossier.json
game/index.html          the entire 3D game (HTML + CSS + JS + GLSL, no dependencies)
screenshots/             real 1920x1080 renders of the running game
vendor/makefun-game.ts   make.fun kit library (copied unchanged from the kit)
```
