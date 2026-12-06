// All data lives in this browser only (localStorage). Profiles and progress are never sent anywhere.
import { uid } from './util.js';

const KEY = 'sprout-garden-v1';

function fresh() {
  return { version: 1, settings: { pin: null, theme: 'christmas', sound: true, voice: 'ai' }, children: {} };
}

let state;
try { state = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { state = fresh(); }
state.settings = { ...fresh().settings, ...(state.settings || {}) };
state.children = state.children || {};
// Extras used to be one at a time; now several can be worn together.
for (const c of Object.values(state.children)) {
  if (c.wearing && !Array.isArray(c.wearing.extras)) {
    c.wearing.extras = c.wearing.extra && c.wearing.extra !== 'extra-none' ? [c.wearing.extra] : [];
    delete c.wearing.extra;
  }
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('Could not save', e); }
}

export const settings = () => state.settings;
export function setSetting(k, v) { state.settings[k] = v; save(); }

export const children = () => Object.values(state.children).sort((a, b) => a.nickname.localeCompare(b.nickname));
export const getChild = (id) => state.children[id];

export const DEFAULT_PROFILE = {
  levels: { literacy: 2, phonics: 2, maths: 2, science: 2 }, // 1 = Y1, 2 = Y2, 3 = Y3
  phonicsSet: 2,          // Read Write Inc. set the child is working on
  focus: 'short',         // short | medium | long
  choices: true,          // demand-light, choice-led language
  calm: false,            // calmer screen and quieter sounds
  readAloud: true,        // read every question aloud
  bigButtons: false,
  calming: ['breathe', 'move'],
  interests: [],
};

export function createChild(nickname, colour, profile = {}) {
  const id = uid();
  const base = JSON.parse(JSON.stringify(DEFAULT_PROFILE));
  const c = {
    id, nickname: nickname.trim().slice(0, 16), colour, created: Date.now(),
    profile: { ...base, ...profile, levels: { ...base.levels, ...(profile.levels || {}) } },
    coins: 10,
    owned: ['hat-none', 'extra-none', 'col-green', 'world-snow', 'world-night', 'hat-santa'],
    wearing: { hat: state.settings.theme === 'christmas' ? 'hat-santa' : 'hat-none', extras: [], colour: 'col-green' },
    world: null,
    mastery: {}, modes: {}, log: [], diary: [], feelings: [],
    breaks: 0, sessions: 0, msLearning: 0, lastSeen: null, sinceBreak: 0, lastBreakReward: 0,
  };
  state.children[id] = c;
  save();
  return c;
}

export function updateProfile(id, nickname, colour, profile) {
  const c = state.children[id];
  if (!c) return;
  c.nickname = nickname.trim().slice(0, 16);
  c.colour = colour;
  c.profile = { ...c.profile, ...profile, levels: { ...c.profile.levels, ...(profile.levels || {}) } };
  save();
}

export function deleteChild(id) { delete state.children[id]; save(); }

export function exportData() {
  return JSON.stringify({ ...state, settings: { ...state.settings, pin: undefined } }, null, 2);
}

export function wipeAll() {
  state = fresh();
  localStorage.removeItem(KEY);
  save();
}
