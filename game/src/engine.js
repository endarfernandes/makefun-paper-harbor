// PAPER HARBOR engine: the whole run as plain state + functions, no DOM.
// main.js renders this state and forwards clicks; tests/ drives it headless.
// Every mutating call returns a list of "events" ({kind, target, amount, ...})
// that the UI turns into floating numbers, flashes and sounds. The engine
// itself never animates, never waits, and never touches the network.

import { Rng } from './rng.js';
import { CARDS, STARTER_DECK, REWARD_POOL, RARITY_WEIGHT, ENEMIES, ENCOUNTERS, CHARMS, EVENTS } from './data.js';

export const MAP_COLS = 8; // sailing columns before the boss column
export const LANES = 4;
let uidCounter = 1;
const uid = () => uidCounter++;

// ------------------------------------------------------------------ the map
// A branching chart: MAP_COLS columns of rooms, then the Storm Bell Whale.
// Edges only ever run one column east, to a lane within reach, and every
// room is guaranteed an incoming path — the chart can never strand the boat.
export function generateMap(rng) {
  const nodes = [];
  const byCol = [];
  for (let col = 0; col < MAP_COLS; col++) {
    const count = col === 0 ? 3 : rng.int(3, 4);
    const lanes = rng.shuffle([0, 1, 2, 3]).slice(0, count).sort((a, b) => a - b);
    byCol[col] = lanes.map((lane) => {
      const node = {
        id: `n${col}-${lane}`, col, lane,
        type: roomType(rng, col),
        x: 0.06 + (col / MAP_COLS) * 0.82,
        y: 0.2 + lane * 0.19 + rng.next() * 0.04,
        next: [], visited: false,
      };
      nodes.push(node);
      return node;
    });
  }
  const boss = {
    id: 'boss', col: MAP_COLS, lane: 1.5, type: 'boss',
    x: 0.945, y: 0.5, next: [], visited: false,
  };
  nodes.push(boss);
  byCol[MAP_COLS] = [boss];

  for (let col = 0; col < MAP_COLS; col++) {
    for (const node of byCol[col]) {
      const reach = byCol[col + 1].filter((n) => Math.abs(n.lane - node.lane) <= 1.6);
      const targets = reach.length ? reach : [nearest(byCol[col + 1], node.lane)];
      node.next.push(rng.pick(targets).id);
      if (targets.length > 1 && rng.chance(0.45)) {
        const extra = rng.pick(targets).id;
        if (!node.next.includes(extra)) node.next.push(extra);
      }
    }
    // No orphan rooms: anything nobody sails to gets a path from its
    // nearest neighbour in the previous column.
    for (const node of byCol[col + 1]) {
      if (!byCol[col].some((n) => n.next.includes(node.id))) {
        nearest(byCol[col], node.lane).next.push(node.id);
      }
    }
  }
  // Guarantee the run's shape: one elite mid-chart, a repair dock before
  // the boss, and at least one event and one treasure along the way.
  forceType(nodes, rng, [4, 5], 'elite');
  for (const n of byCol[MAP_COLS - 1]) n.type = 'rest';
  forceType(nodes, rng, [2, 3, 6], 'event');
  forceType(nodes, rng, [3, 5, 6], 'treasure');
  return { nodes, byCol };
}

function nearest(list, lane) {
  return list.reduce((best, n) => (Math.abs(n.lane - lane) < Math.abs(best.lane - lane) ? n : best), list[0]);
}

function roomType(rng, col) {
  if (col === 0) return 'battle';
  if (col === MAP_COLS - 1) return 'rest';
  return rng.weighted([
    ['battle', 58], ['elite', col >= 3 ? 12 : 0], ['rest', 7],
    ['event', 12], ['treasure', 11],
  ]);
}

