// PAPER HARBOR UI: renders engine state, forwards clicks and keys, and
// turns engine events into floating numbers, flashes and paper-rustle
// sounds. Also builds the four ?shot= states the screenshots are taken
// from — real renders of this same code, posed mid-run.

import {
  newRun, enterNode, startCombat, availableNodes, nodeById, playCard, endTurn, canPlay,
  collectReward, takeRewardCard, restHeal, restRemove, resolveEvent,
  intentText, makeEnemy, rollIntent, runTime, MAP_COLS,
} from './engine.js';
import { CARDS, CHARMS, ENEMIES } from './data.js';
import { creatureArt, cardArt, icon, INTENT_ICON, INTENT_LABEL } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = params.get('seed') || String(Math.floor(Math.random() * 900000) + 100000);

let run = null;
let screen = 'title'; // title | run screens come from run.screen
let selectedCard = null;
let overlay = null; // deck | help | map | remove
let banner = '';
let bannerTimer = null;
let busy = false;
let hitUids = new Set();
let eventOutcome = null;
let firstCombatHint = true;

const $hud = document.getElementById('hud');
const $screen = document.getElementById('screen');
const $overlay = document.getElementById('overlay');
const $floaters = document.getElementById('floaters');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// -------------------------------------------------------------------- HUD
function renderHud() {
  const inRun = !!run;
  const hpPct = inRun ? Math.max(0, (run.hp / run.maxHp) * 100) : 100;
  $hud.innerHTML = `
    <div class="logo">PAPER <em>HARBOR</em></div>
    ${inRun ? `
      <div class="hud-stat hp" title="Hull integrity">${icon('heart', 20)} ${run.hp}/${run.maxHp}
        <div class="hpbar"><div style="width:${hpPct}%"></div></div>
      </div>
      <div class="hud-stat" title="Shells">${icon('shell', 20)} ${run.shells}</div>
      <div class="hud-charms">${run.charms.map((id) =>
        `<div class="charm-chip" title="${esc(CHARMS[id].name)} — ${esc(CHARMS[id].text)}">${icon(CHARMS[id].icon, 19)}</div>`).join('')}
      </div>` : '<div class="hud-stat">Fold. Sail. Sink the storm.</div>'}
    <div class="hud-spacer"></div>
    ${inRun ? `
      <button class="hud-btn" data-action="deck">${icon('deck', 16)} Deck ${run.deck.length}</button>
      <button class="hud-btn" data-action="map">${icon('map', 16)} Chart</button>` : ''}
    <button class="hud-btn" data-action="help">${icon('help', 16)} Help</button>
    <button class="hud-btn" data-action="sound" title="Sound on/off">${icon(isMuted() ? 'mute' : 'sound', 16)}</button>`;
}

// ------------------------------------------------------------------ cards
function cardHtml(instance, cls = '', extra = '') {
  const def = CARDS[instance.id];
  const playable = cls.includes('in-hand') ? canPlay(run, instance) : true;
  const selected = selectedCard === instance.uid;
  return `
  <button class="card ${cls} type-${def.type} rarity-${def.rarity} ${playable ? '' : 'unplayable'} ${selected ? 'selected' : ''}"
    data-card-uid="${instance.uid}" ${extra} title="${esc(def.name)} — ${esc(def.text)}">
    <div class="cost">${def.cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${cardArt(def.icon, def.type)}</div>
    <div class="card-ribbon">${def.type}</div>
    <div class="card-text">${esc(def.text)}</div>
    <div class="card-rarity"></div>
  </button>`;
}

function statusChips(holder) {
  const chips = [];
  if (holder.torn > 0) chips.push(`<span class="status-chip torn">${icon('torn', 13)} Torn ${holder.torn}</span>`);
  if (holder.soggy > 0) chips.push(`<span class="status-chip soggy">${icon('soggy', 13)} Soggy ${holder.soggy}</span>`);
  if (holder.ink > 0) chips.push(`<span class="status-chip ink">${icon('ink', 13)} Ink ${holder.ink}</span>`);
  if (holder.might > 0) chips.push(`<span class="status-chip might">${icon('might', 13)} +${holder.might} dmg</span>`);
  return chips.length ? `<div class="status-row">${chips.join('')}</div>` : '';
}

