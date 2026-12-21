# The Ninth Bell — 1 flooded vault, 3 chained locks, clock-hand clue, keypad + dial, 4 named finds, stall-only hints

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/calonrajaofficial/the-ninth-bell/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/calonrajaofficial/the-ninth-bell/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete, original escape room that plays offline in a desktop browser
from its own files. One room in a single frame: a clockmaker's vault
flooding by inches, a great clock stopped at 12:00, a keypad safe, a
flood-pipe dial, an iron door with three padlocks and three symbol
levers, and a red bell that counts.

## The chain (each lock answers the last)

1. **The winding key** hides under the rug. Wind the great clock and its
   hands settle at **9:41** while the bell tolls **nine** times — the clue
   was on the wall the whole time.
2. **9-4-1** opens the keypad safe: an **iron crank** and an
   **oil-stained note** — *"the dial drinks what the bell counts."*
3. Seat the crank and turn the flood-pipe dial **exactly nine clicks**.
   The water drains and a **cracked lens** drops from the pipe.
4. Through the lens the door engraving reads **bell → wave → key**.
   Press the symbol levers in that order and the iron door opens.

Guessing is punished by resets; understanding is rewarded. Hints stay
dark while you progress and only glow after 45 seconds without any —
three tiers per lock, from nudge to plain answer.

## Play

Serve `game/` with any static server and open it in desktop Chrome:

```sh
python3 -m http.server -d game 8080
# then open http://localhost:8080
```

Mouse to click, `H` for a hint, `R` to restart, digits type into the
keypad. All art is canvas-drawn and all sound is synthesised with
WebAudio — no assets, no network request, no build step.

## Layout

- `game/index.html` — the page; `game/js/` holds one job per file:
  `room-scene.js` (the room), `puzzle-chain.js` (the three locks),
  `keypad-lock.js`, `dial-lock.js`, `inventory.js`, `hint-system.js`,
  `audio-feel.js`, `main.js` (input + playtest bot).
- `main.ts` — Node 22 entry program; copies `game/` + `screenshots/`
  to the output directory and writes `dossier.json` via
  `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code.

Entered on [make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600)
for *Make the best escape room game*. Built with AI assistance (Muse),
disclosed here and in the session transcripts handed in with the entry.
MIT licensed.
