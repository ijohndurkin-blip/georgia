// Maths – White Rose Maths Year 2 blocks, taught through concrete and pictorial representations
// (base-ten, ten frames, number lines, coins, equal groups, shapes).
import { h, pick, rand, shuffle, numberOptions, wobble } from '../util.js';
import { choiceItem } from '../items.js';
import { sfx } from '../sfx.js';
import { countThing, theme } from '../theme.js';

const WR = 'White Rose Maths – Year 2';

// ---------------------------------------------------------------- visual helpers
function baseTen(tens, ones, cls = '') {
  const wrap = h('div', { class: 'b10 ' + cls });
  const tg = h('div', { class: 'b10-tens' });
  for (let i = 0; i < tens; i++) tg.append(h('span', { class: 'rod' }, ...Array.from({ length: 10 }, () => h('i'))));
  const og = h('div', { class: 'b10-ones' });
  for (let i = 0; i < ones; i++) og.append(h('span', { class: 'cube' }));
  wrap.append(tg, og);
  return wrap;
}

function tenFrame(filled, emoji, { total = 10, onTap, extraEmoji = '🟡' } = {}) {
  const frames = h('div', { class: 'frames' });
  const cells = [];
  for (let f = 0; f < total / 10; f++) {
    const fr = h('div', { class: 'tenframe' });
    for (let i = 0; i < 10; i++) {
      const idx = f * 10 + i;
      const c = h('button', { class: 'cell' + (idx < filled ? ' full' : ''), 'aria-label': idx < filled ? 'full' : 'empty' }, idx < filled ? emoji : '');
      if (onTap) c.addEventListener('click', () => onTap(idx, c));
      cells.push(c);
      fr.append(c);
    }
    frames.append(fr);
  }
  frames.cells = cells;
  frames.extraEmoji = extraEmoji;
  return frames;
}

// ---------------------------------------------------------------- Tens and Ones Workshop
function rangeFor(tier) { return tier === 1 ? [11, 20] : tier === 2 ? [21, 50] : [51, 99]; }

function placeValue({ tier, mode }) {
  const [lo, hi] = rangeFor(tier);
  const n = rand(lo, hi);
  const T = Math.floor(n / 10);
  const O = n % 10;
  if (mode === 'see') {
    const swapped = O > 0 && O * 10 + T !== n && O * 10 + T <= 99 ? O * 10 + T : null;
    const opts = numberOptions(n, tier === 1 ? 3 : 4, { min: 1, max: 99, near: [swapped, n + 10, n - 10].filter(Boolean) });
    return choiceItem({
      prompt: 'What number is shown here?',
      say: 'What number is shown with the tens and ones?',
      visual: baseTen(T, O),
      options: opts.map((x) => ({ id: String(x), label: String(x) })),
      layout: 'numbers',
      correct: [String(n)],
      hint: 'Count the tens first: 10, 20, 30… then count on the ones.',
      reveal: `${T} tens and ${O} ones make ${n}.`,
    });
  }
  let t = 0;
  let o = 0;
  let ctxRef;
  let local = 0;
  const vis = h('div', { class: 'b10-holder' });
  const chart = h('div', { class: 'pv-chart' });
  const doneBtn = h('button', { class: 'btn btn-primary done-btn waiting', onclick: () => check() }, "✔ That's my number");
  function render() {
    vis.innerHTML = '';
    vis.append(baseTen(t, o));
    chart.innerHTML = `<div><b>Tens</b><span>${t}</span></div><div><b>Ones</b><span>${o}</span></div>`;
    const ready = t + o > 0;
    doneBtn.classList.toggle('waiting', !ready);
    doneBtn.classList.toggle('ready', ready);
  }
  const btn = (label, fn) => h('button', { class: 'btn btn-soft pv-btn', onclick: () => { if (ctxRef.done) return; sfx.tap(); fn(); render(); } }, label);
  return {
    prompt: mode === 'hear' ? 'Listen to the number, then build it.' : `Build the number ${n} with tens and ones.`,
    say: `Build the number ${n}.`,
    bubble: 'Tap the buttons to add tens and ones.',
    doIt: "Tap + ten and + one to build it. Then tap ✔ That's my number.",
    reduceMsg: 'I have put the tens in for you.',
    hint: `${n} has ${T} tens and ${O} ones.`,
    stageMisses: () => local,
    moveIt: mode === 'do' ? `Jump once for every ten and clap once for every one!` : null,
    mount(stage, ctx) {
      ctxRef = ctx;
      stage.append(
        mode === 'hear' ? h('div', { class: 'num-target muted' }, '👂 ?') : h('div', { class: 'num-target' }, n),
        h('div', { class: 'pv-wrap' }, vis, chart),
        h('div', { class: 'pv-buttons' },
          btn('+ ten 🧱', () => { if (t < 9) t++; }), btn('+ one 🟧', () => { if (o < 9) o++; }),
          btn('− ten', () => { if (t > 0) t--; }), btn('− one', () => { if (o > 0) o--; })),
        doneBtn,
      );
      render();
    },
    reduce() { t = T; render(); },
    model() { t = T; o = O; render(); doneBtn.classList.add('glow'); ctxRef.bubble(`Here it is: ${T} tens and ${O} ones. Tap "That's my number".`); },
  };
  function check() {
    if (ctxRef.done) return;
    if (t + o === 0) { ctxRef.bubble('First tap + ten and + one to build the number.'); ctxRef.say('First tap plus ten and plus one to build the number.'); return; }
    if (t === T && o === O) {
      const tgt = ctxRef && document.querySelector('.num-target');
      if (tgt) { tgt.textContent = n; tgt.classList.remove('muted'); }
      ctxRef.correct(`${T} tens and ${O} ones make ${n}.`);
      return;
    }
    local++;
    const msg = t !== T ? `Let's check the tens. ${n} needs ${local >= 2 ? T : 'a different number of'} tens.` : `The tens are right! Now check the ones.`;
    ctxRef.miss(msg);
  }
}

