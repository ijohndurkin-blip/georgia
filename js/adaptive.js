// The adaptive engine.
//
// 1. Level (tier 1-3) per learning objective: starts at the teacher's questionnaire level,
//    steps up after 3 first-try successes in a row and steps down after repeated struggle.
// 2. Mastery (0-1) per objective: a moving average of how independently each item was solved.
// 3. Learning mode: every item is shown as Pictures (see), Listening (hear) or Hands-on (do).
//    The engine tracks which mode the child succeeds with and leans towards it,
//    while still trying the others now and then.
import { clamp, pick } from './util.js';

export const MODE_LABEL = { see: 'Pictures', hear: 'Listening', do: 'Hands-on' };
export const MODE_ICON = { see: '👀', hear: '👂', do: '✋' };
export const TIER_LABEL = { 1: 'Year 1 steps', 2: 'Year 2 level', 3: 'Year 3 / stretch' };

export function rec(child, act) {
  let r = child.mastery[act.id];
  if (!r) {
    r = child.mastery[act.id] = {
      tier: clamp(child.profile.levels?.[act.subject] ?? 2, 1, 3),
      m: 0.3, n: 0, first: 0, tries: 0, hints: 0, streak: 0, struggle: 0, last: 0, plays: 0,
    };
  }
  return r;
}

export function chooseMode(child, modes) {
  if (!modes || modes.length === 1) return modes?.[0] || 'see';
  if (Math.random() < 0.25) return pick(modes); // keep exploring
  let best = modes[0];
  let bs = -1;
  for (const m of modes) {
    const s = child.modes[m] || { n: 0, score: 0 };
    const v = (s.score + 1.2) / (s.n + 2) + Math.random() * 0.05;
    if (v > bs) { bs = v; best = m; }
  }
  return best;
}

/** Record one finished item. Returns {score, changed: 'up'|'down'|null}. */
export function recordItem(child, act, { misses, hints, mode }) {
  const r = rec(child, act);
  const score = misses === 0 ? (hints ? 0.7 : 1) : misses === 1 ? 0.6 : misses === 2 ? 0.35 : 0.1;
  r.m = Math.round((r.m * 0.8 + score * 0.2) * 1000) / 1000;
  r.n++;
  r.tries += misses + 1;
  r.hints += hints;
  r.last = Date.now();
  let changed = null;
  if (misses === 0 && !hints) {
    r.first++;
    r.streak++;
    r.struggle = 0;
    if (r.streak >= 3 && r.tier < 3) { r.tier++; r.streak = 0; changed = 'up'; }
  } else {
    r.streak = 0;
    if (misses >= 2) {
      r.struggle++;
      if (r.struggle >= 2 && r.tier > 1) { r.tier--; r.struggle = 0; changed = 'down'; }
    }
  }
  const ms = (child.modes[mode] = child.modes[mode] || { n: 0, score: 0 });
  ms.n++;
  ms.score += score;
  return { score, changed };
}

/** Garden growth stage 0-4 for an objective. */
export function stage(r) {
  if (!r || r.n === 0) return 0;
  if (r.m < 0.4) return 1;
  if (r.m < 0.6) return 2;
  if (r.m < 0.8) return 3;
  return 4;
}
export const STAGE_NAME = ['Not started', 'Emerging', 'Developing', 'Secure', 'Confident'];
export const STAGE_ICON = ['🟫', '🌱', '🌿', '🌳'];
export const stageIcon = (r, act) => (stage(r) === 4 ? act.topiary || '🦉' : STAGE_ICON[stage(r)]);

export function bestMode(child) {
  const entries = Object.entries(child.modes || {}).filter(([, s]) => s.n >= 4);
  if (entries.length < 2) return null;
  entries.sort((a, b) => b[1].score / b[1].n - a[1].score / a[1].n);
  return entries[0][0];
}

/** Sprout's suggestion: practise something that needs it, without repeating the last subject. */
export function suggest(child, acts) {
  const lastSubj = child.log[child.log.length - 1]?.subject;
  let best = null;
  let bs = -Infinity;
  for (const a of acts) {
    const r = child.mastery[a.id];
    const days = r ? (Date.now() - r.last) / 864e5 : 3;
    let s = (r ? 1 - r.m : 0.9) + Math.min(days, 5) * 0.08 + Math.random() * 0.25;
    if (a.subject === lastSubj) s -= 0.4;
    if (s > bs) { bs = s; best = a; }
  }
  return best;
}
