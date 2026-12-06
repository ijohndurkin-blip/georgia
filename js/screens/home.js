// Child-facing screens: choose who is playing, feelings check-in, the garden hub,
// a zone's activities, "My Garden" progress and the diary.
import { h, pick, fmtDate } from '../util.js';
import { routes, go, session } from '../nav.js';
import { children, createChild, save, settings } from '../store.js';
import { sproutSVG, SHOP } from '../character.js';
import { applyLook, topbar, sproutEl, bubble, say, currentChild, overlay, closeOverlay, logoLink, sayBtn, zoneIcon } from '../ui.js';
import { ACTIVITIES, ZONES, zone, byId } from '../activities.js';
import { suggest, stageIcon, stage, rec } from '../adaptive.js';
import { runActivity } from '../engine.js';
import { theme } from '../theme.js';
import { sfx } from '../sfx.js';
import { dance } from '../character.js';

// ---------------------------------------------------------------- who is playing?
routes.pick = (app) => {
  session.childId = null;
  applyLook();
  const list = children();
  const head = h('div', { class: 'pick-head' },
    sproutEl(null, 'big wave'),
    h('div', {}, h('h1', { class: 'title' }, theme().title), h('p', { class: 'lead' }, list.length ? 'Who is playing today? Tap your Sprout!' : 'Hello! I am Sprout. Let\'s get started.')));
  app.append(logoLink('corner'), head);
  if (list.length) {
    app.append(h('div', { class: 'pick-grid' }, ...list.map((c) =>
      h('button', { class: 'pick-tile', style: { '--tile': c.colour }, onclick: () => startChild(c.id) },
        h('div', { class: 'pick-sprout', html: sproutSVG(c.wearing) }), h('span', { class: 'pick-name' }, c.nickname)))));
  } else {
    app.append(h('div', { class: 'card center welcome-card' },
      h('h2', {}, 'Welcome to the garden 🌱'),
      h('p', {}, 'A teacher sets up each child with a short questionnaire, so the games can fit how that child learns best.'),
      h('div', { class: 'row-center wrap' },
        h('button', { class: 'btn btn-primary huge', onclick: () => go('teacher', { tab: 'add' }) }, '🔒 Teacher set-up'),
        h('button', { class: 'btn btn-soft', onclick: () => { const c = createChild('Guest', '#8bc34a', {}); startChild(c.id); } }, '👀 Just have a look (guest)'))));
  }
  app.append(h('div', { class: 'footer-links' },
    h('button', { class: 'link', onclick: () => go('teacher') }, '🔒 Teacher area'),
    h('span', { class: 'muted tiny' }, 'No accounts. All data stays on this device. Sprout\'s voice is AI-generated.')));
  setTimeout(() => dance(app.querySelector('.sprout-wrap.wave'), 'dance-wiggle'), 400);
};

function startChild(id) {
  sfx.tap();
  session.childId = id;
  session.startedAt = Date.now();
  const c = currentChild();
  c.sessions++;
  c.lastSeen = Date.now();
  save();
  applyLook();
  go('checkin');
}

// ---------------------------------------------------------------- feelings check-in
routes.checkin = (app) => {
  const child = currentChild();
  if (!child) return go('pick');
  const FEEL = [
    { id: 'good', e: '😊', t: 'Happy and calm' },
    { id: 'tired', e: '😴', t: 'Tired' },
    { id: 'worried', e: '😟', t: 'Worried' },
    { id: 'wiggly', e: '🤪', t: 'Wiggly' },
    { id: 'cross', e: '😠', t: 'Cross' },
  ];
  const text = `Hello ${child.nickname}! How are you feeling right now?`;
  app.append(h('div', { class: 'checkin card center' },
    sproutEl(child, 'big'),
    h('h1', {}, text),
    h('div', { class: 'feel-grid' }, ...FEEL.map((f) => h('button', { class: 'feel', onclick: () => choose(f) }, h('span', { class: 'feel-e' }, f.e), h('span', {}, f.t)))),
    h('button', { class: 'link', onclick: () => go('hub') }, 'Skip')));
  say(text + ' Tap a face.');
  function choose(f) {
    sfx.tap();
    child.feelings.push({ t: Date.now(), f: f.id });
    if (child.feelings.length > 100) child.feelings.shift();
    save();
    if (f.id === 'good') { go('hub'); return; }
    const msg = { tired: 'Thank you for telling me. Shall we wake our bodies up with some silly moves first?', worried: 'Thank you for telling me. Shall we do some slow breathing together first?', wiggly: 'Thank you for telling me. Shall we get the wiggles out first?', cross: 'Thank you for telling me. It is OK to feel cross. Shall we do some calm breathing first?' }[f.id];
    overlay(h('div', { class: 'center' }, sproutEl(child, 'small'), h('p', { class: 'lead' }, msg),
      h('div', { class: 'row-center wrap' },
        h('button', { class: 'btn btn-primary huge cta', onclick: () => go('breaks', { back: 'hub' }) }, '🌬️ Yes, a brain break'),
        h('button', { class: 'btn btn-soft', onclick: () => { closeOverlay(); go('hub'); } }, 'No thanks, let\'s play'))));
    say(msg + ' Tap the green button for a brain break, or tap No thanks to play.');
  }
};

