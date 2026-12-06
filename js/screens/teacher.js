// Teacher area (PIN protected): child profile questionnaire, progress dashboard,
// curriculum map (for Ofsted evidence) and privacy / data controls.
import { h, fmtDate, fmtMins, esc } from '../util.js';
import { routes, go, session } from '../nav.js';
import { children, getChild, createChild, updateProfile, deleteChild, settings, setSetting, exportData, wipeAll, save, DEFAULT_PROFILE } from '../store.js';
import { sproutSVG } from '../character.js';
import { applyLook, overlay, closeOverlay, logoLink } from '../ui.js';
import { ACTIVITIES, ZONES } from '../activities.js';
import { rec, stage, STAGE_NAME, TIER_LABEL, MODE_LABEL, MODE_ICON, bestMode, stageIcon } from '../adaptive.js';
import { THEME_LIST, INTERESTS } from '../theme.js';
import { speak, resetVoice } from '../speech.js';

const COLOURS = ['#ff7a59', '#ffbe0b', '#8bc34a', '#2a9d8f', '#3a86ff', '#8338ec', '#ff5d8f', '#6d6875'];

// ---------------------------------------------------------------- PIN gate
function pinGate(app, onOk) {
  const s = settings();
  const creating = !s.pin;
  let entry = '';
  let first = null;
  const dots = h('div', { class: 'pin-dots' });
  const msg = h('p', { class: 'lead' }, creating ? 'Create a 4-digit teacher PIN. This keeps children out of the teacher area.' : 'Enter your teacher PIN.');
  const draw = () => { dots.innerHTML = ''; for (let i = 0; i < 4; i++) dots.append(h('span', { class: i < entry.length ? 'on' : '' })); };
  const press = (k) => {
    if (k === '⌫') entry = entry.slice(0, -1);
    else if (entry.length < 4) entry += k;
    draw();
    if (entry.length === 4) setTimeout(done, 150);
  };
  function done() {
    if (creating) {
      if (!first) { first = entry; entry = ''; msg.textContent = 'Type the same PIN again to confirm.'; draw(); return; }
      if (first !== entry) { first = null; entry = ''; msg.textContent = 'Those did not match. Let\'s start again: create a 4-digit PIN.'; draw(); return; }
      setSetting('pin', entry);
      session.teacher = true;
      onOk();
      return;
    }
    if (entry === s.pin) { session.teacher = true; onOk(); return; }
    entry = '';
    msg.textContent = 'That PIN did not match. Try again.';
    draw();
  }
  draw();
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
  app.append(h('div', { class: 'card center pin-card' },
    logoLink('mid'),
    h('h1', {}, '🔒 Teacher area'), msg, dots,
    h('div', { class: 'keypad' }, ...keys.map((k) => (k ? h('button', { class: 'key', onclick: () => press(k) }, k) : h('span')))),
    h('div', { class: 'row-center wrap' },
      h('button', { class: 'btn btn-soft', onclick: () => go('pick') }, '⬅ Back to children'),
      !creating ? h('button', { class: 'link', onclick: forgot }, 'Forgotten PIN?') : null)));
}

function forgot() {
  const input = h('input', { class: 'input', placeholder: 'Type RESET' });
  overlay(h('div', {},
    h('h2', {}, 'Forgotten PIN'),
    h('p', {}, 'For privacy, the PIN cannot be recovered. You can wipe all data on this device and start again. This deletes every child profile and all progress.'),
    input,
    h('div', { class: 'row-center' },
      h('button', { class: 'btn btn-soft', onclick: closeOverlay }, 'Cancel'),
      h('button', { class: 'btn btn-danger', onclick: () => { if (input.value.trim().toUpperCase() === 'RESET') { wipeAll(); closeOverlay(); go('pick'); } } }, 'Wipe everything'))));
}