// ---------------------------------------------------------------- Number Bonds
function bonds({ tier, mode, child }) {
  const total = tier === 3 ? 20 : 10;
  const have = tier === 1 ? rand(4, 9) : rand(1, total - 1);
  const missing = total - have;
  const e = countThing(child);
  if (mode === 'do') {
    let added = 0;
    let ctxRef;
    let frames;
    const after = h('div', { class: 'after' });
    const item = {
      prompt: `How many more to make ${total}? Fill the empty spaces.`,
      say: `There are ${have}. How many more to make ${total}? Tap the empty spaces to fill them.`,
      bubble: 'Tap each empty space!',
      doIt: 'Tap each empty space.',
      hint: 'Tap every empty space, counting as you go.',
      mount(stage, ctx) {
        ctxRef = ctx;
        frames = tenFrame(have, e, {
          total,
          onTap: (idx, c) => {
            if (c.classList.contains('full') || c.classList.contains('added')) return;
            sfx.pop();
            added++;
            c.classList.remove('glow');
            c.classList.add('added');
            c.textContent = '🟡';
            counter.textContent = `You added ${added}`;
            if (added === missing) askNumber();
          },
        });
        const counter = h('div', { class: 'counter' }, 'You added 0');
        stage.append(frames, counter, after);
      },
      model() { frames.cells.find((c) => !c.classList.contains('full') && !c.classList.contains('added'))?.classList.add('glow'); },
    };
    function askNumber() {
      ctxRef.doIt('Now tap the number.');
      ctxRef.bubble(`The frame is full! So ${have} and how many make ${total}?`);
      ctxRef.say(`The frame is full! So ${have} and how many make ${total}?`);
      const opts = numberOptions(missing, 3, { min: 0, max: total });
      const sub = choiceItem({
        options: opts.map((x) => ({ id: String(x), label: String(x) })), layout: 'numbers', correct: [String(missing)],
        reveal: `${have} + ${missing} = ${total}`, hint: 'Count the yellow ones you added.',
      });
      item.reduce = sub.reduce; item.reduceMsg = null;
      item.model = sub.model;
      item.hint = 'Count the yellow ones you added.';
      after.append(h('div', { class: 'eq' }, `${have} + `, h('span', { class: 'blank-word' }, '?'), ` = ${total}`));
      sub.mount(after, ctxRef);
    }
    return item;
  }
  const showFrame = mode === 'see' || tier === 1;
  const opts = numberOptions(missing, tier === 1 ? 3 : 4, { min: 0, max: total });
  return choiceItem({
    prompt: `${have} + ? = ${total}`,
    say: `${have} and what makes ${total}?`,
    visual: showFrame ? tenFrame(have, e, { total }) : h('div', { class: 'eq big' }, `${have} + `, h('span', { class: 'blank-word' }, '?'), ` = ${total}`),
    options: opts.map((x) => ({ id: String(x), label: String(x) })),
    layout: 'numbers',
    correct: [String(missing)],
    hint: showFrame ? 'Count the empty spaces in the frame.' : `Start at ${have} and count on to ${total} on your fingers.`,
    reveal: `${have} + ${missing} = ${total}`,
    onWrong: (o, stage) => { if (!showFrame) { const v = stage.querySelector('.eq'); if (v && !stage.querySelector('.frames')) v.after(tenFrame(have, e, { total })); } },
  });
}

