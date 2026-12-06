// Child-facing screens: choose who is playing, feelings check-in, the garden hub,
// a zone's activities, "My Garden" progress and the diary.
import { h, pick, fmtDate } from '../util.js';
import { routes, go, session } from '../nav.js';
import { children, createChild, save, settings } from '../store.js';
import { sproutSVG } from '../character.js';
import { applyLook, topbar, sproutEl, bubble, say, currentChild, overlay, closeOverlay, logoLink } from '../ui.js';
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
  say(text);
  function choose(f) {
    sfx.tap();
    child.feelings.push({ t: Date.now(), f: f.id });
    if (child.feelings.length > 100) child.feelings.shift();
    save();
    if (f.id === 'good') { go('hub'); return; }
    const msg = { tired: 'Thank you for telling me. Shall we wake our bodies up with some silly moves first?', worried: 'Thank you for telling me. Shall we do some slow breathing together first?', wiggly: 'Thank you for telling me. Shall we get the wiggles out first?', cross: 'Thank you for telling me. It is OK to feel cross. Shall we do some calm breathing first?' }[f.id];
    overlay(h('div', { class: 'center' }, sproutEl(child, 'small'), h('p', { class: 'lead' }, msg),
      h('div', { class: 'row-center wrap' },
        h('button', { class: 'btn btn-break', onclick: () => go('breaks', { back: 'hub' }) }, '🌬️ Yes, a brain break'),
        h('button', { class: 'btn btn-soft', onclick: () => { closeOverlay(); go('hub'); } }, 'No thanks, let\'s play'))));
    say(msg);
  }
};

// ---------------------------------------------------------------- the garden hub
routes.hub = (app) => {
  const child = currentChild();
  if (!child) return go('pick');
  applyLook();
  app.append(topbar(child, { home: false, title: theme().title }));
  const idea = suggest(child, ACTIVITIES);
  const choicey = child.profile.choices;
  const greet = pick(theme().hello) + (choicey ? ' What do you fancy doing? You choose!' : ' What shall we do?');
  const b = bubble(greet, 'hub-bubble');
  const sp = sproutEl(child, 'hub-sprout');
  sp.addEventListener('click', () => { dance(sp); say(pick(['Wheee!', 'I love dancing!', 'Ha ha! That tickles!', 'Look at my moves!']), true); });
  app.append(h('div', { class: 'hub-top' }, h('div', { class: 'hub-sprout-col' }, b, sp),
    h('div', { class: 'card idea' },
      h('div', { class: 'idea-label' }, '💡 Sprout\'s idea'),
      h('div', { class: 'idea-title' }, idea.icon + ' ' + idea.title),
      h('div', { class: 'idea-walt' }, '🎯 ' + idea.walt),
      h('button', { class: 'btn btn-primary', onclick: () => go('activity', { id: idea.id }) }, 'Try Sprout\'s idea ➜'))));
  app.append(h('div', { class: 'zone-grid' },
    ...ZONES.map((z) => h('button', { class: 'zone-tile', style: { '--z': z.colour }, onclick: () => go('zone', { subject: z.id }) },
      h('span', { class: 'zt-icon' }, z.icon), h('span', { class: 'zt-name' }, z.name), h('span', { class: 'zt-sub' }, z.sub))),
    h('button', { class: 'zone-tile', style: { '--z': '#7b6cf6' }, onclick: () => go('breaks', { back: 'hub' }) }, h('span', { class: 'zt-icon' }, '🌬️'), h('span', { class: 'zt-name' }, 'Brain Break'), h('span', { class: 'zt-sub' }, 'Breathe, move, relax')),
    h('button', { class: 'zone-tile', style: { '--z': '#f4a261' }, onclick: () => go('shop') }, h('span', { class: 'zt-icon' }, '🛍️'), h('span', { class: 'zt-name' }, "Sprout's Shop"), h('span', { class: 'zt-sub' }, 'Hats, colours & worlds')),
    h('button', { class: 'zone-tile', style: { '--z': '#52b788' }, onclick: () => go('garden') }, h('span', { class: 'zt-icon' }, '🌳'), h('span', { class: 'zt-name' }, 'My Garden'), h('span', { class: 'zt-sub' }, 'See what you have grown')),
  ));
  app.append(h('div', { class: 'footer-links' }, h('button', { class: 'link', onclick: () => go('pick') }, '👋 Change player')));
  say(greet);
};

// ---------------------------------------------------------------- a zone
routes.zone = (app, { subject }) => {
  const child = currentChild();
  if (!child) return go('pick');
  const z = zone(subject);
  applyLook();
  app.append(topbar(child, { title: z.icon + ' ' + z.name }));
  const acts = ACTIVITIES.filter((a) => a.subject === subject);
  const idea = suggest(child, acts);
  const intro = child.profile.choices ? 'Which one do you fancy? You choose!' : 'Pick an activity.';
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
      h('h3', {}, z.icon + ' ' + z.name),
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