function forceType(nodes, rng, cols, type) {
  const candidates = nodes.filter((n) => cols.includes(n.col) && n.type === 'battle');
  if (candidates.length && !nodes.some((n) => n.type === type && cols.includes(n.col))) {
    rng.pick(candidates).type = type;
  }
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

// Rooms the boat may sail to next: column 0 at the start, else the current
// room's outgoing paths.
export function availableNodes(run) {
  if (!run.currentNodeId) return run.map.byCol[0];
  const current = nodeById(run.map, run.currentNodeId);
  return current.next.map((id) => nodeById(run.map, id));
}

// ------------------------------------------------------------------- a run
export function newRun(seed) {
  const rng = new Rng(seed);
  return {
    seed, rng,
    hp: 72, maxHp: 72, shells: 30,
    deck: STARTER_DECK.map((id) => ({ uid: uid(), id })),
    charms: [],
    map: generateMap(rng),
    currentNodeId: null,
    screen: 'map', // map | combat | reward | rest | event | victory | defeat
    combat: null, reward: null, event: null,
    stats: { nodesCleared: 0, cardsPlayed: 0, damageDealt: 0, startedAt: Date.now() },
    log: [],
  };
}

export function hasCharm(run, id) {
  return run.charms.includes(id);
}

export function gainCharm(run, id) {
  if (hasCharm(run, id)) return false;
  run.charms.push(id);
  if (id === 'salt-charm') {
    run.maxHp += 8;
    run.hp = Math.min(run.maxHp, run.hp + 8);
  }
  return true;
}

export function randomCharm(run) {
  const pool = Object.keys(CHARMS).filter((id) => !hasCharm(run, id));
  return pool.length ? run.rng.pick(pool) : null;
}

export function draftCards(run, count = 3) {
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 60) {
    const rarity = run.rng.weighted(Object.entries(RARITY_WEIGHT));
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !picks.includes(id));
    if (pool.length) picks.push(run.rng.pick(pool));
  }
  return picks;
}

// --------------------------------------------------------------- encounters
export function encounterFor(run, node) {
  if (node.type === 'boss') return ENCOUNTERS.boss[0];
  if (node.type === 'elite') return run.rng.pick(ENCOUNTERS.elite);
  const tier = node.col <= 1 ? 'early' : node.col <= 4 ? 'mid' : 'late';
  return run.rng.pick(ENCOUNTERS[tier]);
}

export function makeEnemy(run, defId) {
  const def = ENEMIES[defId];
  const hp = run.rng.int(def.hp[0], def.hp[1]);
  return {
    uid: uid(), defId, name: def.name, art: def.art,
    hp, maxHp: hp, block: 0, might: 0, torn: 0, soggy: 0, ink: 0,
    moveIndex: run.rng.int(0, def.moves.length - 1),
    intent: null, enraged: false,
  };
}

export function startCombat(run, node) {
  const defIds = encounterFor(run, node);
  const combat = {
    nodeType: node.type, nodeId: node.id,
    enemies: defIds.map((id) => makeEnemy(run, id)),
    block: hasCharm(run, 'brass-bell') ? 6 : 0,
    torn: 0, soggy: 0, ink: 0,
    energy: 3, maxEnergy: 3,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    might: 0, keel: 0, drawBonus: 0,
    turn: 0, over: false, won: false,
    firstAttackUsed: false,
  };
  if (hasCharm(run, 'ink-pearl')) for (const e of combat.enemies) e.ink += 2;
  run.combat = combat;
  run.screen = 'combat';
  for (const e of combat.enemies) rollIntent(run, e);
  beginPlayerTurn(run, true);
  return combat;
}

export function rollIntent(run, enemy) {
  const moves = ENEMIES[enemy.defId].moves;
  enemy.intent = moves[enemy.moveIndex % moves.length];
  enemy.moveIndex++;
}

export function intentText(intent) {
  if (!intent) return '';
  switch (intent.kind) {
    case 'attack': return intent.hits > 1 ? `${intent.dmg}×${intent.hits}` : `${intent.dmg}`;
    case 'block': return `${intent.block}`;
    case 'buff': return `+${intent.might}`;
    case 'torn': return `${intent.torn}`;
    case 'soggy': return `${intent.soggy}`;
    case 'ink': return `${intent.ink}`;
    default: return '';
  }
}