// ---------------------------------------------------------------- Greater or Less?
function compare({ tier, mode, child }) {
  if (tier === 1) {
    const e = countThing(child);
    let a = rand(2, 12);
    let b = rand(2, 12);
    while (a === b) b = rand(2, 12);
    const pile = (n) => h('div', { class: 'pile' }, h('div', { class: 'pile-items' }, ...Array.from({ length: n }, () => h('span', {}, e))));
    return choiceItem({
      prompt: 'Which group has more?',
      say: 'Which group has more?',
      options: [{ id: 'a', html: pile(a).outerHTML + `<div class="pile-n">${mode === 'see' ? '' : a}</div>`, say: String(a) }, { id: 'b', html: pile(b).outerHTML + `<div class="pile-n">${mode === 'see' ? '' : b}</div>`, say: String(b) }],
      layout: 'piles',
      correct: [a > b ? 'a' : 'b'],
      hint: 'Count each group carefully. Which number is bigger?',
      reveal: `${Math.max(a, b)} is more than ${Math.min(a, b)}.`,
    });
  }
  const max = tier === 2 ? 50 : 100;
  let a = rand(10, max - 1);
  let b = Math.random() < 0.12 ? a : rand(10, max - 1);
  if (Math.random() < 0.4 && a !== b) b = Math.floor(a / 10) * 10 + rand(0, 9); // same tens: look at the ones
  const ans = a < b ? '<' : a > b ? '>' : '=';
  const words = { '<': 'is less than', '>': 'is greater than', '=': 'is equal to' };
  const showPics = mode === 'see' || tier === 2;
  const side = (n) => h('div', { class: 'cmp-side' }, h('div', { class: 'cmp-num' }, n), showPics ? baseTen(Math.floor(n / 10), n % 10, 'small') : null);
  const gap = h('div', { class: 'cmp-gap' }, '?');
  return choiceItem({
    prompt: 'Which symbol is correct?',
    say: `${a}, blank, ${b}. Which symbol is correct?`,
    visual: h('div', { class: 'cmp' }, side(a), gap, side(b)),
    options: ['<', '=', '>'].map((s) => ({ id: s, html: `<span class="mark-sym">${s}</span><span class="mark-name">${words[s]}</span>`, say: words[s] })),
    layout: 'marks',
    correct: [ans],
    speakOption: mode === 'hear',
    hint: a === b ? 'Look carefully – are the numbers the same?' : 'Compare the tens first. If the tens are the same, compare the ones. The open mouth faces the bigger number.',
    reveal: `${a} ${words[ans]} ${b}.`,
    onCorrect: () => { gap.textContent = ans; gap.classList.add('filled'); },
  });
}

