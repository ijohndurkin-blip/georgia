// Sprout: the garden's friendly helper (an original character drawn in SVG).
// Hats, extras, colours and worlds are bought with coins in the shop.

export const COLOURS = {
  'col-green': ['#8bc34a', '#4f8a22', '#b5e07a'],
  'col-blue': ['#6fb7ff', '#2f6fb5', '#a8d4ff'],
  'col-purple': ['#b388ff', '#6a3fbf', '#d6c2ff'],
  'col-gold': ['#ffd54f', '#b88a00', '#ffe9a0'],
  'col-pink': ['#ff9ecb', '#c2477f', '#ffc9e2'],
  'col-red': ['#ff7b7b', '#b83232', '#ffb0b0'],
  'col-mint': ['#7ee0c3', '#2f9c7f', '#c4f5e6'],
  'col-orange': ['#ffab5e', '#c4621a', '#ffd4a8'],
  'col-rainbow': ['#8bc34a', '#5b3fa0', '#ffe9a0'],
};

const HATS = {
  'hat-santa': `<g><path d="M56 96 Q 66 40 116 30 Q 150 26 164 62 L 150 70 Q 140 52 126 56 Q 140 72 144 96 Z" fill="#d62f3a"/><rect x="50" y="86" width="100" height="20" rx="10" fill="#fff"/><circle cx="160" cy="66" r="12" fill="#fff"/></g>`,
  'hat-elf': `<g><path d="M58 96 L 104 14 L 142 96 Z" fill="#2fa84f"/><path d="M72.6 70 L 130 70 L 135.5 82 L 65.9 82 Z" fill="#d62f3a"/><rect x="52" y="88" width="96" height="14" rx="7" fill="#1e7a38"/><circle cx="104" cy="14" r="9" fill="#ffcc00"/></g>`,
  'hat-antlers': `<g stroke="#8b5a2b" stroke-width="7" stroke-linecap="round" fill="none"><path d="M78 88 L 66 46"/><path d="M70 60 L 50 50"/><path d="M73 72 L 56 74"/><path d="M122 88 L 134 46"/><path d="M130 60 L 150 50"/><path d="M127 72 L 144 74"/></g><circle cx="100" cy="147" r="8" fill="#e63946"/>`,
  'hat-beanie': `<g><path d="M44 104 Q 44 50 100 48 Q 156 50 156 104 Z" fill="#3a86ff"/><rect x="40" y="92" width="120" height="18" rx="9" fill="#2b6ad1"/><circle cx="100" cy="44" r="13" fill="#fff"/></g>`,
  'hat-party': `<g><path d="M78 92 L 104 22 L 128 92 Z" fill="#ff5d8f"/><circle cx="96" cy="72" r="4" fill="#ffd54f"/><circle cx="110" cy="56" r="4" fill="#6fb7ff"/><circle cx="106" cy="84" r="4" fill="#8bc34a"/><circle cx="104" cy="20" r="7" fill="#ffd54f"/></g>`,
  'hat-crown': `<g><path d="M64 98 L 62 56 L 82 74 L 100 48 L 118 74 L 138 56 L 136 98 Z" fill="#ffcc00" stroke="#c79a00" stroke-width="3"/><circle cx="100" cy="84" r="6" fill="#e63946"/><circle cx="80" cy="88" r="4.5" fill="#3a86ff"/><circle cx="120" cy="88" r="4.5" fill="#3a86ff"/></g>`,
  'hat-wizard': `<g><path d="M54 98 L 106 4 L 146 98 Z" fill="#6b4fbf"/><ellipse cx="100" cy="98" rx="60" ry="10" fill="#4b2f9f"/><text x="86" y="72" font-size="20" fill="#ffd54f">★</text><text x="108" y="44" font-size="13" fill="#ffd54f">★</text></g>`,
  'hat-top': `<g><rect x="66" y="34" width="68" height="56" rx="6" fill="#222"/><rect x="66" y="72" width="68" height="10" fill="#d62f3a"/><ellipse cx="100" cy="92" rx="52" ry="9" fill="#222"/></g>`,
};