// ------------------------------------------------------------------- turns
export function drawCards(run, count) {
  const c = run.combat;
  const events = [];
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) break;
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      events.push({ kind: 'reshuffle' });
    }
    c.hand.push(c.drawPile.pop());
  }
  return events;
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.block = first ? c.block : 0;
  if (c.keel) c.block += c.keel;
  c.energy = c.maxEnergy + (first && hasCharm(run, 'storm-ribbon') ? 1 : 0);
  let draw = 5 + c.drawBonus;
  if (first && hasCharm(run, 'coral-compass')) draw += 1;
  return drawCards(run, draw);
}

// Damage through Hull first; Torn multiplies, Soggy (on the attacker)
// reduces. Returns the HP actually lost.
export function dealDamage(run, target, base, attackerSoggy = 0) {
  let dmg = base;
  if (attackerSoggy > 0) dmg = Math.floor(dmg * 0.75);
  if (target.torn > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(target.block || 0, dmg);
  target.block = (target.block || 0) - blocked;
  const lost = dmg - blocked;
  if (target === run) run.hp -= lost;
  else target.hp -= lost;
  return { dmg, blocked, lost };
}

function aliveEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

export function canPlay(run, cardInstance) {
  const c = run.combat;
  return !!c && !c.over && CARDS[cardInstance.id].cost <= c.energy;
}

// Play a card from hand. `targetUid` names the enemy for single-target
// cards; with one enemy alive it may be omitted. Returns events, or null
// when the play is illegal (not enough Fold, no such target).
export function playCard(run, cardUid, targetUid = null) {
  const c = run.combat;
  if (!c || c.over) return null;
  const index = c.hand.findIndex((card) => card.uid === cardUid);
  if (index < 0) return null;
  const instance = c.hand[index];
  const def = CARDS[instance.id];
  if (def.cost > c.energy) return null;

  const needsTarget = !def.all && (def.dmg || def.torn || def.soggy || def.ink);
  let targets = [];
  if (def.all) targets = aliveEnemies(run);
  else if (needsTarget) {
    const alive = aliveEnemies(run);
    const chosen = targetUid ? alive.find((e) => e.uid === targetUid) : alive[0];
    if (!chosen) return null;
    targets = [chosen];
  }

  c.hand.splice(index, 1);
  c.energy -= def.cost;
  run.stats.cardsPlayed++;
  const events = [{ kind: 'play', cardId: instance.id, name: def.name }];

  if (def.block) { c.block += def.block; events.push({ kind: 'block', target: 'player', amount: def.block }); }
  if (def.heal) {
    const healed = Math.min(def.heal, run.maxHp - run.hp);
    run.hp += healed;
    events.push({ kind: 'heal', target: 'player', amount: healed });
  }
  if (def.energy) { c.energy += def.energy; events.push({ kind: 'energy', amount: def.energy }); }
  if (def.might) { c.might += def.might; events.push({ kind: 'might', amount: def.might }); }
  if (def.keel) { c.keel += def.keel; c.block += def.keel; events.push({ kind: 'power', name: def.name }); }
  if (def.drawBonus) { c.drawBonus += def.drawBonus; events.push({ kind: 'power', name: def.name }); }

  const featherBonus = def.type === 'attack' && hasCharm(run, 'gull-feather') && !c.firstAttackUsed ? 4 : 0;
  if (def.type === 'attack') c.firstAttackUsed = true;

  for (const enemy of targets) {
    if (def.dmg) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        const bonus = h === 0 ? featherBonus : 0;
        const result = dealDamage(run, enemy, def.dmg + c.might + bonus, run.combat.soggy);
        run.stats.damageDealt += result.lost;
        events.push({ kind: 'damage', target: enemy.uid, amount: result.dmg, lost: result.lost, blocked: result.blocked });
      }
    }
    if (enemy.hp > 0) {
      if (def.torn) { enemy.torn += def.torn; events.push({ kind: 'status', target: enemy.uid, status: 'torn', amount: def.torn }); }
      if (def.soggy) { enemy.soggy += def.soggy; events.push({ kind: 'status', target: enemy.uid, status: 'soggy', amount: def.soggy }); }
      if (def.ink) { enemy.ink += def.ink; events.push({ kind: 'status', target: enemy.uid, status: 'ink', amount: def.ink }); }
    }
  }
  if (def.draw) events.push(...drawCards(run, def.draw));

  if (def.type === 'power' || def.exhaust) c.exhausted.push(instance);
  else c.discard.push(instance);

  checkCombatEnd(run, events);
  return events;
}

