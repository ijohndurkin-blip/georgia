// Literacy – linked to the Literacy Counts Year 2 unit "The Night Gardener"
// (diary entry: feelings and actions, similes, subordinating conjunctions, expanded noun phrases).
// All sentences are written for this game; none are quoted from the book.
import { h, pick, pickFresh, shuffle, esc } from '../util.js';
import { choiceItem, orderItem } from '../items.js';
import { sfx } from '../sfx.js';
import { save } from '../store.js';

const SCHEME = 'Literacy Counts – Y2 "The Night Gardener"';

// ---------------------------------------------------------------- Sentence Builder
const SENTENCES = {
  1: [
    { w: 'William saw an owl', pic: '🦉' },
    { w: 'The cat was green', pic: '🐱' },
    { w: 'I felt so happy', pic: '😊' },
    { w: 'The rabbit was big', pic: '🐰' },
    { w: 'The owl looked wise', pic: '🦉' },
    { w: 'William ran outside', pic: '🏃' },
  ],
  2: [
    { w: 'the gardener cut the tree', pic: '✂️🌳' },
    { w: 'William looked out of the window', pic: '🪟' },
    { w: 'a leafy rabbit sat in the park', pic: '🐰' },
    { w: 'the people came to see the dragon', pic: '🐉' },
    { w: 'I woke up early today', pic: '⏰' },
    { w: 'the elephant had a long trunk', pic: '🐘' },
  ],
  3: [
    { w: 'the old gardener crept down the dark street', pic: '🌙' },
    { w: 'every morning there was a new surprise', pic: '🎁', alt: ['there was a new surprise every morning'] },
    { w: 'the people of the town were amazed', pic: '😲' },
    { w: 'leaves fell from the trees in autumn', pic: '🍂', alt: ['in autumn leaves fell from the trees'] },
    { w: 'the dragon looked fierce and strong', pic: '🐉', alt: ['the dragon looked strong and fierce'] },
    { w: 'William helped the night gardener', pic: '👦👴' },
  ],
};

const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function sentenceBuilder({ tier, mode, used }) {
  const s = pickFresh(SENTENCES[tier], used, (x) => x.w);
  let words = s.w.split(' ');
  if (tier === 1) words = [capFirst(words[0]), ...words.slice(1)];
  const answers = [words, ...(s.alt || []).map((a) => a.split(' '))];
  const needsCap = words[0] !== capFirst(words[0]);
  const spoken = capFirst(s.w) + '.';
  return orderItem({
    prompt: mode === 'hear' ? 'Listen, then build the sentence.' : 'Put the words in order to make a sentence.',
    say: mode === 'hear' ? `Listen. ${spoken} Now build the sentence.` : 'Put the words in order to make a sentence.',
    visual: h('div', { class: 'pic-big' }, s.pic),
    tiles: words,
    answers,
    cls: 'words',
    speakTiles: mode !== 'see',
    hint: () => `Read it with me: "${spoken}" Which word comes first?`,
    moveIt: mode === 'do' ? 'Stand up and say the sentence out loud, one clap for each word!' : null,
    onSolved({ stage, ctx, item, slotEls }) {
      const after = stage.querySelector('.after');
      const endStep = () => {
        after.innerHTML = '';
        item.resetLocal();
        ctx.doIt('Tap how the sentence should end.');
        ctx.bubble('Lovely order! How should the sentence end?');
        ctx.say('Lovely order! How should the sentence end?');
        const opts = tier === 1 ? ['.', '?'] : ['.', '?', '!'];
        const row = h('div', { class: 'options marks' });
        const btns = {};
        opts.forEach((m) => {
          const b = h('button', { class: 'opt mark' }, h('span', { class: 'mark-sym' }, m), h('span', { class: 'mark-name' }, { '.': 'full stop', '?': 'question mark', '!': 'exclamation mark' }[m]));
          b.onclick = () => {
            if (b.classList.contains('dim')) return;
            if (m === '.') {
              b.classList.add('good');
              const last = slotEls[slotEls.length - 1];
              last.textContent += '.';
              ctx.correct('It starts with a capital letter and ends with a full stop.');
            } else {
              b.classList.add('dim');
              item.bumpLocal();
              ctx.miss(m === '?' ? 'Is it asking a question? I think it is telling us something.' : 'Is it a big "wow" feeling? I think it is just telling us something.');
            }
          };
          btns[m] = b;
          row.append(b);
        });
        after.append(row);
        item.hint = 'This sentence tells us something. Telling sentences end with a full stop.';
        item.reduceMsg = null;
        item.reduce = () => { const w = opts.filter((m) => m !== '.' && !btns[m].classList.contains('dim')); if (w.length) btns[pick(w)].classList.add('dim'); };
        item.model = () => btns['.'].classList.add('glow');
      };
      if (!needsCap) { endStep(); return; }
      // capital letter step: tap the word that needs a capital letter
      ctx.doIt('Tap the word that needs a capital letter.');
      ctx.bubble('Great order! Now tap the word that needs a capital letter.');
      ctx.say('Great order! Now tap the word that needs a capital letter.');
      after.append(h('div', { class: 'cap-tip' }, 'Aa 👆 Tap the word that needs a capital letter'));
      item.hint = 'Every sentence starts with a capital letter. Which word is at the start?';
      item.reduce = () => {};
      item.reduceMsg = 'Look at the very first word.';
      item.model = () => slotEls[0].classList.add('glow');
      slotEls.forEach((el, i) => {
        el.classList.add('tappable');
        el.onclick = () => {
          if (el.dataset.capped) return;
          if (i === 0) {
            el.dataset.capped = '1';
            el.textContent = capFirst(el.textContent);
            el.classList.remove('glow');
            el.classList.add('capped');
            slotEls.forEach((x) => { x.classList.remove('tappable'); x.onclick = null; });
            sfx.pop();
            endStep();
          } else {
            item.bumpLocal();
            ctx.miss('Hmm, that word is in the middle. Which word starts the sentence?');
          }
        };
      });
    },
  });
}

