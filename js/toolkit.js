// "Remember!" cards: a quick visual reminder of what each skill IS, shown before an activity
// and whenever a child asks for help. (Georgia: the children don't remember what similes,
// noun phrases or conjunctions are, so every activity re-teaches it visually first.)
import { h } from './util.js';

export const TOOLKIT = {
  sentence: { icon: '✏️', title: 'A sentence', text: 'A sentence starts with a capital letter and ends with a full stop. It makes sense on its own.', example: '<span class="hl-cap">T</span>he owl was green<span class="hl-mark">.</span>' },
  endmarks: { icon: '❓', title: 'Ending a sentence', text: 'A full stop ends a telling sentence. A question mark ends an asking sentence. An exclamation mark shows a big feeling.', example: '<b class="big-mark">.</b> 🙂 telling &nbsp; <b class="big-mark">?</b> 🤔 asking &nbsp; <b class="big-mark">!</b> 😲 wow' },
  nounphrase: { icon: '🎨', title: 'Expanded noun phrase', text: 'A noun is a naming word. Add describing words (adjectives) before it to paint a picture.', example: 'the owl ➜ the <span class="hl-adj">tall, leafy</span> owl' },
  simile: { icon: '🪞', title: 'A simile', text: 'A simile compares one thing to another thing using "like" or "as".', example: 'The dragon was <span class="hl-sim">as big as a house</span>.' },
  conjunction: { icon: '🧩', title: 'Joining words', text: 'Joining words (conjunctions) glue two ideas together into one sentence: when, if, that, because.', example: 'William smiled <span class="hl-conj">because</span> he saw the owl.' },
  diary: { icon: '📔', title: 'A diary', text: 'A diary tells what happened to me. Use "I", the past tense and say how I felt.', example: 'Last night, I <span class="hl-adj">felt</span> excited <span class="hl-conj">because</span> I saw an owl.' },
  sounds: { icon: '🔤', title: 'Special friends', text: 'Two or three letters can work together to make one sound.', example: 'n – <b class="hl-sound">igh</b> – t &nbsp;&nbsp; s – n – <b class="hl-sound">ow</b>' },
  blend: { icon: '🧩', title: 'Sound it out', text: 'Say each sound, then push the sounds together to read the word.', example: 'sh – ee – p ➜ <b>sheep</b>' },
  nonsense: { icon: '👾', title: 'Real or nonsense?', text: 'Some words are made up! Sound them out, then ask: is it a real word I know?', example: 'z – ay ➜ zay 👾 &nbsp; d – ay ➜ day ✅' },
  tensones: { icon: '🧱', title: 'Tens and ones', text: 'A ten is ten ones stuck together. 34 is 3 tens and 4 ones.', example: '<span class="ex-ten"></span><span class="ex-ten"></span><span class="ex-ten"></span> <span class="ex-one"></span><span class="ex-one"></span><span class="ex-one"></span><span class="ex-one"></span> = 34' },
  bonds: { icon: '🔟', title: 'Number bonds', text: 'Number bonds are two numbers that add together to make a whole, like 10.', example: '7 + 3 = 10 &nbsp; 4 + 6 = 10' },
  compare: { icon: '🐊', title: 'Comparing numbers', text: '< means less than. > means greater than. = means equal to. The open side faces the bigger number.', example: '12 <b>&lt;</b> 20 &nbsp; 35 <b>&gt;</b> 9 &nbsp; 7 <b>=</b> 7' },
  numberline: { icon: '🦘', title: 'Number line', text: 'To add, hop forwards. To subtract, hop backwards. Where you land is the answer.', example: '5 + 3: 5 ➜ 6 ➜ 7 ➜ <b>8</b>' },
  groups: { icon: '🎁', title: 'Equal groups', text: 'Equal groups have the same number in each group. We can count them in 2s, 5s or 10s.', example: '🎁🎁 &nbsp; 🎁🎁 &nbsp; 🎁🎁 ➜ 2, 4, <b>6</b>' },
  money: { icon: '🪙', title: 'Money', text: 'p means pence. Count the biggest coins first, then count on.', example: '10p + 5p + 2p = <b>17p</b>' },
  shapes: { icon: '🔺', title: '2-D shapes', text: 'Sides are the straight edges of a shape. Vertices are the corners.', example: 'A triangle has 3 sides and 3 vertices.' },
  plants: { icon: '🌱', title: 'Plants', text: 'Plants need water, light and the right temperature (warmth) to grow and stay healthy.', example: '💧 water &nbsp; ☀️ light &nbsp; 🌡️ warmth' },
  living: { icon: '🐾', title: 'Living things', text: 'Living things grow, move, breathe and need food. Some things were once alive. Some things were never alive.', example: '🐕 living &nbsp; 🍂 once alive &nbsp; 🪨 never alive' },
  materials: { icon: '🪵', title: 'Materials', text: 'Objects are made from materials such as wood, metal, plastic, glass and fabric.', example: '🥄 spoon ➜ metal &nbsp; 🪟 window ➜ glass' },
  animals: { icon: '🐣', title: 'Animals', text: 'Animals have babies (offspring) that grow into adults. Animals need water, food and air. They live in habitats that suit them.', example: '🐣 chick ➜ 🐔 hen' },
};

export function toolkitCard(id, cls = '') {
  const t = TOOLKIT[id];
  if (!t) return null;
  return h('div', { class: 'toolkit ' + cls },
    h('div', { class: 'tk-icon' }, t.icon),
    h('div', { class: 'tk-body' },
      h('div', { class: 'tk-title' }, 'Remember: ', t.title),
      h('div', { class: 'tk-text' }, t.text),
      h('div', { class: 'tk-example', html: t.example }),
    ),
  );
}

export const toolkitSay = (id) => (TOOLKIT[id] ? `${TOOLKIT[id].title}. ${TOOLKIT[id].text}` : '');