function hpPlate(name, hp, maxHp, block, holder) {
  const pct = Math.max(0, (hp / maxHp) * 100);
  return `<div class="plate">
    <div class="plate-name"><span>${esc(name)}</span>
      ${block > 0 ? `<span class="block-badge">${icon('shield', 15)} ${block}</span>` : ''}</div>
    <div class="plate-hp ${pct <= 30 ? 'low' : ''}"><div style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>
    ${statusChips(holder)}
  </div>`;
}

// ------------------------------------------------------------------ title
function titleHtml() {
  return `<div class="title-screen">
    <div class="sun"></div><div class="cloud c1"></div><div class="cloud c2"></div>
    <div class="title-kicker">An origami roguelike deckbuilder</div>
    <h1 class="title-name">PAPER <span>HARBOR</span></h1>
    <div class="title-tag">Fold. Sail. Sink the storm.</div>
    <div class="title-boat">${creatureArt('boat')}</div>
    <div class="title-actions">
      <button class="big-btn" data-action="start">Set Sail</button>
      <button class="big-btn ghost" data-action="help">How to Play</button>
    </div>
    <div class="title-foot">Chart a branching harbor · draft your deck · face the Storm Bell Whale · seed ${esc(seed)}</div>
    ${wavesSvg('#0e4d5c', 0.55)}
  </div>`;
}

function wavesSvg(color, opacity) {
  return `<svg class="waves" viewBox="0 0 1280 90" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 48 Q80 22 160 48 T320 48 T480 48 T640 48 T800 48 T960 48 T1120 48 T1280 48 V90 H0 Z" fill="${color}" opacity="${opacity}"/>
    <path d="M0 66 Q80 44 160 66 T320 66 T480 66 T640 66 T800 66 T960 66 T1120 66 T1280 66 V90 H0 Z" fill="${color}" opacity="${Math.min(1, opacity + 0.3)}"/>
  </svg>`;
}

// -------------------------------------------------------------------- map
const NODE_LABEL = { battle: 'Battle', elite: 'Elite', rest: 'Repair', event: 'Event', treasure: 'Treasure', boss: 'Storm Bell' };

function mapHtml(interactive) {
  const available = new Set(availableNodes(run).map((n) => n.id));
  const W = 1200, H = 640;
  const pos = (n) => [n.x * W, n.y * H];
  let paths = '';
  for (const node of run.map.nodes) {
    for (const nextId of node.next) {
      const next = nodeById(run.map, nextId);
      const [x1, y1] = pos(node), [x2, y2] = pos(next);
      const sailed = node.visited && next.visited;
      const open = node.id === run.currentNodeId || (!run.currentNodeId && node.col === 0);
      paths += `<path d="M${x1} ${y1} C ${x1 + 52} ${y1}, ${x2 - 52} ${y2}, ${x2} ${y2}"
        fill="none" stroke="${sailed ? '#d94f30' : open && available.has(nextId) ? '#ff6b4a' : 'rgba(23,48,58,.38)'}"
        stroke-width="${sailed || (open && available.has(nextId)) ? 4.5 : 3}"
        stroke-dasharray="${sailed ? '0' : '8 7'}" stroke-linecap="round"/>`;
    }
  }
  const current = run.currentNodeId ? nodeById(run.map, run.currentNodeId) : null;
  const nodes = run.map.nodes.map((node) => {
    const isAvailable = available.has(node.id) && interactive;
    const cls = [
      'map-node', node.type === 'boss' ? 'boss-node' : node.type,
      node.visited ? 'visited' : '', node.id === run.currentNodeId ? 'current' : '',
      isAvailable ? 'available' : (!node.visited && !available.has(node.id) ? 'locked' : ''),
    ].join(' ');
    return `<button class="${cls}" style="left:${node.x * 100}%;top:${node.y * 100}%"
      ${isAvailable ? `data-node="${node.id}"` : 'disabled'}
      title="${NODE_LABEL[node.type]}${node.visited ? ' (sailed)' : ''}">
      ${icon(node.type === 'boss' ? 'bell' : node.type, node.type === 'boss' ? 44 : 28)}
      <span class="node-label">${NODE_LABEL[node.type]}</span>
    </button>`;
  }).join('');
  const cleared = run.map.nodes.filter((n) => n.visited).length;
  return `<div class="map-screen"><div class="map-panel">
    <svg class="map-paths" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${paths}</svg>
    <div class="map-title">
      <h2>Chart the Harbor</h2>
      <p>${interactive ? 'Choose your next room — <b>glowing rooms</b> are within reach.' : 'Your voyage so far.'}
      Every path ends at the Storm Bell.</p>
    </div>
    <div class="map-progress">Room ${Math.min(cleared + (interactive ? 1 : 0), MAP_COLS + 1)} of ${MAP_COLS + 1}
      <small>${run.deck.length} cards · ${run.charms.length} charms · ${run.shells} shells</small></div>
    ${current ? `<div class="map-boat" style="left:${current.x * 100}%;top:${current.y * 100}%">${creatureArt('boat')}</div>` : ''}
    ${nodes}
    <div class="map-legend">
      ${['battle', 'elite', 'rest', 'event', 'treasure', 'boss'].map((t) =>
        `<span>${icon(t === 'boss' ? 'bell' : t, 16)} ${NODE_LABEL[t]}</span>`).join('')}
    </div>
  </div></div>`;
}