// ---------------------------------------------------------------- End It! (punctuation)
const PUNCT = [
  { s: 'The owl had big round eyes', a: '.' },
  { s: 'Who made the leafy owl', a: '?' },
  { s: 'William looked out of the window', a: '.' },
  { s: 'What will the next animal be', a: '?' },
  { s: 'Where does the gardener live', a: '?' },
  { s: 'The people came to look', a: '.' },
  { s: 'Did you see the rabbit', a: '?' },
  { s: 'Leaves fell from the trees', a: '.' },
  { s: 'Can William help the gardener', a: '?' },
  { s: 'Why are the trees changing', a: '?' },
  { s: 'The dragon was very tall', a: '.' },
  { s: 'What a huge dragon it was', a: '!', t: 2 },
  { s: 'How tall the owl looked', a: '!', t: 2 },
  { s: 'What an amazing night it was', a: '!', t: 2 },
  { s: 'How fast William ran', a: '!', t: 2 },
  { s: 'What a wonderful surprise', a: '!', t: 2 },
];
const MARK_INFO = {
  '.': { name: 'full stop', face: '🙂', job: 'telling' },
  '?': { name: 'question mark', face: '🤔', job: 'asking' },
  '!': { name: 'exclamation mark', face: '😲', job: 'big feeling' },
};