function shell(app, tab, render) {
  if (!session.teacher) { pinGate(app, () => go('teacher', { tab })); return; }
  document.body.className = 'teacher-mode';
  const TABS = [
    { id: 'class', name: '👩‍🏫 My class' },
    { id: 'add', name: '➕ Add a child' },
    { id: 'curriculum', name: '📚 Curriculum map' },
    { id: 'settings', name: '⚙️ Settings & privacy' },
  ];
  app.append(h('header', { class: 'teacher-bar' },
    h('div', { class: 'tb-brand' }, logoLink('small'), 'Teacher area'),
    h('nav', { class: 'tabs' }, ...TABS.map((t) => h('button', { class: 'tab' + (t.id === tab ? ' on' : ''), onclick: () => go('teacher', { tab: t.id }) }, t.name))),
    h('button', { class: 'btn btn-soft small', onclick: () => { session.teacher = false; go('pick'); } }, '🔒 Lock & exit')));
  const body = h('div', { class: 'teacher-body' });
  app.append(body);
  render(body);
}

routes.teacher = (app, { tab = 'class' } = {}) => {
  shell(app, tab, (body) => {
    ({ class: classView, add: (b) => profileForm(b, null), curriculum: curriculumView, settings: settingsView })[tab](body);
  });
};
routes.teacherChild = (app, { id }) => shell(app, 'class', (b) => childReport(b, id));
routes.teacherEdit = (app, { id }) => shell(app, 'class', (b) => profileForm(b, id));

// ---------------------------------------------------------------- class overview
function avgM(child, subject) {
  const acts = ACTIVITIES.filter((a) => a.subject === subject);
  const rs = acts.map((a) => child.mastery[a.id]).filter((r) => r && r.n);
  if (!rs.length) return null;
  return rs.reduce((s, r) => s + r.m, 0) / rs.length;
}

function bar(v) {
  if (v == null) return h('span', { class: 'muted tiny' }, 'not started');
  const pct = Math.round(v * 100);
  const cls = v < 0.4 ? 'low' : v < 0.6 ? 'mid' : v < 0.8 ? 'good' : 'great';
  return h('div', { class: 'mbar ' + cls, title: pct + '%' }, h('i', { style: { width: pct + '%' } }), h('span', {}, STAGE_NAME[stage({ n: 1, m: v })]));
}

function classView(body) {
  const list = children();
  body.append(h('div', { class: 'row-between' }, h('h2', {}, 'My class'),
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-soft small', onclick: exportCSV, disabled: !list.length }, '⬇ Export progress (CSV)'),
      h('button', { class: 'btn btn-primary small', onclick: () => go('teacher', { tab: 'add' }) }, '➕ Add a child'))));
  if (!list.length) {
    body.append(h('div', { class: 'card' }, h('p', {}, 'No children yet. Tap "Add a child" to fill in a short profile questionnaire. It takes about a minute.')));
    return;
  }
  const t = h('table', { class: 'ttable' });
  t.append(h('tr', {}, h('th', {}, 'Child'), ...ZONES.map((z) => h('th', {}, z.icon + ' ' + z.name)), h('th', {}, 'Time'), h('th', {}, 'Learns best with'), h('th', {}, 'Last seen'), h('th', {})));
  for (const c of list) {
    const bm = bestMode(c);
    const flags = needsFlags(c);
    t.append(h('tr', {},
      h('td', {}, h('div', { class: 'tchild' }, h('span', { class: 'tmini', html: sproutSVG(c.wearing) }), h('b', {}, c.nickname), flags.length ? h('span', { class: 'flag', title: flags.join('\n') }, '⚑') : null)),
      ...ZONES.map((z) => h('td', {}, bar(avgM(c, z.id)))),
      h('td', {}, fmtMins(c.msLearning)),
      h('td', {}, bm ? `${MODE_ICON[bm]} ${MODE_LABEL[bm]}` : h('span', { class: 'muted tiny' }, 'still finding out')),
      h('td', { class: 'tiny' }, fmtDate(c.lastSeen)),
      h('td', {}, h('button', { class: 'btn btn-soft small', onclick: () => go('teacherChild', { id: c.id }) }, 'View ➜'))));
  }
  body.append(h('div', { class: 'card scroll-x' }, t));
  body.append(h('p', { class: 'muted tiny' }, '⚑ = something worth a look (e.g. needing lots of tries in an area, or several "worried/cross" check-ins). Hover or open the child for details.'));
}

