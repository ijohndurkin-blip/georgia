// Science – Year 2 national curriculum (White Rose Science Year 2 units):
// Plants, Living things and their habitats, Animals including humans, Uses of everyday materials.
import { h, pick, pickFresh, shuffle } from '../util.js';
import { choiceItem, sortItem } from '../items.js';
import { sfx } from '../sfx.js';

const WRS = 'White Rose Science – Year 2';

// ---------------------------------------------------------------- Grow a Plant
const NEEDS = [{ w: 'water', e: '💧' }, { w: 'light', e: '☀️' }, { w: 'warmth', e: '🌡️' }];
const NOT_NEEDS = [{ w: 'crisps', e: '🥔' }, { w: 'a TV', e: '📺' }, { w: 'sweets', e: '🍬' }, { w: 'a phone', e: '📱' }, { w: 'a teddy', e: '🧸' }, { w: 'lemonade', e: '🥤' }];
const PLANT_STAGES = ['🟤', '🌱', '🌿', '🪴', '🌻'];

function growPlant({ tier, mode, used }) {
  if (tier === 3 && Math.random() < 0.5) {
    const qs = [
      { q: 'What does a seed grow into?', a: ['a plant', '🌱'], d: [['a rock', '🪨'], ['a cat', '🐱']] },
      { q: 'What does a bulb grow into?', a: ['a flower', '🌷'], d: [['a shoe', '👟'], ['a bird', '🐦']] },
      { q: 'What happens to a plant with no water?', a: ['it wilts and dies', '🥀'], d: [['it grows bigger', '🌳'], ['it turns into a tree', '🎄']] },
      { q: 'Where is the best place for a plant to grow?', a: ['a sunny windowsill', '🪟'], d: [['a dark cupboard', '🚪'], ['a freezer', '🧊']] },
    ];
    const q = pickFresh(qs, used, (x) => x.q);
    return choiceItem({
      prompt: q.q, say: q.q,
      visual: h('div', { class: 'pic-big' }, '🌱'),
      options: shuffle([q.a, ...q.d]).map(([w, e]) => ({ id: w, label: w, emoji: e })),
      correct: [q.a[0]], speakOption: true,
      hint: 'Plants need water, light and warmth to grow and stay healthy.',
      reveal: `Yes – ${q.a[0]}.`,
    });
  }
  const needs = tier === 1 ? NEEDS.slice(0, 2) : NEEDS;
  const nots = shuffle(NOT_NEEDS).slice(0, tier === 1 ? 2 : 3);
  const all = shuffle([...needs.map((n) => ({ ...n, ok: true })), ...nots.map((n) => ({ ...n, ok: false }))]);
  let given = 0;
  let ctxRef;
  let local = 0;
  const plant = h('div', { class: 'plant' }, h('span', { class: 'plant-pic' }, PLANT_STAGES[0]), h('div', { class: 'pot' }, '🪴'));
  const btns = [];
  return {
    prompt: `Give the seed what it needs to grow. Find ${needs.length} things!`,
    say: `Give the seed what it needs to grow. Find ${needs.length} things.`,
    hint: 'What does a plant drink? What does it need from the sun?',
    doIt: `Tap the ${needs.length} things a plant needs.`,
    stageMisses: () => local,
    moveIt: mode === 'do' ? 'Curl up small like a seed, then slowly grow up tall like a plant!' : null,
    mount(stage, ctx) {
      ctxRef = ctx;
      const row = h('div', { class: 'options' });
      all.forEach((it) => {
        const b = h('button', { class: 'opt' }, h('span', { class: 'opt-emoji' }, it.e), h('span', { class: 'opt-label' }, it.w));
        b._it = it;
        b.onclick = () => {
          if (ctx.done || b.classList.contains('dim') || b.classList.contains('good')) return;
          ctx.say(it.w);
          if (it.ok) {
            sfx.pop();
            b.classList.remove('glow');
            b.classList.add('good');
            given++;
            local = 0;
            plant.querySelector('.plant-pic').textContent = PLANT_STAGES[Math.min(4, Math.round((given / needs.length) * 4))];
            plant.classList.remove('grow'); void plant.offsetWidth; plant.classList.add('grow');
            if (given === needs.length) ctx.correct(`Plants need ${needs.map((n) => n.w).join(', ')}${tier === 1 ? ' (and warmth too)' : ''}.`);
            else { ctx.bubble('Look, it is growing! What else does it need?'); ctx.doIt(`Tap ${needs.length - given} more thing${needs.length - given > 1 ? 's' : ''} a plant needs.`); }
          } else {
            b.classList.add('dim');
            local++;
            ctx.miss(`Hmm, does a plant need ${it.w}? I don't think so!`);
          }
        };
        btns.push(b);
        row.append(b);
      });
      stage.append(plant, row);
    },
    reduce() { btns.find((b) => !b._it.ok && !b.classList.contains('dim'))?.classList.add('dim'); },
    model() { btns.find((b) => b._it.ok && !b.classList.contains('good'))?.classList.add('glow'); },
  };
}

