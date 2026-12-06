// Phonics – organised by the Read Write Inc. sound sets the class uses
// (Set 1 special friends, Set 2, Set 3). Words are split into their sounds with "|".
import { h, pick, pickFresh, shuffle } from '../util.js';
import { choiceItem, orderItem, sortItem } from '../items.js';

const SCHEME = 'Read Write Inc. Phonics – Sets 1–3';

// key: sound label, set, words "seg|ments" with a picture, nonsense words
const SOUNDS = [
  { k: 'sh', set: 1, words: [['sh|i|p', '🚢'], ['f|i|sh', '🐟'], ['sh|o|p', '🛍️'], ['sh|e|ll', '🐚']], non: ['shom', 'shib', 'vush'] },
  { k: 'ch', set: 1, words: [['ch|i|p', '🍟'], ['ch|i|ck', '🐥'], ['ch|i|n', '🙂'], ['l|u|n|ch', '🥪']], non: ['chab', 'chiv', 'mich'] },
  { k: 'th', set: 1, words: [['b|a|th', '🛁'], ['m|o|th', '🦋'], ['th|i|n', '📏'], ['th|i|ck', '📚']], non: ['thog', 'thup', 'vith'] },
  { k: 'ng', set: 1, words: [['r|i|ng', '💍'], ['k|i|ng', '🤴'], ['w|i|ng', '🪽'], ['s|i|ng', '🎤']], non: ['vung', 'jang', 'zong'] },
  { k: 'nk', set: 1, words: [['p|i|nk', '🩷'], ['s|i|nk', '🚰'], ['w|i|nk', '😉'], ['b|a|nk', '🏦']], non: ['vunk', 'mank', 'jink'] },
  { k: 'ck', set: 1, words: [['d|u|ck', '🦆'], ['s|o|ck', '🧦'], ['c|l|o|ck', '🕰️'], ['r|o|ck', '🪨']], non: ['zeck', 'vock', 'jick'] },
  { k: 'ay', set: 2, words: [['d|ay', '☀️'], ['p|l|ay', '🎮'], ['h|ay', '🌾'], ['s|p|r|ay', '💦'], ['t|r|ay', '🍽️']], non: ['zay', 'vay', 'blay'] },
  { k: 'ee', set: 2, words: [['t|r|ee', '🌳'], ['b|ee', '🐝'], ['sh|ee|p', '🐑'], ['f|ee|t', '🦶'], ['g|r|ee|n', '🟩']], non: ['feep', 'jeeb', 'sheeg'] },
  { k: 'igh', set: 2, words: [['n|igh|t', '🌙'], ['l|igh|t', '💡'], ['b|r|igh|t', '✨'], ['f|r|igh|t', '😱'], ['h|igh', '⬆️']], non: ['zight', 'vigh', 'smight'] },
  { k: 'ow', set: 2, words: [['s|n|ow', '❄️'], ['b|l|ow', '🌬️'], ['s|l|ow', '🐌'], ['g|r|ow', '🌱'], ['g|l|ow', '🔆']], non: ['zow', 'vlow', 'jow'] },
  { k: 'oo', set: 2, words: [['m|oo|n', '🌕'], ['z|oo', '🦁'], ['s|p|oo|n', '🥄'], ['b|oo|k', '📖'], ['f|oo|t', '🦶']], non: ['zoob', 'hoon', 'floop'] },
  { k: 'ar', set: 2, words: [['s|t|ar', '⭐'], ['c|ar', '🚗'], ['sh|ar|k', '🦈'], ['p|ar|k', '🛝'], ['f|ar|m', '🚜']], non: ['zarp', 'garf', 'sharb'] },
  { k: 'or', set: 2, words: [['f|or|k', '🍴'], ['s|t|or|m', '⛈️'], ['c|or|n', '🌽'], ['s|p|or|t', '⚽'], ['sh|or|t', '📏']], non: ['jort', 'morb', 'vorg'] },
  { k: 'air', set: 2, words: [['h|air', '💇'], ['ch|air', '🪑'], ['f|air', '🎡'], ['s|t|air', '🪜']], non: ['zair', 'dair', 'plair'] },
  { k: 'ir', set: 2, words: [['b|ir|d', '🐦'], ['g|ir|l', '👧'], ['sh|ir|t', '👕'], ['f|ir|s|t', '🥇']], non: ['zird', 'firp', 'mirt'] },
  { k: 'ou', set: 2, words: [['c|l|ou|d', '☁️'], ['m|ou|th', '👄'], ['sh|ou|t', '📢'], ['r|ou|n|d', '⭕']], non: ['voud', 'foub', 'toup'] },
  { k: 'oy', set: 2, words: [['b|oy', '👦'], ['t|oy', '🧸'], ['j|oy', '😁']], non: ['zoy', 'floy', 'doy'] },
  { k: 'ea', set: 3, words: [['t|ea', '🍵'], ['s|ea', '🌊'], ['l|ea|f', '🍃'], ['d|r|ea|m', '💭'], ['b|ea|ch', '🏖️']], non: ['zeam', 'teap', 'jeat'] },
  { k: 'oi', set: 3, words: [['c|oi|n', '🪙'], ['s|oi|l', '🪴'], ['p|oi|n|t', '👉'], ['oi|l', '🛢️']], non: ['zoip', 'moit', 'boin'] },
  { k: 'a-e', set: 3, split: true, words: [['c|a|k|e', '🎂'], ['s|n|a|k|e', '🐍'], ['p|l|a|t|e', '🍽️'], ['g|a|t|e', '🚪']], non: ['zate', 'vake', 'jame'] },
  { k: 'i-e', set: 3, split: true, words: [['b|i|k|e', '🚲'], ['k|i|t|e', '🪁'], ['s|m|i|l|e', '😊'], ['f|i|v|e', '5️⃣']], non: ['zike', 'vime', 'pibe'] },
  { k: 'o-e', set: 3, split: true, words: [['h|o|m|e', '🏡'], ['b|o|n|e', '🦴'], ['r|o|s|e', '🌹'], ['n|o|s|e', '👃']], non: ['zope', 'vome', 'jome'] },
  { k: 'aw', set: 3, words: [['s|aw', '🪚'], ['p|aw', '🐾'], ['s|t|r|aw', '🥤'], ['y|aw|n', '🥱']], non: ['zawn', 'vawp', 'jawb'] },
  { k: 'ur', set: 3, words: [['t|ur|n', '↪️'], ['b|ur|n', '🔥'], ['ch|ur|ch', '⛪'], ['h|ur|t', '🤕']], non: ['zurb', 'vurt', 'murp'] },
  { k: 'ai', set: 3, words: [['r|ai|n', '🌧️'], ['s|n|ai|l', '🐌'], ['t|r|ai|n', '🚂'], ['p|ai|n|t', '🎨']], non: ['zaip', 'vaid', 'jaip'] },
  { k: 'oa', set: 3, words: [['b|oa|t', '⛵'], ['g|oa|t', '🐐'], ['c|oa|t', '🧥'], ['t|oa|s|t', '🍞'], ['r|oa|d', '🛣️']], non: ['zoat', 'voad', 'joam'] },
  { k: 'ew', set: 3, words: [['n|ew', '🆕'], ['f|l|ew', '🕊️'], ['s|t|ew', '🍲'], ['b|l|ew', '🌬️']], non: ['zew', 'vew', 'dewk'] },
  { k: 'ow ', set: 3, words: [['c|ow', '🐄'], ['ow|l', '🦉'], ['c|l|ow|n', '🤡'], ['c|r|ow|n', '👑'], ['t|ow|n', '🏘️']], non: ['zown', 'vowd', 'gowt'] },
  { k: 'ear', set: 3, words: [['ear', '👂'], ['b|ear|d', '🧔'], ['y|ear', '📅'], ['n|ear', '📍']], non: ['zear', 'vear', 'jear'] },
  { k: 'ire', set: 3, words: [['f|ire', '🔥'], ['t|ire|d', '😴'], ['w|ire', '🔌']], non: ['zire', 'bire', 'vire'] },
  { k: 'er', set: 3, words: [['w|i|n|t|er', '❄️'], ['s|i|s|t|er', '👧'], ['l|e|tt|er', '✉️'], ['b|u|tt|er', '🧈']], non: ['zemmer', 'vopper', 'jinter'] },
  { k: 'tion', set: 3, words: [['s|t|a|tion', '🚉'], ['p|o|tion', '🧪']], non: ['zotion', 'vation', 'jotion'] },
];

