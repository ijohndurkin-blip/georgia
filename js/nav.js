// Tiny screen router.
import { stopSpeech } from './speech.js';

export const routes = {};
export const session = { childId: null, startedAt: 0 };

let cleanup = null;
/** A screen can register something to stop (timers etc.) when we leave it. */
export function onLeave(fn) { cleanup = fn; }

export function go(name, params = {}) {
  stopSpeech();
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  document.getElementById('overlay').innerHTML = '';
  document.getElementById('overlay').className = '';
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.className = 'screen-' + name;
  window.scrollTo(0, 0);
  routes[name](app, params);
}