// A star-shaped polygon (for star specs).
function starPts(cx, cy, R, r) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    p.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return p.join(' ');
}

Object.assign(HATS, {
  'hat-grad': `<g><path d="M66 78 L 66 98 Q 100 110 134 98 L 134 78 Z" fill="#1d2b53"/><path d="M100 50 L 162 70 L 100 90 L 38 70 Z" fill="#26386b" stroke="#16224a" stroke-width="2"/><path d="M100 70 L 150 76 L 152 102" stroke="#ffcc00" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="152" cy="106" r="5" fill="#ffcc00"/><circle cx="100" cy="70" r="4" fill="#ffcc00"/></g>`,
  'hat-chef': `<g fill="#fff" stroke="#d9d9d9" stroke-width="2.5"><circle cx="76" cy="64" r="20"/><circle cx="124" cy="64" r="20"/><circle cx="100" cy="50" r="25"/><rect x="66" y="60" width="68" height="28" stroke="none"/><rect x="64" y="84" width="72" height="18" rx="5"/></g>`,
  'hat-pirate': `<g><path d="M38 98 Q 56 44 100 40 Q 144 44 162 98 Q 100 84 38 98 Z" fill="#222"/><path d="M42 94 Q 100 80 158 94" stroke="#ffcc00" stroke-width="3" fill="none"/><circle cx="100" cy="64" r="8" fill="#fff"/><circle cx="97" cy="63" r="1.8" fill="#222"/><circle cx="103" cy="63" r="1.8" fill="#222"/><path d="M90 76 L 110 84 M110 76 L 90 84" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`,
  'hat-flowers': `<g><path d="M46 100 Q 100 76 154 100" stroke="#4caf50" stroke-width="6" fill="none" stroke-linecap="round"/>${[[50, 98, '#ff5d8f'], [72, 88, '#ffd54f'], [100, 83, '#b388ff'], [128, 88, '#6fb7ff'], [150, 98, '#ff7b7b']].map(([x, y, c]) => `<g><circle cx="${x - 6}" cy="${y}" r="6" fill="${c}"/><circle cx="${x + 6}" cy="${y}" r="6" fill="${c}"/><circle cx="${x}" cy="${y - 6}" r="6" fill="${c}"/><circle cx="${x}" cy="${y + 6}" r="6" fill="${c}"/><circle cx="${x}" cy="${y}" r="4" fill="#fff59d"/></g>`).join('')}</g>`,
  'hat-bunny': `<g><g transform="rotate(-14 80 70)"><ellipse cx="80" cy="54" rx="13" ry="36" fill="#fff" stroke="#ddd" stroke-width="2.5"/><ellipse cx="80" cy="56" rx="6" ry="26" fill="#ffb6cf"/></g><g transform="rotate(14 120 70)"><ellipse cx="120" cy="54" rx="13" ry="36" fill="#fff" stroke="#ddd" stroke-width="2.5"/><ellipse cx="120" cy="56" rx="6" ry="26" fill="#ffb6cf"/></g></g>`,
});