// ----------------------------------------------------------------- combat
function combatHtml() {
  const c = run.combat;
  const isBoss = c.nodeType === 'boss';
  const targeting = selectedCard !== null;
  const enemies = c.enemies.map((enemy) => {
    const intent = enemy.intent;
    return `<div class="enemy ${ENEMIES[enemy.defId].boss ? 'boss' : ''} ${enemy.hp <= 0 ? 'dead' : ''} ${targeting && enemy.hp > 0 ? 'targetable' : ''} ${hitUids.has(enemy.uid) ? 'hit' : ''}"
      data-enemy-uid="${enemy.uid}">
      ${enemy.hp > 0 ? `<div class="intent ${intent.kind}" title="${esc(intent.label)} — ${INTENT_LABEL[intent.kind]}">
        ${icon(INTENT_ICON[intent.kind], 19)} ${intentText(intent)} <small>${esc(intent.label)}</small></div>` : ''}
      ${creatureArt(enemy.art)}
      ${hpPlate(enemy.name, Math.max(0, enemy.hp), enemy.maxHp, enemy.block, enemy)}
    </div>`;
  }).join('');
  const pips = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<i class="${i < c.energy ? '' : 'spent'}"></i>`).join('');
  const hint = targeting
    ? 'Choose a target — click an enemy, or click the card again to put it back.'
    : firstCombatHint && c.turn === 1
      ? 'Click a card to play it. Enemies show their <b>intent</b> above their heads — spend your <b>Fold</b>, then End Turn.'
      : '';
  return `<div class="battle">
    <div class="scene ${isBoss ? 'boss-scene' : ''}">
      <div class="sun"></div><div class="cloud c1"></div><div class="cloud c2"></div>
      ${hint ? `<div class="hint">${hint}</div>` : ''}
      ${banner ? `<div class="banner">${esc(banner)}</div>` : ''}
      <div class="boat-wrap">${creatureArt('boat')}</div>
      <div class="player-plate" data-player>${hpPlate('Your Paper Boat', run.hp, run.maxHp, c.block, c)}</div>
      <div class="enemies">${enemies}</div>
      ${wavesSvg('#0a3a47', 0.35)}
    </div>
    <div class="handbar">
      <div class="energy-orb">
        <div class="energy-ball"><span>${c.energy}<small>/${c.maxEnergy}</small></span></div>
        <div class="energy-label">FOLD</div>
        <div class="fold-pips">${pips}</div>
      </div>
      <div class="pile"><div class="pile-cards">${c.drawPile.length}</div><div class="pile-label">Draw</div></div>
      <div class="hand">${c.hand.map((card) => cardHtml(card, 'in-hand')).join('')}</div>
      <div class="pile discard"><div class="pile-cards">${c.discard.length}</div><div class="pile-label">Discard</div></div>
      <div class="end-turn">
        <button class="end-btn" data-action="end-turn" ${busy || c.over ? 'disabled' : ''}>End Turn</button>
        <div class="end-hint">Turn ${c.turn} · press E</div>
      </div>
    </div>
  </div>`;
}

// ------------------------------------------------------- reward/rest/etc.
function rewardHtml() {
  const r = run.reward;
  return `<div class="panel-screen"><div class="sun"></div><div class="cloud c1"></div>
    <div class="panel">
      <h2>${r.treasure ? 'A Sunken Cache' : 'The Tide Leaves Gifts'}</h2>
      <p class="sub">${r.treasure ? 'Folded long ago, still dry inside.' : 'Victory! You catch your breath (+5 HP). Draft one card — or sail on lean.'}</p>
      <div class="reward-loot">
        <span class="loot-chip">${icon('shell', 19)} +${r.shells} shells</span>
        ${r.charm ? `<span class="loot-chip charm">${icon(CHARMS[r.charm].icon, 19)} ${esc(CHARMS[r.charm].name)} — ${esc(CHARMS[r.charm].text)}</span>` : ''}
      </div>
      <div class="draft-row">${r.cards.map((id, i) => cardHtml({ uid: -1 - i, id }, 'big', `data-draft="${id}"`)).join('')}</div>
      <button class="big-btn ghost" data-action="skip-draft">Skip — keep the deck lean</button>
    </div>${wavesSvg('#0e4d5c', 0.5)}
  </div>`;
}

function restHtml() {
  const heal = Math.round(run.maxHp * 0.3);
  return `<div class="panel-screen"><div class="sun"></div><div class="cloud c1"></div>
    <div class="panel">
      <h2>The Repair Dock</h2>
      <p class="sub">Dry paper, warm glue, and a kettle. The storm can wait one tide.</p>
      <div class="event-art">${creatureArt('boat')}</div>
      <div class="choice-row">
        <button class="choice" data-action="rest-heal"><h3>${icon('mend', 22)} Patch the Hull</h3>
          <p>Heal ${heal} HP (30% of max). Currently ${run.hp}/${run.maxHp}.</p></button>
        <button class="choice" data-action="rest-remove"><h3>${icon('cut', 22)} Trim the Deck</h3>
          <p>Remove one card from your deck for good. A lean deck draws its best folds.</p></button>
      </div>
      <button class="big-btn ghost" data-action="sail-on">Sail on without stopping</button>
    </div>${wavesSvg('#0e4d5c', 0.5)}
  </div>`;
}

function eventHtml() {
  if (eventOutcome) {
    return `<div class="panel-screen"><div class="sun"></div><div class="cloud c1"></div>
      <div class="panel"><h2>${esc(eventOutcome.title)}</h2>
        <p class="sub">${eventOutcome.lines.map(esc).join('<br>') || 'The sea keeps its counsel.'}</p>
        <button class="big-btn" data-action="event-done">Sail On</button>
      </div>${wavesSvg('#0e4d5c', 0.5)}</div>`;
  }
  const ev = run.event;
  return `<div class="panel-screen"><div class="sun"></div><div class="cloud c1"></div>
    <div class="panel">
      <h2>${esc(ev.title)}</h2>
      <p class="sub" style="max-width:640px;margin-left:auto;margin-right:auto">${esc(ev.body)}</p>
      <div class="choice-row">
        ${ev.choices.map((choice, i) => `<button class="choice" data-event-choice="${i}">
          <h3>${icon('event', 22)} ${esc(choice.label)}</h3><p>${esc(choice.detail)}</p></button>`).join('')}
      </div>
    </div>${wavesSvg('#0e4d5c', 0.5)}</div>`;
}

function endHtml(won) {
  const s = run.stats;
  return `<div class="panel-screen"><div class="sun"></div><div class="cloud c1"></div>
    <div class="panel">
      <h2>${won ? 'The Bell Falls Silent' : 'The Paper Boat Folds'}</h2>
      <p class="sub">${won
        ? 'The Storm Bell Whale sinks beneath a suddenly gentle harbor. Your little boat, soggy and triumphant, sails home.'
        : 'Somewhere below, a very small boat becomes part of the harbor floor. The next captain will fold a better one.'}</p>
      <div class="event-art">${creatureArt(won ? 'boat' : 'whale')}</div>
      <div class="stats-row">
        <div class="stat-box"><b>${s.nodesCleared}</b><span>Rooms sailed</span></div>
        <div class="stat-box"><b>${s.cardsPlayed}</b><span>Cards played</span></div>
        <div class="stat-box"><b>${s.damageDealt}</b><span>Damage dealt</span></div>
        <div class="stat-box"><b>${run.deck.length}</b><span>Deck size</span></div>
        <div class="stat-box"><b>${runTime(run)}</b><span>Voyage time</span></div>
      </div>
      <button class="big-btn" data-action="again">Fold Another Boat</button>
    </div>${wavesSvg('#0e4d5c', 0.5)}</div>`;
}

// ---------------------------------------------------------------- overlays
function overlayHtml() {
  if (!overlay) return '';
  if (overlay === 'help') {
    return `<div class="overlay-backdrop" data-action="close-overlay"><div class="overlay-panel" data-stop>
      <h2>How to Play <button class="close-btn" data-action="close-overlay">✕</button></h2>
      <div class="help-cols">
        <div><h3>The voyage</h3>
          <p>Sail the branching chart room by room. Every path ends at the <b>Storm Bell Whale</b>.
          Battles draft new cards, elites drop <b>charms</b> (permanent passives), repair docks heal or trim your deck.</p>
          <h3>Combat</h3>
          <p>Each turn you draw 5 cards and gain <b>3 Fold</b> (energy). Card costs are the gold orbs.
          <b>Hull</b> is block — it absorbs damage, then resets next turn. Enemies telegraph their
          <b>intent</b> above their heads: sword = attack, shield = block, swirl = growing stronger.</p></div>
        <div><h3>Statuses</h3>
          <p><b>Torn</b> takes +50% damage. <b>Soggy</b> deals −25% damage. <b>Ink</b> bites for its stacks
          at the start of the victim's turn, then fades by 1.</p>
          <h3>Controls</h3>
          <p>Click a card, then click a target if asked. Keys: <kbd>1</kbd>–<kbd>9</kbd> play a card,
          <kbd>E</kbd> end turn, <kbd>D</kbd> deck, <kbd>M</kbd> chart, <kbd>?</kbd> help, <kbd>Esc</kbd> close.
          Add <kbd>?seed=123</kbd> to the address to replay a voyage.</p></div>
      </div></div></div>`;
  }
  if (overlay === 'map') {
    return `<div class="overlay-backdrop" data-action="close-overlay"><div data-stop style="position:relative;width:100%;height:100%">
      ${mapHtml(false)}</div></div>`;
  }
  const removing = overlay === 'remove';
  const sorted = run.deck.slice().sort((a, b) =>
    CARDS[a.id].type.localeCompare(CARDS[b.id].type) || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="overlay-backdrop" data-action="close-overlay"><div class="overlay-panel" data-stop>
    <h2>${removing ? 'Trim the Deck — choose a card to remove' : `Your Deck (${run.deck.length} cards)`}
      <button class="close-btn" data-action="close-overlay">✕</button></h2>
    <div class="deck-grid">${sorted.map((card) =>
      cardHtml(card, `mini ${removing ? 'removable' : ''}`, removing ? `data-remove="${card.uid}"` : 'disabled')).join('')}
    </div></div></div>`;
}