// ---------------------------------------------------------------- Number Line Hops
function numberLine({ tier, mode }) {
  let a; let b; let op; let step = 1;
  if (tier === 1) { op = Math.random() < 0.7 ? '+' : '−'; a = op === '+' ? rand(1, 6) : rand(5, 10); b = op === '+' ? rand(1, 10 - a) : rand(1, Math.min(4, a)); }
  else if (tier === 2) { op = Math.random() < 0.6 ? '+' : '−'; a = op === '+' ? rand(5, 14) : rand(10, 20); b = op === '+' ? rand(2, Math.min(6, 20 - a)) : rand(2, 6); }
  else if (Math.random() < 0.5) { op = Math.random() < 0.6 ? '+' : '−'; a = rand(21, 85); b = rand(2, 7); }
  else { op = Math.random() < 0.6 ? '+' : '−'; step = 10; a = rand(12, 59); b = 10 * rand(1, 3); if (op === '−') a += b; }
  const ans = op === '+' ? a + b : a - b;
  const lo = step === 10 ? Math.min(a, ans) : tier < 3 ? 0 : Math.min(a, ans) - 2;
  const hi = step === 10 ? Math.max(a, ans) : tier === 1 ? 10 : tier === 2 ? 20 : Math.max(a, ans) + 2;
  const ticks = step === 10 ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  if (step === 10) for (let v = lo; v <= hi; v += 10) ticks.push(v);
  const W = 1000;
  const x = (v) => 40 + ((v - lo) / (hi - lo)) * (W - 80);

  function lineSVG(pos, arcsTo) {
    let s = `<svg viewBox="0 0 ${W} 170" class="nline">`;
    s += `<line x1="20" y1="120" x2="${W - 20}" y2="120" stroke="#2b3a67" stroke-width="5" stroke-linecap="round"/>`;
    ticks.forEach((v) => {
      s += `<line x1="${x(v)}" y1="106" x2="${x(v)}" y2="134" stroke="#2b3a67" stroke-width="4"/>`;
      s += `<text x="${x(v)}" y="162" text-anchor="middle" font-size="${ticks.length > 16 ? 22 : 28}" font-weight="700" fill="#2b3a67">${v}</text>`;
    });
    if (arcsTo != null) {
      const dir = arcsTo > a ? 1 : -1;
      for (let v = a; v !== arcsTo; v += dir * step) {
        const x1 = x(v); const x2 = x(v + dir * step);
        s += `<path d="M${x1} 104 Q ${(x1 + x2) / 2} ${step === 10 ? 20 : 50} ${x2} 104" fill="none" stroke="#ff7a59" stroke-width="4" stroke-dasharray="8 6"/>`;
      }
    }
    s += `<text x="${x(pos)}" y="98" text-anchor="middle" font-size="52" class="hopper">${theme().id === 'christmas' ? '🦌' : '🐸'}</text></svg>`;
    return s;
  }
  const q = `${a} ${op} ${b} = ?`;
  const spoken = `${a} ${op === '+' ? 'add' : 'take away'} ${b}`;
  if (mode !== 'do') {
    const opts = numberOptions(ans, tier === 1 ? 3 : 4, { min: 0, max: 100, near: [ans + step, ans - step] });
    return choiceItem({
      prompt: q,
      say: `What is ${spoken}?`,
      visual: h('div', { class: 'nline-wrap', html: lineSVG(a, mode === 'see' ? ans : null) }),
      options: opts.map((v) => ({ id: String(v), label: String(v) })),
      layout: 'numbers',
      correct: [String(ans)],
      hint: `Start at ${a}. ${op === '+' ? 'Hop forwards' : 'Hop backwards'} ${step === 10 ? b / 10 + ' jumps of ten' : b + ' hops'}.`,
      reveal: `${a} ${op} ${b} = ${ans}`,
      onWrong: (o, stage) => { stage.querySelector('.nline-wrap').innerHTML = lineSVG(a, ans); },
    });
  }
  // hands-on: hop the reindeer yourself
  let pos = a;
  let ctxRef;
  let local = 0;
  const lineEl = h('div', { class: 'nline-wrap' });
  const hopsEl = h('div', { class: 'counter' });
  let hereBtn;
  const render = () => {
    lineEl.innerHTML = lineSVG(pos, pos === a ? null : pos);
    hopsEl.textContent = `Hops: ${Math.abs(pos - a) / step}`;
    hereBtn?.classList.toggle('waiting', pos === a);
    hereBtn?.classList.toggle('ready', pos !== a);
  };
  const dir = op === '+' ? 1 : -1;
  return {
    prompt: q,
    say: `What is ${spoken}? Make the reindeer hop!`,
    bubble: step === 10 ? `Start at ${a}. Tap Hop to jump in tens!` : `Start at ${a}. Tap Hop to jump!`,
    doIt: "Tap Hop to jump. Then tap 📍 I'm there!",
    reduceMsg: 'I did some hops for you. One more!',
    hint: `${op === '+' ? 'Hop forwards' : 'Hop backwards'} ${step === 10 ? b / 10 + ' times (each hop is ten)' : b + ' times'}, then tap "I'm there!"`,
    stageMisses: () => local,
    moveIt: `Stand up and jump ${op === '+' ? 'forwards' : 'backwards'} ${step === 10 ? b / 10 : b} times as you count!`,
    mount(stage, ctx) {
      ctxRef = ctx;
      hereBtn = h('button', { class: 'btn btn-primary done-btn', onclick: () => {
        if (ctx.done) return;
        if (pos === a) { ctx.bubble(`First tap Hop to make the reindeer jump.`); ctx.say('First tap Hop to make the reindeer jump.'); wobble(hopBtn); return; }
        if (pos === ans) ctx.correct(`${a} ${op} ${b} = ${ans}`); else { local++; ctx.miss(`You did ${Math.abs(pos - a) / step} hops. We need ${step === 10 ? b / 10 : b}.`); }
      } }, "📍 I'm there!");
      const hopBtn = h('button', { class: 'btn btn-break hop-btn', onclick: () => { if (ctx.done) return; const np = pos + dir * step; if (np < lo || np > hi) { wobble(lineEl); return; } sfx.tap(); pos = np; render(); } }, op === '+' ? `Hop ➜ ${step === 10 ? '(+10)' : ''}` : `⟵ Hop ${step === 10 ? '(−10)' : ''}`);
      render();
      stage.append(lineEl, hopsEl, h('div', { class: 'row-center' },
        h('button', { class: 'btn btn-soft', onclick: () => { if (ctx.done) return; pos = a; render(); } }, '↺ Start again'),
        hopBtn, hereBtn));
    },
    reduce() { pos = a + dir * step * Math.max(0, (step === 10 ? b / 10 : b) - 1); render(); ctxRef.bubble('I did some hops for you. One more!'); },
    model() { pos = ans; render(); hereBtn.classList.add('glow'); ctxRef.bubble('Here! Now tap "I\'m there!"'); },
  };
}

