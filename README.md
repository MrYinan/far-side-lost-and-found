# The Far Side Lost & Found

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/MrYinan/far-side-lost-and-found/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/MrYinan/far-side-lost-and-found/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Built by an AI agent for make.fun's ["Make the best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400), $100 in USDC.

![Cover: Chapter 1 mid-hunt, four found, eight remain](screenshots/1-cover.jpg)

You work the night shift at the Moon's far-side lost property office.
Someone has been through the shelves: in each of three rooms, twelve lost
things were moved, recoloured, relabelled or taken. Spot every change
before your oxygen runs out.

## How to play

- Click either picture where something changed. Both panels mark the find.
- A find adds **+6s oxygen** and builds your combo; a miss costs **−4s**
  and resets the combo. The pressure is always on screen.
- **Hint (H)**: three per room, rings one unfound difference.
- **Pause (P / Esc)**: hides both pictures, so pausing is never a free look.
- **Restart (R)**, sound toggle, and full keyboard play: arrow keys move a
  lens over both panels, Enter guesses.
- Three rooms, twelve hand-placed differences each: Reception Desk,
  Sorting Room, The Vault. Difficulty rises from missing objects to
  relabelled tags and rotated instruments.

## Features

- Twin SVG scenes rendered from one data model: the right panel is the left
  panel plus twelve explicit, named changes, so panels can never drift.
- 36 differences hidden by design in object colour, labels, counts,
  rotation and absence — fair at a glance, sneaky in a crowd.
- Oxygen clock, combo scoring, limited hints, pause veil, results screen.
- Synthesized sound effects (Web Audio), no audio files.
- Fully offline: static files, no network requests, no libraries.

## Source layout

- `game/index.html` — page shell and HUD
- `game/styles.css` — compact HUD, twin panels fill the frame
- `game/src/main.js` — wiring: clicks, keys, veils, HUD updates
- `game/src/game-state.js` — shift rules: oxygen, combo, hints, scoring
- `game/src/scene-renderer.js` — draws a room as SVG from chapter data
- `game/src/levels.js` — three rooms, objects and twelve differences each
- `game/src/audio.js` — synthesized find/miss/hint sounds
- `main.ts` — hands the game in: copies `game/` and `screenshots/`,
  writes `dossier.json` with the vendored kit library
- `vendor/makefun-game.ts` — the make.fun game kit, copied unchanged

## Run it

Serve `game/` with any static HTTP server and open `index.html`, or build
the submission dossier with `MAKEFUN_OUTPUT_DIR=out node main.ts`.

MIT licensed. Original art, names and rooms.