function needsFlags(c) {
  const f = [];
  for (const a of ACTIVITIES) {
    const r = c.mastery[a.id];
    if (r && r.n >= 6 && r.m < 0.35) f.push(`Finding "${a.title}" tricky`);
  }
  const recent = c.feelings.slice(-6).filter((x) => ['worried', 'cross'].includes(x.f)).length;
  if (recent >= 3) f.push('Several worried/cross check-ins recently');
  return f;
}

// ---------------------------------------------------------------- child report
function childReport(body, id) {
  const c = getChild(id);
  if (!c) { go('teacher'); return; }
  const bm = bestMode(c);
  const items = Object.values(c.mastery).reduce((s, r) => s + r.n, 0);
  const tries = Object.values(c.mastery).reduce((s, r) => s + r.tries, 0);
  const firsts = Object.values(c.mastery).reduce((s, r) => s + r.first, 0);
  const hints = Object.values(c.mastery).reduce((s, r) => s + r.hints, 0);

  body.append(h('div', { class: 'row-between' },
    h('div', { class: 'row' }, h('span', { class: 'tmini big', html: sproutSVG(c.wearing) }), h('h2', {}, c.nickname)),
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-soft small', onclick: () => go('teacher') }, '⬅ Class'),
      h('button', { class: 'btn btn-soft small', onclick: () => go('teacherEdit', { id }) }, '✏️ Edit profile'),
      h('button', { class: 'btn btn-danger small', onclick: () => confirmDelete(c) }, '🗑 Delete'))));

  body.append(h('div', { class: 'stat-row' },
    stat('Sessions', c.sessions), stat('Time learning', fmtMins(c.msLearning)), stat('Questions completed', items),
    stat('Right first time', items ? Math.round((firsts / items) * 100) + '%' : '–'), stat('Average tries', items ? (tries / items).toFixed(1) : '–'),
    stat('Help asked for', hints), stat('Brain breaks', c.breaks), stat('Coins', c.coins)));

  // learning style
  const modeRows = ['see', 'hear', 'do'].map((m) => {
    const s = c.modes[m];
    const v = s && s.n ? s.score / s.n : null;
    return h('div', { class: 'mode-row' }, h('span', { class: 'mode-name' }, `${MODE_ICON[m]} ${MODE_LABEL[m]}`), v == null ? h('span', { class: 'muted tiny' }, 'not tried yet') : bar(v), h('span', { class: 'tiny muted' }, s ? `${s.n} questions` : ''));
  });
  body.append(h('div', { class: 'card' },
    h('h3', {}, '🧠 How they learn best'),
    h('p', {}, bm ? `So far ${c.nickname} does best when questions are shown with ${MODE_LABEL[bm].toLowerCase()}. The game now leans towards this, while still trying the others now and then.` : 'The game is still finding out. Each question is shown with pictures, listening or hands-on building, and success in each is tracked.'),
    ...modeRows));

  // recommendations
  const recs = [];
  const done = ACTIVITIES.filter((a) => c.mastery[a.id]?.n);
  const strong = done.filter((a) => c.mastery[a.id].m >= 0.8);
  const weak = done.filter((a) => c.mastery[a.id].n >= 3 && c.mastery[a.id].m < 0.45);
  const untouched = ACTIVITIES.filter((a) => !c.mastery[a.id]?.n);
  if (strong.length) recs.push(`✅ Secure: ${strong.map((a) => a.title).join(', ')}.`);
  if (weak.length) recs.push(`🔁 Needs more practice (consider adult support or a hands-on lesson): ${weak.map((a) => a.title).join(', ')}.`);
  if (untouched.length) recs.push(`🌱 Not tried yet: ${untouched.slice(0, 6).map((a) => a.title).join(', ')}${untouched.length > 6 ? '…' : ''}.`);
  const nf = needsFlags(c);
  nf.forEach((f) => recs.push('⚑ ' + f));
  body.append(h('div', { class: 'card' }, h('h3', {}, '📝 Next steps'), recs.length ? h('ul', {}, ...recs.map((r) => h('li', {}, r))) : h('p', { class: 'muted' }, 'Nothing yet – next steps appear once the child has played a few activities.')));

  // per objective
  for (const z of ZONES) {
    const acts = ACTIVITIES.filter((a) => a.subject === z.id);
    const t = h('table', { class: 'ttable' });
    t.append(h('tr', {}, h('th', {}, 'Learning objective'), h('th', {}, 'Progress'), h('th', {}, 'Working at'), h('th', {}, 'Questions'), h('th', {}, '1st try'), h('th', {}, 'Avg tries'), h('th', {}, 'Last')));
    for (const a of acts) {
      const r = c.mastery[a.id];
      t.append(h('tr', {},
        h('td', {}, h('b', {}, a.title), h('div', { class: 'tiny muted' }, 'WALT: ' + a.walt)),
        h('td', {}, r?.n ? bar(r.m) : h('span', { class: 'muted tiny' }, 'not started')),
        h('td', { class: 'tiny' }, r ? TIER_LABEL[r.tier] : TIER_LABEL[c.profile.levels[a.subject] || 2]),
        h('td', {}, r?.n || 0),
        h('td', {}, r?.n ? Math.round((r.first / r.n) * 100) + '%' : '–'),
        h('td', {}, r?.n ? (r.tries / r.n).toFixed(1) : '–'),
        h('td', { class: 'tiny' }, r?.last ? fmtDate(r.last) : '–')));
    }
    body.append(h('div', { class: 'card scroll-x' }, h('h3', {}, z.icon + ' ' + z.name), t));
  }

  // wellbeing
  const FE = { good: '😊', tired: '😴', worried: '😟', wiggly: '🤪', cross: '😠' };
  body.append(h('div', { class: 'card' }, h('h3', {}, '💛 Check-ins (most recent last)'),
    c.feelings.length ? h('div', { class: 'feel-strip' }, ...c.feelings.slice(-20).map((f) => h('span', { title: fmtDate(f.t) }, FE[f.f]))) : h('p', { class: 'muted' }, 'No check-ins yet.')));

  // diary
  body.append(h('div', { class: 'card' }, h('h3', {}, '📔 Diary sentences they built'),
    c.diary.length ? h('ul', {}, ...[...c.diary].reverse().slice(0, 10).map((d) => h('li', {}, h('span', { class: 'tiny muted' }, fmtDate(d.t) + ' – '), d.text))) : h('p', { class: 'muted' }, 'None yet.')));

  // recent log
  const log = [...c.log].reverse().slice(0, 20);
  const lt = h('table', { class: 'ttable' });
  lt.append(h('tr', {}, h('th', {}, 'When'), h('th', {}, 'Activity'), h('th', {}, 'Questions'), h('th', {}, 'Tries'), h('th', {}, 'Help'), h('th', {}, 'Level'), h('th', {}, 'Shown as'), h('th', {}, 'Time')));
  for (const l of log) {
    const a = ACTIVITIES.find((x) => x.id === l.act);
    lt.append(h('tr', {}, h('td', { class: 'tiny' }, fmtDate(l.t)), h('td', {}, a?.title || l.act), h('td', {}, l.items), h('td', {}, l.tries), h('td', {}, l.hints),
      h('td', { class: 'tiny' }, l.tierFrom === l.tierTo ? TIER_LABEL[l.tierTo] : `${TIER_LABEL[l.tierFrom]} → ${TIER_LABEL[l.tierTo]}`),
      h('td', {}, [...(l.modes || '')].join('') ? (l.modes.match(/see|hear|do/g) || []).map((m) => MODE_ICON[m]).join('') : ''), h('td', { class: 'tiny' }, fmtMins(l.ms))));
  }
  body.append(h('div', { class: 'card scroll-x' }, h('h3', {}, '🕒 Recent activity'), log.length ? lt : h('p', { class: 'muted' }, 'No activity yet.')));
}