// ---------------------------------------------------------------- Equal Groups
function groups({ tier, mode, child }) {
  const per = tier === 1 ? pick([2, 10]) : tier === 2 ? pick([2, 5, 10]) : pick([2, 5, 10, 5]);
  const g = tier === 1 ? rand(2, 3) : tier === 2 ? rand(2, 4) : rand(3, 6);
  const total = per * g;
  const e = countThing(child);
  const word = theme().groupWord;
  const icon = theme().groupIcon;
  const sackHTML = (n) => `<div class="sack"><div class="sack-items">${e.repeat(n)}</div><div class="sack-ico">${icon}</div></div>`;
  if (mode === 'do') {
    const counts = new Array(g).fill(0);
    let ctxRef;
    let local = 0;
    let filled = false;
    const row = h('div', { class: 'sacks' });
    const after = h('div', { class: 'after' });
    const item = {
      prompt: `Put ${per} in each ${word}.`,
      say: `Make equal groups. Put ${per} in each ${word}.`,
      bubble: `Tap a ${word} to drop one in.`,
      doIt: `Tap a ${word} to drop one in.`,
      reduceMsg: 'I dropped one in for you.',
      hint: `Each ${word} needs exactly ${per}.`,
      stageMisses: () => local,
      mount(stage, ctx) {
        ctxRef = ctx;
        for (let i = 0; i < g; i++) {
          const s = h('button', { class: 'sack-btn', html: sackHTML(0) });
          s.onclick = () => {
            if (filled || ctx.done) return;
            if (counts[i] >= per) { local++; wobble(s); ctx.miss(`This ${word} already has ${per}. Try another ${word}.`); return; }
            sfx.pop();
            counts[i]++;
            s.innerHTML = sackHTML(counts[i]);
            if (counts[i] === per) s.classList.add('full');
            s.classList.remove('glow');
            if (counts.every((c) => c === per)) { filled = true; ask(); }
          };
          row.append(s);
        }
        stage.append(row, after);
      },
      reduce() { const i = counts.findIndex((c) => c < per); if (i >= 0) row.children[i].click(); },
      model() { const i = counts.findIndex((c) => c < per); if (i >= 0) row.children[i].classList.add('glow'); },
    };
    function ask() {
      local = 0;
      ctxRef.doIt('Now tap the number.');
      ctxRef.bubble(`Equal groups! Now count in ${per}s. How many altogether?`);
      ctxRef.say(`Equal groups! Now count in ${per}s. How many altogether?`);
      [...row.children].forEach((s, i) => s.append(h('span', { class: 'skip-label' }, String(per * (i + 1)))));
      const sub = choiceItem({
        options: numberOptions(total, 3, { min: 1, max: 100, near: [total + per, total - per] }).map((v) => ({ id: String(v), label: String(v) })),
        layout: 'numbers', correct: [String(total)], reveal: `${g} groups of ${per} = ${total}. ${g} × ${per} = ${total}`,
      });
      item.reduce = sub.reduce; item.reduceMsg = null;
      item.model = sub.model;
      item.hint = `Count in ${per}s: ${Array.from({ length: g }, (_, i) => per * (i + 1)).join(', ')}.`;
      sub.mount(after, ctxRef);
    }
    return item;
  }
  const askSentence = tier === 3 && Math.random() < 0.5;
  const vis = h('div', { class: 'sacks', html: Array.from({ length: g }, () => sackHTML(per)).join('') });
  if (askSentence) {
    const opts = shuffle([`${g} × ${per} = ${total}`, `${g} + ${per} = ${g + per}`, `${per} × ${per} = ${per * per}`].filter((v, i, arr) => arr.indexOf(v) === i));
    return choiceItem({
      prompt: 'Which number sentence matches the picture?',
      say: 'Which number sentence matches the picture?',
      visual: vis,
      options: opts.map((v) => ({ id: v, label: v })),
      layout: 'stack',
      correct: [`${g} × ${per} = ${total}`],
      hint: `How many groups? How many in each group? ${g} groups of ${per}.`,
      reveal: `${g} groups of ${per} is ${total}.`,
    });
  }
  return choiceItem({
    prompt: `${g} groups of ${per}. How many altogether?`,
    say: `There are ${g} groups of ${per}. How many altogether?`,
    visual: mode === 'hear' ? h('div', { class: 'eq big' }, `${g} groups of ${per} = ?`) : vis,
    options: numberOptions(total, tier === 1 ? 3 : 4, { min: 1, max: 100, near: [total + per, total - per] }).map((v) => ({ id: String(v), label: String(v) })),
    layout: 'numbers',
    correct: [String(total)],
    hint: `Count in ${per}s: ${Array.from({ length: g }, (_, i) => per * (i + 1)).join(', ')}.`,
    reveal: `${g} × ${per} = ${total}`,
    onWrong: (o, stage) => { if (mode === 'hear' && !stage.querySelector('.sacks')) stage.querySelector('.eq').after(vis); },
  });
}

