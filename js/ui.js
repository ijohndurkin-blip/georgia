// Shared UI pieces: top bar, Sprout, speech bubble, overlays and the background world.
import { h, rand } from './util.js';
import { sproutSVG, dance } from './character.js';
import { go, session } from './nav.js';
import { getChild, settings } from './store.js';
import { theme } from './theme.js';
import { speak } from './speech.js';
import { setQuiet, sfx } from './sfx.js';

export const currentChild = () => (session.childId ? getChild(session.childId) : null);

/** Speak if this child has read-aloud switched on (or if forced). */
export function say(text, force = false) {
  const c = currentChild();
  if (force || !c || c.profile.readAloud) speak(text);
}

export function sproutEl(child, cls = '') {
  const w = child ? child.wearing : { hat: theme().id === 'christmas' ? 'hat-santa' : 'hat-none' };
  const wrap = h('div', { class: 'sprout-wrap ' + cls, html: sproutSVG(w) });
  // poke Sprout and Sprout does a silly dance
  wrap.addEventListener('click', () => { sfx.boing(); dance(wrap); });
  return wrap;
}

/** A burst of confetti from the top of the screen (skipped in calm mode). */
export function confetti(n = 30) {
  if (document.body.classList.contains('calm')) return;
  const cols = ['#ff5d8f', '#ffbe0b', '#3a86ff', '#8bc34a', '#b388ff', '#ff7a59'];
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < n; i++) {
    box.append(h('i', { style: {
      left: `${5 + Math.random() * 90}%`, background: cols[i % cols.length],
      animationDelay: `${Math.random() * 0.35}s`, animationDuration: `${1.4 + Math.random() * 1.1}s`,
      '--dx': `${Math.round((Math.random() - 0.5) * 220)}px`, '--r': `${Math.round(Math.random() * 720)}deg`,
      borderRadius: i % 3 === 0 ? '50%' : '2px',
    } }));
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 3000);
}

export function bubble(text, cls = '') {
  return h('div', { class: 'bubble ' + cls, 'aria-live': 'polite' }, text);
}

/** A small 🔊 button that reads `text` aloud when tapped (always, even if auto read-aloud is off). */
export function sayBtn(text, label = 'Hear it') {
  return h('button', { class: 'say-mini', 'aria-label': label, title: label, onclick: (e) => { e.stopPropagation(); say(typeof text === 'function' ? text() : text, true); } }, '🔊');
}

/** A zone's picture for children. "123" is drawn as chunky numbers rather than an emoji. */
export function zoneIcon(z, cls = '') {
  return z.kidIcon === '123' ? h('span', { class: 'kid-num ' + cls, 'aria-hidden': 'true' }, '123') : h('span', { class: cls, 'aria-hidden': 'true' }, z.kidIcon || z.icon);
}

export function setBubble(el, text) {
  if (!el) return;
  el.textContent = text;
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}

// ---------- background world ----------
const WORLD_DECOR = {
  snow: ['🎄', '⛄', '🎁', '🌲', '🎄'],
  night: ['🌙', '🦉', '🌳', '✨', '🌳'],
  meadow: ['🌻', '🌷', '🐝', '🌼', '🦋'],
  sea: ['🐠', '🐙', '🫧', '🐚', '🐟'],
  candy: ['🍭', '🧁', '🍬', '🍩', '☁️'],
  space: ['🪐', '🚀', '⭐', '🌍', '☄️'],
};

export function currentWorld() {
  const c = currentChild();
  const w = c?.world || 'world-' + theme().defaultWorld;
  return w.replace('world-', '');
}

export function applyLook() {
  const c = currentChild();
  const world = currentWorld();
  const calm = !!c?.profile.calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.className = `world-${world} ${calm ? 'calm' : ''} ${c?.profile.bigButtons ? 'big' : ''}`;
  setQuiet(!!c?.profile.calm);
  const scene = document.getElementById('scene');
  scene.innerHTML = '';
  const deco = WORLD_DECOR[world] || [];
  deco.forEach((e, i) => {
    scene.append(h('span', { class: 'deco', style: { left: `${4 + i * 22}%`, fontSize: `${rand(44, 70)}px` } }, e));
  });
  scene.append(h('div', { class: 'ground' }));
  if (!calm && world === 'snow') snowfall(scene);
  else if (!calm && (world === 'space' || world === 'night' || world === 'sea')) {
    const n = 18;
    for (let i = 0; i < n; i++) {
      scene.append(h('span', {
        class: 'flake',
        style: { left: `${rand(0, 100)}%`, animationDuration: `${rand(9, 18)}s`, animationDelay: `-${rand(0, 18)}s`, fontSize: `${rand(10, 22)}px` },
      }, world === 'sea' ? '○' : '✦'));
    }
  }
  document.title = theme().title;
}