const label = (k) => k.trim();
const word = (seg) => seg.replace(/\|/g, '');

/** Sounds for this child: their RWI set, plus the set below at tier 1 (secure foundations). */
function soundPool(child, tier) {
  const set = child.profile.phonicsSet || 2;
  let pool = SOUNDS.filter((s) => s.set === set || (tier === 1 && s.set === set - 1));
  if (tier === 3 && set < 3) pool = SOUNDS.filter((s) => s.set === set || s.set === set + 1);
  return pool;
}

function soundSpotter({ tier, mode, child, used }) {
  const pool = soundPool(child, tier);
  const s = pickFresh(pool, used, (x) => x.k);
  const [seg, pic] = pick(s.words);
  const w = word(seg);
  const seen = new Set([label(s.k)]);
  const others = shuffle(SOUNDS.filter((x) => !w.includes(label(x.k).replace('-', '')) && !(x.split && s.split)))
    .filter((x) => (seen.has(label(x.k)) ? false : seen.add(label(x.k))))
    .slice(0, tier + 1);
  const opts = shuffle([s, ...others]);
  const segHtml = seg.split('|').map((g) => `<span class="gr">${g}</span>`).join('');
  return choiceItem({
    prompt: mode === 'hear' ? 'Listen. Which special friend can you hear?' : 'Which special friend is in this word?',
    say: `Which special friend is in the word ${w}?`,
    visual: h('div', { class: 'phon-vis' }, h('span', { class: 'pic-big' }, pic),
      mode === 'hear' ? h('div', { class: 'word-hidden' }, '👂 ' + '_ '.repeat(seg.split('|').length)) : h('div', { class: 'word-big' }, w)),
    options: opts.map((x) => ({ id: label(x.k), label: label(x.k), cls: 'sound' })),
    layout: 'marks',
    correct: [label(s.k)],
    hint: `Say the word slowly: ${w}. Listen for the sound in the middle or at the end.`,
    reveal: `"${w}" has the special friend "${label(s.k)}".`,
    onCorrect: (o, stage) => {
      const box = stage.querySelector('.word-big, .word-hidden');
      box.className = 'word-big';
      box.innerHTML = seg.split('|').map((g) => `<span class="gr ${g === label(s.k) || (s.split && s.k.includes(g)) ? 'hl-sound' : ''}">${g}</span>`).join('');
    },
    afterMount: (stage, ctx) => { if (mode !== 'hear') ctx.say(w); },
  });
}