// ------------------------------------------------------------------ render
function render() {
  renderHud();
  if (screen === 'title') $screen.innerHTML = titleHtml();
  else if (run.screen === 'map') $screen.innerHTML = mapHtml(true);
  else if (run.screen === 'combat') $screen.innerHTML = combatHtml();
  else if (run.screen === 'reward') $screen.innerHTML = rewardHtml();
  else if (run.screen === 'rest') $screen.innerHTML = restHtml();
  else if (run.screen === 'event') $screen.innerHTML = eventHtml();
  else if (run.screen === 'victory') $screen.innerHTML = endHtml(true);
  else if (run.screen === 'defeat') $screen.innerHTML = endHtml(false);
  $overlay.innerHTML = overlayHtml();
}

function showBanner(text, ms = 1600) {
  banner = text;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { banner = ''; if (run && run.screen === 'combat') render(); }, ms);
}

function floater(target, text, cls = '', delay = 0, statik = false) {
  const stage = document.getElementById('stage').getBoundingClientRect();
  let x = stage.width / 2, y = stage.height / 3;
  const el = target === 'player'
    ? document.querySelector('[data-player]')
    : document.querySelector(`[data-enemy-uid="${target}"] .creature`);
  if (el) {
    const r = el.getBoundingClientRect();
    x = r.left - stage.left + r.width / 2;
    y = r.top - stage.top + r.height * 0.32;
  }
  const div = document.createElement('div');
  div.className = `floater ${cls} ${statik ? 'static' : ''}`;
  div.textContent = text;
  div.style.left = `${x}px`;
  div.style.top = `${y}px`;
  div.style.animationDelay = `${delay}ms`;
  $floaters.appendChild(div);
  if (!statik) setTimeout(() => div.remove(), 1250 + delay);
}

