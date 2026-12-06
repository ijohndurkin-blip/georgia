// Brain breaks for regulation: breathing, silly moves, move-and-learn and a calm corner.
// Always offered, never forced. Taking a break earns a few "calm coins" (at most every 10 minutes).
import { h, pick, shuffle } from '../util.js';
import { routes, go, onLeave } from '../nav.js';
import { save } from '../store.js';
import { say, sproutEl, topbar, coinBurst, refreshCoins, currentChild, isChristmas } from '../ui.js';
import { dance } from '../character.js';
import { stopSpeech } from '../speech.js';

const BREAKS = [
  { id: 'balloon', group: 'breathe', icon: '🎈', name: 'Balloon breathing' },
  { id: 'cocoa', group: 'breathe', icon: '☕', name: 'Hot chocolate breathing' },
  { id: 'star', group: 'breathe', icon: '⭐', name: 'Star breathing' },
  { id: 'moves', group: 'move', icon: '🕺', name: 'Silly moves with Sprout' },
  { id: 'learnmove', group: 'move', icon: '🤸', name: 'Move & learn' },
  { id: 'calm', group: 'quiet', icon: '☁️', name: 'Calm corner' },
];

/** Render the break menu into `holder`; call onDone() when the child is ready to go back. */
export function breakMenu(holder, child, onDone) {
  let timers = [];
  let raf = null;
  const clear = () => { timers.forEach(clearTimeout); timers = []; if (raf) cancelAnimationFrame(raf); raf = null; stopSpeech(); };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  holder._clear = clear;

  menu();

  function menu() {
    clear();
    holder.innerHTML = '';
    const pref = child.profile.calming || [];
    const list = [...BREAKS].sort((a, b) => (pref.includes(b.group) ? 1 : 0) - (pref.includes(a.group) ? 1 : 0));
    holder.append(
      h('div', { class: 'break-head' }, sproutEl(child, 'small'), h('div', {}, h('h2', {}, 'Brain break'), h('p', {}, 'What would help your body right now? You choose.'))),
      h('div', { class: 'break-grid' }, ...list.map((b) => h('button', { class: 'break-tile' + (pref.includes(b.group) ? ' fav' : ''), onclick: () => start(b.id) },
        h('span', { class: 'bt-icon' }, b.icon), h('span', {}, b.name)))),
      h('div', { class: 'row-center' }, h('button', { class: 'btn btn-soft', onclick: () => finish(false) }, 'I am ready to go back ➜')),
    );
    say('Brain break. What would help your body right now? You choose.');
  }

  let readyBtn = null;
  function shell(title, body) {
    holder.innerHTML = '';
    readyBtn = h('button', { class: 'btn btn-primary', onclick: () => finish(true) }, 'I feel ready ✔');
    holder.append(h('h2', { class: 'center' }, title), body,
      h('div', { class: 'row-center' }, readyBtn, h('button', { class: 'btn btn-soft', onclick: menu }, '↩ Other breaks')));
  }
  /** The break has finished: say so, and make "I feel ready" the one obvious thing to tap. */
  function ended(text) {
    readyBtn?.classList.add('huge', 'cta');
    say(text + ' Tap the green I feel ready button when you are ready.');
  }

  function start(id) {
    clear();
    ({ balloon, cocoa, star, moves, learnmove, calm })[id]();
  }

  // ----- breathing: in 4, hold 1, out 5 -----
  function breathing(title, visual, inWords, outWords, onIn, onOut, rounds = 4) {
    const label = h('div', { class: 'breath-label' }, 'Get comfy…');
    const count = h('div', { class: 'breath-count' }, '');
    shell(title, h('div', { class: 'breath' }, visual, label, count));
    let r = 0;
    const cycle = () => {
      if (r >= rounds) { label.textContent = 'Well done. Notice how your body feels now.'; ended('Well done. Notice how your body feels now.'); return; }
      r++;
      count.textContent = `Breath ${r} of ${rounds}`;
      label.textContent = inWords; say(inWords); onIn();
      later(() => { label.textContent = 'Hold…'; }, 4000);
      later(() => { label.textContent = outWords; say(outWords); onOut(); }, 5000);
      later(cycle, 10500);
    };
    later(cycle, 1200);
  }

  function balloon() {
    const b = h('div', { class: 'balloon' }, h('div', { class: 'balloon-body' }), h('div', { class: 'balloon-string' }));
    breathing('🎈 Balloon breathing', b, 'Breathe in slowly… fill up the balloon.', 'And breathe out slowly… let the air out.',
      () => b.classList.add('full'), () => b.classList.remove('full'));
  }

  function cocoa() {
    const m = h('div', { class: 'cocoa' }, h('div', { class: 'steam' }, '〰️〰️〰️'), h('div', { class: 'mug' }, '☕'));
    breathing('☕ Hot chocolate breathing', m, 'Smell the hot chocolate… breathe in through your nose.', 'Now blow gently to cool it down…',
      () => m.classList.remove('blow'), () => m.classList.add('blow'));
  }

  function star() {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? 90 : 38;
      pts.push([100 + rr * Math.cos(ang), 100 + rr * Math.sin(ang)]);
    }
    const d = 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L') + ' Z';
    const wrap = h('div', { class: 'star-breath', html: `<svg viewBox="0 0 200 200"><path d="${d}" fill="#fff4c2" stroke="#ffbe0b" stroke-width="5" stroke-linejoin="round"/><circle class="dot" r="11" fill="#ff7a59" cx="${pts[1][0]}" cy="${pts[1][1]}"/></svg>` });
    const label = h('div', { class: 'breath-label' }, 'Follow the dot round the star.');
    shell('⭐ Star breathing', h('div', { class: 'breath' }, wrap, label));
    say('Follow the dot round the star. Breathe in as it goes up, and out as it goes down.');
    const dot = wrap.querySelector('.dot');
    const seq = [...pts.slice(1), pts[0], pts[1]]; // start at an inner point so the first edge goes up
    const EDGE = 3500;
    let t0 = null;
    const total = EDGE * 10;
    const tick = (t) => {
      if (!t0) t0 = t;
      const el = t - t0;
      if (el >= total) { label.textContent = 'Well done. You made a whole star!'; ended('Well done. You made a whole star!'); return; }
      const i = Math.floor(el / EDGE);
      const f = (el % EDGE) / EDGE;
      const a = seq[i]; const b = seq[i + 1];
      dot.setAttribute('cx', a[0] + (b[0] - a[0]) * f);
      dot.setAttribute('cy', a[1] + (b[1] - a[1]) * f);
      const up = b[1] < a[1];
      const txt = up ? 'Breathe in…' : 'Breathe out…';
      if (label.textContent !== txt) { label.textContent = txt; say(txt); }
      raf = requestAnimationFrame(tick);
    };
    later(() => { raf = requestAnimationFrame(tick); }, 1500);
  }

  // ----- silly moves -----
  function moves() {
    const xmas = isChristmas();
    const MOVES = shuffle([
      { t: xmas ? 'Reach up high like a tall Christmas tree!' : 'Reach up high like a tall tree!', e: xmas ? '🎄' : '🌳', d: 'dance-stretch' },
      { t: 'Wiggle like a wobbly jelly!', e: '🍮', d: 'dance-wiggle' },
      { t: 'March on the spot like a toy soldier!', e: '💂', d: 'dance-march' },
      { t: xmas ? 'Shake like a snowy dog!' : 'Shake like a wet dog!', e: '🐕', d: 'dance-shimmy' },
      { t: xmas ? 'Jump like a reindeer! Five big jumps!' : 'Jump like a kangaroo! Five big jumps!', e: xmas ? '🦌' : '🦘', d: 'dance-jump' },
      { t: 'Spin round slowly, like a snowflake.', e: '❄️', d: 'dance-spin' },
      { t: xmas ? 'Freeze like a snowman! Stay very still…' : 'Freeze like a statue! Stay very still…', e: xmas ? '⛄' : '🗿', d: 'freeze' },
      { t: 'Swim like a fish with your arms!', e: '🐟', d: 'dance-shimmy' },
    ]).slice(0, 5);
    const sp = sproutEl(child, 'big');
    const txt = h('div', { class: 'move-text' });
    const ring = h('div', { class: 'move-timer' });
    shell('🕺 Silly moves with Sprout', h('div', { class: 'moves' }, sp, txt, ring));
    let i = 0;
    const nextMove = () => {
      if (i >= MOVES.length) { txt.textContent = 'Phew! Now take one big, slow breath. 😌'; ended('Phew! Now take one big, slow breath.'); return; }
      const m = MOVES[i++];
      txt.innerHTML = `<span class="move-emoji">${m.e}</span> ${m.t}`;
      say(m.t);
      ring.style.animation = 'none'; void ring.offsetWidth; ring.style.animation = '';
      ring.classList.add('run');
      if (m.d !== 'freeze') { dance(sp, m.d); later(() => dance(sp, m.d), 2500); later(() => dance(sp, m.d), 5000); }
      later(nextMove, 8000);
    };
    later(nextMove, 600);
  }

  // ----- move & learn: physical learning tied to the curriculum -----
  function learnmove() {
    const xmas = isChristmas();
    const CARDS = shuffle([
      { e: '⚫', t: 'Make a full stop: curl up into a small ball!' },
      { e: '❓', t: 'Make a question mark: curve your arms over your head, then stamp your foot for the dot!' },
      { e: '❗', t: 'Make an exclamation mark: stand tall with your arms up, then crouch down for the dot!' },
      { e: '🦘', t: 'Count in 2s and jump each time: 2, 4, 6, 8, 10!', count: [2, 4, 6, 8, 10] },
      { e: '🙌', t: 'Count in 10s and touch the sky each time: 10, 20, 30, 40, 50!', count: [10, 20, 30, 40, 50] },
      { e: '👏', t: xmas ? 'Clap the syllables: snow – man. How many claps?' : 'Clap the syllables: gar – den. How many claps?', ans: '2 claps!' },
      { e: '👏', t: xmas ? 'Clap the syllables: Christ – mas – tree. How many claps?' : 'Clap the syllables: but – ter – fly. How many claps?', ans: '3 claps!' },
      { e: '🔺', t: 'Draw a giant triangle in the air with your finger. Count the sides: 1, 2, 3!' },
      { e: '⬛', t: 'Draw a giant square in the air. Count the sides: 1, 2, 3, 4!' },
      { e: '🖐️', t: 'Show me 7 fingers. How many more to make 10? Show me!', ans: '3 more!' },
      { e: '🌱', t: 'Be a seed: curl up small. Now grow slowly into a tall plant reaching for the sun!' },
    ]).slice(0, 4);
    const card = h('div', { class: 'learnmove-card' });
    const btn = h('button', { class: 'btn btn-primary' }, 'Done it! ➜');
    shell('🤸 Move & learn', h('div', { class: 'learnmove' }, card, btn));
    let i = 0;
    const show = () => {
      if (i >= CARDS.length) { card.innerHTML = '<div class="lm-emoji">🌟</div><div>Amazing moving and learning!</div>'; btn.remove(); ended('Amazing moving and learning!'); return; }
      const c = CARDS[i++];
      card.innerHTML = `<div class="lm-emoji">${c.e}</div><div class="lm-text">${c.t}</div>${c.count ? '<div class="lm-count"></div>' : ''}${c.ans ? `<div class="lm-ans hidden">${c.ans}</div>` : ''}`;
      say(c.t);
      if (c.count) c.count.forEach((n, k) => later(() => { const el = card.querySelector('.lm-count'); if (el) el.textContent = c.count.slice(0, k + 1).join(', '); }, 3500 + k * 1100));
      if (c.ans) later(() => { const a = card.querySelector('.lm-ans'); if (a) { a.classList.remove('hidden'); say(c.ans); } }, 7000);
    };
    btn.onclick = () => { clear(); show(); };
    show();
  }

  function calm() {
    const scene = h('div', { class: 'calm-scene' }, ...Array.from({ length: 10 }, (_, i) => h('span', { class: 'calm-bubble', style: { left: `${8 + i * 9}%`, animationDelay: `-${i * 1.3}s` } })));
    shell('☁️ Calm corner', h('div', { class: 'calm' }, scene, h('p', { class: 'calm-text' }, 'Take your time. You are safe. Tap "I feel ready" whenever you want.')));
    say('Take your time. You are safe. Tap I feel ready whenever you want.');
  }

  function finish(tookBreak) {
    clear();
    if (tookBreak) {
      child.breaks++;
      child.sinceBreak = 0;
      if (Date.now() - (child.lastBreakReward || 0) > 10 * 60 * 1000) {
        child.lastBreakReward = Date.now();
        child.coins += 3;
        coinBurst(3);
        refreshCoins(child);
      }
      save();
    }
    onDone();
  }
}

// Break as a full screen (from the garden / top bar)
routes.breaks = (app, { back = 'hub' } = {}) => {
  const child = currentChild();
  if (!child) return go('pick');
  app.append(topbar(child));
  const holder = h('div', { class: 'card break-screen' });
  app.append(holder);
  onLeave(() => holder._clear?.());
  breakMenu(holder, child, () => {
    holder.innerHTML = '';
    holder.append(h('div', { class: 'center' }, sproutEl(child, 'big'), h('h2', {}, 'Welcome back! 🌟'), h('p', {}, 'Ready when you are.'),
      h('button', { class: 'btn btn-primary huge cta', onclick: () => go(back) }, 'Back to the garden ➜')));
    say('Welcome back! Tap the big green button to go back to your garden.');
  });
};

export const _pickBreak = () => pick(BREAKS);