// Extras go in "slots": Sprout can wear one thing in each slot at the same time
// (e.g. a scarf AND glasses AND a cape). Only things in the same slot swap (glasses ↔ shades).
// Layers: back (behind Sprout), front (on the body), hand (held, moves with the arm), feet (per foot).
const EXTRAS = {
  'extra-scarf': { slot: 'neck', front: `<g><path d="M42 166 Q 100 196 158 166 L 156 184 Q 100 214 44 184 Z" fill="#e63946"/><path d="M118 186 L 140 186 L 138 222 L 120 222 Z" fill="#e63946"/><path d="M120 200 L 139 200 M121 212 L 138 212" stroke="#fff" stroke-width="4"/></g>` },
  'extra-bowtie': { slot: 'neck', front: `<path d="M100 190 L 80 180 L 80 200 Z M100 190 L 120 180 L 120 200 Z" fill="#ff5d8f" stroke="#c2477f" stroke-width="2"/><circle cx="100" cy="190" r="6" fill="#c2477f"/>` },
  'extra-medal': { slot: 'neck', front: `<g><path d="M82 176 L 100 200 L 118 176" stroke="#3a86ff" stroke-width="7" fill="none" stroke-linejoin="round"/><circle cx="100" cy="206" r="13" fill="#ffcc00" stroke="#c79a00" stroke-width="3"/><polygon points="${starPts(100, 206, 7, 3)}" fill="#fff6c2"/></g>` },
  'extra-glasses': { slot: 'eyes', front: `<g fill="rgba(255,255,255,.2)" stroke="#333" stroke-width="4"><circle cx="80" cy="132" r="18"/><circle cx="120" cy="132" r="18"/></g><path d="M98 130 L 102 130" stroke="#333" stroke-width="4"/>` },
  'extra-shades': { slot: 'eyes', front: `<g fill="#1b1b1b" stroke="#000" stroke-width="3"><rect x="60" y="120" width="36" height="24" rx="10"/><rect x="104" y="120" width="36" height="24" rx="10"/></g><path d="M96 128 L 104 128" stroke="#000" stroke-width="4"/>` },
  'extra-starspecs': { slot: 'eyes', front: `<g fill="rgba(255,93,143,.35)" stroke="#ff2e7e" stroke-width="3.5" stroke-linejoin="round"><polygon points="${starPts(80, 133, 22, 11)}"/><polygon points="${starPts(120, 133, 22, 11)}"/></g>` },
  'extra-tache': { slot: 'face', front: `<path d="M100 153 Q 90 141 72 149 Q 66 153 62 147 Q 66 162 84 159 Q 94 158 100 155 Q 106 158 116 159 Q 134 162 138 147 Q 134 153 128 149 Q 110 141 100 153 Z" fill="#5a3b1e"/>` },
  'extra-nose': { slot: 'face', front: `<g><circle cx="100" cy="148" r="10" fill="#e63946"/><circle cx="96" cy="144" r="3" fill="#fff" opacity=".7"/></g>` },
  'extra-cape': { slot: 'back', back: `<path d="M56 110 Q 100 96 144 110 L 176 214 Q 100 226 24 214 Z" fill="#c1121f"/>` },
  'extra-wings': { slot: 'back', back: `<g fill="rgba(186,230,255,.85)" stroke="#7cc4f0" stroke-width="3"><path d="M60 120 Q 10 60 4 110 Q 0 150 54 150 Z"/><path d="M58 152 Q 6 160 18 192 Q 34 210 62 170 Z"/><path d="M140 120 Q 190 60 196 110 Q 200 150 146 150 Z"/><path d="M142 152 Q 194 160 182 192 Q 166 210 138 170 Z"/></g>` },
  'extra-wand': { slot: 'hand', hand: `<g><path d="M178 108 L 196 66" stroke="#3b2a1a" stroke-width="5" stroke-linecap="round"/><polygon points="${starPts(197, 60, 13, 6)}" fill="#ffd54f" stroke="#e0a800" stroke-width="2"/></g>` },
  'extra-pencil': { slot: 'hand', hand: `<g transform="rotate(20 178 108)"><rect x="172" y="52" width="12" height="54" fill="#ffcc00" stroke="#c79a00" stroke-width="2"/><rect x="172" y="52" width="12" height="9" fill="#ff8fa8" stroke="#c2477f" stroke-width="2"/><path d="M172 106 L 178 120 L 184 106 Z" fill="#f2d2a9" stroke="#c79a00" stroke-width="2"/><path d="M176.5 116 L 178 120 L 179.5 116 Z" fill="#333"/></g>` },
  'extra-balloon': { slot: 'hand', hand: `<g class="sp-balloon"><path d="M178 108 Q 172 80 186 50" stroke="#666" stroke-width="2" fill="none"/><ellipse cx="188" cy="28" rx="18" ry="22" fill="#ff5d8f"/><ellipse cx="182" cy="20" rx="5" ry="7" fill="#fff" opacity=".5"/><path d="M185 50 L 191 50 L 188 45 Z" fill="#ff5d8f"/></g>` },
  'extra-trainers': { slot: 'feet', feet: (x) => `<g><ellipse cx="${x}" cy="208" rx="22" ry="11" fill="#fff" stroke="#3a86ff" stroke-width="3"/><path d="M${x - 21} 212 Q ${x} 222 ${x + 21} 212" stroke="#3a86ff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x - 8} 204 L ${x - 2} 210 M${x + 2} 204 L ${x + 8} 210" stroke="#ff5d8f" stroke-width="3" stroke-linecap="round"/></g>` },
  'extra-skates': { slot: 'feet', feet: (x) => `<g><rect x="${x - 20}" y="207" width="40" height="5" rx="2" fill="#8338ec"/><circle cx="${x - 12}" cy="217" r="5" fill="#ffbe0b" stroke="#333" stroke-width="2"/><circle cx="${x + 12}" cy="217" r="5" fill="#ffbe0b" stroke="#333" stroke-width="2"/></g>` },
};
export const EXTRA_SLOT = Object.fromEntries(Object.entries(EXTRAS).map(([k, v]) => [k, v.slot]));