function endIt({ tier, mode, used }) {
  const pool = PUNCT.filter((p) => (tier === 1 ? !p.t : true));
  // at tier 3, lean on the tricky "What a…" vs "What will…?" contrast
  const p = tier === 3 && Math.random() < 0.5 ? pickFresh(pool.filter((x) => /^(What|How)/.test(x.s)), used, (x) => x.s) : pickFresh(pool, used, (x) => x.s);
  const marks = tier === 1 ? ['.', '?'] : ['.', '?', '!'];
  return choiceItem({
    prompt: 'How should this sentence end?',
    say: `How should this sentence end? ${p.s}.`.replace(/\.$/, ''),
    visual: h('div', { class: 'sentence-card' }, mode === 'hear' ? h('span', { class: 'muted' }, '👂 Listen to the sentence…') : p.s, h('span', { class: 'blank-mark' }, '?')),
    options: marks.map((m) => ({ id: m, html: `<span class="mark-sym">${m}</span><span class="mark-name">${MARK_INFO[m].face} ${MARK_INFO[m].job}</span>`, say: MARK_INFO[m].name })),
    layout: 'marks',
    correct: [p.a],
    hint: p.a === '!' && /^(What|How)/.test(p.s)
      ? 'Sentences that start with "What a" or "How" and show a big feeling end with an exclamation mark.'
      : 'Is it telling us something, or asking something? Asking sentences often start with who, what, where, why, did or can.',
    feedback: (o) => (o.id === '?' ? 'Is it asking us something? Let\'s read it again.' : o.id === '!' ? 'Is it a big "wow" feeling? Let\'s read it again.' : 'Is it just telling us something? Let\'s read it again.'),
    reveal: `It needs a ${MARK_INFO[p.a].name}. "${p.s}${p.a}"`,
    onCorrect: (o, stage) => { stage.querySelector('.blank-mark').textContent = p.a; stage.querySelector('.blank-mark').classList.add('filled'); },
    moveIt: mode === 'do' ? 'Draw the mark in the air with your finger before you tap it!' : null,
  });
}

// ---------------------------------------------------------------- Noun Phrase Painter
const NOUNS = [
  { n: 'owl', pic: '🦉' }, { n: 'cat', pic: '🐱' }, { n: 'rabbit', pic: '🐰' }, { n: 'dragon', pic: '🐉' },
  { n: 'elephant', pic: '🐘' }, { n: 'parrot', pic: '🦜' }, { n: 'tree', pic: '🌳' }, { n: 'moon', pic: '🌕' },
];
const ADJ = [
  { w: 'tall', fx: 'fx-tall' }, { w: 'huge', fx: 'fx-huge' }, { w: 'tiny', fx: 'fx-tiny' }, { w: 'leafy', fx: 'fx-leafy' },
  { w: 'golden', fx: 'fx-golden' }, { w: 'dark', fx: 'fx-dark' }, { w: 'magical', fx: 'fx-magic' }, { w: 'spiky', fx: 'fx-spiky' },
  { w: 'friendly', fx: 'fx-friendly' }, { w: 'sleepy', fx: 'fx-sleepy' }, { w: 'green', fx: 'fx-green' }, { w: 'fierce', fx: 'fx-fierce' },
];
const NOT_ADJ = [
  { w: 'ran', why: '"ran" is a doing word (a verb).' }, { w: 'jumped', why: '"jumped" is a doing word (a verb).' },
  { w: 'and', why: '"and" is a joining word.' }, { w: 'quickly', why: '"quickly" tells us how something is done.' },
  { w: 'sleeps', why: '"sleeps" is a doing word (a verb).' },
];
const WITH = ['with big round eyes', 'with a curly tail', 'with sparkly leaves', 'with tiny feet', 'with long ears'];

