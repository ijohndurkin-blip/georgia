// Sprout: the garden's friendly helper (an original character drawn in SVG).
// Hats, extras, colours and worlds are bought with coins in the shop.

export const COLOURS = {
  'col-green': ['#8bc34a', '#4f8a22', '#b5e07a'],
  'col-blue': ['#6fb7ff', '#2f6fb5', '#a8d4ff'],
  'col-purple': ['#b388ff', '#6a3fbf', '#d6c2ff'],
  'col-gold': ['#ffd54f', '#b88a00', '#ffe9a0'],
  'col-pink': ['#ff9ecb', '#c2477f', '#ffc9e2'],
  'col-red': ['#ff7b7b', '#b83232', '#ffb0b0'],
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

const EXTRAS = {
  'extra-scarf': { front: `<g><path d="M42 166 Q 100 196 158 166 L 156 184 Q 100 214 44 184 Z" fill="#e63946"/><path d="M118 186 L 140 186 L 138 222 L 120 222 Z" fill="#e63946"/><path d="M120 200 L 139 200 M121 212 L 138 212" stroke="#fff" stroke-width="4"/></g>` },
  'extra-glasses': { front: `<g fill="rgba(255,255,255,.2)" stroke="#333" stroke-width="4"><circle cx="80" cy="132" r="18"/><circle cx="120" cy="132" r="18"/></g><path d="M98 130 L 102 130" stroke="#333" stroke-width="4"/>` },
  'extra-shades': { front: `<g fill="#1b1b1b" stroke="#000" stroke-width="3"><rect x="60" y="120" width="36" height="24" rx="10"/><rect x="104" y="120" width="36" height="24" rx="10"/></g><path d="M96 128 L 104 128" stroke="#000" stroke-width="4"/>` },
  'extra-bowtie': { front: `<path d="M100 190 L 80 180 L 80 200 Z M100 190 L 120 180 L 120 200 Z" fill="#ff5d8f" stroke="#c2477f" stroke-width="2"/><circle cx="100" cy="190" r="6" fill="#c2477f"/>` },
  'extra-cape': { back: `<path d="M56 110 Q 100 96 144 110 L 176 214 Q 100 226 24 214 Z" fill="#c1121f"/>` },
};

export function sproutSVG(w = {}, label = 'Sprout') {
  const [body, dark, light] = COLOURS[w.colour] || COLOURS['col-green'];
  const hat = HATS[w.hat] || '';
  const extra = EXTRAS[w.extra] || {};
  const stem = hat ? '' :
    `<g><path d="M100 82 Q 95 62 108 50" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M108 50 Q 132 36 140 54 Q 122 66 108 50 Z" fill="${light}" stroke="${dark}" stroke-width="3"/></g>`;
  return `<svg class="sprout" viewBox="0 0 200 232" role="img" aria-label="${label}">
  <ellipse cx="100" cy="224" rx="56" ry="7" fill="rgba(0,0,0,.15)"/>
  <g class="sp-all">
    ${extra.back || ''}
    <g class="sp-feet"><ellipse cx="76" cy="204" rx="18" ry="10" fill="${dark}"/><ellipse cx="124" cy="204" rx="18" ry="10" fill="${dark}"/></g>
    <g class="sp-arm sp-arm-l"><path d="M46 142 Q 26 132 22 112" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="22" cy="108" r="9" fill="${body}" stroke="${dark}" stroke-width="3"/></g>
    <g class="sp-arm sp-arm-r"><path d="M154 142 Q 174 132 178 112" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="178" cy="108" r="9" fill="${body}" stroke="${dark}" stroke-width="3"/></g>
    ${stem}
    <circle cx="100" cy="142" r="62" fill="${body}" stroke="${dark}" stroke-width="3"/>
    <path d="M44 150 Q 46 98 100 81 Q 66 112 64 192" fill="${dark}" opacity=".2"/>
    <path d="M156 150 Q 154 98 100 81 Q 134 112 136 192" fill="${dark}" opacity=".2"/>
    <path d="M100 81 Q 95 98 100 112" stroke="${dark}" stroke-width="2.5" fill="none" opacity=".35"/>
    <g class="sp-eyes"><ellipse cx="80" cy="132" rx="13" ry="15" fill="#fff"/><ellipse cx="120" cy="132" rx="13" ry="15" fill="#fff"/><circle cx="82" cy="135" r="7" fill="#2b2b2b"/><circle cx="122" cy="135" r="7" fill="#2b2b2b"/><circle cx="85" cy="131" r="2.5" fill="#fff"/><circle cx="125" cy="131" r="2.5" fill="#fff"/></g>
    <ellipse cx="64" cy="156" rx="9" ry="5" fill="#ff8fa8" opacity=".6"/><ellipse cx="136" cy="156" rx="9" ry="5" fill="#ff8fa8" opacity=".6"/>
    <path d="M84 158 Q 100 178 116 158 Z" fill="#6b2a2a" stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"/>
    ${extra.front || ''}
    ${hat}
  </g></svg>`;
}

// Shop catalogue. Prices are in coins.
export const SHOP = [
  { id: 'hat-none', type: 'hat', name: 'No hat', price: 0, icon: '🌱' },
  { id: 'hat-santa', type: 'hat', name: 'Santa hat', price: 0, icon: '🎅' },
  { id: 'hat-elf', type: 'hat', name: 'Elf hat', price: 30, icon: '🧝' },
  { id: 'hat-beanie', type: 'hat', name: 'Bobble hat', price: 30, icon: '🧢' },
  { id: 'hat-party', type: 'hat', name: 'Party hat', price: 25, icon: '🥳' },
  { id: 'hat-antlers', type: 'hat', name: 'Reindeer antlers', price: 40, icon: '🦌' },
  { id: 'hat-top', type: 'hat', name: 'Top hat', price: 45, icon: '🎩' },
  { id: 'hat-wizard', type: 'hat', name: 'Wizard hat', price: 50, icon: '🧙' },
  { id: 'hat-crown', type: 'hat', name: 'Crown', price: 60, icon: '👑' },
  { id: 'extra-none', type: 'extra', name: 'Nothing', price: 0, icon: '✨' },
  { id: 'extra-scarf', type: 'extra', name: 'Cosy scarf', price: 20, icon: '🧣' },
  { id: 'extra-bowtie', type: 'extra', name: 'Bow tie', price: 20, icon: '🎀' },
  { id: 'extra-glasses', type: 'extra', name: 'Glasses', price: 25, icon: '👓' },
  { id: 'extra-shades', type: 'extra', name: 'Cool shades', price: 30, icon: '😎' },
  { id: 'extra-cape', type: 'extra', name: 'Super cape', price: 50, icon: '🦸' },
  { id: 'col-green', type: 'colour', name: 'Sprout green', price: 0, swatch: '#8bc34a' },
  { id: 'col-blue', type: 'colour', name: 'Sky blue', price: 35, swatch: '#6fb7ff' },
  { id: 'col-pink', type: 'colour', name: 'Candy pink', price: 35, swatch: '#ff9ecb' },
  { id: 'col-purple', type: 'colour', name: 'Magic purple', price: 35, swatch: '#b388ff' },
  { id: 'col-red', type: 'colour', name: 'Berry red', price: 35, swatch: '#ff7b7b' },
  { id: 'col-gold', type: 'colour', name: 'Shiny gold', price: 60, swatch: '#ffd54f' },
  { id: 'world-snow', type: 'world', name: 'Snowy Garden', price: 0, icon: '❄️' },
  { id: 'world-night', type: 'world', name: 'Night Garden', price: 0, icon: '🌙' },
  { id: 'world-meadow', type: 'world', name: 'Sunny Meadow', price: 40, icon: '🌻' },
  { id: 'world-sea', type: 'world', name: 'Under the Sea', price: 60, icon: '🐠' },
  { id: 'world-candy', type: 'world', name: 'Candy Clouds', price: 70, icon: '🍭' },
  { id: 'world-space', type: 'world', name: 'Space Garden', price: 80, icon: '🚀' },
];

const DANCES = ['dance-wiggle', 'dance-jump', 'dance-spin', 'dance-shimmy'];

/** Make Sprout do a silly dance. Returns the dance name. */
export function dance(wrap, name) {
  if (!wrap) return;
  const d = name || DANCES[Math.floor(Math.random() * DANCES.length)];
  wrap.classList.remove(...DANCES, 'dance-cheer', 'dancing');
  void wrap.offsetWidth;
  wrap.classList.add(d, 'dancing');
  clearTimeout(wrap._danceT);
  wrap._danceT = setTimeout(() => wrap.classList.remove(d, 'dancing'), 2400);
  return d;
}

export function cheer(wrap) {
  if (!wrap) return;
  wrap.classList.remove('dance-cheer');
  void wrap.offsetWidth;
  wrap.classList.add('dance-cheer');
  clearTimeout(wrap._cheerT);
  wrap._cheerT = setTimeout(() => wrap.classList.remove('dance-cheer'), 1000);
}