// ---------------------------------------------------------------- Living or Not?
const LIVING = [
  { label: 'dog', emoji: '🐕', bin: 'living' }, { label: 'tree', emoji: '🌳', bin: 'living' }, { label: 'bird', emoji: '🐦', bin: 'living' },
  { label: 'child', emoji: '🧒', bin: 'living' }, { label: 'flower', emoji: '🌷', bin: 'living' }, { label: 'fish', emoji: '🐟', bin: 'living' },
  { label: 'rock', emoji: '🪨', bin: 'never' }, { label: 'teddy', emoji: '🧸', bin: 'never' }, { label: 'car', emoji: '🚗', bin: 'never' },
  { label: 'plastic cup', emoji: '🥤', bin: 'never' }, { label: 'snowman', emoji: '⛄', bin: 'never' }, { label: 'robot', emoji: '🤖', bin: 'never' },
  { label: 'fallen leaf', emoji: '🍂', bin: 'once' }, { label: 'log', emoji: '🪵', bin: 'once' }, { label: 'shell', emoji: '🐚', bin: 'once' },
  { label: 'feather', emoji: '🪶', bin: 'once' }, { label: 'wooden chair', emoji: '🪑', bin: 'once' },
];

function livingSort({ tier }) {
  const three = tier >= 2;
  const pool = LIVING.filter((x) => three || x.bin !== 'once');
  const bins = three ? ['living', 'once', 'never'] : ['living', 'never'];
  const n = tier === 1 ? 3 : 4;
  let things = shuffle(pool).slice(0, n);
  // make sure at least two different groups appear
  if (new Set(things.map((t) => t.bin)).size < 2) things = [...things.slice(0, n - 1), pool.find((x) => x.bin !== things[0].bin)];
  const names = { living: ['Living', '💚'], once: ['Once alive', '🍂'], never: ['Never alive', '🪨'] };
  return sortItem({
    prompt: three ? 'Is it living, once alive, or never alive?' : 'Is it living or never alive?',
    say: three ? 'Is it living, once alive, or never alive?' : 'Is it living, or never alive?',
    bins: bins.map((b) => ({ id: b, label: names[b][0], emoji: names[b][1] })),
    things,
    hint: () => (three ? 'Living things grow, breathe and need food. "Once alive" things used to be part of something living, like a leaf from a tree.' : 'Does it grow? Does it breathe? Does it need food?'),
    feedback: (t, bin) => (bin === 'living' ? `Does a ${t.label} breathe and grow? Let's think again.` : bin === 'never' && t.bin === 'once' ? `Was a ${t.label} ever part of something living?` : `Hmm, let's think about the ${t.label} again.`),
    reveal: 'Brilliant scientist sorting!',
  });
}

// ---------------------------------------------------------------- Material Detectives
const OBJECTS = [
  { o: 'spoon', e: '🥄', m: 'metal' }, { o: 'key', e: '🔑', m: 'metal' }, { o: 'bell', e: '🔔', m: 'metal' },
  { o: 'window', e: '🪟', m: 'glass' }, { o: 'drinking glass', e: '🥛', m: 'glass' },
  { o: 'chair', e: '🪑', m: 'wood' }, { o: 'pencil', e: '✏️', m: 'wood' }, { o: 'log', e: '🪵', m: 'wood' },
  { o: 'scarf', e: '🧣', m: 'fabric' }, { o: 'gloves', e: '🧤', m: 'fabric' }, { o: 'sock', e: '🧦', m: 'fabric' },
  { o: 'bucket', e: '🪣', m: 'plastic' }, { o: 'toothbrush', e: '🪥', m: 'plastic' },
  { o: 'book', e: '📕', m: 'paper' }, { o: 'newspaper', e: '📰', m: 'paper' },
];
const MAT_ICON = { metal: '🔩', glass: '🔍', wood: '🪵', fabric: '🧶', plastic: '🧴', paper: '📄' };
const SUITABILITY = [
  { q: 'Which material is best for a window? It needs to be see-through.', a: 'glass', d: ['wood', 'fabric'] },
  { q: 'Which material is best for a raincoat? It needs to be waterproof.', a: 'plastic', d: ['paper', 'glass'] },
  { q: 'Which material is best for a warm hat? It needs to be soft and bendy.', a: 'fabric', d: ['metal', 'glass'] },
  { q: 'Which material is best for a saucepan? It needs to be strong and not melt.', a: 'metal', d: ['paper', 'plastic'] },
];