function nounPhrase({ tier, mode, used }) {
  const noun = pickFresh(NOUNS, used, (x) => x.n);
  const need = tier === 1 ? 1 : 2;
  const adjs = shuffle(ADJ).slice(0, tier === 1 ? 4 : 5);
  const bad = tier === 1 ? [] : shuffle(NOT_ADJ).slice(0, 2);
  const chosen = [];
  let ctxRef;
  let itemRef;
  let withPart = null;
  const picEl = h('div', { class: 'np-pic' }, h('span', { class: 'np-emoji' }, noun.pic));
  const phraseEl = h('div', { class: 'np-phrase' });
  const bank = h('div', { class: 'options wordbank' });
  const btns = [];

  function renderPhrase() {
    const slots = [];
    for (let i = 0; i < need; i++) slots.push(chosen[i] ? `<span class="hl-adj">${esc(chosen[i].w)}</span>` : '<span class="np-gap">?</span>');
    phraseEl.innerHTML = `the ${slots.join(need === 2 ? ', ' : ' ')} <b>${esc(noun.n)}</b>${withPart ? ` <span class="hl-sim">${esc(withPart)}</span>` : ''}`;
  }
  function phraseText() { return `the ${chosen.map((c) => c.w).join(', ')} ${noun.n}${withPart ? ' ' + withPart : ''}`; }

  function finishOrWith() {
    if (tier === 3 && !withPart) {
      ctxRef.doIt('Tap a "with" ending.');
      ctxRef.bubble('Ooh! Can you add even more detail? Pick a "with" ending.');
      ctxRef.say('Can you add even more detail? Pick a with ending.');
      bank.innerHTML = '';
      shuffle(WITH).slice(0, 3).forEach((w) => {
        const b = h('button', { class: 'opt' }, w);
        b.onclick = () => { withPart = w; sfx.pop(); picEl.classList.add('fx-with'); renderPhrase(); ctxRef.correct(`"${phraseText()}" – that paints a picture!`); };
        bank.append(b);
      });
      itemRef.model = () => bank.firstChild?.classList.add('glow');
      return;
    }
    ctxRef.correct(`"${phraseText()}" is an expanded noun phrase!`);
  }

  itemRef = {
    prompt: need === 1 ? `Pick a describing word for the ${noun.n}.` : `Pick two describing words for the ${noun.n}.`,
    say: need === 1 ? `Pick a describing word for the ${noun.n}.` : `Pick two describing words for the ${noun.n}.`,
    hint: 'Describing words (adjectives) tell us what something is like – its size, colour or how it looks.',
    doIt: need === 1 ? 'Tap a describing word.' : 'Tap two describing words.',
    moveIt: mode === 'do' ? 'Can you use your body to show the describing word you pick?' : null,
    mount(stage, ctx) {
      ctxRef = ctx;
      renderPhrase();
      const words = shuffle([...adjs.map((a) => ({ ...a, ok: true })), ...bad.map((b) => ({ ...b, ok: false }))]);
      words.forEach((wd) => {
        const b = h('button', { class: 'opt word' }, wd.w);
        b.onclick = () => {
          if (b.classList.contains('dim') || b.classList.contains('good') || ctx.done) return;
          ctx.say(wd.w);
          if (!wd.ok) { b.classList.add('dim'); ctx.miss(`${wd.why} We need a describing word.`); return; }
          b.classList.remove('glow');
          b.classList.add('good');
          sfx.pop();
          chosen.push(wd);
          picEl.classList.add(wd.fx);
          renderPhrase();
          if (chosen.length >= need) {
            btns.forEach((x) => { if (!x.classList.contains('good')) x.classList.add('dim'); });
            setTimeout(finishOrWith, 500);
          } else { ctx.bubble('Lovely! Pick one more describing word.'); ctx.doIt('Tap one more describing word.'); }
        };
        btns.push(b);
        b._wd = wd;
        bank.append(b);
      });
      stage.append(picEl, phraseEl, bank);
    },
    reduce() { const b = btns.find((x) => x._wd && !x._wd.ok && !x.classList.contains('dim')); b?.classList.add('dim'); },
    model() { btns.find((x) => x._wd?.ok && !x.classList.contains('good'))?.classList.add('glow'); },
  };
  return itemRef;
}

