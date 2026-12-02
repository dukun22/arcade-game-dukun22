# Pasar Malam Rush — 10 stalls, 6 customers, 5 power-ups, 2 bosses

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/dukun22/arcade-game-dukun22/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/dukun22/arcade-game-dukun22/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original Indonesian night-market arcade game, built for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000). No neon space shooter here: warm string lights, batik awnings, steam, and a wooden gerobak (food cart) working the crowd.

## How to play

You run a gerobak through a crowded night market. Customers walk down to your counter with an order bubble — move the cart under them and press the key of the dish they ordered before their patience ring runs out.

- **Move:** ← → / A D, or the mouse
- **Serve:** keys `1`, `2`, `3` (the three dishes of the current stall), or click a dish button
- **Pause:** `P` — **Restart instantly:** `R` — **Mute:** `M`

## What is in the game

- **10 named waves (stalls):** Sate Madura, Es Teh Manis, Kerupuk Rambak, Gorengan Abang, Bakso Solo, Martabak Manis, Jagung Bakar, Es Campur 88, Nasi Goreng, Durian Montong — each with its own 3-dish menu and a growing crowd.
- **6 customer types** with different patience timers and speeds: Bocah, Abang, Ibu, Bapak, Turis, Nenek.
- **Combo multiplier:** serving 3+ customers in a row raises the multiplier up to x5; a fast serve adds a bonus.
- **5 named power-ups:** Payung Hujan (crowd slows 50%), Kipas Angin (clears the lane), Lampu Pelangi (double points), Es Batu (patience frozen), Kerupuk Emas (+1 life).
- **2 bosses:** Preman Pasar blocks the lane on waves 5 and 10 — serve his order 3 times to chase him off; if he barges into your cart you lose a life.
- **Full HUD:** score at the top, lives (hearts) in the top-left corner, wave number and stall name at the top-right, combo and quota under the score, and a game-over screen showing the final score.
- **Synthesised sound:** gamelan-ish pentatonic plucks and a soft crowd murmur, all generated with Web Audio — no audio files.

## Run it

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). It plays fully offline — no network requests. `main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` via `vendor/makefun-game.ts`.

## Screenshots

`1-play.png` is the cover: busy mid-game at wave 3 with the full HUD. `2-powerup.png` shows a power-up falling while the crowd crosses. `3-gameover.png` is the game-over screen with the final score. All three are real renders of the game's own code in a browser, never edited.
