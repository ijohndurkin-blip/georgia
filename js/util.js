// Small helpers shared across the app.

/** Create a DOM element: h('button', {class:'btn', onclick: fn}, 'Label', childNode) */
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style' && typeof v === 'object') for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) e.style.setProperty(sk, sv); else e.style[sk] = sv; }
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false) continue;
    e.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return e;
}

export const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick an item not used yet this round (falls back to any item). */
export function pickFresh(arr, used, keyFn = (x) => JSON.stringify(x)) {
  const fresh = arr.filter((x) => !used.has(keyFn(x)));
  const c = pick(fresh.length ? fresh : arr);
  used.add(keyFn(c));
  return c;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function fmtMins(ms) {
  const m = Math.round((ms || 0) / 60000);
  return m < 1 ? 'under 1 min' : m + ' min';
}

export function fmtDate(t) {
  if (!t) return '–';
  const d = new Date(t);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' +
    d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function wobble(el) {
  el.classList.remove('wobble');
  void el.offsetWidth;
  el.classList.add('wobble');
}

/** Distinct random numbers near `n` (for multiple-choice number options). */
export function numberOptions(n, count, { min = 0, max = 100, near = [] } = {}) {
  const set = new Set([n]);
  const cands = shuffle([...near, n + 1, n - 1, n + 2, n - 2, n + 10, n - 10, n + 3, n - 3]);
  for (const c of cands) {
    if (set.size >= count) break;
    if (c >= min && c <= max) set.add(c);
  }
  while (set.size < count) set.add(rand(min, max));
  return shuffle([...set]);
}