// Turn engine events into floaters/sounds; returns true if combat ended.
function presentEvents(events) {
  let delay = 0;
  let ended = null;
  for (const ev of events) {
    if (ev.kind === 'damage') {
      hitUids.add(ev.target);
      floater(ev.target, ev.lost > 0 ? `-${ev.lost}` : 'Blocked', ev.lost > 0 ? '' : 'info', delay);
      if (ev.target === 'player' && ev.lost > 0) sfx.hurt(); else sfx.hit();
      delay += 140;
    } else if (ev.kind === 'ink') {
      floater(ev.target, `Ink -${ev.amount}`, 'info', delay); delay += 140;
    } else if (ev.kind === 'heal' && ev.amount > 0) {
      floater('player', `+${ev.amount} HP`, 'good', delay);
    } else if (ev.kind === 'block') {
      floater(ev.target, `+${ev.amount} Hull`, 'info', delay);
      if (ev.target === 'player') sfx.block();
    } else if (ev.kind === 'status') {
      floater(ev.target, `${ev.status[0].toUpperCase()}${ev.status.slice(1)} +${ev.amount}`, 'info', delay);
      delay += 110;
    } else if (ev.kind === 'enemy-act') {
      showBanner(ev.label, 1300);
    } else if (ev.kind === 'enrage') {
      showBanner('The whale enrages!', 1800); sfx.bell();
    } else if (ev.kind === 'summon') {
      showBanner('A gull joins the fight!', 1400);
    } else if (ev.kind === 'victory') ended = 'victory';
    else if (ev.kind === 'defeat') ended = 'defeat';
  }
  setTimeout(() => { hitUids.clear(); }, 450);
  return ended;
}

