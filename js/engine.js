// Runs one activity: Learning objective ➜ short round of items ➜ celebration.
// No losing, no "wrong": each miss brings more help (hint ➜ fewer choices ➜ do it together),
// so every child finishes every item successfully.
import { h, pick } from './util.js';
import { go, session, onLeave } from './nav.js';
import { save } from './store.js';
import { speak, stopSpeech, isSpeaking } from './speech.js';
import { sfx } from './sfx.js';
import { sproutEl, bubble, setBubble, coinPill, overlay, closeOverlay, coinBurst, refreshCoins, say, confetti } from './ui.js';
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
  let tools;
  let nextDock;
  let doEl;
  let doText = '';
  let reminders = 0;
  let idleT;
  let startTier = r.tier;
  r.plays++;

  onLeave(() => { clearIdle(); stopSpeech(); });
  intro();

  // ---------- "what do I tap now?" reminders ----------
  // Every screen has one obvious next step. If nothing happens for a while, Sprout gently
  // points at it again (never talking over itself, and only a couple of times).
  function clearIdle() { clearTimeout(idleT); }
  function idle(ms, fn) {
    clearIdle();
    idleT = setTimeout(() => { if (isSpeaking()) { idle(2500, fn); return; } fn(); }, ms);
  }
  function wiggle(el) {
    if (!el) return;
    el.classList.remove('wiggle-now');
    void el.offsetWidth;
    el.classList.add('wiggle-now');
  }

  // ---------- intro: learning objective + remember card ----------
  function intro() {
    app.innerHTML = '';
    const sp = sproutEl(child, 'intro-sprout');
    const text = `We are learning to ${act.walt}.`;
    const startCue = 'When you are ready, tap the big green button to start!';
    const goBtn = h('button', { class: 'btn btn-primary huge cta', onclick: () => { sfx.tap(); clearIdle(); startItems(); } }, "Let's have a go! ➜");
    const card = h('div', { class: 'card intro' },
      h('div', { class: 'intro-top' }, h('span', { class: 'intro-icon' }, act.icon), h('h1', {}, act.title)),
      h('div', { class: 'walt big' }, h('span', { class: 'walt-tag' }, '🎯 We are learning to'), h('span', {}, act.walt)),
      act.toolkit ? toolkitCard(act.toolkit) : null,
      h('div', { class: 'intro-buttons' },
        goBtn,
        h('div', { class: 'intro-small' },
          h('button', { class: 'btn btn-soft small', onclick: () => speak(text + ' ' + toolkitSay(act.toolkit) + ' ' + startCue) }, '🔊 Read to me'),
          h('button', { class: 'btn btn-soft small', onclick: () => go('zone', { subject: act.subject }) }, '↩ Pick something else')),
      ),
    );
    const wrap = h('div', { class: 'intro-wrap' }, sp, card);
    app.append(wrap);
    say(text + ' ' + toolkitSay(act.toolkit) + ' ' + startCue);
    const remind = () => { wiggle(goBtn); say('Tap the big green button to start!'); if (++reminders < 2) idle(20000, remind); };
    reminders = 0;
    idle(14000, remind);
    wrap.addEventListener('pointerdown', () => { if (reminders < 2) idle(20000, remind); });
  }

  // ---------- the item screen ----------
  function startItems() {
    app.innerHTML = '';
    leaves = h('div', { class: 'leaves', 'aria-label': `Question ${idx + 1} of ${total}` });
    for (let i = 0; i < total; i++) leaves.append(h('span', { class: 'leaf' }, '🍃'));
    sproutWrap = sproutEl(child, 'act-sprout');
    bubbleEl = bubble('');
    stage = h('div', { class: 'stage card' });
    // tapping a finished question points the child to Next rather than doing nothing
    stage.addEventListener('click', () => { if (done) { wiggle(nextBtn); say(nextCue(), true); } });
    nextBtn = h('button', { class: 'btn btn-primary huge next-btn', onclick: next }, 'Next ➜');
    nextDock = h('div', { class: 'next-dock', role: 'region', 'aria-label': 'Next' }, h('span', { class: 'next-hand', 'aria-hidden': 'true' }, '👉'), nextBtn);
    tools = h('div', { class: 'tools' },
      h('button', { class: 'btn btn-soft', onclick: () => say(spokenPrompt(), true) }, '🔊 Hear it'),
      h('button', { class: 'btn btn-help', onclick: askHelp }, '💡 Help me'),
      act.toolkit ? h('button', { class: 'btn btn-soft', onclick: showToolkit }, '📘 Remember') : null,
      h('button', { class: 'btn btn-break', onclick: () => takeBreak() }, '🌬️ Break'),
      h('button', { class: 'btn btn-soft', onclick: finishEarly }, '🚪 Stop playing'),
    );
    const screen = h('div', { class: 'act-screen' });
    screen.addEventListener('pointerdown', () => { if (!done && item) armItemReminder(); });
    app.append(screen);
    screen.append(
      h('div', { class: 'act-head card' },
        h('div', { class: 'walt' }, h('span', { class: 'walt-tag' }, '🎯 We are learning to'), h('span', {}, act.walt)),
        h('div', { class: 'head-right' }, leaves, coinPill(child))),
      h('div', { class: 'act-body' },
        h('div', { class: 'act-side' }, bubbleEl, sproutWrap),
        h('div', { class: 'act-main' }, stage)),
      tools,
      nextDock,
    );
    showItem();
  }

  function spokenPrompt() { return item ? (item.say || item.prompt) : ''; }
  const lastItem = () => idx + 1 >= total;
  const nextCue = () => (lastItem() ? 'Tap the big green Finish button to see your prize!' : 'Now tap the big green Next button!');

  /** Show (or change) the "👆 what to do" strip under the question. Items call ctx.doIt() for each new step. */
  function setDo(t) {
    doText = t || '';
    if (!doEl) return;
    doEl.lastChild.textContent = doText;
    doEl.classList.toggle('hidden', !doText);
    wiggle(doEl);
  }
  function armItemReminder() {
    if (reminders >= 2) return;
    idle(22000, () => {
      if (done || !doText) return;
      if (document.querySelector('#overlay.show')) { armItemReminder(); return; }
      reminders++;
      wiggle(doEl);
      stage.querySelectorAll('.glow').forEach(wiggle);
      setBubble(bubbleEl, '👆 ' + doText);
      say(doText);
      armItemReminder();
    });
  }

  function showItem() {
    misses = 0;
    hints = 0;
    done = false;
    reminders = 0;
    nextDock.classList.remove('show');
    tools.classList.remove('away');
    mode = chooseMode(child, act.modes);
    item = act.make({ tier: r.tier, mode, child, used, theme: theme() });
    item.mode = item.mode || mode;
    stage.innerHTML = '';
    stage.className = 'stage card mode-' + item.mode;
    [...leaves.children].forEach((l, i) => l.classList.toggle('on', i < idx));
    leaves.children[idx]?.classList.add('now');
    if (item.moveIt) stage.append(h('div', { class: 'move-it' }, '🤸 ', h('b', {}, 'Move it (if you like): '), item.moveIt));
    stage.append(h('div', { class: 'prompt' }, item.prompt,
      h('button', { class: 'say-btn', 'aria-label': 'Hear it', onclick: () => say(spokenPrompt() + ' ' + doText, true) }, '🔊')));
    doEl = h('div', { class: 'do-it' }, h('span', { class: 'do-hand', 'aria-hidden': 'true' }, '👆'), h('span', {}, ''));
    stage.append(doEl);
    setDo(item.doIt);
    if (item.mode === 'hear') stage.append(h('button', { class: 'listen-big', onclick: () => say(spokenPrompt(), true) }, '👂 Listen'));
    item.mount(stage, ctx);
    setBubble(bubbleEl, item.bubble || pick(['Let\'s see…', 'You can do it!', 'Have a look at this one.', 'Ooh, I like this one.', 'Take your time.']));
    // say the question, then exactly what to tap (unless the question already says it)
    const sp = spokenPrompt();
    say(/\btap\b/i.test(sp) || !doText ? sp : sp + ' ' + doText, item.mode === 'hear');
    armItemReminder();
  }

  const ctx = {
    get done() { return done; },
    say: (t) => say(t, true),
    bubble: (t) => setBubble(bubbleEl, t),
    doIt: (t) => setDo(t),
    correct(msg) {
      if (done) return;
      done = true;
      sfx.good();
      cheer(sproutWrap);
      confetti(lastItem() ? 36 : 18);
      const praise = misses === 0 ? pick(PRAISE) : pick(PERSIST);
      const res = recordItem(child, act, { misses, hints, mode: item.mode });
      results.push({ misses, hints, mode: item.mode });
      save();
      const text = (msg ? `${praise} ${msg}` : praise) + (res.changed === 'up' ? ' 🌟 Ready for a challenge!' : '');
      setBubble(bubbleEl, text);
      bubbleEl.append(h('div', { class: 'bubble-cue' }, lastItem() ? '➜ Tap Finish 🎉' : '➜ Tap Next'));
      say(text + ' ' + nextCue());
      // lock the finished question, put away the tools, and bring up one big obvious button
      stage.classList.add('solved');
      tools.classList.add('away');
      nextBtn.textContent = lastItem() ? 'Finish 🎉' : 'Next ➜';
      nextDock.classList.add('show');
      setTimeout(() => nextBtn.focus?.({ preventScroll: true }), 50);
      reminders = 0;
      const remind = () => {
        if (!done || nextBtn.isConnected === false) return;
        if (document.querySelector('#overlay.show')) { idle(5000, remind); return; }
        wiggle(nextBtn);
        say(nextCue());
        if (++reminders < 2) idle(15000, remind);
      };
      idle(9000, remind);
    },
    miss(msg) {
      if (done) return;
      misses++;
      sfx.again();
      const lm = item.stageMisses ? item.stageMisses() : misses;
      let text = msg || pick(GENTLE);
      if (lm === 2) text += ' ' + hintText();
      if (lm === 3) { item.reduce?.(); text = (msg ? msg + ' ' : '') + (item.reduceMsg || 'I have taken one away to help.'); }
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
    if (hints === 2) { item.reduce?.(); text += ' ' + (item.reduceMsg || 'I have taken one away to help.'); }
    if (hints >= 3) { item.model?.(); text = "Let's do it together. Tap the glowing one."; }
    setBubble(bubbleEl, text);
    say(text, true);
  }

  function showToolkit() {
    const card = toolkitCard(act.toolkit, 'in-overlay');
    overlay(h('div', {}, card, h('div', { class: 'row-center' },
      h('button', { class: 'btn btn-soft', onclick: () => say(toolkitSay(act.toolkit), true) }, '🔊 Read it'),
      h('button', { class: 'btn btn-primary huge cta', onclick: closeOverlay }, 'Back to it ➜'))));
    say(toolkitSay(act.toolkit) + ' Tap the green button to go back.');
  }

  function takeBreak(after) {
    stopSpeech();
    const holder = h('div', {});
    overlay(holder, { cls: 'break-overlay' });
    breakMenu(holder, child, () => {
      closeOverlay();
      if (after) { after(); return; }
      const back = done ? 'Welcome back! ' + nextCue() : 'Welcome back! ' + (doText || 'Ready when you are.');
      setBubble(bubbleEl, back);
      say(back);
    });
  }

  function next() {
    if (!done) return;
    clearIdle();
    sfx.tap();
    nextDock.classList.remove('show');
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
          h('button', { class: 'btn btn-primary huge cta', onclick: () => { closeOverlay(); showItem(); } }, 'Keep going ➜'),
          h('button', { class: 'btn btn-break', onclick: () => takeBreak(showItem) }, '🌬️ Breather'))));
      say('That was a tricky one! Tap the green button to keep going, or tap Breather for a little rest. You choose.');
      return;
    }
    if (idx >= total) finish();
    else showItem();
  }

  function finishEarly() {
    clearIdle();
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
    const mainBtn = breakDue
      ? h('button', { class: 'btn btn-primary huge cta', onclick: () => go('breaks', { back: 'hub' }) }, '🌬️ Brain break ➜')
      : h('button', { class: 'btn btn-primary huge cta', onclick: () => go('hub') }, '🏡 Back to the garden ➜');
    overlay(h('div', { class: 'celebrate center' },
      sp,
      h('h2', {}, '🎉 ', msg),
      h('div', { class: 'walt' }, h('span', { class: 'walt-tag' }, '🎯 We learned to'), h('span', {}, act.walt)),
      h('div', { class: 'earned' }, `+${coins} `, h('span', {}, '🪙'), persisted ? h('div', { class: 'bonus' }, '⭐ Never-give-up bonus!') : null),
      h('div', { class: 'tiny muted', title: 'How the questions were shown' }, modeBits),
      breakDue ? h('p', { class: 'break-nudge' }, 'Your brain has worked hard. Time for a brain break!') : null,
      // one big obvious button (what most children want next), the other choices smaller underneath
      mainBtn,
      h('div', { class: 'row-center wrap end-small' },
        breakDue ? h('button', { class: 'btn btn-soft', onclick: () => go('hub') }, '🏡 Back to the garden')
          : h('button', { class: 'btn btn-break', onclick: () => go('breaks', { back: 'hub' }) }, '🌬️ Brain break'),
        h('button', { class: 'btn btn-soft', onclick: () => go('activity', { id: act.id }) }, '🔁 Play again'),
      )), { cls: 'celebrate-overlay' });
    coinBurst(coins);
    confetti(70);
    setTimeout(() => dance(sp), 200);
    setTimeout(() => dance(sp), 2700);
    setTimeout(() => dance(sp), 5200);
    const endCue = breakDue ? 'Tap the big green button for a brain break.' : 'Tap the big green button to go back to your garden.';
    say(`${msg} You earned ${coins} coins. ${endCue}`);
    reminders = 0;
    const remind = () => { wiggle(mainBtn); say(endCue); if (++reminders < 2) idle(18000, remind); };
    idle(12000, remind);
    session.lastAct = act.id;
  }
}

export { MODE_LABEL };