function materials({ tier, mode, used }) {
  if (tier === 3 && Math.random() < 0.5) {
    const q = pickFresh(SUITABILITY, used, (x) => x.q);
    return choiceItem({
      prompt: q.q, say: q.q,
      options: shuffle([q.a, ...q.d]).map((m) => ({ id: m, label: m, emoji: MAT_ICON[m] })),
      correct: [q.a], speakOption: true,
      hint: 'Think about what the object needs to do. Which material can do that job?',
      feedback: (o) => `Would ${o.id} work well? Let's think about what it needs to do.`,
      reveal: `${q.a[0].toUpperCase() + q.a.slice(1)} is a good choice.`,
    });
  }
  const ob = pickFresh(OBJECTS, used, (x) => x.o);
  const others = shuffle(Object.keys(MAT_ICON).filter((m) => m !== ob.m)).slice(0, tier === 1 ? 1 : tier === 2 ? 2 : 3);
  return choiceItem({
    prompt: `What material is the ${ob.o} made from?`,
    say: `What material is the ${ob.o} made from?`,
    visual: h('div', { class: 'pic-big' }, ob.e),
    options: shuffle([ob.m, ...others]).map((m) => ({ id: m, label: m, emoji: MAT_ICON[m] })),
    correct: [ob.m],
    speakOption: mode === 'hear',
    hint: 'Is it hard or soft? Shiny or dull? See-through? Bendy?',
    reveal: `The ${ob.o} is made from ${ob.m}.`,
    moveIt: mode === 'do' ? 'Find something in the classroom made of the same material and touch it!' : null,
  });
}

// ---------------------------------------------------------------- Animal Families & Homes
const BABIES = [
  { adult: 'dog', e: '🐕', baby: 'puppy' }, { adult: 'cat', e: '🐈', baby: 'kitten' }, { adult: 'cow', e: '🐄', baby: 'calf' },
  { adult: 'sheep', e: '🐑', baby: 'lamb' }, { adult: 'hen', e: '🐔', baby: 'chick' }, { adult: 'frog', e: '🐸', baby: 'tadpole' },
  { adult: 'butterfly', e: '🦋', baby: 'caterpillar' }, { adult: 'horse', e: '🐎', baby: 'foal' },
];
const HABITATS = [
  { a: 'polar bear', e: '🐻‍❄️', h: 'the Arctic', he: '🧊' }, { a: 'camel', e: '🐫', h: 'the desert', he: '🏜️' },
  { a: 'fish', e: '🐠', h: 'the ocean', he: '🌊' }, { a: 'monkey', e: '🐒', h: 'the rainforest', he: '🌴' },
  { a: 'worm', e: '🪱', h: 'under the soil', he: '🟫' }, { a: 'owl', e: '🦉', h: 'the woodland', he: '🌳' },
  { a: 'penguin', e: '🐧', h: 'the Antarctic', he: '❄️' },
];
const NEEDS_Q = [
  { q: 'What do animals, including humans, need to survive?', a: ['water, food and air', '💧🍎💨'], d: [['toys and games', '🧸🎮'], ['a TV and a phone', '📺📱']] },
  { q: 'Why do we wash our hands?', a: ['to get rid of germs', '🧼'], d: [['to make them grow', '🌱'], ['to make them warm', '🔥']] },
  { q: 'Why is exercise good for us?', a: ['it keeps our bodies healthy', '🏃'], d: [['it makes us hungry for sweets', '🍬'], ['it makes us sleepy all day', '😴']] },
];