// ---------------------------------------------------------------- Simile Snow Globe
const SIM_COMPLETE = [
  { s: 'The dragon was as big as', a: ['a house', '🏠'], d: [['a mouse', '🐭'], ['a pea', '🫛']], pic: '🐉' },
  { s: 'The snow was as cold as', a: ['ice', '🧊'], d: [['toast', '🍞'], ['the sun', '☀️']], pic: '❄️' },
  { s: 'William was as quiet as', a: ['a mouse', '🐭'], d: [['a drum', '🥁'], ['a lion', '🦁']], pic: '👦' },
  { s: 'The owl was as green as', a: ['grass', '🌱'], d: [['snow', '❄️'], ['a tomato', '🍅']], pic: '🦉' },
  { s: 'The rabbit was as fast as', a: ['the wind', '💨'], d: [['a snail', '🐌'], ['a sleepy sloth', '🦥']], pic: '🐰' },
  { s: 'The elephant was as grey as', a: ['a rain cloud', '🌧️'], d: [['a carrot', '🥕'], ['a banana', '🍌']], pic: '🐘' },
  { s: 'The moon shone like', a: ['a silver coin', '🪙'], d: [['a muddy puddle', '🟫'], ['an old sock', '🧦']], pic: '🌕' },
  { s: 'My heart beat like', a: ['a drum', '🥁'], d: [['a pillow', '🛏️'], ['a feather', '🪶']], pic: '❤️' },
  { s: 'The leaves danced like', a: ['ballerinas', '🩰'], d: [['bricks', '🧱'], ['a sleeping cat', '😴']], pic: '🍂' },
];
const SIM_SPOT = [
  ['The owl was as round as a ball.', 'The owl was round.', 'The owl sat in the garden.'],
  ['The dragon roared like thunder.', 'The dragon roared.', 'The dragon was green.'],
  ['The cat was as soft as a cloud.', 'The cat was soft.', 'The cat had a long tail.'],
  ['The leaves fell like snowflakes.', 'The leaves fell down.', 'The leaves were brown.'],
  ['The gardener was as busy as a bee.', 'The gardener was busy.', 'The gardener had clippers.'],
];
const LIKE_AS = [
  { s: ['The tree was', 'tall as a giant.'], a: 'as' },
  { s: ["The owl's eyes glowed", 'lanterns.'], a: 'like' },
  { s: ['The rabbit hopped', 'a bouncy ball.'], a: 'like' },
  { s: ['The night was', 'dark as a cave.'], a: 'as' },
];

function simile({ tier, mode, used }) {
  const kind = tier === 1 ? 'complete' : tier === 2 ? pick(['complete', 'complete', 'spot']) : pick(['spot', 'likeas', 'complete']);
  if (kind === 'spot') {
    const set = pickFresh(SIM_SPOT, used, (x) => x[0]);
    return choiceItem({
      prompt: 'Which sentence has a simile?',
      say: `Which sentence has a simile? ${set.join(' ')}`,
      options: set.map((t, i) => ({ id: String(i), label: t })),
      layout: 'stack',
      speakOption: true,
      correct: ['0'],
      hint: 'Look for the words "like" or "as". A simile compares two things.',
      feedback: () => 'That sentence doesn\'t compare two things. Look for "like" or "as".',
      reveal: 'It compares two things!',
      onCorrect: (o, stage) => { const b = stage.querySelector('.opt.good .opt-label'); b.innerHTML = esc(set[0]).replace(/\b(like|as)\b/g, '<span class="hl-sim">$1</span>'); },
    });
  }
  if (kind === 'likeas') {
    const q = pickFresh(LIKE_AS, used, (x) => x.s[0]);
    return choiceItem({
      prompt: 'Which word finishes the simile?',
      say: `Which word finishes the simile? ${q.s[0]}, blank, ${q.s[1]}`,
      visual: h('div', { class: 'sentence-card' }, q.s[0] + ' ', h('span', { class: 'blank-word' }, '___'), ' ' + q.s[1]),
      options: [{ id: 'like', label: 'like' }, { id: 'as', label: 'as' }],
      layout: 'marks',
      correct: [q.a],
      hint: 'If you can see "as" later in the sentence, we need "as … as". Otherwise we use "like".',
      reveal: `"${q.s[0]} ${q.a} ${q.s[1]}"`,
      onCorrect: (o, stage) => { stage.querySelector('.blank-word').textContent = q.a; },
    });
  }
  const q = pickFresh(SIM_COMPLETE, used, (x) => x.s);
  const ds = q.d.slice(0, tier === 1 ? 1 : 2);
  return choiceItem({
    prompt: 'Which makes the best simile?',
    say: `Finish the simile. ${q.s}… ${[q.a, ...ds].map((x) => x[0]).join(', or ')}?`,
    visual: h('div', { class: 'simile-vis' }, h('span', { class: 'sim-pic' }, q.pic), h('span', { class: 'sim-eq' }, '🪞'), h('span', { class: 'sim-pic sim-target' }, '❔'),
      h('div', { class: 'sentence-card' }, q.s + ' ', h('span', { class: 'blank-word' }, '___'))),
    options: shuffle([q.a, ...ds]).map(([w, e]) => ({ id: w, label: w, emoji: e })),
    correct: [q.a[0]],
    speakOption: mode !== 'see',
    hint: 'A good simile compares two things that are alike in some way. Which one is most alike?',
    feedback: (o) => `Hmm, is it really like ${o.label}? Let's pick one that is more alike.`,
    reveal: `"${q.s} ${q.a[0]}."`,
    onCorrect: (o, stage) => { stage.querySelector('.sim-target').textContent = q.a[1]; stage.querySelector('.blank-word').textContent = q.a[0]; },
  });
}