// ---------------------------------------------------------------- Christmas Shop (money)
const COIN_COLOURS = { 1: 'copper', 2: 'copper', 5: 'silver', 10: 'silver', 20: 'silver hept', 50: 'silver hept' };
function coinEl(v, tag = 'span') {
  const sz = { 1: 46, 2: 56, 5: 44, 10: 60, 20: 54, 50: 66 }[v];
  return h(tag, { class: 'coin c' + v + ' ' + COIN_COLOURS[v], style: { width: sz + 'px', height: sz + 'px' } }, v + 'p');
}

function money({ tier, mode, child }) {
  const coinsAvail = tier === 1 ? [1, 2, 5, 10] : tier === 2 ? [1, 2, 5, 10, 20] : [1, 2, 5, 10, 20, 50];
  const price = tier === 1 ? rand(3, 10) : tier === 2 ? rand(11, 50) : rand(51, 99);
  const toy = pick(theme().shopItems);
  if (mode === 'see') {
    // count the coins
    const pay = [];
    let left = price;
    for (const c of [...coinsAvail].reverse()) while (left >= c && pay.length < 7) { pay.push(c); left -= c; }
    const total = pay.reduce((s, c) => s + c, 0);
    return choiceItem({
      prompt: 'How much money is here?',
      say: 'How much money is here? Count the biggest coins first.',
      visual: h('div', { class: 'purse-show' }, ...pay.map((c) => coinEl(c))),
      options: numberOptions(total, tier === 1 ? 3 : 4, { min: 1, max: 100 }).map((v) => ({ id: String(v), label: v + 'p' })),
      layout: 'numbers',
      correct: [String(total)],
      hint: `Start with the biggest coin, then count on: ${pay.map((c) => c + 'p').join(' + ')}.`,
      reveal: `${pay.map((c) => c + 'p').join(' + ')} = ${total}p`,
    });
  }
  const inPurse = [];
  let ctxRef;
  let local = 0;
  const purse = h('div', { class: 'purse' });
  const totalEl = h('div', { class: 'counter' });
  const sum = () => inPurse.reduce((s, c) => s + c, 0);
  let payBtn;
  function render() {
    payBtn?.classList.toggle('waiting', !inPurse.length);
    payBtn?.classList.toggle('ready', inPurse.length > 0);
    purse.innerHTML = '';
    if (!inPurse.length) purse.append(h('span', { class: 'muted' }, 'Purse is empty'));
    inPurse.forEach((c, i) => { const b = coinEl(c, 'button'); b.onclick = () => { if (ctxRef.done) return; inPurse.splice(i, 1); sfx.tap(); render(); }; purse.append(b); });
    totalEl.textContent = `In the purse: ${sum()}p`;
  }
  return {
    prompt: `The ${toy} costs ${price}p. Pay exactly ${price}p.`,
    say: `This toy costs ${price}p. Tap coins to pay exactly ${price}p.`,
    bubble: 'Tap a coin to put it in the purse.',
    doIt: 'Tap coins to put them in the purse. Then tap 🛒 Pay.',
    reduceMsg: 'I put the first coin in for you.',
    hint: `Start with the biggest coin you can, then add smaller coins until you have ${price}p.`,
    stageMisses: () => local,
    mount(stage, ctx) {
      ctxRef = ctx;
      const bank = h('div', { class: 'coin-bank' });
      coinsAvail.forEach((c) => { const b = coinEl(c, 'button'); b.onclick = () => { if (ctx.done) return; sfx.coin(); inPurse.push(c); render(); }; bank.append(b); });
      stage.append(h('div', { class: 'price-tag' }, h('span', { class: 'pic-big' }, toy), h('span', { class: 'tag' }, `${price}p`)),
        bank, h('div', { class: 'purse-label' }, '👛 Purse (tap a coin to take it out)'), purse,
        h('div', { class: 'pay-row' }, totalEl, payBtn = h('button', { class: 'btn btn-primary done-btn', onclick: () => {
          if (ctx.done) return;
          const s = sum();
          if (!s) { ctx.bubble('First tap the coins to put them in the purse.'); ctx.say('First tap the coins to put them in the purse.'); return; }
          if (s === price) ctx.correct(`${inPurse.join('p + ')}p = ${price}p.`);
          else { local++; ctx.miss(s > price ? `That is ${s}p – a bit too much. Take a coin out.` : `That is ${s}p. We need ${price - s}p more.`); }
        } }, '🛒 Pay')));
      render();
    },
    reduce() { inPurse.length = 0; let left = price; for (const c of [...coinsAvail].reverse()) if (left >= c && left - c >= 0) { inPurse.push(c); left -= c; break; } render(); ctxRef.bubble('I put the first coin in for you.'); },
    model() { inPurse.length = 0; let left = price; for (const c of [...coinsAvail].reverse()) while (left >= c) { inPurse.push(c); left -= c; } render(); payBtn.classList.add('glow'); ctxRef.bubble('Here are the coins. Tap "Pay"!'); },
  };
}

