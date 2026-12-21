# The Vault of Tides: escape room game

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Python 3](https://img.shields.io/badge/Python-3-blue.svg)
![API key not required](https://img.shields.io/badge/API%20key-not%20required-green.svg)

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/mrsaepudin40/vault-of-tides/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/mrsaepudin40/vault-of-tides/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Entered in [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) on make.fun.

A complete escape room in one flooded lighthouse observatory, drawn on a
single canvas frame in brass and teal. The tide is rising through the
floorboards and three locks stand between you and the stairs:

1. **Keypad safe** — four numbers are circled in red ink on the tide chart,
   hidden in plain sight.
2. **Combination dial** — the brass key opens the chart drawer; the tide
   log inside underlines the high-water times the dial wants.
3. **Padlocked hatch** — unbolted by the dial, wound open with the iron
   crank from the drawer.

Click objects to inspect them (chart, safe and dial open zoom panels),
hold inventory items to read them, and ask for a hint with **H** once the
room has stalled. Six minutes before the water wins. Win screen ranks
your escape; lose screen shows how many locks you opened.

## Play

Open `game/index.html` in a desktop browser — static files, no network,
keyboard and mouse. Keys: `1`–`5` inspect chart / safe / drawer / dial /
hatch, digits type the keypad, arrows turn the dial, `Enter` tries it,
`Esc` steps back, `H` hint, `R` restart.

## Layout

- `game/index.html` — page shell
- `game/src/state.js` — puzzle chain, inventory, timer, hints
- `game/src/room.js` — the one room, drawn whole in a single frame
- `game/src/panels.js` — HUD, inventory bar, zoom panels, win/lose
- `game/src/main.js` — input, synthesized sound, frame loop, `?shot=` scenes
- `main.ts` — hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged
- `screenshots/` — real renders of the game's own code

Design system: UI UX Pro Max generator, query "escape room game
lighthouse brass teal puzzle mystery". Applied: chunky rounded panels
with thick borders, gold accent/CTA, soft press + hover/focus states,
no emoji icons. Dropped: the generated pink/purple light palette and
testimonial pattern (a dusk escape room needs brass-and-teal dark), and
Google Fonts (offline kit rule; Georgia/system stacks instead).