const stat = (label, v) => h('div', { class: 'stat card' }, h('div', { class: 'stat-v' }, v), h('div', { class: 'stat-l' }, label));

function confirmDelete(c) {
  overlay(h('div', {},
    h('h2', {}, `Delete ${esc(c.nickname)}?`),
    h('p', {}, 'This permanently removes this child\'s profile and all their progress from this device.'),
    h('div', { class: 'row-center' },
      h('button', { class: 'btn btn-soft', onclick: closeOverlay }, 'Cancel'),
      h('button', { class: 'btn btn-danger', onclick: () => { deleteChild(c.id); closeOverlay(); go('teacher'); } }, 'Delete'))));
}

// ---------------------------------------------------------------- the questionnaire
function profileForm(body, id) {
  const c = id ? getChild(id) : null;
  const p = JSON.parse(JSON.stringify(c ? c.profile : DEFAULT_PROFILE));
  let colour = c?.colour || COLOURS[Math.floor(Math.random() * COLOURS.length)];
  const nick = h('input', { class: 'input', maxlength: '16', placeholder: 'e.g. "Sam", "J.B." or "Star"', value: c?.nickname || '' });

  const radio = (key, opts, getter = () => p[key], setter = (v) => { p[key] = v; }) => {
    const row = h('div', { class: 'chips' });
    const draw = () => {
      row.innerHTML = '';
      opts.forEach(([v, label]) => row.append(h('button', { type: 'button', class: 'chip' + (getter() === v ? ' on' : ''), onclick: () => { setter(v); draw(); } }, label)));
    };
    draw();
    return row;
  };
  const multi = (key, opts) => {
    const row = h('div', { class: 'chips' });
    const draw = () => {
      row.innerHTML = '';
      opts.forEach(([v, label]) => row.append(h('button', { type: 'button', class: 'chip' + (p[key].includes(v) ? ' on' : ''), onclick: () => { p[key] = p[key].includes(v) ? p[key].filter((x) => x !== v) : [...p[key], v]; draw(); } }, label)));
    };
    draw();
    return row;
  };
  const level = (subj) => radio(null, [[1, 'Year 1'], [2, 'Year 2'], [3, 'Year 3']], () => p.levels[subj], (v) => { p.levels[subj] = v; });
  const colourRow = h('div', { class: 'chips' });
  const drawColours = () => { colourRow.innerHTML = ''; COLOURS.forEach((col) => colourRow.append(h('button', { type: 'button', class: 'swatch-btn' + (col === colour ? ' on' : ''), style: { background: col }, 'aria-label': 'colour', onclick: () => { colour = col; drawColours(); } }))); };
  drawColours();

  const q = (n, title, help, control) => h('div', { class: 'q' }, h('div', { class: 'q-title' }, h('span', { class: 'q-n' }, n), title), help ? h('div', { class: 'q-help' }, help) : null, control);
  const msg = h('div', { class: 'form-msg' });

  body.append(h('div', { class: 'card form' },
    h('h2', {}, c ? `Edit ${c.nickname}'s profile` : 'New child profile'),
    h('p', { class: 'privacy-note' }, '🔐 Privacy by design: please use a first name, nickname or initials only. We do not ask for surnames, dates of birth or diagnoses – just how the child learns best. Everything stays on this device.'),
    q(1, 'Nickname or initials', 'This is what the child taps on to start.', nick),
    q(2, 'Tile colour', null, colourRow),
    q(3, 'Working level – Literacy', 'Where they are working now (not their year group). The game adapts from here.', level('literacy')),
    q(4, 'Working level – Maths', null, level('maths')),
    q(5, 'Working level – Science', null, level('science')),
    q(6, 'Read Write Inc. phonics set', 'Which set of sounds are they working on?', radio('phonicsSet', [[1, 'Set 1 (special friends: sh, ch, th…)'], [2, 'Set 2 (ay, ee, igh…)'], [3, 'Set 3 (ea, oi, a-e…)']])),
    q(7, 'How long can they usually focus on one task?', 'Sets the number of questions per round and how often a brain break is offered.', radio('focus', [['short', 'A few minutes (3 questions)'], ['medium', 'About 5 minutes (4 questions)'], ['long', '10 minutes + (5 questions)']])),
    q(8, 'Do direct instructions sometimes lead to refusal or shutting down?', 'If yes, Sprout uses invitational, choice-led language ("Which one do you fancy?") and always offers choices.', radio('choices', [[true, 'Yes – keep it low-demand'], [false, 'No']])),
    q(9, 'Are they sensitive to sound or busy screens?', 'If yes: calmer screen, no falling snow, quieter sounds.', radio('calm', [[true, 'Yes – calm mode'], [false, 'No']])),
    q(10, 'Should every question be read aloud automatically?', 'A "Hear it" button is always available either way.', radio('readAloud', [[true, 'Yes'], [false, 'No – only when they tap']])),
    q(11, 'Would bigger buttons help (fine motor)?', null, radio('bigButtons', [[true, 'Yes'], [false, 'No']])),
    q(12, 'What helps them calm or regulate?', 'These breaks are offered first.', multi('calming', [['breathe', '🌬️ Breathing'], ['move', '🤸 Movement'], ['quiet', '☁️ Quiet time']])),
    q(13, 'What are they interested in?', 'Used for the pictures in some maths questions.', multi('interests', INTERESTS.map((i) => [i, i[0].toUpperCase() + i.slice(1)]))),
    msg,
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-primary', onclick: saveForm }, c ? '💾 Save changes' : '✔ Create profile'),
      h('button', { class: 'btn btn-soft', onclick: () => go(c ? 'teacherChild' : 'teacher', c ? { id: c.id } : {}) }, 'Cancel')),
  ));

  function saveForm() {
    const name = nick.value.trim();
    if (!name) { msg.textContent = 'Please add a nickname or initials.'; nick.focus(); return; }
    if (/\s\S+\s*$/.test(name) && name.split(/\s+/).length >= 2 && name.length > 10) {
      msg.textContent = 'Tip: a first name or nickname is enough – no surnames needed.';
    }
    if (c) updateProfile(c.id, name, colour, p);
    else createChild(name, colour, p);
    go('teacher');
  }
}

