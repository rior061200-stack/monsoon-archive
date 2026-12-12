[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/rior061200-stack/monsoon-archive/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/rior061200-stack/monsoon-archive/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

Bounty: https://make.fun/bounty/best-maze-game-20261212-1200

# THE MONSOON ARCHIVE — 12 flooded halls, 48 tide gates, 24 sluice levers, 36 ledgers, 3 endings

Sari, a harbour archivist, has one monsoon night to rescue **36 ledgers**
from **12 flooded halls** before the highest tide at **04:40**. One chained
system: **the tide rises every second, the tide opens and closes 48 gates,
and every one of 24 sluice levers drains one corridor while drowning
another — so the way out is never the way in.**

![Hall 7 mid-run: maze, yellow boat exit, filling map, tide clock](screenshots/1-balai-tujuh-pasang-naik.jpg)

## The game

- **12 named halls** (Balai Garam → Balai Pasang Tertinggi), seeded braided
  mazes growing 15×11 → 31×21. Lower halls flood faster, so the clock
  tightens for a reason you can read. Par time + 1–3 stamps per hall,
  harbour atlas between halls, progress saved.
- **48 tide gates** (red shut / green open, numbered G1…): they flip as the
  tide climbs, mid-run. Loops mean a shut gate reroutes you, never traps you.
- **24 sluice levers** (L1…): pull one and corridor A drains while corridor
  F drowns. Zones A–F are lettered on the floor and named in the night ledger.
- **36 ledgers**, 3 per hall in real dead ends — a wrong turn costs seconds
  and lantern oil, but the dead end always pays. **3 endings** at dawn by
  ledgers rescued (30+ / 18–29 / under 18).
- **Tools:** chalk trail + click-the-map chalk ✕, oil flares that ink the map
  open (Q), wading boots from hall 5, sprint on lantern oil (Shift).
- **BUKU JAGA MALAM** panel: map that fills as you go, tide clock to 04:40,
  water bar, steps, hall time, ledgers, gates/levers, and one handwritten
  line that remembers what you just did.
- The only saturated yellow in the game is the boat: **PERAHU / EXIT ⛵**.

**Controls:** WASD/arrows move · Shift sprint · E lever/ledger · Q flare ·
Tab atlas · R restart hall · M mute · click map = chalk mark · mouse works too.

**Sound:** procedural WebAudio — monsoon rain that thickens with the tide,
wading ripples, gate creaks, lever clank, ledger stamp, boat bell. No files.

**Tech:** plain HTML + canvas ES modules, no dependencies, no network
requests, all art drawn in code. Opens from disk or any static server.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
# or open game/index.html in desktop Chrome
```

## Files

```
game/index.html          page: canvas + night-ledger panel
game/styles.css          paper ledger panel, 1280x800 stage
game/twelve-halls.js     TWELVE_HALLS, totals 48/24/36, tide clock
game/maze-generator.js   seeded braided mazes, gates/ledgers/levers placed
game/tide-and-gates.js   tide, gate cycles, lever zones, wading depth
game/painted-renderer.js bookshelf walls, flood water, Sari, yellow boat
game/atlas-and-finish.js harbour atlas of 12 halls, dawn finish, endings
game/filling-map.js      map that inks in as you walk
game/hud-night-ledger.js tide clock, counters, the remembering note
game/rain-audio.js       procedural rain / ripples / bells
game/save-and-endings.js progress, stamps, endingForLedgers
game/input.js            WASD + mouse chalk
game/main.js             game state, movement, hall flow, shot staging
main.ts                  copies game/ + screenshots/ to /output, dossier
vendor/makefun-game.ts   kit library, unchanged
screenshots/             4 real renders (cover = hall 7 mid-run)
```

## Screenshot scenes

Real renders of this code, staged deterministically with `?shot=` in states
a player reaches: `?shot=cover` hall 7 mid-run · `?shot=atlas` six halls
stamped · `?shot=lever` hall 10 lever pull + flare · `?shot=finish` dawn,
31/36 ledgers.

MIT licensed. Original idea, art, sounds and names. Counts verified from
the code: `TWELVE_HALLS` sums to 48 gates and 24 levers, 3 ledgers are
placed per hall (36), and every hall's exit is reachable from its door.