function checkCombatEnd(run, events) {
  const c = run.combat;
  if (c.over) return;
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true;
    run.screen = 'defeat';
    events.push({ kind: 'defeat' });
  } else if (aliveEnemies(run).length === 0) {
    c.over = true;
    c.won = true;
    events.push({ kind: 'victory' });
  }
}

// End the player's turn: Ink bites, each living enemy performs its shown
// intent, statuses tick down, then a fresh hand is dealt.
export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return null;
  const events = [];
  c.discard.push(...c.hand);
  c.hand = [];

  for (const enemy of aliveEnemies(run)) {
    if (enemy.ink > 0) {
      enemy.hp -= enemy.ink;
      events.push({ kind: 'ink', target: enemy.uid, amount: enemy.ink });
      enemy.ink = Math.max(0, enemy.ink - 1);
    }
  }
  checkCombatEnd(run, events);
  if (c.over) return events;

  for (const enemy of aliveEnemies(run)) {
    const intent = enemy.intent;
    enemy.block = 0;
    events.push({ kind: 'enemy-act', target: enemy.uid, label: intent.label, move: intent.kind });
    if (intent.kind === 'attack') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits && run.hp > 0; h++) {
        // A proxy so dealDamage's block/hp writes land on the combat/run.
        const holder = {
          get block() { return c.block; }, set block(v) { c.block = v; },
          get hp() { return run.hp; }, set hp(v) { run.hp = v; },
          torn: c.torn,
        };
        const result = dealDamage(run, holder, intent.dmg + enemy.might, enemy.soggy);
        events.push({ kind: 'damage', target: 'player', amount: result.dmg, lost: result.lost, blocked: result.blocked, from: enemy.uid });
      }
    } else if (intent.kind === 'block') {
      enemy.block += intent.block;
      events.push({ kind: 'block', target: enemy.uid, amount: intent.block });
    } else if (intent.kind === 'buff') {
      enemy.might += intent.might;
      events.push({ kind: 'status', target: enemy.uid, status: 'might', amount: intent.might });
    } else if (intent.kind === 'torn' || intent.kind === 'soggy' || intent.kind === 'ink') {
      c[intent.kind] += intent[intent.kind];
      events.push({ kind: 'status', target: 'player', status: intent.kind, amount: intent[intent.kind] });
    } else if (intent.kind === 'summon') {
      if (aliveEnemies(run).length < 3) {
        const gull = makeEnemy(run, 'origami-gull');
        rollIntent(run, gull);
        c.enemies.push(gull);
        events.push({ kind: 'summon', target: gull.uid });
      }
    }
    // The whale enrages once, below 40% HP: every later hit lands harder.
    if (ENEMIES[enemy.defId].boss && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.4) {
      enemy.enraged = true;
      enemy.might += 3;
      events.push({ kind: 'enrage', target: enemy.uid });
    }
    if (enemy.torn > 0) enemy.torn--;
    if (enemy.soggy > 0) enemy.soggy--;
    rollIntent(run, enemy);
    if (run.hp <= 0) break;
  }

  if (c.torn > 0) c.torn--;
  if (c.soggy > 0) c.soggy--;
  if (c.ink > 0 && run.hp > 0) {
    run.hp -= c.ink;
    events.push({ kind: 'ink', target: 'player', amount: c.ink });
    c.ink = Math.max(0, c.ink - 1);
  }
  checkCombatEnd(run, events);
  if (!c.over) events.push(...beginPlayerTurn(run));
  return events;
}