/** Extras being worn (supports the old single `extra` from before extras could be combined). */
export function wornExtras(w = {}) {
  if (Array.isArray(w.extras)) return w.extras.filter((x) => EXTRAS[x]);
  return w.extra && EXTRAS[w.extra] ? [w.extra] : [];
}

let gradN = 0;
export function sproutSVG(w = {}, label = 'Sprout') {
  let [body, dark, light] = COLOURS[w.colour] || COLOURS['col-green'];
  let defs = '';
  if (w.colour === 'col-rainbow') {
    const id = 'rb' + ++gradN;
    defs = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7b7b"/><stop offset=".25" stop-color="#ffd54f"/><stop offset=".5" stop-color="#8bc34a"/><stop offset=".75" stop-color="#6fb7ff"/><stop offset="1" stop-color="#b388ff"/></linearGradient></defs>`;
    body = `url(#${id})`;
  }
  const hat = HATS[w.hat] || '';
  const ex = wornExtras(w).map((id) => EXTRAS[id]);
  const layer = (k) => ex.map((e) => (typeof e[k] === 'string' ? e[k] : '')).join('');
  const feetX = (x) => ex.map((e) => (e.feet ? e.feet(x) : '')).join('');
  const stem = hat ? '' :
    `<g class="sp-stem"><path d="M100 82 Q 95 62 108 50" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M108 50 Q 132 36 140 54 Q 122 66 108 50 Z" fill="${light}" stroke="${dark}" stroke-width="3"/></g>`;
  return `<svg class="sprout" viewBox="0 0 200 232" role="img" aria-label="${label}">${defs}
  <ellipse class="sp-shadow" cx="100" cy="224" rx="56" ry="7" fill="rgba(0,0,0,.15)"/>
  <g class="sp-all">
    ${layer('back')}
    <g class="sp-foot sp-foot-l"><ellipse cx="76" cy="204" rx="18" ry="10" fill="${dark}"/>${feetX(76)}</g>
    <g class="sp-foot sp-foot-r"><ellipse cx="124" cy="204" rx="18" ry="10" fill="${dark}"/>${feetX(124)}</g>
    <g class="sp-arm sp-arm-l"><path d="M46 142 Q 26 132 22 112" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="22" cy="108" r="9" fill="${body}" stroke="${dark}" stroke-width="3"/></g>
    <g class="sp-arm sp-arm-r"><path d="M154 142 Q 174 132 178 112" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>${layer('hand')}<circle cx="178" cy="108" r="9" fill="${body}" stroke="${dark}" stroke-width="3"/></g>
    ${stem}
    <g class="sp-body">
    <circle cx="100" cy="142" r="62" fill="${body}" stroke="${dark}" stroke-width="3"/>
    <path d="M44 150 Q 46 98 100 81 Q 66 112 64 192" fill="${dark}" opacity=".2"/>
    <path d="M156 150 Q 154 98 100 81 Q 134 112 136 192" fill="${dark}" opacity=".2"/>
    <path d="M100 81 Q 95 98 100 112" stroke="${dark}" stroke-width="2.5" fill="none" opacity=".35"/>
    <g class="sp-eyes"><ellipse cx="80" cy="132" rx="13" ry="15" fill="#fff"/><ellipse cx="120" cy="132" rx="13" ry="15" fill="#fff"/><g class="sp-pupils"><circle cx="82" cy="135" r="7" fill="#2b2b2b"/><circle cx="122" cy="135" r="7" fill="#2b2b2b"/><circle cx="85" cy="131" r="2.5" fill="#fff"/><circle cx="125" cy="131" r="2.5" fill="#fff"/></g></g>
    <g class="sp-eyes-happy" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"><path d="M68 136 Q 80 120 92 136"/><path d="M108 136 Q 120 120 132 136"/></g>
    <ellipse class="sp-cheek" cx="64" cy="156" rx="9" ry="5" fill="#ff8fa8" opacity=".6"/><ellipse class="sp-cheek" cx="136" cy="156" rx="9" ry="5" fill="#ff8fa8" opacity=".6"/>
    <path class="sp-mouth" d="M84 158 Q 100 178 116 158 Z" fill="#6b2a2a" stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"/>
    <g class="sp-mouth-open"><path d="M80 156 Q 100 192 120 156 Z" fill="#6b2a2a" stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"/><path d="M90 174 Q 100 166 110 174 Q 100 184 90 174 Z" fill="#ff6b8a"/></g>
    ${layer('front')}
    </g>
    ${hat}
  </g></svg>`;
}

