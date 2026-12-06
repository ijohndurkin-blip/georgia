// Runs one activity: Learning objective ➜ short round of items ➜ celebration.
// No losing, no "wrong": each miss brings more help (hint ➜ fewer choices ➜ do it together),
// so every child finishes every item successfully.
import { h, pick } from './util.js';
import { go, session, onLeave } from './nav.js';
import { save } from './store.js';
import { speak, stopSpeech } from './speech.js';
import { sfx } from './sfx.js';
import { sproutEl, bubble, setBubble, coinPill, overlay, closeOverlay, coinBurst, refreshCoins, say } from './ui.js';
import { dance, cheer } from './character.js';
import { rec, chooseMode, recordItem, MODE_ICON, MODE_LABEL } from './adaptive.js';
import { toolkitCard, toolkitSay } from './toolkit.js';
import { theme } from './theme.js';
import { breakMenu } from './screens/breaks.js';

const PRAISE = ['Brilliant!', 'Fantastic work!', 'You got it!', 'Super thinking!', 'Wonderful!', 'Spot on!', 'Amazing!'];
const PERSIST = ['You kept trying and you did it!', 'Great effort – you worked it out!', 'That is what good learners do – keep going!', 'Well done for not giving up!'];
const GENTLE = ['Hmm, let\'s have another look.', 'Good try! Let\'s try a different one.', 'Ooh, tricky! Have another go.', 'Let\'s think about that one again.', 'Keep going – you are learning!'];

export const ITEMS_FOR_FOCUS = { short: 3, medium: 4, long: 5 };
const BREAK_EVERY = { short: 2, medium: 3, long: 4 };