// ---------------------------------------------------------------- Joining Bridge (conjunctions)
const CONJ = ['when', 'if', 'that', 'because'];
const CONJ_ITEMS = [
  { a: 'William smiled', b: 'he saw the owl', ok: ['when', 'because'], pic: '🦉' },
  { a: 'You will see the dragon', b: 'you look out of the window', ok: ['if', 'when'], pic: '🐉' },
  { a: 'William knew', b: 'something magical was happening', ok: ['that'], pic: '✨' },
  { a: 'William followed the old man', b: 'he wanted to know his secret', ok: ['because'], pic: '👴' },
  { a: 'I hope', b: 'the gardener comes back', ok: ['that'], pic: '🙏' },
  { a: 'The town was happy', b: 'the trees looked beautiful', ok: ['because', 'when'], pic: '😊' },
  { a: 'William felt sad', b: 'the leaves fell off the trees', ok: ['when', 'because'], pic: '🍂' },
  { a: 'You can help', b: 'you get up early', ok: ['if', 'when'], pic: '⏰' },
  { a: 'The gardener said', b: 'William could keep the clippers', ok: ['that'], pic: '✂️' },
  { a: 'Everyone cheered', b: 'they saw the elephant', ok: ['when', 'because'], pic: '🐘' },
];

function joiningBridge({ tier, mode, used }) {
  const q = pickFresh(CONJ_ITEMS, used, (x) => x.a);
  const right = pick(q.ok);
  const wrong = shuffle(CONJ.filter((c) => !q.ok.includes(c))).slice(0, tier);
  const opts = shuffle([right, ...wrong]);
  const gap = h('span', { class: 'bridge-gap' }, '?');
  return choiceItem({
    prompt: 'Which joining word glues these ideas together?',
    say: `Which joining word glues these ideas together? ${q.a}, blank, ${q.b}.`,
    visual: h('div', { class: 'bridge' },
      h('span', { class: 'pic-mid' }, q.pic),
      h('div', { class: 'bridge-row' }, h('span', { class: 'clause main' }, q.a), gap, h('span', { class: 'clause sub' }, q.b + '.'))),
    options: opts.map((c) => ({ id: c, label: c, cls: 'conj' })),
    layout: 'marks',
    correct: [right, ...q.ok.filter((c) => opts.includes(c))],
    speakOption: true,
    hint: 'Try reading the whole sentence with each joining word. Which one makes sense?',
    feedback: (o) => `"${q.a} ${o.id} ${q.b}" – hmm, does that make sense? Let's try another.`,
    reveal: undefined,
    onCorrect: (o, stage) => { gap.textContent = o.id; gap.classList.add('filled'); },
    onWrong: () => {},
    moveIt: mode === 'do' ? 'Hold your hands far apart, then clap them together when you join the sentence!' : null,
  });
}

// ---------------------------------------------------------------- Diary Builder
const OPENERS = ['Last night,', 'This morning,', 'When I woke up,', 'Today,'];
const FEELINGS = [['excited', '🤩'], ['amazed', '😲'], ['curious', '🤔'], ['nervous', '😬'], ['happy', '😊'], ['surprised', '😮']];
const REASONS = [
  ['I saw a leafy owl outside my window', '🦉'], ['the tree had turned into a giant cat', '🐱'],
  ['I heard snipping in the dark', '✂️'], ['the whole town came to look', '👨‍👩‍👧'],
  ['I found an old pair of clippers', '🔧'], ['a leafy dragon was in the park', '🐉'],
];
const ACTIONS = [['rubbed my eyes', '👀'], ['ran down the stairs', '🏃'], ['pressed my nose against the window', '🪟'], ['tiptoed outside', '🦶'], ['shouted to my friends', '📣']];
const SIMILES = [['My heart was beating like a drum.', '🥁'], ['I was as quiet as a mouse.', '🐭'], ['I was as excited as a puppy at the park.', '🐶'], ['My legs were wobbling like jelly.', '🍮']];