// ---------------------------------------------------------------- the garden hub
// Picture-first and low-reading: one clear suggestion, four learning areas, then a smaller row
// for breaks, the shop (with a coin goal) and My Garden (with today's plants). Everything can be heard.
routes.hub = (app) => {
  const child = currentChild();
  if (!child) return go('pick');
  applyLook();
  app.append(topbar(child, { home: false, title: theme().title }));
  const idea = suggest(child, ACTIVITIES);
  const iz = zone(idea.subject);
  const greet = pick(theme().hello) + (child.profile.choices ? ' You choose what we do!' : ' What shall we do?') + ` Tap the green Let's go button to play my idea, or tap a picture.`;

  // Sprout and the speech bubble
  const b = h('div', { class: 'bubble hub-bubble', 'aria-live': 'polite' }, h('span', {}, greet), sayBtn(greet, 'Hear Sprout again'));
  const sp = sproutEl(child, 'hub-sprout');
  const hint = child.tappedSprout ? null : h('span', { class: 'tap-hint', 'aria-hidden': 'true' }, '👆 Tap me!');
  const spBtn = h('button', { class: 'hub-sprout-btn', 'aria-label': 'Make Sprout dance' }, sp, hint);
  spBtn.addEventListener('click', () => {
    dance(sp);
    say(pick(['Wheee!', 'I love dancing!', 'Ha ha! That tickles!', 'Look at my moves!']), true);
    if (!child.tappedSprout) { child.tappedSprout = true; save(); hint?.remove(); }
  });

  // Sprout's idea: a picture and a few words; the full objective appears when the activity starts
  const ideaSay = `Sprout's idea: ${idea.kid}`;
  const ideaCard = h('div', { class: 'card idea', style: { '--z': iz.colour } },
    sayBtn(ideaSay, 'Hear Sprout\'s idea'),
    h('div', { class: 'idea-label' }, '💡 Sprout\'s idea'),
    h('div', { class: 'idea-main' },
      h('span', { class: 'idea-pic', 'aria-hidden': 'true' }, idea.icon),
      h('div', { class: 'idea-title' }, idea.kid)),
    h('button', { class: 'btn btn-primary idea-go', onclick: () => go('activity', { id: idea.id }) }, 'Let\'s go! ➜'));

  app.append(h('div', { class: 'hub-top' }, h('div', { class: 'hub-sprout-col' }, b, spBtn), ideaCard));

  // The four learning areas: big picture, one word
  app.append(h('div', { class: 'zone-grid' }, ...ZONES.map((z) => h('div', { class: 'zt-wrap' },
    h('button', { class: 'zone-tile', style: { '--z': z.colour }, onclick: () => go('zone', { subject: z.id }), 'aria-label': z.kid },
      zoneIcon(z, 'zt-icon'), h('span', { class: 'zt-name' }, z.kid)),
    sayBtn(z.hear, 'Hear what ' + z.kid + ' is')))));

  // Smaller row: break, shop (with a coin goal) and My Garden (with today's plants)
  const goal = coinGoal(child);
  const today = todaysPlants(child);
  const shopSay = goal.ready ? `Shop. You have enough coins for the ${goal.item.name}!` : goal.item ? `Shop. ${goal.need} more coins for the ${goal.item.name}.` : 'Shop. You have bought everything!';
  const gardenSay = today.length ? `My Garden. You have grown ${today.length} ${today.length === 1 ? 'plant' : 'plants'} today.` : 'My Garden. See what you have grown.';
  const fun = [
    { cls: 'fun-break', icon: '🌬️', name: 'Break', extra: h('span', { class: 'fun-sub' }, 'Breathe & move'), go: () => go('breaks', { back: 'hub' }), hear: 'Brain break. Breathe, move or relax.' },
    { cls: 'fun-shop', icon: '🛍️', name: 'Shop', extra: goalEl(goal), go: () => go('shop'), hear: shopSay },
    { cls: 'fun-garden', icon: '🌳', name: 'My Garden', extra: todayEl(today), go: () => go('garden'), hear: gardenSay },
  ];
  app.append(h('div', { class: 'fun-row' }, ...fun.map((f) => h('div', { class: 'zt-wrap' },
    h('button', { class: 'fun-tile ' + f.cls, onclick: f.go, 'aria-label': f.name },
      h('span', { class: 'fun-icon', 'aria-hidden': 'true' }, f.icon), h('span', { class: 'fun-text' }, h('span', { class: 'fun-name' }, f.name), f.extra)),
    sayBtn(f.hear, 'Hear what ' + f.name + ' is')))));

  app.append(h('div', { class: 'footer-links hub-foot' }, h('button', { class: 'link', onclick: () => go('pick') }, '👋 Change player')));
  say(greet);
};

