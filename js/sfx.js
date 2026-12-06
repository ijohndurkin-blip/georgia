// Gentle sound effects generated in the browser (no audio files).
// There is deliberately no "buzzer" sound: a "not yet" is a soft, curious "hmm?".
import { settings } from './store.js';

let ctx = null;
let quiet = false;
export function setQuiet(q) { quiet = q; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', vol = 0.12) {
  if (!settings().sound) return;
  try {
    const c = ac();
    const t = c.currentTime + start;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    const v = quiet ? vol * 0.4 : vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  } catch { /* audio not available */ }
}

export const sfx = {
  tap: () => tone(660, 0, 0.07, 'triangle', 0.06),
  pop: () => { tone(520, 0, 0.06, 'sine', 0.08); tone(780, 0.05, 0.08, 'sine', 0.06); },
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.2, 'triangle', 0.1)),
  again: () => { tone(392, 0, 0.16, 'sine', 0.06); tone(466, 0.13, 0.2, 'sine', 0.06); },
  coin: () => { tone(988, 0, 0.08, 'square', 0.035); tone(1319, 0.08, 0.22, 'square', 0.035); },
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.26, 'triangle', 0.1)),
  soft: () => tone(440, 0, 0.5, 'sine', 0.04),
  boing: () => { tone(196, 0, 0.12, 'sine', 0.09); tone(294, 0.08, 0.12, 'sine', 0.08); tone(440, 0.16, 0.18, 'triangle', 0.06); },
};