// Shop catalogue. Prices are in coins. `slot` says what an extra can be worn with.
export const SHOP = [
  { id: 'hat-none', type: 'hat', name: 'No hat', price: 0, icon: '🌱' },
  { id: 'hat-santa', type: 'hat', name: 'Santa hat', price: 0, icon: '🎅' },
  { id: 'hat-party', type: 'hat', name: 'Party hat', price: 25, icon: '🥳' },
  { id: 'hat-elf', type: 'hat', name: 'Elf hat', price: 30, icon: '🧝' },
  { id: 'hat-beanie', type: 'hat', name: 'Bobble hat', price: 30, icon: '🧢' },
  { id: 'hat-chef', type: 'hat', name: 'Chef hat', price: 35, icon: '👨‍🍳' },
  { id: 'hat-bunny', type: 'hat', name: 'Bunny ears', price: 35, icon: '🐰' },
  { id: 'hat-flowers', type: 'hat', name: 'Flower crown', price: 40, icon: '🌸' },
  { id: 'hat-antlers', type: 'hat', name: 'Reindeer antlers', price: 40, icon: '🦌' },
  { id: 'hat-pirate', type: 'hat', name: 'Pirate hat', price: 45, icon: '🏴‍☠️' },
  { id: 'hat-top', type: 'hat', name: 'Top hat', price: 45, icon: '🎩' },
  { id: 'hat-wizard', type: 'hat', name: 'Wizard hat', price: 50, icon: '🧙' },
  { id: 'hat-grad', type: 'hat', name: 'Super-learner cap', price: 60, icon: '🎓' },
  { id: 'hat-crown', type: 'hat', name: 'Crown', price: 60, icon: '👑' },
  { id: 'extra-none', type: 'extra', name: 'Take all off', price: 0, icon: '✨' },
  { id: 'extra-scarf', type: 'extra', name: 'Cosy scarf', price: 20, icon: '🧣' },
  { id: 'extra-bowtie', type: 'extra', name: 'Bow tie', price: 20, icon: '🎀' },
  { id: 'extra-nose', type: 'extra', name: 'Silly nose', price: 20, icon: '🔴' },
  { id: 'extra-glasses', type: 'extra', name: 'Glasses', price: 25, icon: '👓' },
  { id: 'extra-pencil', type: 'extra', name: 'Giant pencil', price: 25, icon: '✏️' },
  { id: 'extra-tache', type: 'extra', name: 'Silly moustache', price: 25, icon: '🥸' },
  { id: 'extra-shades', type: 'extra', name: 'Cool shades', price: 30, icon: '😎' },
  { id: 'extra-balloon', type: 'extra', name: 'Balloon', price: 30, icon: '🎈' },
  { id: 'extra-trainers', type: 'extra', name: 'Trainers', price: 30, icon: '👟' },
  { id: 'extra-starspecs', type: 'extra', name: 'Star specs', price: 35, icon: '🤩' },
  { id: 'extra-medal', type: 'extra', name: 'Gold medal', price: 40, icon: '🏅' },
  { id: 'extra-skates', type: 'extra', name: 'Roller skates', price: 40, icon: '🛼' },
  { id: 'extra-wand', type: 'extra', name: 'Magic wand', price: 45, icon: '🪄' },
  { id: 'extra-cape', type: 'extra', name: 'Super cape', price: 50, icon: '🦸' },
  { id: 'extra-wings', type: 'extra', name: 'Fairy wings', price: 55, icon: '🧚' },
  { id: 'col-green', type: 'colour', name: 'Sprout green', price: 0, swatch: '#8bc34a' },
  { id: 'col-blue', type: 'colour', name: 'Sky blue', price: 35, swatch: '#6fb7ff' },
  { id: 'col-pink', type: 'colour', name: 'Candy pink', price: 35, swatch: '#ff9ecb' },
  { id: 'col-purple', type: 'colour', name: 'Magic purple', price: 35, swatch: '#b388ff' },
  { id: 'col-red', type: 'colour', name: 'Berry red', price: 35, swatch: '#ff7b7b' },
  { id: 'col-mint', type: 'colour', name: 'Minty fresh', price: 35, swatch: '#7ee0c3' },
  { id: 'col-orange', type: 'colour', name: 'Tangerine', price: 35, swatch: '#ffab5e' },
  { id: 'col-gold', type: 'colour', name: 'Shiny gold', price: 60, swatch: '#ffd54f' },
  { id: 'col-rainbow', type: 'colour', name: 'Rainbow', price: 80, swatch: 'linear-gradient(135deg,#ff7b7b,#ffd54f,#8bc34a,#6fb7ff,#b388ff)' },
  { id: 'dance-wiggle', type: 'dance', name: 'Wiggle', price: 0, icon: '〰️' },
  { id: 'dance-jump', type: 'dance', name: 'Jumpy jump', price: 0, icon: '⬆️' },
  { id: 'dance-spin', type: 'dance', name: 'Spinner', price: 0, icon: '🌀' },
  { id: 'dance-shimmy', type: 'dance', name: 'Shimmy', price: 0, icon: '💃' },
  { id: 'dance-robot', type: 'dance', name: 'Robot', price: 20, icon: '🤖' },
  { id: 'dance-noodle', type: 'dance', name: 'Wobbly noodle', price: 25, icon: '🍜' },
  { id: 'dance-disco', type: 'dance', name: 'Disco point', price: 30, icon: '🪩' },
  { id: 'dance-chicken', type: 'dance', name: 'Chicken flap', price: 30, icon: '🐔' },
  { id: 'dance-helicopter', type: 'dance', name: 'Helicopter arms', price: 35, icon: '🚁' },
  { id: 'dance-moonwalk', type: 'dance', name: 'Moon slide', price: 40, icon: '🌙' },
  { id: 'dance-pogo', type: 'dance', name: 'Pogo bounce', price: 40, icon: '🦘' },
  { id: 'dance-flip', type: 'dance', name: 'Super flip', price: 55, icon: '🤸' },
  { id: 'world-snow', type: 'world', name: 'Snowy Garden', price: 0, icon: '❄️' },
  { id: 'world-night', type: 'world', name: 'Night Garden', price: 0, icon: '🌙' },
  { id: 'world-meadow', type: 'world', name: 'Sunny Meadow', price: 40, icon: '🌻' },
  { id: 'world-sea', type: 'world', name: 'Under the Sea', price: 60, icon: '🐠' },
  { id: 'world-candy', type: 'world', name: 'Candy Clouds', price: 70, icon: '🍭' },
  { id: 'world-space', type: 'world', name: 'Space Garden', price: 80, icon: '🚀' },
];