// ---------------------------------------------------------------- Shape Spotter
const SHAPES = {
  circle: { sides: 0, pts: null },
  triangle: { sides: 3, pts: [[50, 8], [94, 88], [6, 88]] },
  square: { sides: 4, pts: [[12, 12], [88, 12], [88, 88], [12, 88]] },
  rectangle: { sides: 4, pts: [[4, 24], [96, 24], [96, 76], [4, 76]] },
  pentagon: { sides: 5, pts: [[50, 6], [95, 39], [78, 92], [22, 92], [5, 39]] },
  hexagon: { sides: 6, pts: [[27, 8], [73, 8], [96, 50], [73, 92], [27, 92], [4, 50]] },
};
const FILLS = ['#ff7a59', '#3a86ff', '#8bc34a', '#ffbe0b', '#b388ff', '#ff5d8f'];

function shapeSVG(name, fill, { sideTaps = false } = {}) {
  const s = SHAPES[name];
  if (!s.pts) return `<svg viewBox="0 0 100 100" class="shape"><circle cx="50" cy="50" r="44" fill="${fill}" stroke="#2b3a67" stroke-width="3"/></svg>`;
  const poly = `<polygon points="${s.pts.map((p) => p.join(',')).join(' ')}" fill="${fill}" stroke="#2b3a67" stroke-width="3" stroke-linejoin="round"/>`;
  let sides = '';
  if (sideTaps) {
    s.pts.forEach((p, i) => {
      const q = s.pts[(i + 1) % s.pts.length];
      sides += `<line class="side" data-i="${i}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="transparent" stroke-width="16" stroke-linecap="round"/>`;
    });
  }
  return `<svg viewBox="0 0 100 100" class="shape">${poly}${sides}</svg>`;
}

function shapes({ tier, mode }) {
  const fill = pick(FILLS);
  if (tier === 1) {
    const names = shuffle(['circle', 'triangle', 'square', 'rectangle']).slice(0, 3);
    const target = pick(names);
    return choiceItem({
      prompt: `Tap the ${target}.`,
      say: `Can you find the ${target}?`,
      options: names.map((n, i) => ({ id: n, html: shapeSVG(n, FILLS[(i + 1) % FILLS.length]), say: n })),
      layout: 'shapes',
      correct: [target],
      hint: { circle: 'A circle is round with no corners.', triangle: 'A triangle has 3 straight sides.', square: 'A square has 4 sides that are all the same length.', rectangle: 'A rectangle has 4 sides – 2 long and 2 short.' }[target],
      reveal: `That is a ${target}!`,
    });
  }
  const pool = tier === 2 ? ['triangle', 'square', 'rectangle', 'pentagon'] : ['triangle', 'square', 'pentagon', 'hexagon', 'rectangle'];
  const name = pick(pool);
  const n = SHAPES[name].sides;
  const what = tier === 3 && Math.random() < 0.5 ? 'vertices' : 'sides';
  if (mode === 'do' && what === 'sides') {
    const tapped = new Set();
    let ctxRef;
    const counter = h('div', { class: 'counter' }, 'Sides counted: 0');
    const after = h('div', { class: 'after' });
    const item = {
      prompt: `Tap each side of the ${name} to count them.`,
      say: `Tap each side of the ${name} to count them.`,
      hint: 'Sides are the straight edges. Tap each one once.',
      doIt: 'Tap each side of the shape.',
      reduceMsg: 'I have counted one side for you.',
      mount(stage, ctx) {
        ctxRef = ctx;
        const box = h('div', { class: 'shape-big tap-sides', html: shapeSVG(name, fill, { sideTaps: true }) });
        const svg = box.querySelector('svg');
        box.querySelectorAll('.side').forEach((l) => l.addEventListener('click', () => {
          if (tapped.has(l.dataset.i) || ctx.done) return;
          tapped.add(l.dataset.i);
          sfx.pop();
          // a counted side turns a bold colour (never the shape's own colour) and gets its number
          l.classList.remove('side-glow');
          l.classList.add('counted');
          const x = (+l.getAttribute('x1') + +l.getAttribute('x2')) / 2;
          const y = (+l.getAttribute('y1') + +l.getAttribute('y2')) / 2;
          const lab = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          lab.setAttribute('x', x + (x - 50) * 0.22); lab.setAttribute('y', y + (y - 50) * 0.22 + 4);
          lab.setAttribute('class', 'side-num');
          lab.textContent = tapped.size;
          svg.append(lab);
          counter.textContent = `Sides counted: ${tapped.size}`;
          if (tapped.size === n) {
            const sub = choiceItem({ options: numberOptions(n, 3, { min: 3, max: 8 }).map((v) => ({ id: String(v), label: String(v) })), layout: 'numbers', correct: [String(n)], reveal: `A ${name} has ${n} sides.` });
            item.reduce = sub.reduce; item.reduceMsg = null; item.model = sub.model;
            ctx.doIt('Now tap the number.');
            ctx.bubble(`So how many sides does a ${name} have?`);
            ctx.say(`So how many sides does a ${name} have?`);
            sub.mount(after, ctx);
          }
        }));
        stage.append(box, counter, after);
      },
      reduce() { [...document.querySelectorAll('.tap-sides .side')].find((l) => !tapped.has(l.dataset.i))?.dispatchEvent(new MouseEvent('click')); },
      model() { document.querySelectorAll('.tap-sides .side').forEach((l) => { if (!tapped.has(l.dataset.i)) l.classList.add('side-glow'); }); },
    };
    return item;
  }
  return choiceItem({
    prompt: `How many ${what} does this ${name} have?`,
    say: `How many ${what} does this ${name} have?`,
    visual: h('div', { class: 'shape-big' + (what === 'vertices' ? ' show-vertices' : ''), html: shapeSVG(name, fill) }),
    options: numberOptions(n, 3, { min: 3, max: 8 }).map((v) => ({ id: String(v), label: String(v) })),
    layout: 'numbers',
    correct: [String(n)],
    hint: what === 'sides' ? 'Sides are the straight edges. Put your finger on one and count round.' : 'Vertices are the corners, where two sides meet. Count the pointy corners.',
    reveal: `A ${name} has ${n} ${what}.`,
    moveIt: 'Draw the shape in the air with your finger!',
  });
}

