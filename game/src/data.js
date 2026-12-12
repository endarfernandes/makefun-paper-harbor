// PAPER HARBOR content tables: cards, origami sea-beasts, charms, events.
// Everything the run can deal you lives here as plain data; engine.js is the
// only place that interprets it, so the numbers below ARE the game balance.
//
// Card effect fields (all optional):
//   dmg + hits   damage per hit, number of hits (default 1)
//   all          damage/status applies to every enemy instead of one target
//   block        Hull (block) gained        draw     cards drawn
//   energy       Fold (energy) gained        heal     HP restored
//   torn         Torn stacks on target(s)   soggy    Soggy stacks
//   ink          Ink stacks                  might    Tailwind (strength) gained
//   keel         start each turn with this much Hull (power)
//   drawBonus    draw extra cards each turn (power)
//   exhaust      card leaves the combat after one play

export const CARDS = {
  'paper-cut':     { name: 'Paper Cut',     cost: 1, type: 'attack', rarity: 'common',   icon: 'cut',     dmg: 6,  text: 'Deal 6 damage.' },
  'folded-shield': { name: 'Folded Shield', cost: 1, type: 'skill',  rarity: 'common',   icon: 'shield',  block: 5, text: 'Gain 5 Hull.' },
  'gull-dive':     { name: 'Gull Dive',     cost: 1, type: 'attack', rarity: 'common',   icon: 'gull',    dmg: 8,  text: 'Deal 8 damage.' },
  'patch-sail':    { name: 'Patch the Sail',cost: 1, type: 'skill',  rarity: 'common',   icon: 'sail',    block: 8, text: 'Gain 8 Hull.' },
  'rain-cloak':    { name: 'Rain Cloak',    cost: 1, type: 'skill',  rarity: 'common',   icon: 'cloak',   block: 4, draw: 1, text: 'Gain 4 Hull. Draw 1 card.' },
  'double-fold':   { name: 'Double Fold',   cost: 1, type: 'attack', rarity: 'common',   icon: 'fold',    dmg: 4, hits: 2, text: 'Deal 4 damage twice.' },
  'ink-splash':    { name: 'Ink Splash',    cost: 1, type: 'skill',  rarity: 'common',   icon: 'ink',     ink: 4, text: 'Apply 4 Ink. Ink bites at the start of its turn.' },
  'swift-crease':  { name: 'Swift Crease',  cost: 0, type: 'attack', rarity: 'uncommon', icon: 'crease',  dmg: 3, draw: 1, text: 'Deal 3 damage. Draw 1 card.' },
  'rip-the-seam':  { name: 'Rip the Seam',  cost: 1, type: 'attack', rarity: 'uncommon', icon: 'seam',    dmg: 5, torn: 2, text: 'Deal 5 damage. Apply 2 Torn (+50% damage taken).' },
  'soggy-net':     { name: 'Soggy Net',     cost: 1, type: 'skill',  rarity: 'uncommon', icon: 'net',     soggy: 2, all: true, text: 'Apply 2 Soggy to ALL enemies (−25% damage dealt).' },
  'crease-study':  { name: 'Crease Study',  cost: 1, type: 'skill',  rarity: 'uncommon', icon: 'study',   draw: 2, text: 'Draw 2 cards.' },
  'tailwind':      { name: 'Tailwind',      cost: 1, type: 'power',  rarity: 'uncommon', icon: 'wind',    might: 1, text: 'Gain 1 Tailwind. Your attacks deal +1 damage.' },
  'brass-keel':    { name: 'Brass Keel',    cost: 2, type: 'power',  rarity: 'uncommon', icon: 'keel',    keel: 3, text: 'Start each turn with 3 Hull.' },
  'broadside':     { name: 'Broadside',     cost: 2, type: 'attack', rarity: 'uncommon', icon: 'cannon',  dmg: 10, all: true, text: 'Deal 10 damage to ALL enemies.' },
  'crane-strike':  { name: 'Crane Strike',  cost: 2, type: 'attack', rarity: 'uncommon', icon: 'crane',   dmg: 14, text: 'Deal 14 damage.' },
  'storm-lantern': { name: 'Storm Lantern', cost: 0, type: 'skill',  rarity: 'uncommon', icon: 'lantern', energy: 1, draw: 1, exhaust: true, text: 'Gain 1 Fold. Draw 1 card. Exhaust.' },
  'mend-the-hull': { name: 'Mend the Hull', cost: 1, type: 'skill',  rarity: 'uncommon', icon: 'mend',    heal: 4, block: 4, exhaust: true, text: 'Heal 4 HP. Gain 4 Hull. Exhaust.' },
  'anchor-drop':   { name: 'Anchor Drop',   cost: 2, type: 'attack', rarity: 'rare',     icon: 'anchor',  dmg: 12, soggy: 2, text: 'Deal 12 damage. Apply 2 Soggy.' },
  'whirlpool':     { name: 'Whirlpool',     cost: 2, type: 'attack', rarity: 'rare',     icon: 'whirl',   dmg: 7, soggy: 1, all: true, text: 'Deal 7 damage and apply 1 Soggy to ALL enemies.' },
  'paper-armada':  { name: 'Paper Armada',  cost: 2, type: 'power',  rarity: 'rare',     icon: 'armada',  drawBonus: 1, text: 'Draw 1 extra card each turn.' },
  'origami-dragon':{ name: 'Origami Dragon',cost: 3, type: 'attack', rarity: 'rare',     icon: 'dragon',  dmg: 24, text: 'Deal 24 damage.' },
  'final-fold':    { name: 'The Final Fold',cost: 3, type: 'attack', rarity: 'rare',     icon: 'final',   dmg: 18, draw: 2, text: 'Deal 18 damage. Draw 2 cards.' },
};