function diaryBuilder({ tier, mode, child }) {
  let ctxRef;
  let stageRef;
  let local = 0;
  const parts = { opener: null, verb: 'felt', feeling: null, join: 'because', reason: null, mark: '.', action: null, simile: null };
  const page = h('div', { class: 'diary-page' });
  const ask = h('div', { class: 'diary-ask' });
  const bank = h('div', { class: 'options wordbank' });
  const item = {
    prompt: 'Build your diary entry from the word bank.',
    say: 'Let\'s build a diary entry, as if we are William. Pick from the word bank.',
    hint: 'A diary uses "I", the past tense (what already happened) and says how I felt.',
    doIt: 'Tap a card from the word bank.',
    stageMisses: () => local,
    mount(stage, ctx) { ctxRef = ctx; stageRef = stage; stage.append(page, ask, bank); renderPage(); step(0); },
  };

  const steps = [
    () => choose('When did it happen?', OPENERS.map((o) => [o]), (v) => { parts.opener = v; }),
    () => (tier === 1 ? skip() : check('Diaries tell us what already happened. Which word fits?', ['felt', 'feel'], 'felt', 'A diary is about what already happened, so we use the past tense: "felt".', (v) => { parts.verb = v; })),
    () => choose('How did you feel?', FEELINGS, (v) => { parts.feeling = v; }),
    () => (tier === 1 ? skip() : choose('Pick a joining word.', [['because'], ['when']], (v) => { parts.join = v; })),
    () => choose('What happened?', REASONS, (v) => { parts.reason = v; }),
    () => (tier === 1 ? skip() : check('How should this sentence end?', ['.', '!', '?'], ['.', '!'], 'It tells us something (or shows a big feeling), so it needs a full stop or an exclamation mark.', (v) => { parts.mark = v; })),
    () => (tier === 1 ? skip() : choose('What did you do next? I…', ACTIONS, (v) => { parts.action = v; })),
    () => (tier === 3 ? choose('Add a simile to describe how you felt.', SIMILES, (v) => { parts.simile = v; }) : skip()),
    () => finish(),
  ];
  let si = 0;
  function step(i) { si = i; local = 0; steps[i](); }
  function skip() { step(si + 1); }

  function renderPage() {
    const s1 = `${parts.opener || '<span class="np-gap">…</span>'} I ${parts.verb} ${parts.feeling ? `<span class="hl-adj">${parts.feeling}</span>` : '<span class="np-gap">…</span>'} <span class="hl-conj">${parts.join}</span> ${parts.reason || '<span class="np-gap">…</span>'}${parts.reason ? parts.mark : ''}`;
    const s2 = parts.action ? ` I ${parts.action}.` : '';
    const s3 = parts.simile ? ` <span class="hl-sim">${parts.simile}</span>` : '';
    page.innerHTML = `<div class="diary-head">Dear Diary,</div><div class="diary-text">${s1}${s2}${s3}</div>`;
  }

  function choose(q, list, set) {
    ask.textContent = q;
    ctxRef.bubble(q);
    ctxRef.say(q);
    bank.innerHTML = '';
    item.model = () => bank.firstChild?.classList.add('glow');
    item.reduce = () => {};
    list.forEach(([w, e]) => {
      const b = h('button', { class: 'opt word' }, e ? h('span', { class: 'opt-emoji' }, e) : null, h('span', { class: 'opt-label' }, w));
      b.onclick = () => { ctxRef.say(w); sfx.pop(); set(w); renderPage(); step(si + 1); };
      bank.append(b);
    });
  }

  function check(q, opts, right, why, set) {
    const ok = Array.isArray(right) ? right : [right];
    ask.textContent = q;
    ctxRef.bubble(q);
    ctxRef.say(q);
    bank.innerHTML = '';
    const btns = {};
    opts.forEach((w) => {
      const b = h('button', { class: 'opt word' + (w.length === 1 ? ' markbtn' : '') }, w);
      b.onclick = () => {
        if (b.classList.contains('dim')) return;
        if (ok.includes(w)) { sfx.pop(); set(w); renderPage(); step(si + 1); } else { b.classList.add('dim'); local++; ctxRef.miss(why); }
      };
      btns[w] = b;
      bank.append(b);
    });
    item.hint = why;
    item.reduce = () => { const w = opts.find((x) => !ok.includes(x) && !btns[x].classList.contains('dim')); if (w) btns[w].classList.add('dim'); };
    item.model = () => btns[ok[0]].classList.add('glow');
  }

  function finish() {
    ask.textContent = '';
    bank.innerHTML = '';
    const text = page.querySelector('.diary-text').textContent;
    child.diary.push({ t: Date.now(), text });
    if (child.diary.length > 60) child.diary.shift();
    save();
    ctxRef.say('Dear Diary. ' + text);
    page.classList.add('done');
    ctxRef.correct('What a brilliant diary sentence! I have saved it in your diary.');
  }

  return item;
}