/**
 * Gentle snowfall in three depth layers: far flakes are small, soft and slow; near flakes are
 * larger. Each flake drifts slowly side to side as it falls. Slow speeds keep it calming.
 */
function snowfall(scene) {
  const layers = [
    { n: 26, cls: 'far', size: [6, 10], secs: [24, 32], dot: true },
    { n: 18, cls: 'mid', size: [16, 24], secs: [18, 24] },
    { n: 9, cls: 'near', size: [28, 38], secs: [13, 18] },
  ];
  for (const L of layers) {
    for (let i = 0; i < L.n; i++) {
      const dur = rand(L.secs[0], L.secs[1]);
      const size = rand(L.size[0], L.size[1]);
      const inner = h('span', {
        style: { width: `${size}px`, height: `${size}px`, animationDuration: `${rand(40, 70) / 10}s`, animationDelay: `-${rand(0, 60) / 10}s` },
      });
      scene.append(h('span', {
        class: `snow ${L.cls}${L.dot ? ' dot' : ''}`,
        style: { left: `${rand(-2, 100)}%`, animationDuration: `${dur}s`, animationDelay: `-${rand(0, dur * 10) / 10}s` },
      }, inner));
    }
  }
}

// ---------- top bar ----------
export function coinPill(child) {
  return h('div', { class: 'coins', title: 'Coins' }, h('span', { class: 'coin-ico' }, '🪙'), h('b', { class: 'coin-num' }, child.coins));
}

export function refreshCoins(child) {
  document.querySelectorAll('.coin-num').forEach((n) => { n.textContent = child.coins; });
}

export function topbar(child, { home = true, title = '' } = {}) {
  const mini = h('div', { class: 'mini-sprout', html: sproutSVG(child.wearing) });
  return h('header', { class: 'topbar' },
    h('div', { class: 'who' }, mini, h('span', { class: 'who-name' }, child.nickname)),
    title ? h('div', { class: 'tb-title' }, title) : h('div', { class: 'tb-title' }),
    h('div', { class: 'tb-right' },
      coinPill(child),
      h('button', { class: 'btn btn-break small', onclick: () => go('breaks', { back: 'hub' }), 'aria-label': 'Brain break' }, '🌬️ Break'),
      home ? h('button', { class: 'btn btn-soft small', onclick: () => go('hub'), 'aria-label': 'Garden' }, '🏡') : null,
    ),
  );
}

// ---------- overlay ----------
export function overlay(content, { cls = '' } = {}) {
  const o = document.getElementById('overlay');
  o.innerHTML = '';
  o.className = 'show ' + cls;
  o.append(h('div', { class: 'panel card' }, content));
  return o;
}
export function closeOverlay() {
  const o = document.getElementById('overlay');
  o.innerHTML = '';
  o.className = '';
}

/** Floating "+5" coin animation. */
export function coinBurst(n) {
  sfx.coin();
  const b = h('div', { class: 'coin-burst' }, `+${n} 🪙`);
  document.body.append(b);
  setTimeout(() => b.remove(), 1600);
}

// ---------- Learn2u logo (links to the Learn2u website in a new tab) ----------
export const LEARN2U_URL = 'https://www.learn2u.co.uk/';
export function logoLink(cls = '') {
  return h('a', { class: 'logo-link ' + cls, href: LEARN2U_URL, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Learn2u website (opens in a new tab)' },
    h('img', { src: 'assets/learn2u-logo.webp', alt: 'Learn2u', width: '560', height: '405' }));
}

export function themeTitle() { return theme().title; }
export function isChristmas() { return settings().theme === 'christmas'; }