// ------------------------------------------------------- rooms & rewards
// Sail to a room and open whatever it holds. Combat rooms start a fight;
// the rest hand the UI a screen to resolve.
export function enterNode(run, nodeId) {
  const node = nodeById(run.map, nodeId);
  if (!node || !availableNodes(run).some((n) => n.id === nodeId)) return null;
  run.currentNodeId = nodeId;
  node.visited = true;
  run.stats.nodesCleared++;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node);
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'treasure') {
    const charm = randomCharm(run);
    const shells = run.rng.int(25, 45);
    run.reward = { shells, charm, cards: draftCards(run), treasure: true };
    run.shells += shells;
    if (charm) gainCharm(run, charm);
    run.screen = 'reward';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS);
    run.screen = 'event';
  }
  return node;
}

// Called by the UI once the victory animation has played.
export function collectReward(run) {
  const c = run.combat;
  if (!c || !c.won) return null;
  if (c.nodeType === 'boss') {
    run.screen = 'victory';
    run.combat = null;
    return null;
  }
  // A breath of harbor air after every fight: small, but it keeps a run
  // that took one bad hit from being over before the chart opens up.
  run.hp = Math.min(run.maxHp, run.hp + 5);
  const shells = c.nodeType === 'elite' ? run.rng.int(30, 45) : run.rng.int(12, 26);
  const charm = c.nodeType === 'elite' ? randomCharm(run) : null;
  run.shells += shells;
  if (charm) gainCharm(run, charm);
  run.reward = { shells, charm, cards: draftCards(run), treasure: false };
  run.combat = null;
  run.screen = 'reward';
  return run.reward;
}

export function takeRewardCard(run, cardId) {
  if (cardId) run.deck.push({ uid: uid(), id: cardId });
  run.reward = null;
  run.screen = 'map';
}

export function restHeal(run) {
  const healed = Math.min(Math.round(run.maxHp * 0.3), run.maxHp - run.hp);
  run.hp += healed;
  run.screen = 'map';
  return healed;
}

export function restRemove(run, cardUid) {
  const index = run.deck.findIndex((c) => c.uid === cardUid);
  if (index < 0) return false;
  run.deck.splice(index, 1);
  run.screen = 'map';
  return true;
}

export function resolveEvent(run, choiceIndex) {
  const choice = run.event.choices[choiceIndex];
  const fx = choice.effect;
  const outcome = [];
  if (fx.hp) {
    run.hp = Math.max(1, Math.min(run.maxHp, run.hp + fx.hp));
    outcome.push(fx.hp > 0 ? `Healed ${fx.hp} HP.` : `Lost ${-fx.hp} HP.`);
  }
  if (fx.shells) { run.shells += fx.shells; outcome.push(`Gained ${fx.shells} shells.`); }
  if (fx.card) {
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === fx.card);
    const id = run.rng.pick(pool);
    run.deck.push({ uid: uid(), id });
    outcome.push(`Added ${CARDS[id].name} to your deck.`);
  }
  if (fx.charm) {
    const charm = randomCharm(run);
    if (charm && gainCharm(run, charm)) outcome.push(`Gained the ${CHARMS[charm].name}.`);
    else { run.shells += 30; outcome.push('No charm left to find — took 30 shells instead.'); }
  }
  if (fx.riskHp && run.rng.chance(0.5)) {
    run.hp = Math.max(1, run.hp - fx.riskHp);
    outcome.push(`It woke! Lost ${fx.riskHp} HP.`);
  }
  run.event = null;
  run.screen = 'map';
  return outcome;
}

export function runTime(run) {
  const seconds = Math.floor((Date.now() - run.stats.startedAt) / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
