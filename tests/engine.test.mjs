// PAPER HARBOR engine tests — run with `node --test tests/engine.test.mjs`.
// They drive the same engine.js the browser loads: map connectivity, deck
// economy, energy, damage/block/status math, intents, rewards, win/lose,
// and a full greedy autoplay of many seeded runs to prove the game ends.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  newRun, generateMap, availableNodes, nodeById, enterNode, startCombat,
  playCard, endTurn, canPlay, dealDamage, collectReward, takeRewardCard,
  restHeal, restRemove, resolveEvent, draftCards, MAP_COLS,
} from '../game/src/engine.js';
import { CARDS } from '../game/src/data.js';
import { Rng } from '../game/src/rng.js';

test('map: every room reachable, boss at the end, shape guaranteed', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const map = generateMap(new Rng(seed));
    const boss = nodeById(map, 'boss');
    assert.equal(boss.type, 'boss');
    assert.equal(boss.col, MAP_COLS);
    // BFS from column 0 must reach every node.
    const seen = new Set(map.byCol[0].map((n) => n.id));
    const queue = [...map.byCol[0]];
    while (queue.length) {
      const node = queue.shift();
      for (const nextId of node.next) {
        if (!seen.has(nextId)) { seen.add(nextId); queue.push(nodeById(map, nextId)); }
      }
    }
    assert.equal(seen.size, map.nodes.length, `seed ${seed}: orphan rooms`);
    assert.ok(map.nodes.some((n) => n.type === 'elite'), `seed ${seed}: no elite`);
    assert.ok(map.byCol[MAP_COLS - 1].every((n) => n.type === 'rest'), `seed ${seed}: pre-boss rest`);
    for (const node of map.nodes) {
      for (const nextId of node.next) {
        assert.equal(nodeById(map, nextId).col, node.col + 1, 'edges sail one column east');
      }
    }
  }
});

test('seeded runs are deterministic', () => {
  const a = newRun('harbor-7');
  const b = newRun('harbor-7');
  assert.deepEqual(
    a.map.nodes.map((n) => [n.id, n.type, n.next.join(',')]),
    b.map.nodes.map((n) => [n.id, n.type, n.next.join(',')]),
  );
  assert.deepEqual(draftCards(a), draftCards(b));
});

function firstBattle(seed = 'test') {
  const run = newRun(seed);
  const node = availableNodes(run)[0];
  enterNode(run, node.id);
  assert.equal(run.screen, 'combat');
  return run;
}

test('combat opens with 5 cards, 3 Fold, intents showing', () => {
  const run = firstBattle();
  const c = run.combat;
  assert.equal(c.hand.length, 5);
  assert.equal(c.energy, 3);
  assert.equal(c.drawPile.length, 5);
  assert.ok(c.enemies.length >= 1);
  for (const enemy of c.enemies) assert.ok(enemy.intent, 'intent telegraphed');
});

test('playing a card spends Fold, moves it to discard, deals damage', () => {
  const run = firstBattle();
  const c = run.combat;
  const cut = c.hand.find((card) => CARDS[card.id].dmg) || c.hand[0];
  const enemy = c.enemies[0];
  const hpBefore = enemy.hp;
  const events = playCard(run, cut.uid, enemy.uid);
  assert.ok(events);
  assert.equal(c.energy, 3 - CARDS[cut.id].cost);
  assert.ok(c.discard.some((card) => card.uid === cut.uid) || c.exhausted.some((card) => card.uid === cut.uid));
  if (CARDS[cut.id].dmg) assert.ok(enemy.hp < hpBefore);
  assert.equal(run.stats.cardsPlayed, 1);
});

test('cannot play what you cannot afford; illegal plays change nothing', () => {
  const run = firstBattle();
  const c = run.combat;
  c.energy = 0;
  const card = c.hand.find((x) => CARDS[x.id].cost > 0);
  assert.equal(canPlay(run, card), false);
  assert.equal(playCard(run, card.uid, c.enemies[0].uid), null);
  assert.equal(c.hand.length, 5);
  assert.equal(playCard(run, 999999, c.enemies[0].uid), null);
});

test('damage math: Hull absorbs, Torn multiplies, Soggy reduces', () => {
  const run = newRun('math');
  const target = { hp: 50, block: 4, torn: 0 };
  let r = dealDamage(run, target, 10, 0);
  assert.deepEqual([r.dmg, r.blocked, r.lost, target.hp], [10, 4, 6, 44]);
  target.torn = 2; target.block = 0;
  r = dealDamage(run, target, 10, 0);
  assert.equal(r.dmg, 15);
  target.torn = 0;
  r = dealDamage(run, target, 10, 1); // soggy attacker
  assert.equal(r.dmg, 7);
});

test('end turn: enemy performs its shown intent, fresh hand dealt', () => {
  const run = firstBattle();
  const c = run.combat;
  const enemy = c.enemies[0];
  enemy.intent = { kind: 'attack', dmg: 7, label: 'Test Hit' };
  for (const e of c.enemies.slice(1)) e.intent = { kind: 'block', block: 3, label: 'Wait' };
  const hpBefore = run.hp;
  const events = endTurn(run);
  assert.ok(events.some((e) => e.kind === 'enemy-act' && e.label === 'Test Hit'));
  assert.equal(run.hp, hpBefore - 7);
  assert.equal(c.hand.length, 5);
  assert.equal(c.energy, 3);
  assert.equal(c.turn, 2);
  assert.ok(enemy.intent, 'next intent rolled');
});