export const ALL_DANCES = SHOP.filter((it) => it.type === 'dance').map((it) => it.id);
const FREE_DANCES = SHOP.filter((it) => it.type === 'dance' && it.price === 0).map((it) => it.id);
let danceSource = () => FREE_DANCES;
/** Tell Sprout which dances the current child has (free ones + ones bought in the shop). */
export function setDanceSource(fn) { danceSource = fn; }
export const ownedDances = (child) => ALL_DANCES.filter((d) => FREE_DANCES.includes(d) || child?.owned?.includes(d));

/** Make Sprout do a silly dance (one of the child's dances unless named). Returns the dance name. */
export function dance(wrap, name) {
  if (!wrap) return;
  const list = danceSource() || FREE_DANCES;
  // newest dances come up more often, so a new purchase gets shown off
  const d = name || (Math.random() < 0.4 ? list[list.length - 1] : list[Math.floor(Math.random() * list.length)]);
  wrap.classList.remove(...ALL_DANCES, 'dance-cheer', 'dancing', ...REACTIONS);
  void wrap.offsetWidth;
  wrap.classList.add(d, 'dancing');
  clearTimeout(wrap._danceT);
  wrap._danceT = setTimeout(() => wrap.classList.remove(d, 'dancing'), 2400);
  return d;
}