// ---------------------------------------------------------------- curriculum map
function curriculumView(body) {
  body.append(h('h2', {}, 'Curriculum map'),
    h('p', {}, 'Every activity states its learning objective (WALT) to the child at the start and throughout, and maps to the National Curriculum for England (2014) and the school\'s schemes. Use this page as evidence of coverage.'));
  for (const z of ZONES) {
    const acts = ACTIVITIES.filter((a) => a.subject === z.id);
    const t = h('table', { class: 'ttable' });
    t.append(h('tr', {}, h('th', {}, 'Activity'), h('th', {}, 'Learning objective (WALT)'), h('th', {}, 'National Curriculum'), h('th', {}, 'Scheme link'), h('th', {}, 'Adapts by')));
    for (const a of acts) {
      t.append(h('tr', {},
        h('td', {}, a.icon + ' ', h('b', {}, a.title)),
        h('td', {}, 'We are learning to ' + a.walt + '.'),
        h('td', {}, h('ul', { class: 'tight' }, ...a.nc.map((n) => h('li', {}, n)))),
        h('td', { class: 'tiny' }, a.scheme),
        h('td', { class: 'tiny' }, '3 levels (Y1 / Y2 / Y3) · ' + a.modes.map((m) => MODE_ICON[m] + ' ' + MODE_LABEL[m]).join(', '))));
    }
    body.append(h('div', { class: 'card scroll-x' }, h('h3', {}, z.icon + ' ' + z.name), t));
  }
  body.append(h('div', { class: 'card' }, h('h3', {}, '🌬️ Brain breaks & regulation'),
    h('p', {}, 'Breathing (balloon, hot chocolate, star), silly moves, move-and-learn and a calm corner support PSHE / RSHE health and wellbeing (recognising feelings and simple self-regulation strategies) and the physical, multi-sensory approach recommended for SEND learners. A feelings check-in opens each session.')));
  body.append(h('div', { class: 'card' }, h('h3', {}, '🧭 Coverage note'),
    h('p', {}, 'This first version covers a focused slice of Year 1–3 objectives chosen for the class\'s current priorities (sentence work, punctuation and grammar; The Night Gardener unit; RWI Sets 1–3; White Rose Year 2 autumn/spring blocks; Year 2 science). The activity engine is built so new objectives can be added as single content entries, working towards full curriculum coverage.')));
}