function afterCombatEvents(events) {
  render();
  const ended = presentEvents(events);
  if (ended === 'victory') {
    busy = true; sfx.win();
    setTimeout(() => { busy = false; collectReward(run); selectedCard = null; render(); if (run.screen === 'victory') sfx.bell(); }, 1050);
  } else if (ended === 'defeat') {
    busy = true; sfx.lose();
    setTimeout(() => { busy = false; render(); }, 900);
  }
}

// ----------------------------------------------------------------- actions
function startRun() {
  run = newRun(seed);
  screen = 'run';
  selectedCard = null;
  overlay = null;
  eventOutcome = null;
  firstCombatHint = true;
  sfx.sail();
  render();
}

function cardNeedsTarget(def) {
  return !def.all && !!(def.dmg || def.torn || def.soggy || def.ink);
}

function clickCard(cardUid) {
  if (busy || !run || run.screen !== 'combat') return;
  const c = run.combat;
  const instance = c.hand.find((card) => card.uid === cardUid);
  if (!instance || !canPlay(run, instance)) return;
  const def = CARDS[instance.id];
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (cardNeedsTarget(def) && alive.length > 1) {
    selectedCard = selectedCard === cardUid ? null : cardUid;
    render();
    return;
  }
  selectedCard = null;
  firstCombatHint = false;
  sfx.play();
  const events = playCard(run, cardUid, alive[0] ? alive[0].uid : null);
  if (events) afterCombatEvents(events);
}

function clickEnemy(enemyUid) {
  if (busy || selectedCard === null || !run || run.screen !== 'combat') return;
  const cardUid = selectedCard;
  selectedCard = null;
  firstCombatHint = false;
  sfx.play();
  const events = playCard(run, cardUid, enemyUid);
  if (events) afterCombatEvents(events);
  else render();
}