function animals({ tier, used }) {
  const kind = tier === 1 ? 'baby' : tier === 2 ? pick(['baby', 'habitat']) : pick(['habitat', 'needs', 'baby']);
  if (kind === 'needs') {
    const q = pickFresh(NEEDS_Q, used, (x) => x.q);
    return choiceItem({
      prompt: q.q, say: q.q,
      options: shuffle([q.a, ...q.d]).map(([w, e]) => ({ id: w, label: w, emoji: e })),
      correct: [q.a[0]], speakOption: true, layout: 'stack',
      hint: 'Think about what keeps our bodies alive and healthy.',
      reveal: `Yes – ${q.a[0]}.`,
    });
  }
  if (kind === 'habitat') {
    const q = pickFresh(HABITATS, used, (x) => x.a);
    const ds = shuffle(HABITATS.filter((x) => x.h !== q.h && !(/rctic/.test(q.h) && /rctic/.test(x.h)))).slice(0, tier);
    return choiceItem({
      prompt: `Where does the ${q.a} live?`, say: `Where does the ${q.a} live? Which habitat suits it?`,
      visual: h('div', { class: 'pic-big' }, q.e),
      options: shuffle([q, ...ds]).map((x) => ({ id: x.h, label: x.h, emoji: x.he })),
      correct: [q.h], speakOption: true,
      hint: `Think about what the ${q.a} needs. Does it like it hot, cold, wet or dry?`,
      reveal: `The ${q.a} lives in ${q.h}. It is suited to that habitat.`,
    });
  }
  const q = pickFresh(BABIES, used, (x) => x.adult);
  const ds = shuffle(BABIES.filter((x) => x.adult !== q.adult)).slice(0, tier === 1 ? 1 : 2);
  return choiceItem({
    prompt: `What is a baby ${q.adult} called?`, say: `What is a baby ${q.adult} called?`,
    visual: h('div', { class: 'pic-big' }, q.e),
    options: shuffle([q, ...ds]).map((x) => ({ id: x.baby, label: x.baby })),
    correct: [q.baby], speakOption: true,
    hint: 'Animals have babies (offspring) that grow into adults. Which baby grows into this animal?',
    reveal: `A baby ${q.adult} is called a ${q.baby}. It grows into a ${q.adult}.`,
  });
}

export const SCIENCE = [
  {
    id: 'sci-plants', subject: 'science', title: 'Grow a Plant', icon: '🌱', topiary: '🌻', toolkit: 'plants',
    walt: 'find out what plants need to grow and stay healthy', modes: ['see', 'do'], scheme: WRS + ': Plants',
    nc: ['Y2 Plants: find out and describe how plants need water, light and a suitable temperature to grow and stay healthy', 'Y2 Plants: observe and describe how seeds and bulbs grow into mature plants'],
    make: growPlant,
  },
  {
    id: 'sci-living', subject: 'science', title: 'Living or Not?', icon: '🐾', topiary: '🐰', toolkit: 'living',
    walt: 'sort things into living, once alive and never alive', modes: ['see'], scheme: WRS + ': Living things and their habitats',
    nc: ['Y2 Living things and their habitats: explore and compare the differences between things that are living, dead, and things that have never been alive'],
    make: livingSort,
  },
  {
    id: 'sci-materials', subject: 'science', title: 'Material Detectives', icon: '🔍', topiary: '🦉', toolkit: 'materials',
    walt: 'name the material an object is made from and say why it is a good choice', modes: ['see', 'hear', 'do'], scheme: WRS + ': Uses of everyday materials',
    nc: ['Y1 Materials: distinguish between an object and the material from which it is made', 'Y2 Uses of everyday materials: identify and compare the suitability of everyday materials for particular uses'],
    make: materials,
  },
  {
    id: 'sci-animals', subject: 'science', title: 'Animal Families & Homes', icon: '🐣', topiary: '🐘', toolkit: 'animals',
    walt: 'match animals to their babies and their habitats', modes: ['see', 'hear'], scheme: WRS + ': Animals including humans / Habitats',
    nc: ['Y2 Animals including humans: notice that animals have offspring which grow into adults', 'Y2 Animals including humans: describe the basic needs of animals for survival (water, food, air) and the importance of exercise and hygiene', 'Y2 Living things and their habitats: identify that most living things live in habitats to which they are suited'],
    make: animals,
  },
];