export const LITERACY = [
  {
    id: 'lit-sentence', subject: 'literacy', title: 'Sentence Builder', icon: '✏️', topiary: '🦉', toolkit: 'sentence',
    walt: 'build a sentence that starts with a capital letter and ends with a full stop',
    modes: ['see', 'hear', 'do'], scheme: SCHEME,
    nc: ['Y1/Y2 Writing (VGP): punctuate sentences using a capital letter and a full stop', 'Y2 Writing (VGP): use capital letters for names and the personal pronoun "I"'],
    make: sentenceBuilder,
  },
  {
    id: 'lit-punct', subject: 'literacy', title: 'End It!', icon: '❓', topiary: '🐱', toolkit: 'endmarks',
    walt: 'choose a full stop, question mark or exclamation mark to end a sentence',
    modes: ['see', 'hear', 'do'], scheme: SCHEME,
    nc: ['Y2 Writing (VGP): use full stops, question marks and exclamation marks to demarcate sentences', 'Y2 Writing (VGP): sentences with different forms – statement, question, exclamation'],
    make: endIt,
  },
  {
    id: 'lit-nounphrase', subject: 'literacy', title: 'Noun Phrase Painter', icon: '🎨', topiary: '🐰', toolkit: 'nounphrase',
    walt: 'use an expanded noun phrase to describe a noun',
    modes: ['see', 'do'], scheme: SCHEME,
    nc: ['Y2 Writing (VGP): expanded noun phrases to describe and specify', 'Y2 Writing (VGP): use commas to separate items in a list (adjectives)'],
    make: nounPhrase,
  },
  {
    id: 'lit-simile', subject: 'literacy', title: 'Simile Snow Globe', icon: '🪞', topiary: '🦜', toolkit: 'simile',
    walt: 'use a simile to compare one thing to another using "like" or "as"',
    modes: ['see', 'hear'], scheme: SCHEME,
    nc: ['Y2 Writing composition: write for different purposes, choosing vocabulary to interest the reader (Literacy Counts toolkit: similes)', 'Y2 Reading comprehension: discuss favourite words and phrases'],
    make: simile,
  },
  {
    id: 'lit-conj', subject: 'literacy', title: 'Joining Bridge', icon: '🧩', topiary: '🐘', toolkit: 'conjunction',
    walt: 'use when, if, that or because to join two ideas',
    modes: ['see', 'hear', 'do'], scheme: SCHEME,
    nc: ['Y2 Writing (VGP): subordination (using when, if, that, or because)'],
    make: joiningBridge,
  },
  {
    id: 'lit-diary', subject: 'literacy', title: 'Diary Builder', icon: '📔', topiary: '🐉', toolkit: 'diary',
    walt: 'write a diary sentence with a feeling and an action, using a word bank',
    modes: ['do'], scheme: SCHEME,
    nc: ['Y2 Writing composition: write narratives about personal experiences and those of others (real and fictional)', 'Y2 Writing (VGP): use the past tense correctly and consistently'],
    make: diaryBuilder,
  },
];