function doEndTurn() {
  if (busy || !run || run.screen !== 'combat' || run.combat.over) return;
  selectedCard = null;
  firstCombatHint = false;
  busy = true;
  const events = endTurn(run);
  render();
  const ended = presentEvents(events);
  setTimeout(() => {
    busy = false;
    if (ended === 'victory') { collectReward(run); }
    if (ended) { render(); if (ended === 'defeat') sfx.lose(); }
    else { sfx.turn(); render(); }
  }, 780);
}

document.addEventListener('click', (event) => {
  const stop = event.target.closest('[data-stop]');
  const actionEl = event.target.closest('[data-action]');
  const action = actionEl ? actionEl.dataset.action : null;
  if (action === 'close-overlay' && stop && !event.target.closest('.close-btn')) return;

  const draft = event.target.closest('[data-draft]');
  if (draft && run && run.screen === 'reward') {
    takeRewardCard(run, draft.dataset.draft);
    sfx.coin(); render(); return;
  }
  const remove = event.target.closest('[data-remove]');
  if (remove && overlay === 'remove') {
    restRemove(run, Number(remove.dataset.remove));
    overlay = null; sfx.play(); render(); return;
  }
  const node = event.target.closest('[data-node]');
  if (node && run && run.screen === 'map') {
    const entered = enterNode(run, node.dataset.node);
    if (entered) {
      sfx.sail();
      if (entered.type === 'boss') { showBanner('The Storm Bell Whale', 2200); sfx.bell(); }
      else if (entered.type === 'elite') showBanner('An elite blocks the channel!', 1600);
      render();
    }
    return;
  }
  const choice = event.target.closest('[data-event-choice]');
  if (choice && run && run.screen === 'event') {
    const title = run.event.title;
    const lines = resolveEvent(run, Number(choice.dataset.eventChoice));
    eventOutcome = { title, lines };
    run.screen = 'event';
    sfx.coin(); render(); return;
  }
  const card = event.target.closest('.hand [data-card-uid]');
  if (card) { clickCard(Number(card.dataset.cardUid)); return; }
  const enemy = event.target.closest('[data-enemy-uid]');
  if (enemy) { clickEnemy(Number(enemy.dataset.enemyUid)); return; }

  switch (action) {
    case 'start': startRun(); break;
    case 'again': seed = String(Math.floor(Math.random() * 900000) + 100000); startRun(); break;
    case 'help': overlay = 'help'; render(); break;
    case 'deck': if (run) { overlay = 'deck'; render(); } break;
    case 'map': if (run) { overlay = run.screen === 'map' ? null : 'map'; render(); } break;
    case 'sound': setMuted(!isMuted()); renderHud(); break;
    case 'close-overlay': overlay = null; render(); break;
    case 'end-turn': doEndTurn(); break;
    case 'skip-draft': takeRewardCard(run, null); render(); break;
    case 'rest-heal': { const healed = restHeal(run); sfx.charm(); render(); floater('player', `+${healed} HP`, 'good'); break; }
    case 'rest-remove': overlay = 'remove'; render(); break;
    case 'sail-on': run.screen = 'map'; render(); break;
    case 'event-done': eventOutcome = null; run.screen = 'map'; render(); break;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { overlay = null; selectedCard = null; render(); return; }
  if (event.key === '?') { overlay = overlay === 'help' ? null : 'help'; render(); return; }
  if (!run) { if (event.key === 'Enter' || event.key === ' ') startRun(); return; }
  const key = event.key.toLowerCase();
  if (key === 'd') { overlay = overlay === 'deck' ? null : 'deck'; render(); }
  else if (key === 'm') { overlay = overlay === 'map' ? null : 'map'; render(); }
  else if ((key === 'e' || event.key === ' ') && run.screen === 'combat') { event.preventDefault(); doEndTurn(); }
  else if (/^[1-9]$/.test(event.key) && run.screen === 'combat' && !overlay) {
    const card = run.combat.hand[Number(event.key) - 1];
    if (card) clickCard(card.uid);
  }
});

// ------------------------------------------------------- screenshot states
// Each ?shot= poses a real mid-run state with the game's own engine: same
// map generator, same combat, same cards. Nothing is mocked or composited.
function poseRun({ hp, shells, charms, extraDeck, visitedCols }) {
  run = newRun(seed);
  screen = 'run';
  run.hp = hp; run.shells = shells;
  run.charms = charms.slice();
  let fakeUid = 90000;
  for (const id of extraDeck) run.deck.push({ uid: fakeUid++, id });
  let node = run.map.byCol[0][1] || run.map.byCol[0][0];
  for (let col = 0; col <= visitedCols; col++) {
    node.visited = true;
    run.currentNodeId = node.id;
    if (col < visitedCols) {
      const nextId = node.next[0];
      node = nodeById(run.map, nextId);
    }
  }
  run.stats.nodesCleared = visitedCols + 1;
  return node;
}

function poseCombat(node, enemyIds, handIds, { energy, block, drawCount, discardCount }) {
  run.currentNodeId = node.id;
  node.visited = true;
  startCombat(run, node);
  const c = run.combat;
  c.enemies = enemyIds.map((id) => { const e = makeEnemy(run, id); rollIntent(run, e); return e; });
  let fakeUid = 91000;
  c.hand = handIds.map((id) => ({ uid: fakeUid++, id }));
  c.drawPile = run.deck.slice(0, drawCount).map((card) => ({ ...card }));
  c.discard = run.deck.slice(0, discardCount).map((card) => ({ ...card }));
  c.energy = energy;
  c.block = block;
  c.turn = 3;
  return c;
}

function setupShot(name) {
  document.body.classList.add('shot');
  firstCombatHint = true;
  if (name === 'cover') {
    const node = poseRun({
      hp: 58, shells: 87, visitedCols: 2,
      charms: ['brass-bell', 'coral-compass', 'gull-feather'],
      extraDeck: ['crane-strike', 'rip-the-seam', 'broadside', 'swift-crease'],
    });
    node.type = 'elite';
    const c = poseCombat(node, ['paper-kraken', 'origami-gull'],
      ['crane-strike', 'folded-shield', 'rip-the-seam', 'broadside', 'swift-crease'],
      { energy: 2, block: 9, drawCount: 6, discardCount: 3 });
    const [kraken, gull] = c.enemies;
    kraken.hp = 41; kraken.maxHp = 60; kraken.ink = 3;
    kraken.intent = ENEMIES['paper-kraken'].moves[0]; // Twin Grasp 8x2
    gull.hp = 13; gull.maxHp = 18;
    gull.intent = ENEMIES['origami-gull'].moves[2]; // Dive 7
    selectedCard = c.hand[0].uid;
    render();
    floater(kraken.uid, '-12', '', 0, true);
  } else if (name === 'map') {
    poseRun({
      hp: 49, shells: 64, visitedCols: 2,
      charms: ['coral-compass', 'ink-pearl'],
      extraDeck: ['gull-dive', 'ink-splash', 'tailwind'],
    });
    run.screen = 'map';
    render();
  } else if (name === 'reward') {
    poseRun({
      hp: 49, shells: 111, visitedCols: 3,
      charms: ['coral-compass', 'ink-pearl'],
      extraDeck: ['gull-dive', 'ink-splash', 'tailwind'],
    });
    run.reward = { shells: 38, charm: 'storm-ribbon', cards: ['origami-dragon', 'tailwind', 'whirlpool'], treasure: false };
    run.screen = 'reward';
    render();
  } else if (name === 'boss') {
    const node = poseRun({
      hp: 44, shells: 132, visitedCols: 7,
      charms: ['brass-bell', 'coral-compass', 'storm-ribbon'],
      extraDeck: ['final-fold', 'patch-sail', 'soggy-net', 'double-fold', 'crease-study', 'crane-strike'],
    });
    const bossNode = nodeById(run.map, 'boss');
    run.currentNodeId = node.id;
    const c = poseCombat(bossNode, ['storm-bell-whale', 'origami-gull'],
      ['final-fold', 'patch-sail', 'soggy-net', 'double-fold', 'crease-study'],
      { energy: 3, block: 12, drawCount: 7, discardCount: 4 });
    const [whale, gull] = c.enemies;
    whale.hp = 86; whale.maxHp = 118; whale.torn = 1; whale.ink = 2;
    whale.intent = ENEMIES['storm-bell-whale'].moves[4]; // BELL TOLL 24
    gull.hp = 18; gull.maxHp = 18;
    gull.intent = ENEMIES['origami-gull'].moves[0]; // Peck Peck 4x2
    render();
  }
}

if (SHOT) setupShot(SHOT);
else render();