// ---------------------------------------------------------------- settings & privacy
function settingsView(body) {
  const s = settings();
  const themeRow = h('div', { class: 'chips' });
  const drawTheme = () => { themeRow.innerHTML = ''; THEME_LIST.forEach((t) => themeRow.append(h('button', { class: 'chip' + (s.theme === t.id ? ' on' : ''), onclick: () => { setSetting('theme', t.id); drawTheme(); applyLook(); document.body.classList.add('teacher-mode'); } }, t.id === 'christmas' ? '🎄 Christmas' : '🌳 Everyday'))); };
  drawTheme();
  const soundRow = h('div', { class: 'chips' });
  const drawSound = () => { soundRow.innerHTML = ''; [[true, '🔊 On'], [false, '🔇 Off']].forEach(([v, l]) => soundRow.append(h('button', { class: 'chip' + (s.sound === v ? ' on' : ''), onclick: () => { setSetting('sound', v); drawSound(); } }, l))); };
  drawSound();
  const voiceRow = h('div', { class: 'chips' });
  const drawVoice = () => {
    voiceRow.innerHTML = '';
    [['ai', '✨ Sprout\'s AI voice (natural, needs internet)'], ['device', '🔒 Device voice (works offline, fully private)']].forEach(([v, l]) =>
      voiceRow.append(h('button', { class: 'chip' + ((s.voice || 'ai') === v ? ' on' : ''), onclick: () => { setSetting('voice', v); resetVoice(); drawVoice(); } }, l)));
  };
  drawVoice();

  body.append(h('h2', {}, 'Settings & privacy'),
    h('div', { class: 'card' }, h('h3', {}, 'Season theme'), h('p', { class: 'tiny muted' }, 'Christmas adds snow, Santa hats and festive pictures. Switch to Everyday after the holidays.'), themeRow),
    h('div', { class: 'card' }, h('h3', {}, 'Sound effects'), soundRow),
    h('div', { class: 'card' }, h('h3', {}, 'Sprout\'s voice'),
      h('p', { class: 'tiny muted' }, 'The AI voice is a natural British voice made by OpenAI text-to-speech. Only the words Sprout says are sent (never children\'s names), and each sentence is saved after the first time. If the internet drops, the device voice is used automatically.'),
      voiceRow,
      h('div', { class: 'row', style: { marginTop: '10px' } }, h('button', { class: 'btn btn-soft small', onclick: () => { resetVoice(); speak('Hello! I am Sprout. Listen carefully: n, igh, t. Night! Brilliant, you kept trying and you worked it out!'); } }, '🔊 Test voice'))),
    h('div', { class: 'card' }, h('h3', {}, 'Change teacher PIN'),
      h('button', { class: 'btn btn-soft small', onclick: () => { setSetting('pin', null); session.teacher = false; go('teacher', { tab: 'settings' }); } }, 'Set a new PIN')),
    h('div', { class: 'card privacy' },
      h('h3', {}, '🔐 Privacy & GDPR'),
      h('ul', {},
        h('li', {}, h('b', {}, 'Data minimisation: '), 'only a nickname/initials, learning preferences and progress are stored. No surnames, dates of birth, photos, diagnoses or other special category data are requested.'),
        h('li', {}, h('b', {}, 'Stays on this device: '), 'all profiles and progress are saved in this browser\'s local storage. There are no accounts, no cookies and no analytics or tracking. The font is hosted with the app.'),
        h('li', {}, h('b', {}, 'Read-aloud: '), 'with the AI voice on, only the sentence Sprout is about to say is sent (via this site\'s server) to OpenAI to make the audio. Children\'s names are removed first and no progress data is ever sent. Sprout\'s voice is AI-generated. Choose "Device voice" above to keep everything on the device.'),
        h('li', {}, h('b', {}, 'Right of access: '), 'export all data below at any time.'),
        h('li', {}, h('b', {}, 'Right to erasure: '), 'delete a single child from their page, or wipe everything below.'),
        h('li', {}, h('b', {}, 'Shared devices: '), 'the teacher area is PIN protected. Children only see nicknames.'),
        h('li', {}, h('b', {}, 'Future: '), 'if progress is ever synced between devices or to a school account, a DPIA and data processing agreement with the school would be needed first.')),
      h('div', { class: 'row wrap' },
        h('button', { class: 'btn btn-soft small', onclick: exportJSON }, '⬇ Export all data (JSON)'),
        h('button', { class: 'btn btn-soft small', onclick: exportCSV }, '⬇ Export progress (CSV)'),
        h('button', { class: 'btn btn-danger small', onclick: forgotWipe }, '🗑 Delete all data on this device'))));
}

