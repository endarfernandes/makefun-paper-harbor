// PAPER HARBOR art: every creature is layered SVG polygons — flat paper
// facets with a darker fold line where two sheets meet. No image files, no
// network; the same strings render in the game and in the screenshots.

const FOLD = 'stroke="rgba(23,48,58,.28)" stroke-width="1.6" stroke-linejoin="round"';
const poly = (points, fill) => `<polygon points="${points}" fill="${fill}" ${FOLD}/>`;
const eye = (x, y, r = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#17303a"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.38}" fill="#fff8ea"/>`;

const CREATURES = {
  boat: `
    ${poly('100,8 100,86 148,86', '#fff6e0')}
    ${poly('100,8 62,86 100,86', '#f3dfae')}
    ${poly('100,8 100,86 122,86', '#e9b44c')}
    <rect x="97" y="6" width="5" height="88" rx="2" fill="#8a5a33"/>
    ${poly('102,10 132,20 102,30', '#ff6b4a')}
    ${poly('28,92 172,92 146,128 58,128', '#146b7d')}
    ${poly('28,92 100,92 100,128 58,128', '#0e4d5c')}
    ${poly('28,92 172,92 162,106 40,106', '#ff6b4a')}
    ${poly('58,128 146,128 132,140 74,140', '#0a3a47')}
    <circle cx="100" cy="70" r="11" fill="#f2c894" ${FOLD}/>
    ${poly('86,64 114,64 106,50 94,50', '#ff6b4a')}
    ${poly('88,82 112,82 118,96 82,96', '#e9b44c')}
    ${eye(96, 69, 2.2)}${eye(105, 69, 2.2)}`,
  crab: `
    ${poly('40,96 8,64 34,52 58,78', '#ff6b4a')}
    ${poly('160,96 192,64 166,52 142,78', '#e4573a')}
    ${poly('30,60 58,34 66,66', '#ff8a66')}
    ${poly('170,60 142,34 134,66', '#ff8a66')}
    ${poly('52,78 148,78 132,126 68,126', '#ff7a52')}
    ${poly('52,78 100,64 148,78 100,92', '#ffa07e')}
    ${poly('68,126 132,126 118,140 82,140', '#d94f30')}
    <path d="M62 122 L34 142 M76 130 L52 150 M138 122 L166 142 M124 130 L148 150" stroke="#d94f30" stroke-width="7" stroke-linecap="round"/>
    <path d="M86 66 L82 46 M114 66 L118 46" stroke="#17303a" stroke-width="4" stroke-linecap="round"/>
    ${eye(82, 42, 6)}${eye(118, 42, 6)}
    <path d="M88 104 Q100 112 112 104" stroke="#17303a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  gull: `
    ${poly('96,74 18,30 44,88 88,96', '#e8eef2')}
    ${poly('104,74 182,26 158,88 112,96', '#cfdde6')}
    ${poly('96,74 44,88 88,96', '#b9cdd9')}
    ${poly('104,74 158,88 112,96', '#a9c2d2')}
    ${poly('78,86 122,86 112,126 88,126', '#fff6e0')}
    ${poly('78,86 100,78 122,86 100,100', '#f3dfae')}
    <circle cx="100" cy="66" r="17" fill="#fffaf0" ${FOLD}/>
    ${poly('114,62 146,70 114,78', '#e9b44c')}
    ${eye(104, 62, 3.6)}
    <path d="M92 126 L88 144 M108 126 L112 144" stroke="#e4573a" stroke-width="4" stroke-linecap="round"/>
    ${poly('84,120 62,142 92,138', '#cfdde6')}`,
  eel: `
    <path d="M30 128 Q60 70 96 96 Q132 122 150 62" stroke="#146b7d" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M30 128 Q60 70 96 96 Q132 122 150 62" stroke="#1d8aa3" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="10 14"/>
    ${poly('150,34 178,58 148,78 132,52', '#1d8aa3')}
    ${poly('150,34 160,58 148,78', '#146b7d')}
    <path d="M150 38 Q172 14 188 26" stroke="#17303a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="190" cy="28" r="10" fill="#ffd97a" ${FOLD}/>
    <circle cx="190" cy="28" r="17" fill="rgba(255,217,122,.35)"/>
    ${eye(156, 54, 4)}
    ${poly('162,66 176,62 164,74', '#fff6e0')}`,
  squid: `
    ${poly('100,14 146,62 132,104 68,104 54,62', '#8e6cc8')}
    ${poly('100,14 100,104 68,104 54,62', '#a98bd8')}
    ${poly('100,14 124,58 100,84 76,58', '#c3a9e8')}
    <path d="M70 104 Q58 134 44 146 M88 106 Q84 138 72 150 M112 106 Q116 138 128 150 M130 104 Q142 134 156 146" stroke="#7a55b8" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="78" cy="52" r="6" fill="#6a48a8"/><circle cx="122" cy="44" r="5" fill="#6a48a8"/><circle cx="106" cy="70" r="4" fill="#6a48a8"/>
    ${eye(84, 88, 5)}${eye(116, 88, 5)}
    <path d="M92 100 Q100 95 108 100" stroke="#17303a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  shark: `
    ${poly('18,84 74,52 150,58 188,84 150,112 70,116', '#7fa8bc')}
    ${poly('18,84 74,52 96,84 70,116', '#93bccf')}
    ${poly('70,116 150,112 188,84 150,96 84,100', '#e8eef2')}
    ${poly('92,54 116,18 128,56', '#5d8aa3')}
    ${poly('18,84 2,52 30,66 34,96 4,118', '#5d8aa3')}
    ${poly('104,104 126,132 140,104', '#5d8aa3')}
    <path d="M150 96 Q172 92 186 84" stroke="#17303a" stroke-width="3.5" fill="none"/>
    ${poly('158,94 164,106 170,92', '#fffaf0')}
    ${poly('172,90 178,100 182,87', '#fffaf0')}
    ${eye(158, 74, 4.4)}
    <path d="M128 66 Q134 84 128 100 M140 64 Q146 84 140 102" stroke="rgba(23,48,58,.4)" stroke-width="3" fill="none"/>`,
  kraken: `
    <path d="M52 108 Q30 136 16 128 M74 118 Q64 148 46 150 M126 118 Q136 148 154 150 M148 108 Q170 136 184 128" stroke="#0e4d5c" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M52 108 Q30 136 16 128 M148 108 Q170 136 184 128" stroke="#146b7d" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="4 12"/>
    ${poly('100,10 152,44 146,112 54,112 48,44', '#146b7d')}
    ${poly('100,10 100,112 54,112 48,44', '#1d8aa3')}
    ${poly('100,10 128,52 100,86 72,52', '#2aa5bd')}
    <circle cx="72" cy="40" r="6" fill="#0e4d5c"/><circle cx="130" cy="34" r="5" fill="#0e4d5c"/><circle cx="118" cy="64" r="4" fill="#0e4d5c"/>
    ${eye(78, 88, 6)}${eye(122, 88, 6)}
    <path d="M84 106 Q100 98 116 106" stroke="#fff6e0" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${poly('88,104 94,116 100,104', '#fff6e0')}
    ${poly('104,104 110,116 116,104', '#fff6e0')}`,
  brute: `
    ${poly('46,58 154,58 168,128 32,128', '#8a7a5c')}
    ${poly('46,58 100,40 154,58 100,76', '#a8946f')}
    ${poly('32,128 168,128 152,144 48,144', '#6e6046')}
    <circle cx="64" cy="88" r="13" fill="#d8c9a3" ${FOLD}/><circle cx="64" cy="88" r="6" fill="#8a7a5c"/>
    <circle cx="136" cy="82" r="16" fill="#d8c9a3" ${FOLD}/><circle cx="136" cy="82" r="7" fill="#8a7a5c"/>
    <circle cx="102" cy="112" r="11" fill="#d8c9a3" ${FOLD}/><circle cx="102" cy="112" r="5" fill="#8a7a5c"/>
    ${poly('40,66 12,96 30,124 48,100', '#77684c')}
    ${poly('160,66 188,96 170,124 152,100', '#77684c')}
    ${eye(86, 66, 4.4)}${eye(114, 66, 4.4)}
    <path d="M86 84 L114 84" stroke="#17303a" stroke-width="4" stroke-linecap="round"/>`,
  whale: `
    ${poly('16,92 60,44 150,36 190,74 176,118 70,130 30,118', '#0e4d5c')}
    ${poly('16,92 60,44 96,86 70,130 30,118', '#146b7d')}
    ${poly('60,44 150,36 128,78 84,80', '#1d8aa3')}
    ${poly('70,130 176,118 160,134 92,140', '#e8eef2')}
    ${poly('20,90 0,58 34,70 36,104 2,128', '#0a3a47')}
    ${poly('104,122 128,150 144,120', '#0a3a47')}
    <path d="M120 40 Q116 18 104 12 M132 38 Q134 16 146 10" stroke="#bfe3ec" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="10" r="5" fill="#dff3f8"/><circle cx="150" cy="8" r="4" fill="#dff3f8"/>
    <g transform="translate(88,58)">
      ${poly('12,-16 26,8 22,20 -2,20 -6,8', '#e9b44c')}
      ${poly('12,-16 12,20 -2,20 -6,8', '#c9932f')}
      <circle cx="10" cy="26" r="6" fill="#8a5a33"/>
      <rect x="-8" y="18" width="36" height="6" rx="3" fill="#c9932f"/>
    </g>
    ${eye(158, 82, 5)}
    <path d="M150 104 Q170 100 186 80" stroke="#dff3f8" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M84 96 Q90 112 84 126 M100 94 Q106 112 100 128" stroke="rgba(223,243,248,.5)" stroke-width="3" fill="none"/>`,
};

export function creatureArt(kind, cls = '') {
  return `<svg class="creature ${cls}" viewBox="0 0 200 160" role="img" aria-label="${kind}">${CREATURES[kind] || CREATURES.crab}</svg>`;
}

// ------------------------------------------------------------- card art
// Each card face is a small origami scene on a 176x100 stage: a two-tone
// folded-paper backdrop (diagonal facets, a sea strip at the foot) and a
// faceted paper motif in two or three flat tones with visible creases and
// a soft shadow, matching the creature art above. Every card icon in
// data.js has its own motif; there is no glyph fallback on a card face.
const crease = (d, color = 'rgba(23,48,58,.35)', w = 2) =>
  `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${FOLD}/>`;
const CREAM = '#fff6e0', SHADE = '#f3dfae', GOLD = '#e9b44c', CORAL = '#ff6b4a',
  CORAL_D = '#d94f30', TEAL = '#146b7d', TEAL_D = '#0e4d5c', INK = '#17303a';

const CARD_MOTIFS = {
  // Paper Cut: a sheet in two halves, scissors still open across the cut.
  cut: `
    ${poly('42,16 84,24 76,84 34,74', CREAM)}${poly('94,24 134,14 142,72 102,84', SHADE)}
    ${crease('M84 24 L76 84 M94 24 L102 84')}
    ${poly('88,50 138,22 144,32 96,58', '#cfdde6')}${poly('88,50 138,80 132,90 92,58', '#a9c2d2')}
    <circle cx="52" cy="30" r="11" fill="none" stroke="${CORAL_D}" stroke-width="6"/>
    <circle cx="52" cy="74" r="11" fill="none" stroke="${CORAL_D}" stroke-width="6"/>
    ${crease('M60 36 L88 50 M60 68 L88 52', CORAL_D, 6)}${disc(90, 52, 4, GOLD)}`,
  // Folded Shield: layered kite shield, coral boss at the fold crossing.
  shield: `
    ${poly('88,10 128,22 128,54 88,92 48,54 48,22', CREAM)}
    ${poly('88,10 128,22 128,54 88,92', SHADE)}
    ${poly('88,24 114,32 114,52 88,78 62,52 62,32', TEAL)}
    ${poly('88,24 114,32 114,52 88,78', TEAL_D)}
    ${poly('88,38 100,51 88,64 76,51', CORAL)}${crease('M88 10 L88 92 M48 34 L128 34')}`,
  // Gull Dive: the origami gull, wings swept, beak down.
  gull: `
    ${poly('86,50 24,18 40,64 78,66', '#e8eef2')}${poly('90,50 154,14 138,64 98,66', '#cfdde6')}
    ${poly('86,50 40,64 78,66', '#b9cdd9')}${poly('90,50 138,64 98,66', '#a9c2d2')}
    ${poly('72,56 104,56 97,88 79,88', CREAM)}${poly('72,56 88,48 104,56 88,68', SHADE)}
    ${disc(96, 42, 14, '#fffaf0')}${poly('108,40 136,47 108,54', GOLD)}${eye(100, 40, 3.2)}
    ${crease('M80 88 L76 96 M96 88 L100 96', CORAL_D, 3.5)}`,
  // Patch the Sail: patched sail over a coral-striped hull.
  sail: `
    <rect x="85" y="10" width="5" height="64" rx="2" fill="#8a5a33"/>
    ${poly('92,12 92,68 136,68', CREAM)}${poly('92,12 112,68 92,68', SHADE)}
    ${poly('83,24 83,68 50,68', SHADE)}${poly('104,40 122,46 116,62 100,56', CORAL)}
    ${crease('M104 40 L116 62 M122 46 L100 56', 'rgba(255,246,224,.8)', 2)}
    ${poly('92,14 120,22 92,30', CORAL)}
    ${poly('34,74 144,74 126,92 54,92', TEAL)}${poly('34,74 144,74 138,82 42,82', CORAL)}`,
  // Rain Cloak: gold hooded cloak, rain slanting past.
  cloak: `
    ${crease('M26 18 L18 36 M38 12 L30 30 M150 18 L142 36 M138 12 L130 30', 'rgba(255,246,224,.75)', 3.5)}
    ${poly('88,8 120,34 130,90 46,90 56,34', GOLD)}${poly('88,8 120,34 130,90 88,90', '#c9932f')}
    ${poly('88,20 106,38 88,60 70,38', TEAL_D)}${poly('88,20 106,38 88,60', TEAL)}
    ${crease('M88 60 L88 90 M58 66 L118 66')}${disc(88, 66, 5, CORAL)}`,
  // Double Fold: two paper darts, one chasing the other.
  fold: `
    ${poly('18,34 74,14 52,52 40,40', SHADE)}${poly('40,40 74,14 30,48', CREAM)}
    ${poly('30,72 158,22 106,90 84,66', CREAM)}${poly('84,66 158,22 58,78', SHADE)}
    ${poly('84,66 106,90 74,92', CORAL)}${crease('M30 72 L84 66 L158 22')}`,
  // Ink Splash: a faceted ink drop with satellite splashes.
  ink: `
    ${poly('88,8 120,48 112,80 88,92 64,80 56,48', '#6a48a8')}
    ${poly('88,8 120,48 112,80 88,92', '#4a3a6b')}
    ${poly('88,8 104,44 88,72 72,44', '#8e6cc8')}
    ${disc(40, 78, 6, '#4a3a6b')}${disc(136, 72, 8, '#4a3a6b')}${disc(128, 30, 5, '#8e6cc8')}
    ${disc(76, 56, 5, 'rgba(255,246,224,.85)')}${crease('M64 80 Q88 90 112 80', 'rgba(255,246,224,.5)', 2.5)}`,
  // Swift Crease: the fold itself, struck like lightning.
  crease: `
    ${crease('M22 30 H56 M14 52 H44 M26 74 H58', 'rgba(255,246,224,.8)', 5)}
    ${poly('102,6 58,54 84,54 68,94 124,40 96,40', GOLD)}
    ${poly('102,6 84,54 68,94 92,46', '#ffd97a')}
    ${poly('96,40 124,40 92,68', '#c9932f')}${crease('M102 6 L84 54 L68 94')}`,
  // Rip the Seam: a sheet tearing along its stitched seam, needle loose.
  seam: `
    ${poly('42,14 84,14 76,34 88,50 74,66 84,88 42,88', CREAM)}
    ${poly('92,14 134,14 134,88 92,88 84,66 96,50 84,34', SHADE)}
    ${crease('M88 16 L88 86', CORAL_D, 3)}
    <path d="M88 16 L88 86" stroke="${CREAM}" stroke-width="3" stroke-dasharray="7 8" fill="none"/>
    ${crease('M118 78 L146 52', '#cfdde6', 4)}${disc(146, 52, 3.5, INK)}
    <path d="M146 52 Q158 66 148 82" stroke="${CORAL}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  // Soggy Net: diamond-mesh net, a coral fish already caught.
  net: `
    ${poly('38,14 138,14 150,80 26,80', 'rgba(255,246,224,.28)')}
    ${crease('M56 14 L40 80 M80 14 L70 80 M104 14 L102 80 M128 14 L134 80', 'rgba(255,246,224,.85)', 2.4)}
    ${crease('M32 36 L144 36 M29 58 L147 58', 'rgba(255,246,224,.85)', 2.4)}
    ${poly('58,52 92,38 112,52 92,66', CORAL)}${poly('58,52 42,40 44,64', CORAL_D)}
    ${poly('92,38 112,52 92,66', '#ff8a66')}${eye(100, 50, 3)}
    ${disc(34, 84, 5, GOLD)}${disc(66, 87, 5, GOLD)}${disc(98, 87, 5, GOLD)}${disc(130, 84, 5, GOLD)}`,
  // Crease Study: an open chart-book, bookmark hanging out.
  study: `
    ${poly('88,30 46,20 46,84 88,92', TEAL_D)}${poly('88,30 130,20 130,84 88,92', TEAL)}
    ${poly('88,26 54,17 54,78 88,86', CREAM)}${poly('88,26 122,17 122,78 88,86', SHADE)}
    ${crease('M62 32 L80 36 M62 44 L80 48 M62 56 L76 59', TEAL, 3)}
    ${crease('M96 36 L114 32 M96 48 L114 44 M100 59 L114 56', TEAL, 3)}
    ${poly('106,17 116,15 116,52 111,45 106,52', CORAL)}${crease('M88 26 L88 86')}`,
  // Tailwind: three folded gusts carrying a paper leaf.
  wind: `
    <path d="M20 30 H102 a13 13 0 1 0 -13 -13" stroke="${CREAM}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M12 56 H128 a13 13 0 1 1 -13 13" stroke="${SHADE}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M30 82 H88 a10 10 0 1 1 -10 10" stroke="rgba(255,246,224,.8)" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${poly('128,18 152,8 148,32 130,34', CORAL)}${poly('128,18 148,32 130,34', CORAL_D)}
    ${crease('M130 32 Q140 20 150 10', 'rgba(23,48,58,.4)', 2)}`,
  // Brass Keel: hull in profile, brass keel fin below the waterline.
  keel: `
    ${poly('88,8 88,44 118,44', CREAM)}${poly('84,18 84,44 58,44', SHADE)}
    <rect x="85" y="8" width="5" height="38" rx="2" fill="#8a5a33"/>
    ${poly('24,48 152,48 130,74 48,74', TEAL)}${poly('24,48 152,48 144,58 34,58', CORAL)}
    ${poly('24,48 88,48 88,74 48,74', TEAL_D)}
    ${poly('72,74 106,74 96,97 82,97', GOLD)}${poly('72,74 89,74 89,97 82,97', '#c9932f')}
    ${disc(60, 64, 4, GOLD)}${disc(88, 64, 4, GOLD)}${disc(116, 64, 4, GOLD)}`,
  // Broadside: deck cannon recoiling, shot already away.
  cannon: `
    ${crease('M118 26 Q136 18 150 24 M124 40 Q142 34 154 40', 'rgba(255,246,224,.8)', 3.5)}
    ${disc(152, 20, 9, INK)}${disc(146, 17, 3, '#5d8aa3')}
    ${poly('46,64 122,32 134,48 62,82', TEAL_D)}${poly('46,64 122,32 128,40 56,74', TEAL)}
    ${crease('M104 42 L114 56 M84 52 L94 66', GOLD, 5)}
    ${poly('40,78 98,78 110,92 32,92', '#8a5a33')}${poly('40,78 70,78 70,92 32,92', '#6e4525')}
    ${disc(52, 90, 9, '#6e4525')}${disc(88, 90, 9, '#6e4525')}
    ${disc(52, 90, 3.5, GOLD)}${disc(88, 90, 3.5, GOLD)}`,
  // Crane Strike: a true origami crane — raised wings, long neck, tail point.
  crane: `
    ${poly('88,60 58,8 118,42', CREAM)}${poly('88,60 126,14 126,58', SHADE)}
    ${poly('88,60 58,8 88,44', '#fffaf0')}
    ${poly('40,68 88,50 134,68 88,82', CREAM)}${poly('88,50 134,68 88,82', SHADE)}
    ${poly('48,62 26,34 36,30 62,56', SHADE)}${poly('26,34 8,42 30,46', GOLD)}
    ${poly('134,68 160,46 146,78', SHADE)}${eye(31, 36, 2.6)}
    ${crease('M88 50 L88 82 M58 8 L88 60 M126 14 L88 60')}`,
  // Storm Lantern: a glowing paper lantern on its cord.
  lantern: `
    <circle cx="88" cy="52" r="42" fill="rgba(255,217,122,.4)"/>
    ${crease('M88 2 L88 16', INK, 3)}
    ${poly('88,16 118,30 124,58 88,86 52,58 58,30', GOLD)}
    ${poly('88,16 118,30 124,58 88,86', '#c9932f')}
    ${poly('88,16 104,34 104,68 88,86 72,68 72,34', '#ffd97a')}
    ${crease('M58 30 Q88 42 118 30 M52 58 Q88 70 124 58 M72 34 Q66 52 72 68 M104 34 Q110 52 104 68', 'rgba(138,90,51,.55)', 2)}
    <rect x="74" y="10" width="28" height="8" rx="3" fill="#8a5a33"/>
    <rect x="76" y="84" width="24" height="7" rx="3" fill="#8a5a33"/>
    ${crease('M82 91 L80 99 M88 91 L88 99 M94 91 L96 99', CORAL_D, 3)}`,
  // Mend the Hull: a stitched cream patch over the hull, heart at its centre.
  mend: `
    ${poly('88,10 88,46 116,46', SHADE)}<rect x="85" y="10" width="5" height="38" rx="2" fill="#8a5a33"/>
    ${poly('22,50 154,50 132,88 46,88', TEAL)}${poly('22,50 88,50 88,88 46,88', TEAL_D)}
    ${poly('22,50 154,50 148,60 30,60', CORAL)}
    ${poly('66,56 110,52 114,84 70,88', CREAM)}
    <path d="M70 60 L106 56 L110 80 L74 84 Z" stroke="${CORAL_D}" stroke-width="2.6" stroke-dasharray="6 5" fill="none"/>
    ${poly('90,78 78,66 82,58 90,63 98,58 102,66', CORAL)}${crease('M90 63 L90 78', CORAL_D, 2)}`,
  // Anchor Drop: faceted anchor, rope still paying out.
  anchor: `
    <path d="M88 18 Q122 6 146 22" stroke="${SHADE}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="16" r="10" fill="none" stroke="${GOLD}" stroke-width="6"/>
    ${poly('82,24 94,24 94,78 82,78', CREAM)}${poly('88,24 94,24 94,78 88,78', SHADE)}
    ${poly('56,36 120,36 120,46 56,46', GOLD)}${poly('88,36 120,36 120,46 88,46', '#c9932f')}
    <path d="M44 58 Q46 88 88 88 Q130 88 132 58" stroke="${CREAM}" stroke-width="10" fill="none" stroke-linecap="round"/>
    ${poly('44,44 30,66 56,64', CORAL)}${poly('132,44 146,66 120,64', CORAL)}
    ${crease('M88 24 L88 78')}`,
  // Whirlpool: a spiral of folded water, foam at the rim.
  whirl: `
    ${poly('8,78 52,64 96,78 140,64 168,78 168,100 8,100', 'rgba(10,58,71,.55)')}
    <g transform="translate(88 50) scale(1.38) translate(-88 -50)">
    <path d="M88 52 m-6 0 a6 6 0 1 1 12 0 a13 13 0 1 1 -26 0 a21 21 0 1 1 42 0 a30 30 0 1 1 -60 0" stroke="${CREAM}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M88 52 m-17 0 a17 17 0 1 0 34 0 a26 26 0 1 0 -52 0" stroke="#7fc4d4" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="16 12"/>
    ${disc(88, 52, 6, TEAL_D)}</g>
    ${disc(34, 26, 4, 'rgba(255,246,224,.9)')}${disc(142, 30, 5, 'rgba(255,246,224,.9)')}${disc(150, 66, 4, 'rgba(255,246,224,.9)')}`,
  // Paper Armada: three folded boats sailing in line.
  armada: `
    ${poly('34,34 34,62 56,62', SHADE)}${poly('30,42 30,62 14,62', CREAM)}
    ${poly('8,66 62,66 50,80 20,80', TEAL_D)}
    ${poly('142,34 142,62 164,62', SHADE)}${poly('138,42 138,62 122,62', CREAM)}
    ${poly('116,66 170,66 158,80 128,80', TEAL_D)}
    ${poly('90,14 90,62 126,62', CREAM)}${poly('86,26 86,62 56,62', SHADE)}
    <rect x="87" y="12" width="5" height="52" rx="2" fill="#8a5a33"/>
    ${poly('92,15 116,21 92,28', CORAL)}
    ${poly('44,66 136,66 118,88 64,88', TEAL)}${poly('44,66 136,66 129,75 53,75', CORAL)}`,
  // Origami Dragon: horned head, raised wing, spined paper body.
  dragon: `
    ${poly('82,54 44,10 104,24 110,54', GOLD)}${poly('82,54 104,24 110,54', '#c9932f')}
    ${crease('M82 54 L66 22 M82 54 L92 30', 'rgba(138,90,51,.6)', 2)}
    ${poly('26,84 58,58 108,50 132,62 96,78 52,90', TEAL)}
    ${poly('58,58 108,50 96,78 66,84', TEAL_D)}
    ${poly('26,84 8,68 30,64 40,78', CORAL)}${poly('52,62 44,46 62,56', CORAL)}
    ${poly('84,54 78,38 96,50', CORAL)}
    ${poly('112,36 148,24 154,42 128,58 110,54', TEAL)}${poly('128,58 154,42 146,60 122,64', SHADE)}
    ${poly('118,32 106,12 128,24', GOLD)}${poly('134,28 132,8 148,22', GOLD)}
    ${poly('140,52 148,62 136,60', CREAM)}${eye(132, 40, 3.4)}
    ${crease('M58 58 Q84 70 108 62', 'rgba(255,246,224,.55)', 2.5)}`,
  // The Final Fold: one great folded diamond, four facets meeting.
  final: `
    ${crease('M20 22 L44 38 M156 22 L132 38 M20 80 L44 64 M156 80 L132 64', 'rgba(255,246,224,.75)', 4)}
    ${poly('88,8 140,50 88,50', CREAM)}${poly('140,50 88,92 88,50', GOLD)}
    ${poly('88,92 36,50 88,50', TEAL)}${poly('36,50 88,8 88,50', SHADE)}
    ${poly('88,34 104,50 88,66 72,50', CORAL)}${poly('88,34 104,50 88,50', CORAL_D)}
    ${crease('M88 8 L88 92 M36 50 L140 50')}`,
};

const CARD_BACKDROPS = {
  attack: ['#ff9a72', '#e4573a', '#0e4d5c'],
  skill: ['#7fc4d4', '#146b7d', '#0a3a47'],
  power: ['#e9c46a', '#b07d3a', '#0e4d5c'],
};

export function cardArt(iconName, type) {
  const [light, deep, sea] = CARD_BACKDROPS[type] || CARD_BACKDROPS.skill;
  const motif = CARD_MOTIFS[iconName] || CARD_MOTIFS.fold;
  return `<svg class="card-art-svg" viewBox="0 0 176 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${iconName}">
    ${poly('0,0 112,0 60,100 0,100', light)}
    ${poly('112,0 176,0 176,100 60,100', deep)}
    ${poly('0,0 60,0 0,64', 'rgba(255,246,224,.35)')}
    <circle cx="148" cy="20" r="13" fill="rgba(255,246,224,.55)"/>
    ${poly('0,84 44,74 88,86 132,74 176,86 176,100 0,100', sea)}
    ${poly('0,92 58,84 118,94 176,86 176,100 0,100', 'rgba(255,246,224,.18)')}
    <ellipse cx="88" cy="90" rx="52" ry="7" fill="rgba(10,38,47,.28)"/>
    ${motif}
  </svg>`;
}

// ------------------------------------------------------------ small icons
// Stroke icons drawn on a 24 grid; `currentColor` lets CSS tint them.
const ICON_PATHS = {
  sword: '<path d="M5 19 L10 14 M7 12 L12 17 M14 3 L21 3 L21 10 L12 19 L5 12 Z M17 7 L10 14"/>',
  shield: '<path d="M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z"/>',
  swirl: '<path d="M12 12 m-2 0 a2 2 0 1 1 4 0 a4.5 4.5 0 1 1 -9 0 a8 8 0 1 1 16 0"/>',
  charge: '<path d="M13 2 L5 13 H11 L9 22 L19 10 H13 Z"/>',
  summon: '<path d="M3 15 Q8 7 12 13 Q16 7 21 15 M6 20 Q12 16 18 20"/>',
  cut: '<path d="M5 19 L17 5 M17 5 L19 3 M13 5 L19 11 M5 13 L11 19"/>',
  gull: '<path d="M2 14 Q7 6 12 12 Q17 6 22 14 M9 18 Q12 15 15 18"/>',
  sail: '<path d="M12 3 V19 M12 4 L19 16 H12 M12 7 L6 16 H12 M4 20 H20"/>',
  cloak: '<path d="M12 3 C7 6 5 12 5 20 L19 20 C19 12 17 6 12 3 Z M12 3 V20"/>',
  fold: '<path d="M4 5 L20 5 L20 19 L4 19 Z M4 5 L12 12 L20 5 M12 12 V19"/>',
  ink: '<path d="M12 3 C12 3 6 10 6 15 a6 6 0 0 0 12 0 C18 10 12 3 12 3 Z"/>',
  crease: '<path d="M4 20 L20 4 M4 12 L12 4 M12 20 L20 12"/>',
  seam: '<path d="M6 3 V21 M6 7 L18 5 M6 12 L18 12 M6 17 L18 19"/>',
  net: '<path d="M4 4 H20 V20 H4 Z M4 9 H20 M4 15 H20 M9 4 V20 M15 4 V20"/>',
  study: '<path d="M5 4 H19 V20 H5 Z M5 8 H19 M9 12 H15 M9 16 H13"/>',
  wind: '<path d="M3 8 H15 a3 3 0 1 0 -3 -3 M2 13 H18 a3 3 0 1 1 -3 3 M4 18 H11"/>',
  keel: '<path d="M12 3 V17 M5 12 Q7 20 12 20 Q17 20 19 12 M5 12 H19"/>',
  cannon: '<circle cx="9" cy="15" r="5"/><path d="M12 12 L21 5 M17 4 L21 8 M4 20 H14"/>',
  crane: '<path d="M4 18 L12 6 L20 18 M12 6 L12 18 M7 12 H17"/>',
  lantern: '<path d="M9 3 H15 M8 7 H16 L17 17 H7 Z M12 10 V14 M8 20 H16"/>',
  mend: '<path d="M12 20 C6 15 4 11 6 7 C8 4 12 5 12 8 C12 5 16 4 18 7 C20 11 18 15 12 20 Z"/>',
  anchor: '<circle cx="12" cy="5" r="2.4"/><path d="M12 7 V20 M5 13 Q5 20 12 20 Q19 20 19 13 M3 15 L5 12 L8 15 M16 15 L19 12 L21 15"/>',
  whirl: '<path d="M12 12 m-2 0 a2 2 0 1 1 4 0 a4.5 4.5 0 1 1 -9 0 a8 8 0 1 1 16 0"/>',
  armada: '<path d="M4 17 L8 10 L12 17 Z M12 17 L16 8 L20 17 Z M3 20 H21"/>',
  dragon: '<path d="M4 19 Q4 8 12 6 L20 3 L17 10 Q21 14 16 18 Q10 22 4 19 Z M9 11 h.01"/>',
  final: '<path d="M12 3 L20 12 L12 21 L4 12 Z M4 12 H20 M12 3 V21"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15 9 L13 13 L9 15 L11 11 Z"/>',
  bell: '<path d="M6 16 V11 a6 6 0 0 1 12 0 V16 L19 19 H5 Z M10 21 a2 2 0 0 0 4 0"/>',
  salt: '<path d="M9 3 H15 M10 3 V8 L7 13 V20 H17 V13 L14 8 V3 M7 16 H17"/>',
  feather: '<path d="M19 4 C11 5 6 11 5 19 L4 20 M19 4 C20 12 15 18 7 19 M5 19 Q11 12 17 6"/>',
  pearl: '<circle cx="12" cy="13" r="6"/><path d="M4 20 Q12 15 20 20 M7 5 Q12 2 17 5"/>',
  ribbon: '<path d="M7 4 H17 V20 L12 15 L7 20 Z"/>',
  battle: '<path d="M5 19 L17 7 M19 19 L7 7 M15 4 L20 4 L20 9 M9 4 L4 4 L4 9"/>',
  elite: '<path d="M12 3 L14.5 9 L21 9.5 L16 14 L17.5 21 L12 17 L6.5 21 L8 14 L3 9.5 L9.5 9 Z"/>',
  rest: '<path d="M12 21 V10 M12 10 C12 6 9 4 5 4 C5 8 8 10 12 10 M12 13 C12 9 15 7 19 7 C19 11 16 13 12 13"/>',
  event: '<path d="M9 9 a3 3 0 1 1 4.6 2.3 C12.6 12 12 13 12 15 M12 18.5 h.01"/>',
  treasure: '<path d="M4 10 H20 V20 H4 Z M4 10 a8 5 0 0 1 16 0 M10 10 V14 H14 V10"/>',
  boss: '<path d="M3 16 Q3 8 12 7 Q21 8 21 16 L18 19 H6 Z M12 7 V4 M9 4 H15"/>',
  shell: '<path d="M12 20 L5 10 a8 8 0 0 1 14 0 Z M12 20 L8 7 M12 20 L12 5 M12 20 L16 7"/>',
  heart: '<path d="M12 20 C6 15 4 11 6 7 C8 4 12 5 12 8 C12 5 16 4 18 7 C20 11 18 15 12 20 Z"/>',
  deck: '<path d="M7 4 H17 V20 H7 Z M4 7 V20 H7 M17 7 H20 V20"/>',
  map: '<path d="M4 6 L9 4 L15 6 L20 4 V18 L15 20 L9 18 L4 20 Z M9 4 V18 M15 6 V20"/>',
  sound: '<path d="M4 10 H8 L13 5 V19 L8 14 H4 Z M16 9 Q18.5 12 16 15 M18.5 6.5 Q22 12 18.5 17.5"/>',
  mute: '<path d="M4 10 H8 L13 5 V19 L8 14 H4 Z M16 9 L21 15 M21 9 L16 15"/>',
  help: '<path d="M9 9 a3 3 0 1 1 4.6 2.3 C12.6 12 12 13 12 15 M12 18.5 h.01"/>',
  torn: '<path d="M13 3 L7 13 H12 L10 21 L18 10 H13 Z"/>',
  soggy: '<path d="M12 3 C12 3 6 10 6 15 a6 6 0 0 0 12 0 C18 10 12 3 12 3 Z"/>',
  might: '<path d="M12 20 V6 M6 11 L12 5 L18 11"/>',
};

export function icon(name, size = 20) {
  const path = ICON_PATHS[name] || ICON_PATHS.fold;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export const INTENT_ICON = {
  attack: 'sword', block: 'shield', buff: 'swirl', torn: 'torn',
  soggy: 'soggy', ink: 'ink', charge: 'charge', summon: 'summon',
};
export const INTENT_LABEL = {
  attack: 'Attack', block: 'Block', buff: 'Growing stronger', torn: 'Torn',
  soggy: 'Soggy', ink: 'Ink', charge: 'Charging', summon: 'Calling help',
};