export function runActivity(app, { act, child }) {
  const r = rec(child, act);
  const total = ITEMS_FOR_FOCUS[child.profile.focus] || 4;
  const used = new Set();
  const t0 = Date.now();
  const results = [];
  let idx = 0;
  let item;
  let misses = 0;
  let hints = 0;
  let mode = 'see';
  let done = false;
  let bubbleEl;
  let sproutWrap;
  let stage;
  let nextBtn;
  let leaves;
  let startTier = r.tier;
  r.plays++;

  onLeave(() => stopSpeech());
  intro();

  // ---------- intro: learning objective + remember card ----------
  function intro() {
    app.innerHTML = '';
    const sp = sproutEl(child, 'intro-sprout');
    const text = `We are learning to ${act.walt}.`;
    const card = h('div', { class: 'card intro' },
      h('div', { class: 'intro-top' }, h('span', { class: 'intro-icon' }, act.icon), h('h1', {}, act.title)),
      h('div', { class: 'walt big' }, h('span', { class: 'walt-tag' }, '🎯 We are learning to'), h('span', {}, act.walt)),
      act.toolkit ? toolkitCard(act.toolkit) : null,
      h('div', { class: 'intro-buttons' },
        h('button', { class: 'btn btn-primary huge', onclick: () => { sfx.tap(); startItems(); } }, "Let's have a go! ➜"),
        h('button', { class: 'btn btn-soft', onclick: () => go('zone', { subject: act.subject }) }, 'Pick something else'),
        h('button', { class: 'btn btn-soft', onclick: () => speak(text + ' ' + toolkitSay(act.toolkit)) }, '🔊 Read to me'),
      ),
    );
    app.append(h('div', { class: 'intro-wrap' }, sp, card));
    say(text + ' ' + toolkitSay(act.toolkit));
  }

  // ---------- the item screen ----------
  function startItems() {
    app.innerHTML = '';
    leaves = h('div', { class: 'leaves', 'aria-label': `Question ${idx + 1} of ${total}` });
    for (let i = 0; i < total; i++) leaves.append(h('span', { class: 'leaf' }, '🍃'));
    sproutWrap = sproutEl(child, 'act-sprout');
    bubbleEl = bubble('');
    stage = h('div', { class: 'stage card' });
    nextBtn = h('button', { class: 'btn btn-primary huge next-btn hidden', onclick: next }, 'Next ➜');
    const tools = h('div', { class: 'tools' },
      h('button', { class: 'btn btn-soft', onclick: () => say(spokenPrompt(), true) }, '🔊 Hear it'),
      h('button', { class: 'btn btn-help', onclick: askHelp }, '💡 Help me'),
      act.toolkit ? h('button', { class: 'btn btn-soft', onclick: showToolkit }, '📘 Remember') : null,
      h('button', { class: 'btn btn-break', onclick: () => takeBreak() }, '🌬️ Break'),
      h('button', { class: 'btn btn-soft', onclick: finishEarly }, '🏁 Finish'),
    );
    app.append(
      h('div', { class: 'act-head card' },
        h('div', { class: 'walt' }, h('span', { class: 'walt-tag' }, '🎯 We are learning to'), h('span', {}, act.walt)),
        h('div', { class: 'head-right' }, leaves, coinPill(child))),
      h('div', { class: 'act-body' },
        h('div', { class: 'act-side' }, bubbleEl, sproutWrap),
        h('div', { class: 'act-main' }, stage, nextBtn)),
      tools,
    );
    showItem();
  }

  function spokenPrompt() { return item ? (item.say || item.prompt) : ''; }

  function showItem() {
    misses = 0;
    hints = 0;
    done = false;
    nextBtn.classList.add('hidden');
    mode = chooseMode(child, act.modes);
    item = act.make({ tier: r.tier, mode, child, used, theme: theme() });
    item.mode = item.mode || mode;
    stage.innerHTML = '';
    stage.className = 'stage card mode-' + item.mode;
    [...leaves.children].forEach((l, i) => l.classList.toggle('on', i < idx));
    leaves.children[idx]?.classList.add('now');
    if (item.moveIt) stage.append(h('div', { class: 'move-it' }, '🤸 ', h('b', {}, 'Move it (if you like): '), item.moveIt));
    stage.append(h('div', { class: 'prompt' }, item.prompt,
      h('button', { class: 'say-btn', 'aria-label': 'Hear it', onclick: () => say(spokenPrompt(), true) }, '🔊')));
    if (item.mode === 'hear') stage.append(h('button', { class: 'listen-big', onclick: () => say(spokenPrompt(), true) }, '👂 Listen'));
    item.mount(stage, ctx);
    setBubble(bubbleEl, item.bubble || pick(['Let\'s see…', 'You can do it!', 'Have a look at this one.', 'Ooh, I like this one.', 'Take your time.']));
    say(spokenPrompt(), item.mode === 'hear');
  }

  const ctx = {
    get done() { return done; },
    say: (t) => say(t, true),
    bubble: (t) => setBubble(bubbleEl, t),
    correct(msg) {
      if (done) return;
      done = true;
      sfx.good();
      cheer(sproutWrap);
      const praise = misses === 0 ? pick(PRAISE) : pick(PERSIST);
      const text = msg ? `${praise} ${msg}` : praise;
      setBubble(bubbleEl, text);
      say(text);
      const res = recordItem(child, act, { misses, hints, mode: item.mode });
      results.push({ misses, hints, mode: item.mode });
      if (res.changed === 'up') setTimeout(() => setBubble(bubbleEl, text + ' 🌟 Ready for a challenge!'), 400);
      save();
      stage.classList.add('solved');
      nextBtn.textContent = idx + 1 >= total ? 'Finish 🎉' : 'Next ➜';
      nextBtn.classList.remove('hidden');
      setTimeout(() => nextBtn.focus?.(), 50);
    },
    miss(msg) {
      if (done) return;
      misses++;
      sfx.again();
      const lm = item.stageMisses ? item.stageMisses() : misses;
      let text = msg || pick(GENTLE);
      if (lm === 2) text += ' ' + hintText();
      if (lm === 3) { item.reduce?.(); text = (msg ? msg + ' ' : '') + 'I have taken one away to help.'; }
      if (lm >= 4) { item.model?.(); text = "Let's do it together. Tap the glowing one."; }
      setBubble(bubbleEl, text);
      say(text);
    },
  };

  function hintText() {
    const ht = typeof item.hint === 'function' ? item.hint(item) : item.hint;
    return ht || 'Have a careful look.';
  }

  function askHelp() {
    if (done || !item) return;
    hints++;
    let text = '💡 ' + hintText();
    if (hints === 2) { item.reduce?.(); text += ' I have taken one away to help.'; }
    if (hints >= 3) { item.model?.(); text = "Let's do it together. Tap the glowing one."; }
    setBubble(bubbleEl, text);
    say(text, true);
  }

  function showToolkit() {
    const card = toolkitCard(act.toolkit, 'in-overlay');
    overlay(h('div', {}, card, h('div', { class: 'row-center' },
      h('button', { class: 'btn btn-soft', onclick: () => say(toolkitSay(act.toolkit), true) }, '🔊 Read it'),
      h('button', { class: 'btn btn-primary', onclick: closeOverlay }, 'Back to it ➜'))));
    say(toolkitSay(act.toolkit));
  }

  function takeBreak(after) {
    stopSpeech();
    const holder = h('div', {});
    overlay(holder, { cls: 'break-overlay' });
    breakMenu(holder, child, () => {
      closeOverlay();
      if (after) after();
      setBubble(bubbleEl, 'Welcome back! Ready when you are.');
    });
  }

  function next() {
    sfx.tap();
    idx++;
    // feeling stuck? offer (never force) a breather
    const last = results[results.length - 1];
    const prev = results[results.length - 2];
    if (idx < total && last && (last.misses >= 4 || (last.misses >= 3 && prev && prev.misses >= 3))) {
      overlay(h('div', { class: 'center' },
        sproutEl(child, 'small'),
        h('h2', {}, 'That was a tricky one!'),
        h('p', {}, 'Shall we have a quick breather, or keep going? You choose.'),
        h('div', { class: 'row-center' },
          h('button', { class: 'btn btn-break', onclick: () => takeBreak(showItem) }, '🌬️ Breather'),
          h('button', { class: 'btn btn-primary', onclick: () => { closeOverlay(); showItem(); } }, 'Keep going ➜'))));
      say('That was a tricky one! Shall we have a quick breather, or keep going? You choose.');
      return;
    }
    if (idx >= total) finish();
    else showItem();
  }

  function finishEarly() {
    if (results.length === 0) { go('zone', { subject: act.subject }); return; }
    finish(true);
  }

  // ---------- the end of the round ----------
  function finish(early = false) {
    const n = results.length;
    const persisted = results.some((x) => x.misses >= 1);
    const coins = 5 + n * 3 + (persisted ? 3 : 0);
    child.coins += coins;
    child.sinceBreak++;
    child.msLearning += Date.now() - t0;
    child.log.push({
      t: Date.now(), act: act.id, subject: act.subject, items: n,
      tries: results.reduce((s, x) => s + x.misses + 1, 0), hints: results.reduce((s, x) => s + x.hints, 0),
      ms: Date.now() - t0, tierFrom: startTier, tierTo: r.tier, modes: results.map((x) => x.mode).join(''), early,
    });
    if (child.log.length > 400) child.log.splice(0, child.log.length - 400);
    save();
    refreshCoins(child);
    sfx.fanfare();

    const sp = sproutEl(child, 'big');
    const breakDue = child.sinceBreak >= (BREAK_EVERY[child.profile.focus] || 3);
    const msg = early ? 'Good stopping point! You did some brilliant learning.' : 'You finished! What a superstar!';
    const modeBits = results.map((x) => MODE_ICON[x.mode]).join(' ');
    overlay(h('div', { class: 'celebrate center' },
      sp,
      h('h2', {}, '🎉 ', msg),
      h('div', { class: 'walt' }, h('span', { class: 'walt-tag' }, '🎯 We learned to'), h('span', {}, act.walt)),
      h('div', { class: 'earned' }, `+${coins} `, h('span', {}, '🪙'), persisted ? h('div', { class: 'bonus' }, '⭐ Never-give-up bonus!') : null),
      h('div', { class: 'tiny muted', title: 'How the questions were shown' }, modeBits),
      breakDue ? h('p', { class: 'break-nudge' }, 'Your brain has worked hard. Fancy a brain break? (You choose!)') : null,
      h('div', { class: 'row-center wrap' },
        h('button', { class: 'btn ' + (breakDue ? 'btn-primary' : 'btn-break'), onclick: () => go('breaks', { back: 'hub' }) }, '🌬️ Brain break'),
        h('button', { class: 'btn btn-soft', onclick: () => go('activity', { id: act.id }) }, '🔁 Play again'),
        h('button', { class: breakDue ? 'btn btn-soft' : 'btn btn-primary', onclick: () => go('hub') }, '🏡 Back to the garden'),
      )), { cls: 'celebrate-overlay' });
    coinBurst(coins);
    setTimeout(() => dance(sp), 200);
    setTimeout(() => dance(sp), 2600);
    say(`${msg} You earned ${coins} coins.` + (breakDue ? ' Fancy a brain break? You choose.' : ''));
    session.lastAct = act.id;
  }
}

export { MODE_LABEL };
