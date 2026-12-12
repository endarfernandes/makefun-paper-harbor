# PAPER HARBOR — Fold. Sail. Sink the storm.

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/endarfernandes/makefun-paper-harbor/rank.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/endarfernandes/makefun-paper-harbor/reward.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)

An origami paper-craft **roguelike deckbuilder** in the browser. You captain a
folded-paper boat across a branching harbor chart toward the Storm Bell,
drafting cards and gathering charms, until the **Storm Bell Whale** decides
whether your little boat sails home.

![Combat against the Paper Kraken](screenshots/1-cover.jpg)

## How to play

- **Chart the harbor.** Each run deals a branching map of rooms — battles,
  elites, repair docks, events, sunken caches — and every path ends at the
  boss. Glowing rooms are within reach; choose your route.
- **Fight with folds.** Each turn you draw 5 cards and gain **3 Fold**
  (energy). **Hull** is block: it absorbs damage, then resets. Enemies
  telegraph their **intent** above their heads (sword = attack, shield =
  block, swirl = growing stronger), so every turn is a small puzzle.
- **Build the deck.** Victories draft 1 of 3 cards from a pool of 22 (attacks,
  skills, powers; common to rare). Elites and caches drop **charms** —
  permanent passives like the Coral Compass or Ink Pearl.
- **Statuses:** **Torn** takes +50% damage, **Soggy** deals −25%, **Ink**
  bites at the start of the victim's turn.
- **Controls:** click a card, then click a target if asked. Keys `1`–`9` play
  a card, `E` ends the turn, `D` shows the deck, `M` the chart, `?` help.
  Add `?seed=123` to the address to replay a voyage deterministically.

| Chart | Draft | Boss |
| --- | --- | --- |
| ![Branching map](screenshots/2-map.jpg) | ![Card draft](screenshots/3-reward.jpg) | ![Storm Bell Whale](screenshots/4-boss.jpg) |

## Run it

No build step, no dependencies, no network. Any static server works:

```sh
node serve.ts          # then open http://localhost:8080
```

Hand-in (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tests (map connectivity, combat math, intents, rewards, win/lose, and 40
autoplayed seeded runs):

```sh
node --test tests/engine.test.mjs
```

Screenshot states are real renders of the game itself:
`?shot=cover|map|reward|boss&seed=storm-9` (see `shots.json`).

## Layout

- `game/index.html` + `game/src/` — the game: `engine.js` (pure run/combat
  logic, no DOM), `data.js` (cards, beasts, charms, events), `art.js`
  (layered SVG origami), `audio.js` (synthesized paper/sea sounds),
  `main.js` (rendering + input), `style.css`.
- `main.ts` / `serve.ts` — hand-in and local server (Node 22+, stdlib only).
- `vendor/makefun-game.ts` — the make.fun kit library, unmodified.
- `tests/` — engine tests. `screenshots/` — the four judged renders.

Original idea, names, art and sounds; MIT licensed.
