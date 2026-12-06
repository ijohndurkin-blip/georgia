// Reusable item types. Every item has: prompt, say, hint, mount(stage, ctx),
// and optional reduce() (take away a choice) and model() (show the answer glowing).
// Items never say "wrong": a "not yet" choice gently fades, and the child keeps going.
import { h, shuffle, pick, wobble, esc } from './util.js';
import { sfx } from './sfx.js';

/** Multiple choice. options: [{id, label, emoji?, html?, say?}], correct: [ids] */
export function choiceItem(spec) {
  const buttons = new Map();
  return {
    doIt: spec.layout === 'numbers' ? 'Tap the right number.' : 'Tap the right answer.',
    ...spec,
    mount(stage, ctx) {
      if (spec.visual) stage.append(spec.visual instanceof Node ? spec.visual : h('div', { class: 'visual', html: spec.visual }));
      const wrap = h('div', { class: 'options ' + (spec.layout || '') });
      for (const o of spec.options) {
        const b = h('button', { class: 'opt' + (o.cls ? ' ' + o.cls : ''), 'aria-label': o.say || o.label },
          o.emoji ? h('span', { class: 'opt-emoji' }, o.emoji) : null,
          o.html != null ? h('span', { class: 'opt-label', html: o.html }) : h('span', { class: 'opt-label' }, o.label));
        b.addEventListener('click', () => {
          if (b.classList.contains('dim') || ctx.done) return;
          if (spec.speakOption) ctx.say(o.say || o.label);
          if (spec.correct.includes(o.id)) {
            b.classList.add('good');
            spec.onCorrect?.(o, stage);
            ctx.correct(typeof spec.reveal === 'function' ? spec.reveal(o) : spec.reveal);
          } else {
            b.classList.add('dim');
            wobble(b);
            spec.onWrong?.(o, stage);
            ctx.miss(spec.feedback?.(o));
          }
        });
        buttons.set(o.id, b);
        wrap.append(b);
      }
      stage.append(wrap);
      spec.afterMount?.(stage, ctx);
    },
    reduce() {
      const wrong = [...buttons].filter(([id, b]) => !spec.correct.includes(id) && !b.classList.contains('dim'));
      if (wrong.length) pick(wrong)[1].classList.add('dim', 'gone');
    },
    model() {
      for (const id of spec.correct) buttons.get(id)?.classList.add('glow');
    },
  };
}

/**
 * Put tiles in order (sentence building, word building).
 * tiles: [string], answers: [[string]] (any listed order is accepted).
 * onSolved({stage, ctx, item, slotEls}) may add extra steps; otherwise the item is complete.
 */
export function orderItem(spec) {
  let localMiss = 0;
  let slots = [];
  let tiles = [];
  let slotEls = [];
  let ctxRef = null;
  let solved = false;
  const n = spec.answers[0].length;

  const item = {
    reduceMsg: 'I have put the next one in for you.',
    doIt: spec.cls === 'sounds' ? 'Tap the sounds in the right order.' : 'Tap the words in the right order.',
    ...spec,
    stageMisses: () => localMiss,
    resetLocal() { localMiss = 0; },
    bumpLocal() { localMiss++; },
    mount(stage, ctx) {
      ctxRef = ctx;
      if (spec.visual) stage.append(spec.visual instanceof Node ? spec.visual : h('div', { class: 'visual', html: spec.visual }));
      const slotRow = h('div', { class: 'slots ' + (spec.cls || '') });
      slots = new Array(n).fill(null);
      slotEls = slots.map((_, i) => {
        const s = h('button', { class: 'slot', 'aria-label': `Space ${i + 1}` });
        s.addEventListener('click', () => unplace(i));
        slotRow.append(s);
        return s;
      });
      if (spec.endCap) slotRow.append(h('span', { class: 'endcap' }, spec.endCap));
      const pool = h('div', { class: 'pool ' + (spec.cls || '') });
      tiles = shuffle(spec.tiles).map((text, i) => {
        const b = h('button', { class: 'tile' + (spec.tileCls ? ' ' + spec.tileCls(text) : '') }, text);
        const t = { text, el: b, used: false, i };
        b.addEventListener('click', () => place(t));
        pool.append(b);
        return t;
      });
      stage.append(slotRow, pool, h('div', { class: 'after' }));
      item.stage = stage;
      item.slotEls = slotEls;
    },
    reduce() { if (!solved) { const t = nextCorrectTile(); if (t) place(t, true); } },
    model() { if (!solved) { tiles.forEach((t) => t.el.classList.remove('glow')); nextCorrectTile()?.el.classList.add('glow'); } },
  };

  function currentWords() { return slots.map((t) => (t ? t.text : null)); }

  function nextCorrectTile() {
    const cur = currentWords();
    // the answer that best matches what is already placed
    let best = spec.answers[0];
    let bestLen = -1;
    for (const a of spec.answers) {
      let k = 0;
      while (k < n && cur[k] === a[k]) k++;
      if (k > bestLen) { bestLen = k; best = a; }
    }
    // clear anything after the matching prefix that is wrong, then find the next tile
    const idx = cur.findIndex((w, i) => w !== best[i]);
    if (idx === -1) return null;
    if (cur[idx] !== null) unplace(idx);
    return tiles.find((t) => !t.used && t.text === best[idx]);
  }

  function place(t, auto = false) {
    if (solved || t.used || ctxRef.done) return;
    const i = slots.indexOf(null);
    if (i === -1) return;
    sfx.tap();
    slots[i] = t;
    t.used = true;
    t.el.classList.add('used');
    t.el.classList.remove('glow');
    slotEls[i].textContent = t.text;
    slotEls[i].classList.add('filled');
    if (spec.speakTiles && !auto) ctxRef.say(t.text);
    if (!slots.includes(null)) check();
  }

  function unplace(i) {
    if (solved || !slots[i]) return;
    const t = slots[i];
    slots[i] = null;
    t.used = false;
    t.el.classList.remove('used');
    slotEls[i].textContent = '';
    slotEls[i].classList.remove('filled', 'ok');
  }

  function check() {
    const cur = currentWords();
    if (spec.answers.some((a) => a.every((w, i) => w === cur[i]))) {
      solved = true;
      slotEls.forEach((s) => s.classList.add('ok'));
      localMiss = 0;
      if (spec.onSolved) spec.onSolved({ stage: item.stage, ctx: ctxRef, item, slotEls, words: cur });
      else ctxRef.correct(spec.reveal);
      return;
    }
    // keep the longest correct start, send the rest back
    let keep = 0;
    for (const a of spec.answers) {
      let k = 0;
      while (k < n && cur[k] === a[k]) k++;
      keep = Math.max(keep, k);
    }
    setTimeout(() => {
      for (let i = keep; i < n; i++) unplace(i);
      slotEls.slice(keep).forEach((s) => wobble(s));
    }, 350);
    localMiss++;
    ctxRef.miss(spec.missMsg ? spec.missMsg(cur, keep) : keep > 0 ? `The start is right! Let's look at what comes next.` : null);
  }

  return item;
}