/** The next thing to save up for: the cheapest item not yet owned (hats and extras first on a tie). */
export function coinGoal(child) {
  const order = { hat: 0, extra: 1, dance: 1, colour: 2, world: 3 };
  const unowned = SHOP.filter((it) => it.price > 0 && !child.owned.includes(it.id))
    .sort((a, b) => a.price - b.price || order[a.type] - order[b.type]);
  if (!unowned.length) return { item: null };
  const affordable = unowned.filter((it) => it.price <= child.coins);
  if (affordable.length) {
    // the most exciting thing they can buy now, preferring hats and extras
    const pickFrom = affordable.filter((it) => it.type === 'hat' || it.type === 'extra' || it.type === 'dance');
    const list = pickFrom.length ? pickFrom : affordable;
    return { item: list[list.length - 1], ready: true, need: 0 };
  }
  const item = unowned[0];
  return { item, ready: false, need: item.price - child.coins };
}

function itemPic(it) {
  return it.swatch ? h('span', { class: 'goal-swatch', style: { background: it.swatch } }) : h('span', { class: 'goal-pic' }, it.icon);
}

function goalEl(goal) {
  if (!goal.item) return h('span', { class: 'fun-sub' }, 'You have everything!');
  if (goal.ready) return h('span', { class: 'fun-sub goal ready' }, itemPic(goal.item), ' Ready to buy!');
  const pct = Math.round(100 * (goal.item.price - goal.need) / goal.item.price);
  return h('span', { class: 'fun-sub goal' }, itemPic(goal.item),
    h('span', { class: 'goal-bar', title: `${goal.need} more coins` }, h('i', { style: { width: `${pct}%` } })),
    h('span', { class: 'goal-need' }, `${goal.need} more 🪙`));
}

/** One plant for each different activity played today, showing how grown it is. */
export function todaysPlants(child) {
  const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
  const ids = [...new Set(child.log.filter((e) => e.t >= midnight.getTime()).map((e) => e.act))];
  return ids.map((id) => byId(id)).filter(Boolean).map((a) => ({ act: a, icon: stageIcon(child.mastery[a.id], a) }));
}

function todayEl(today) {
  if (!today.length) return h('span', { class: 'fun-sub' }, 'Grow something today!');
  const shown = today.slice(0, 5);
  return h('span', { class: 'fun-sub today' }, 'Today: ',
    ...shown.map((p) => h('span', { class: 'today-plant', title: p.act.kid }, p.icon)),
    today.length > shown.length ? h('span', { class: 'today-more' }, `+${today.length - shown.length}`) : null);
}