test('Hull blocks enemy damage and resets next turn', () => {
  const run = firstBattle();
  const c = run.combat;
  c.block = 10;
  c.enemies[0].intent = { kind: 'attack', dmg: 6, label: 'Hit' };
  for (const e of c.enemies.slice(1)) e.intent = { kind: 'block', block: 1, label: 'Wait' };
  endTurn(run);
  assert.equal(run.hp, run.maxHp);
  assert.equal(c.block, 0);
});

test('Ink bites at the start of the enemy turn and fades', () => {
  const run = firstBattle();
  const c = run.combat;
  const enemy = c.enemies[0];
  enemy.ink = 4;
  const hpBefore = enemy.hp;
  for (const e of c.enemies) e.intent = { kind: 'block', block: 1, label: 'Wait' };
  endTurn(run);
  assert.equal(enemy.hp, hpBefore - 4);
  assert.equal(enemy.ink, 3);
});

test('killing the last enemy wins; reward drafts into the deck', () => {
  const run = firstBattle();
  const c = run.combat;
  for (const e of c.enemies) e.hp = 1;
  c.energy = 3;
  const attack = c.hand.find((card) => CARDS[card.id].dmg >= 1);
  if (attack) playCard(run, attack.uid, c.enemies[0].uid);
  // Finish any survivors directly through the public damage path.
  let guard = 0;
  while (!c.over && guard++ < 40) {
    c.energy = 3;
    const card = c.hand.find((x) => CARDS[x.id].dmg);
    const target = c.enemies.find((e) => e.hp > 0);
    if (!card || !target) { endTurn(run); continue; }
    playCard(run, card.uid, target.uid);
  }
  assert.equal(c.won, true);
  const reward = collectReward(run);
  assert.ok(reward.shells > 0);
  assert.equal(reward.cards.length, 3);
  const deckBefore = run.deck.length;
  takeRewardCard(run, reward.cards[0]);
  assert.equal(run.deck.length, deckBefore + 1);
  assert.equal(run.screen, 'map');
});

test('losing all HP ends the run in defeat', () => {
  const run = firstBattle();
  run.hp = 3;
  run.combat.enemies[0].intent = { kind: 'attack', dmg: 9, label: 'Crush' };
  endTurn(run);
  assert.equal(run.hp, 0);
  assert.equal(run.screen, 'defeat');
});

test('rest heals 30% or removes a card; events resolve', () => {
  const run = newRun('rest');
  run.hp = 20;
  const healed = restHeal(run);
  assert.equal(healed, Math.round(run.maxHp * 0.3));
  assert.equal(run.hp, 20 + healed);
  const before = run.deck.length;
  assert.equal(restRemove(run, run.deck[0].uid), true);
  assert.equal(run.deck.length, before - 1);

  run.event = { title: 'T', body: '', choices: [{ label: 'x', detail: '', effect: { shells: 10 } }] };
  const shells = run.shells;
  const outcome = resolveEvent(run, 0);
  assert.equal(run.shells, shells + 10);
  assert.ok(outcome.length);
  assert.equal(run.screen, 'map');
});

test('boss room holds the Storm Bell Whale; beating it wins the run', () => {
  const run = newRun('boss');
  const bossNode = nodeById(run.map, 'boss');
  startCombat(run, bossNode);
  assert.equal(run.combat.enemies[0].name, 'The Storm Bell Whale');
  run.combat.enemies[0].hp = 1;
  run.combat.energy = 3;
  let guard = 0;
  while (!run.combat.over && guard++ < 30) {
    const card = run.combat.hand.find((x) => CARDS[x.id].dmg);
    if (!card) { endTurn(run); continue; }
    run.combat.energy = 3;
    playCard(run, card.uid, run.combat.enemies.find((e) => e.hp > 0).uid);
  }
  assert.equal(run.combat.won, true);
  collectReward(run);
  assert.equal(run.screen, 'victory');
});

// Greedy autoplay: always sail the first open room, play every affordable
// card at the weakest enemy, draft the first reward. Proves whole runs
// terminate in victory or defeat without soft-locks.
function autoplay(seed) {
  const run = newRun(seed);
  let guard = 0;
  while (guard++ < 4000) {
    if (run.screen === 'victory' || run.screen === 'defeat') return run.screen;
    if (run.screen === 'map') {
      const next = availableNodes(run)[0];
      assert.ok(next, `seed ${seed}: map dead-end`);
      enterNode(run, next.id);
    } else if (run.screen === 'combat') {
      const c = run.combat;
      let played = true;
      let inner = 0;
      while (played && !c.over && inner++ < 30) {
        played = false;
        for (const card of [...c.hand]) {
          if (c.over) break;
          if (!canPlay(run, card)) continue;
          const target = c.enemies.filter((e) => e.hp > 0).sort((a, b) => a.hp - b.hp)[0];
          if (playCard(run, card.uid, target && target.uid)) played = true;
        }
      }
      if (c.over && c.won) collectReward(run);
      else if (!c.over) endTurn(run);
    } else if (run.screen === 'reward') {
      takeRewardCard(run, run.reward.cards[0]);
    } else if (run.screen === 'rest') {
      if (run.hp < run.maxHp * 0.6) restHeal(run);
      else restRemove(run, run.deck[0].uid);
    } else if (run.screen === 'event') {
      resolveEvent(run, 0);
    } else {
      throw new Error(`unknown screen ${run.screen}`);
    }
  }
  throw new Error(`seed ${seed}: run did not terminate`);
}

test('autoplay: 40 seeded runs all terminate, some are won', () => {
  const results = { victory: 0, defeat: 0 };
  for (let seed = 1; seed <= 40; seed++) results[autoplay(`auto-${seed}`)]++;
  assert.equal(results.victory + results.defeat, 40);
  assert.ok(results.victory >= 3, `greedy bot should sometimes win: ${JSON.stringify(results)}`);
});