/**
 * Sort things into bins, one thing at a time (less busy for the eyes).
 * bins: [{id, label, emoji}], things: [{label, emoji, bin}]
 */
export function sortItem(spec) {
  let localMiss = 0;
  let k = 0;
  const binEls = new Map();
  let ctxRef;
  let cardEl;
  const item = {
    doIt: 'Tap the box it goes in.',
    ...spec,
    stageMisses: () => localMiss,
    mount(stage, ctx) {
      ctxRef = ctx;
      cardEl = h('div', { class: 'sort-card' });
      const binRow = h('div', { class: 'bins' });
      for (const b of spec.bins) {
        const list = h('div', { class: 'bin-list' });
        const el = h('button', { class: 'bin', 'aria-label': b.label },
          h('div', { class: 'bin-head' }, h('span', { class: 'bin-emoji' }, b.emoji), h('span', {}, b.label)), list);
        el.addEventListener('click', () => choose(b.id));
        binEls.set(b.id, { el, list });
        binRow.append(el);
      }
      stage.append(cardEl, binRow);
      show();
    },
    reduce() {
      const t = spec.things[k];
      if (!t) return;
      const wrong = [...binEls].filter(([id, b]) => id !== t.bin && !b.el.classList.contains('dim'));
      if (wrong.length > 1 || spec.bins.length > 2) pick(wrong)?.[1].el.classList.add('dim');
    },
    model() { const t = spec.things[k]; if (t) binEls.get(t.bin)?.el.classList.add('glow'); },
  };

  function show() {
    const t = spec.things[k];
    cardEl.innerHTML = '';
    cardEl.append(h('div', { class: 'sort-emoji' }, t.emoji), h('div', { class: 'sort-label' }, t.label));
    cardEl.classList.remove('pop');
    void cardEl.offsetWidth;
    cardEl.classList.add('pop');
    if (k > 0) ctxRef.say(t.say || t.label);
  }

  function choose(id) {
    if (ctxRef.done) return;
    const t = spec.things[k];
    const b = binEls.get(id);
    if (b.el.classList.contains('dim')) return;
    if (id === t.bin) {
      sfx.pop();
      b.list.append(h('span', { class: 'bin-chip' }, t.emoji));
      binEls.forEach((x) => x.el.classList.remove('dim', 'glow'));
      localMiss = 0;
      k++;
      if (k >= spec.things.length) ctxRef.correct(spec.reveal);
      else {
        ctxRef.bubble(spec.nextMsg || 'Yes! Here is the next one.');
        show();
      }
    } else {
      localMiss++;
      wobble(b.el);
      wobble(cardEl);
      ctxRef.miss(spec.feedback?.(t, id));
    }
  }

  return item;
}

export const optionsFrom = (labels) => labels.map((l) => (typeof l === 'string' ? { id: l, label: l } : { id: l.id ?? l.label, ...l }));
export const escHtml = esc;