// ---------------------------------------------------------------- a zone
routes.zone = (app, { subject }) => {
  const child = currentChild();
  if (!child) return go('pick');
  const z = zone(subject);
  applyLook();
  app.append(topbar(child, { title: (z.kidIcon === '123' ? '🔢' : z.kidIcon) + ' ' + z.kid }));
  const acts = ACTIVITIES.filter((a) => a.subject === subject);
  const idea = suggest(child, acts);
  const intro = (child.profile.choices ? 'Which one do you fancy? You choose!' : 'Pick an activity.') + ' Tap a game to play it.';
  app.append(h('div', { class: 'zone-head' }, sproutEl(child, 'small'), bubble(intro)));
  app.append(h('div', { class: 'act-grid' }, ...acts.map((a) => {
    const r = child.mastery[a.id];
    return h('button', { class: 'act-tile' + (a.id === idea.id ? ' suggested' : ''), style: { '--z': z.colour }, onclick: () => go('activity', { id: a.id }) },
      a.id === idea.id ? h('span', { class: 'sugg-badge' }, '💡 Sprout\'s idea') : null,
      h('span', { class: 'at-icon' }, a.icon),
      h('span', { class: 'at-title' }, a.title),
      h('span', { class: 'at-walt' }, '🎯 ' + a.walt),
      h('span', { class: 'at-grow', title: 'How much this has grown' }, stageIcon(r, a), ' ', h('span', { class: 'tiny' }, ['Plant a seed!', 'Sprouting', 'Growing', 'Nearly there', 'Fully grown!'][stage(r)])));
  })));
  if (subject === 'literacy' && child.diary.length) {
    app.append(h('div', { class: 'row-center' }, h('button', { class: 'btn btn-soft', onclick: () => go('diary') }, '📔 Read my diary')));
  }
  say(intro);
};

// ---------------------------------------------------------------- play an activity
routes.activity = (app, { id }) => {
  const child = currentChild();
  if (!child) return go('pick');
  applyLook();
  runActivity(app, { act: byId(id), child });
};

// ---------------------------------------------------------------- My Garden (visual progress)
routes.garden = (app) => {
  const child = currentChild();
  if (!child) return go('pick');
  app.append(topbar(child, { title: '🌳 My Garden' }));
  const grown = ACTIVITIES.filter((a) => stage(child.mastery[a.id]) === 4).length;
  const planted = ACTIVITIES.filter((a) => stage(child.mastery[a.id]) > 0).length;
  const msg = planted === 0 ? 'Your garden is ready for planting! Every time you practise, your plants grow.' :
    `You have planted ${planted} plants and ${grown} have grown into magical topiary! Keep practising to grow them all.`;
  app.append(h('div', { class: 'zone-head' }, sproutEl(child, 'small'), bubble(msg)));
  for (const z of ZONES) {
    const acts = ACTIVITIES.filter((a) => a.subject === z.id);
    app.append(h('div', { class: 'card garden-row' },
      h('h3', {}, (z.kidIcon === '123' ? '🔢' : z.kidIcon) + ' ' + z.kid),
      h('div', { class: 'plots' }, ...acts.map((a) => {
        const r = child.mastery[a.id];
        const st = stage(r);
        return h('button', { class: 'plot st' + st, onclick: () => go('activity', { id: a.id }), title: a.walt },
          h('span', { class: 'plot-plant' }, stageIcon(r, a)),
          h('span', { class: 'plot-name' }, a.title),
          h('span', { class: 'plot-bar' }, h('i', { style: { width: `${Math.round(Math.min(1, (r?.m || 0)) * 100)}%` } })));
      }))));
  }
  say(msg);
};

// ---------------------------------------------------------------- diary
routes.diary = (app) => {
  const child = currentChild();
  if (!child) return go('pick');
  app.append(topbar(child, { title: '📔 My Diary' }));
  const list = [...child.diary].reverse();
  app.append(h('div', { class: 'diary-list' }, ...list.map((d) =>
    h('div', { class: 'diary-page done' }, h('div', { class: 'diary-date' }, fmtDate(d.t)), h('div', { class: 'diary-head' }, 'Dear Diary,'), h('div', { class: 'diary-text' }, d.text),
      h('button', { class: 'say-btn', onclick: () => say('Dear Diary. ' + d.text, true) }, '🔊')))));
  app.append(h('div', { class: 'row-center' }, h('button', { class: 'btn btn-primary', onclick: () => go('zone', { subject: 'literacy' }) }, '⬅ Back')));
};

export function boot() {
  applyLook();
  go('pick');
}

export { rec, settings, byId };