function wordBuilder({ tier, mode, child, used }) {
  const pool = soundPool(child, tier).filter((s) => !s.split);
  const s = pickFresh(pool, used, (x) => x.k);
  const [seg, pic] = pick(s.words);
  const parts = seg.split('|');
  const w = word(seg);
  const extra = shuffle(['a', 'e', 'i', 'o', 'u', 's', 't', 'p', 'm', 'b', 'ee', 'ay', 'oo', 'ar', 'sh', 'ch'].filter((g) => !parts.includes(g))).slice(0, tier);
  return orderItem({
    prompt: mode === 'hear' ? 'Listen, then build the word with the sounds.' : 'Build the word with the sounds.',
    say: `Build the word ${w}.`,
    visual: h('div', { class: 'phon-vis' }, h('span', { class: 'pic-big' }, pic), mode === 'see' ? h('div', { class: 'word-ghost' }, w) : null),
    tiles: [...parts, ...extra],
    answers: [parts],
    cls: 'sounds',
    tileCls: (t) => (t.length > 1 ? 'friend' : ''),
    hint: `Say it slowly: ${parts.join(' – ')}. What sound comes first?`,
    reveal: `${parts.join(' – ')}… ${w}!`,
    moveIt: mode === 'do' ? 'Touch your head, shoulders, knees for each sound, then jump to say the whole word!' : null,
    afterMount: undefined,
  });
}

