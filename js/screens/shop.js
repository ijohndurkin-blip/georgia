// Sprout's Shop: spend coins on hats, extras, colours, dances and new worlds.
// Extras stack: Sprout keeps everything on (one thing per body part), so nothing bought "disappears".
// Things you can't afford yet can still be tried on for a moment – something to save up for.
import { h } from '../util.js';
import { routes, go } from '../nav.js';
import { save } from '../store.js';
import { SHOP, sproutSVG, dance, cheer, EXTRA_SLOT, wornExtras } from '../character.js';
import { topbar, currentChild, say, refreshCoins, applyLook, bubble, setBubble, currentWorld, confetti } from '../ui.js';
import { sfx } from '../sfx.js';

const TABS = [
  { id: 'hat', name: 'Hats', icon: '🎩' },
  { id: 'extra', name: 'Extras', icon: '🧣' },
  { id: 'dance', name: 'Dances', icon: '🕺' },
  { id: 'colour', name: 'Colours', icon: '🎨' },
  { id: 'world', name: 'Worlds', icon: '🌍' },
];
const SLOT_WORD = { neck: 'one neck', eyes: 'one pair of eyes', face: 'one nose', back: 'one back', hand: 'one free hand', feet: 'one pair of feet' };

routes.shop = (app, { tab = 'hat' } = {}) => {
  const child = currentChild();
  if (!child) return go('pick');
  child.wearing.extras = wornExtras(child.wearing);
  app.append(topbar(child, { title: "🛍️ Sprout's Shop" }));
  const preview = h('div', { class: 'sprout-wrap shop-preview', html: sproutSVG(child.wearing) });
  const danceBtn = h('button', { class: 'btn btn-break small', onclick: () => { sfx.pop(); dance(preview); } }, '🕺 Dance!');
  const msg = bubble('Tap something to try it on!');
  const grid = h('div', { class: 'shop-grid' });
  const tabs = h('div', { class: 'tabs' });
  let current = tab;
  let tryT = 0;

  const owns = (it) => child.owned.includes(it.id) || it.price === 0;
  function isOn(it) {
    if (it.type === 'world') return 'world-' + currentWorld() === it.id;
    if (it.type === 'extra') return it.id === 'extra-none' ? !child.wearing.extras.length : child.wearing.extras.includes(it.id);
    if (it.type === 'dance') return false;
    return child.wearing[it.type] === it.id;
  }
  function tell(t) { setBubble(msg, t); say(t); }
  function redraw(w = child.wearing) {
    preview.innerHTML = sproutSVG(w);
    const mini = document.querySelector('.mini-sprout');
    if (mini) mini.innerHTML = sproutSVG(child.wearing);
  }

  function renderTabs() {
    tabs.innerHTML = '';
    TABS.forEach((t) => tabs.append(h('button', { class: 'tab' + (t.id === current ? ' on' : ''), onclick: () => { current = t.id; renderTabs(); renderGrid(); } }, t.icon + ' ' + t.name)));
  }

  function renderGrid() {
    grid.innerHTML = '';
    SHOP.filter((it) => it.type === current).forEach((it) => {
      const owned = owns(it);
      const on = isOn(it);
      const afford = !owned && child.coins >= it.price;
      const pic = it.swatch ? h('span', { class: 'swatch', style: { background: it.swatch } }) : h('span', { class: 'shop-icon' }, it.icon);
      const label = it.type === 'dance' ? (owned ? '▶ Watch' : `🪙 ${it.price}`)
        : on ? (it.type === 'extra' && it.id !== 'extra-none' ? '✔ On' : '✔ Wearing') : owned ? 'Yours!' : `🪙 ${it.price}`;
      grid.append(h('button', { class: 'shop-item' + (on ? ' on' : '') + (owned ? ' owned' : '') + (afford ? ' afford' : ''), onclick: () => choose(it) },
        pic, h('span', { class: 'shop-name' }, it.name),
        h('span', { class: 'shop-price' }, label)));
    });
  }

  /** Not enough coins yet: show it on Sprout for a moment, then put things back. */
  function tryOn(it) {
    const need = it.price - child.coins;
    clearTimeout(tryT);
    if (it.type === 'dance') dance(preview, it.id);
    else if (it.type === 'world') { /* worlds can't be previewed on Sprout */ }
    else {
      const w = { ...child.wearing, extras: [...child.wearing.extras] };
      if (it.type === 'extra') w.extras = [...w.extras.filter((x) => EXTRA_SLOT[x] !== EXTRA_SLOT[it.id]), it.id];
      else w[it.type] = it.id;
      redraw(w);
      cheer(preview);
      tryT = setTimeout(() => redraw(), 2600);
    }
    tell(`Ooh, the ${it.name}! You need ${need} more coin${need === 1 ? '' : 's'}. Keep learning to earn them!`);
    sfx.soft();
  }

  function choose(it) {
    clearTimeout(tryT);
    let bought = false;
    if (!owns(it)) {
      if (child.coins < it.price) { tryOn(it); return; }
      child.coins -= it.price;
      child.owned.push(it.id);
      bought = true;
      sfx.coin();
      setTimeout(() => sfx.fanfare(), 150);
      refreshCoins(child);
      confetti(40);
    }
    let t;
    if (it.type === 'world') { child.world = it.id; applyLook(); t = bought ? `You bought the ${it.name}! Welcome to your new world!` : `Off to the ${it.name}!`; }
    else if (it.type === 'dance') {
      save();
      renderGrid();
      dance(preview, it.id);
      tell(bought ? `You bought the ${it.name} dance! Sprout will do it when you finish a game!` : `Watch Sprout do the ${it.name}!`);
      return;
    } else if (it.type === 'extra') {
      const ex = child.wearing.extras;
      if (it.id === 'extra-none') { child.wearing.extras = []; t = 'All off! Tap them again to put them back on.'; }
      else if (ex.includes(it.id) && !bought) { child.wearing.extras = ex.filter((x) => x !== it.id); t = `${it.name} off. Tap it again to put it back on.`; }
      else {
        const swapped = ex.find((x) => EXTRA_SLOT[x] === EXTRA_SLOT[it.id]);
        child.wearing.extras = [...ex.filter((x) => EXTRA_SLOT[x] !== EXTRA_SLOT[it.id]), it.id];
        const swapName = swapped ? SHOP.find((x) => x.id === swapped).name : null;
        t = bought ? `You bought the ${it.name}! Hooray!` : 'Looking good!';
        if (swapName) t += ` Sprout only has ${SLOT_WORD[EXTRA_SLOT[it.id]]}, so the ${swapName} went in the wardrobe – still yours!`;
        else if (ex.length) t += ' Sprout is wearing it with everything else!';
      }
    } else {
      child.wearing[it.type] = it.id;
      t = bought ? `You bought the ${it.name}! Hooray!` : 'Looking good!';
    }
    save();
    redraw();
    dance(preview);
    tell(t);
    renderGrid();
  }

  renderTabs();
  renderGrid();
  app.append(h('div', { class: 'shop' }, h('div', { class: 'shop-side' }, msg, preview, danceBtn), h('div', { class: 'card shop-main' }, tabs, grid)));
  say('Welcome to the shop! Tap something to try it on.');
};