export const STARTER_DECK = [
  'paper-cut', 'paper-cut', 'paper-cut', 'paper-cut', 'paper-cut',
  'folded-shield', 'folded-shield', 'folded-shield', 'folded-shield',
  'gull-dive',
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => !['paper-cut', 'folded-shield'].includes(id),
);
export const RARITY_WEIGHT = { common: 60, uncommon: 32, rare: 8 };

// Enemy move kinds: attack (dmg x hits), block, buff (might), torn/soggy/ink
// (applied to the player), charge (telegraph; next move is the unleash),
// summon (calls a folded gull to the fight).
export const ENEMIES = {
  'folded-crab': {
    name: 'Folded Crab', art: 'crab', hp: [20, 26],
    moves: [
      { kind: 'attack', dmg: 6, label: 'Snip' },
      { kind: 'block', block: 7, label: 'Tuck In' },
      { kind: 'attack', dmg: 9, label: 'Claw Snap' },
    ],
  },
  'origami-gull': {
    name: 'Origami Gull', art: 'gull', hp: [16, 20],
    moves: [
      { kind: 'attack', dmg: 4, hits: 2, label: 'Peck Peck' },
      { kind: 'soggy', soggy: 1, label: 'Wet Wings' },
      { kind: 'attack', dmg: 7, label: 'Dive' },
    ],
  },
  'lantern-eel': {
    name: 'Lantern Eel', art: 'eel', hp: [24, 30],
    moves: [
      { kind: 'attack', dmg: 8, label: 'Spark Bite' },
      { kind: 'ink', ink: 2, label: 'Ink Glow' },
      { kind: 'buff', might: 1, label: 'Brighten' },
    ],
  },
  'ink-squid': {
    name: 'Ink Squid', art: 'squid', hp: [26, 32],
    moves: [
      { kind: 'ink', ink: 3, label: 'Ink Cloud' },
      { kind: 'attack', dmg: 9, label: 'Tentacle Slap' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Flail' },
    ],
  },
  'folded-shark': {
    name: 'Folded Shark', art: 'shark', hp: [34, 42],
    moves: [
      { kind: 'attack', dmg: 11, label: 'Paper Jaws' },
      { kind: 'buff', might: 2, label: 'Circle' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Thrash' },
    ],
  },
  'paper-kraken': {
    name: 'Paper Kraken', art: 'kraken', hp: [56, 64], elite: true,
    moves: [
      { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Grasp' },
      { kind: 'torn', torn: 1, label: 'Rip the Sail' },
      { kind: 'attack', dmg: 16, label: 'Crush' },
      { kind: 'block', block: 12, label: 'Fold Away' },
    ],
  },
  'barnacle-brute': {
    name: 'Barnacle Brute', art: 'brute', hp: [68, 78], elite: true,
    moves: [
      { kind: 'attack', dmg: 13, label: 'Barnacle Slam' },
      { kind: 'buff', might: 2, label: 'Grow Shells' },
      { kind: 'attack', dmg: 9, hits: 2, label: 'Double Slam' },
      { kind: 'block', block: 14, label: 'Hunker' },
    ],
  },
  'storm-bell-whale': {
    name: 'The Storm Bell Whale', art: 'whale', hp: [118, 118], boss: true,
    moves: [
      { kind: 'attack', dmg: 13, label: 'Tail Sweep' },
      { kind: 'summon', label: 'Call the Gulls' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Spray and Slam' },
      { kind: 'charge', label: 'The Bell Draws Breath…' },
      { kind: 'attack', dmg: 24, label: 'BELL TOLL', big: true },
      { kind: 'torn', torn: 1, label: 'Storm Shriek' },
    ],
  },
};

export const ENCOUNTERS = {
  early: [['folded-crab'], ['origami-gull', 'origami-gull'], ['lantern-eel'], ['folded-crab', 'origami-gull']],
  mid: [['ink-squid'], ['folded-shark'], ['lantern-eel', 'origami-gull'], ['ink-squid', 'folded-crab']],
  late: [['folded-shark', 'origami-gull'], ['ink-squid', 'lantern-eel'], ['folded-shark', 'ink-squid']],
  elite: [['paper-kraken'], ['barnacle-brute']],
  boss: [['storm-bell-whale']],
};

export const CHARMS = {
  'coral-compass': { name: 'Coral Compass', icon: 'compass', text: 'Draw 1 extra card on the first turn of each fight.' },
  'brass-bell':    { name: 'Brass Bell',    icon: 'bell',    text: 'Start each fight with 6 Hull.' },
  'salt-charm':    { name: 'Salt Charm',    icon: 'salt',    text: '+8 max HP, and heal 8 now.' },
  'gull-feather':  { name: 'Gull Feather',  icon: 'feather', text: 'Your first attack each fight deals +4 damage.' },
  'ink-pearl':     { name: 'Ink Pearl',     icon: 'pearl',   text: 'Enemies start each fight with 2 Ink.' },
  'storm-ribbon':  { name: 'Storm Ribbon',  icon: 'ribbon',  text: 'Gain 1 extra Fold on the first turn of each fight.' },
};

export const EVENTS = [
  {
    id: 'message-bottle', title: 'A Bottle in the Bilge',
    body: 'Inside the corked bottle, a tiny folded map shows where a previous captain hid her shells — and the sharp reef she hid them behind.',
    choices: [
      { label: 'Brave the reef', detail: 'Lose 6 HP. Gain 45 shells.', effect: { hp: -6, shells: 45 } },
      { label: 'Sail on', detail: 'Nothing happens. The sea approves.', effect: {} },
    ],
  },
  {
    id: 'paper-lighthouse', title: 'The Paper Lighthouse',
    body: 'Its keeper, a crane folded from one enormous sheet, offers to refold one corner of your hull — or teach your crew a trick she knows.',
    choices: [
      { label: 'Refold the hull', detail: 'Heal 14 HP.', effect: { hp: 14 } },
      { label: 'Learn the trick', detail: 'Gain a random uncommon card.', effect: { card: 'uncommon' } },
    ],
  },
  {
    id: 'sleeping-whale', title: 'A Sleeping Calf',
    body: 'A paper whale calf sleeps across the channel, a brass charm tangled in its folds. You could slip past… or reach in, very gently.',
    choices: [
      { label: 'Reach in gently', detail: 'Gain a random charm. 50% chance it wakes: lose 8 HP.', effect: { charm: true, riskHp: 8 } },
      { label: 'Slip past quietly', detail: 'Gain 15 shells from the shallows.', effect: { shells: 15 } },
    ],
  },
];