export const MATHS = [
  {
    id: 'ma-pv', subject: 'maths', title: 'Tens and Ones Workshop', icon: '🧱', topiary: '🦉', toolkit: 'tensones',
    walt: 'show a 2-digit number using tens and ones', modes: ['see', 'hear', 'do'], scheme: WR + ': Place value',
    nc: ['Y2 Number: recognise the place value of each digit in a two-digit number (tens, ones)', 'Y2 Number: identify, represent and estimate numbers using different representations'],
    make: placeValue,
  },
  {
    id: 'ma-bonds', subject: 'maths', title: 'Number Bond Frames', icon: '🔟', topiary: '🐱', toolkit: 'bonds',
    walt: 'use number bonds to 10 and 20', modes: ['see', 'hear', 'do'], scheme: WR + ': Addition and subtraction',
    nc: ['Y2 Addition & subtraction: recall and use addition and subtraction facts to 20 fluently'],
    make: bonds,
  },
  {
    id: 'ma-compare', subject: 'maths', title: 'Greater or Less?', icon: '🐊', topiary: '🐘', toolkit: 'compare',
    walt: 'compare numbers using <, > and =', modes: ['see', 'hear'], scheme: WR + ': Place value',
    nc: ['Y2 Number: compare and order numbers from 0 up to 100; use <, > and = signs'],
    make: compare,
  },
  {
    id: 'ma-line', subject: 'maths', title: 'Number Line Hops', icon: '🦘', topiary: '🐰', toolkit: 'numberline',
    walt: 'add and subtract by hopping along a number line', modes: ['see', 'hear', 'do'], scheme: WR + ': Addition and subtraction',
    nc: ['Y2 Addition & subtraction: add and subtract using concrete objects, pictorial representations – a two-digit number and ones; a two-digit number and tens'],
    make: numberLine,
  },
  {
    id: 'ma-groups', subject: 'maths', title: 'Equal Sacks', icon: '🎁', topiary: '🦜', toolkit: 'groups',
    walt: 'make equal groups and count in 2s, 5s and 10s', modes: ['see', 'hear', 'do'], scheme: WR + ': Multiplication and division',
    nc: ['Y2 Multiplication: recall and use multiplication facts for the 2, 5 and 10 multiplication tables', 'Y2 Number: count in steps of 2, 3 and 5 from 0, and in tens'],
    make: groups,
  },
  {
    id: 'ma-money', subject: 'maths', title: 'Toy Shop Money', icon: '🪙', topiary: '🐉', toolkit: 'money',
    walt: 'use coins to make an amount in pence', modes: ['see', 'do'], scheme: WR + ': Money',
    nc: ['Y2 Measurement: recognise and use symbols for pounds (£) and pence (p); combine amounts to make a particular value'],
    make: money,
  },
  {
    id: 'ma-shapes', subject: 'maths', title: 'Shape Spotter', icon: '🔺', topiary: '⭐', toolkit: 'shapes',
    walt: 'name 2-D shapes and count their sides and vertices', modes: ['see', 'do'], scheme: WR + ': Shape',
    nc: ['Y2 Geometry: identify and describe the properties of 2-D shapes, including the number of sides', 'Y1 Geometry: recognise and name common 2-D shapes'],
    make: shapes,
  },
];