function realOrNonsense({ tier, child, used }) {
  const pool = soundPool(child, tier);
  const n = tier === 1 ? 3 : 4;
  const things = [];
  for (let i = 0; i < n; i++) {
    const s = pick(pool);
    const real = i % 2 === 0 ? Math.random() < 0.6 : Math.random() < 0.4;
    if (real) {
      const [seg, pic] = pick(s.words);
      things.push({ label: word(seg), bin: 'real' });
    } else {
      const non = pick(s.non);
      things.push({ label: non, bin: 'non' });
    }
  }
  if (!things.some((t) => t.bin === 'real')) { const s = pick(pool); const [seg] = pick(s.words); things[0] = { label: word(seg), bin: 'real' }; }
  if (!things.some((t) => t.bin === 'non')) { const s = pick(pool); things[1] = { label: pick(s.non), bin: 'non' }; }
  const uniq = [...new Map(things.map((t) => [t.label, t])).values()];
  return sortItem({
    prompt: 'Sound it out. Is it a real word or a nonsense word?',
    say: 'Sound it out. Is it a real word, or a nonsense word?',
    bins: [{ id: 'real', label: 'Real word', emoji: '✅' }, { id: 'non', label: 'Nonsense word', emoji: '👾' }],
    // nonsense words are never read aloud, so real words aren't either (that would give it away)
    things: uniq.map((t) => ({ ...t, emoji: '🔤', say: 'Here is the next word. Sound it out.' })),
    hint: (it) => 'Say each sound, then blend them together. Is it a word you know and could use in a sentence?',
    feedback: (t, bin) => (bin === 'real' ? 'Hmm, have you heard that word before? I think it might be made up!' : 'Let\'s sound it out again… I think that is a real word!'),
    nextMsg: 'Great sounding out! Here is the next one.',
    reveal: 'You read real words and nonsense words!',
  });
}

export const PHONICS = [
  {
    id: 'ph-spot', subject: 'phonics', title: 'Sound Spotter', icon: '🔍', topiary: '🐱', toolkit: 'sounds',
    walt: 'spot the special friends (two or three letters that make one sound) in words',
    modes: ['see', 'hear'], scheme: SCHEME,
    nc: ['Y1/Y2 Word reading: respond speedily with the correct sound to graphemes, including alternative sounds', 'Y2 Word reading: read accurately by blending sounds in words containing the graphemes taught'],
    make: soundSpotter,
  },
  {
    id: 'ph-build', subject: 'phonics', title: 'Word Builder', icon: '🧱', topiary: '🐰', toolkit: 'blend',
    walt: 'build words by putting the sounds in the right order',
    modes: ['see', 'hear', 'do'], scheme: SCHEME,
    nc: ['Y2 Spelling: segment spoken words into phonemes and represent these by graphemes', 'Y1 Spelling: spell words containing each of the 40+ phonemes taught'],
    make: wordBuilder,
  },
  {
    id: 'ph-real', subject: 'phonics', title: 'Real or Nonsense?', icon: '👾', topiary: '🦜', toolkit: 'nonsense',
    walt: 'read real words and nonsense words by blending the sounds',
    modes: ['see'], scheme: SCHEME,
    nc: ['Y1 Word reading: read accurately by blending sounds in unfamiliar words containing taught GPCs (phonics screening check style)', 'Y2 Word reading: continue to apply phonic knowledge as the route to decode words'],
    make: realOrNonsense,
  },
];