function forgotWipe() {
  const input = h('input', { class: 'input', placeholder: 'Type DELETE' });
  overlay(h('div', {}, h('h2', {}, 'Delete all data?'), h('p', {}, 'This removes every child profile, all progress and the PIN from this device. It cannot be undone.'), input,
    h('div', { class: 'row-center' },
      h('button', { class: 'btn btn-soft', onclick: closeOverlay }, 'Cancel'),
      h('button', { class: 'btn btn-danger', onclick: () => { if (input.value.trim().toUpperCase() === 'DELETE') { wipeAll(); session.teacher = false; closeOverlay(); go('pick'); } } }, 'Delete everything'))));
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

function exportJSON() { download('sprout-garden-data.json', exportData(), 'application/json'); }

function exportCSV() {
  const rows = [['Child', 'Subject', 'Activity', 'Learning objective', 'Progress', 'Progress %', 'Working at', 'Questions', 'First try %', 'Average tries', 'Help used', 'Last practised']];
  for (const c of children()) {
    for (const a of ACTIVITIES) {
      const r = c.mastery[a.id];
      rows.push([c.nickname, a.subject, a.title, a.walt, STAGE_NAME[stage(r)], r?.n ? Math.round(r.m * 100) : '', r ? TIER_LABEL[r.tier] : '', r?.n || 0,
        r?.n ? Math.round((r.first / r.n) * 100) : '', r?.n ? (r.tries / r.n).toFixed(1) : '', r?.hints || 0, r?.last ? new Date(r.last).toISOString().slice(0, 10) : '']);
    }
  }
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  download('sprout-garden-progress.csv', csv, 'text/csv');
}

export { save, rec, stageIcon };