const REACTIONS = ['react-cheer', 'react-arms', 'react-twirl', 'react-boing'];
/** A quick happy reaction (for a right answer). */
export function cheer(wrap) {
  if (!wrap) return;
  const r = REACTIONS[Math.floor(Math.random() * REACTIONS.length)];
  wrap.classList.remove('dance-cheer', ...REACTIONS);
  void wrap.offsetWidth;
  wrap.classList.add('dance-cheer', r);
  clearTimeout(wrap._cheerT);
  wrap._cheerT = setTimeout(() => wrap.classList.remove('dance-cheer', r), 1300);
}

// ---------- Sprout feels alive: eyes follow your finger, and little fidgets now and then ----------
const FIDGETS = ['idle-wave', 'idle-hop', 'idle-tap', 'idle-lean', 'idle-look', 'idle-stretch'];
let lifeStarted = false;
export function startSproutLife() {
  if (lifeStarted) return;
  lifeStarted = true;
  let px = null;
  let py = null;
  let raf = 0;
  const track = () => {
    raf = 0;
    document.querySelectorAll('.sprout .sp-pupils').forEach((p) => {
      const r = p.closest('svg').getBoundingClientRect();
      if (!r.width) return;
      const dx = px - (r.left + r.width / 2);
      const dy = py - (r.top + r.height * 0.55);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 300);
      p.style.transform = `translate(${((dx / d) * 4 * k).toFixed(1)}px, ${((dy / d) * 4 * k).toFixed(1)}px)`;
    });
  };
  window.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(track); }, { passive: true });
  window.addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(track); }, { passive: true });
  // every few seconds one Sprout on screen does a tiny fidget (not during a question, not in calm mode)
  setInterval(() => {
    if (document.body.classList.contains('calm') || document.hidden) return;
    const app = document.getElementById('app');
    const inQuestion = app?.className === 'screen-activity' && !document.querySelector('#overlay.show');
    const wraps = [...document.querySelectorAll('.sprout-wrap')].filter((w) => w.offsetParent && !w.classList.contains('dancing') && !w.classList.contains('dance-cheer'));
    if (!wraps.length || (inQuestion && Math.random() < 0.7)) return;
    const w = wraps[Math.floor(Math.random() * wraps.length)];
    const f = inQuestion ? 'idle-look' : FIDGETS[Math.floor(Math.random() * FIDGETS.length)];
    w.classList.add(f);
    setTimeout(() => w.classList.remove(f), 1700);
  }, 5200);
}
