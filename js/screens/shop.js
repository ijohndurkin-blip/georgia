// Sprout's Shop: spend coins on hats, extras, colours and new worlds.
import { h } from '../util.js';
import { routes, go } from '../nav.js';
import { save } from '../store.js';
import { SHOP, sproutSVG, dance } from '../character.js';
import { topbar, currentChild, say, refreshCoins, applyLook, bubble, setBubble, currentWorld } from '../ui.js';
import { sfx } from '../sfx.js';

const TABS = [
  { id: 'hat', name: 'Hats', icon: '🎩' },
  { id: 'extra', name: 'Extras', icon: '🧣' },
  { id: 'colour', name: 'Colours', icon: '🎨' },
  { id: 'world', name: 'Worlds', icon: '🌍' },
];

routes.shop = (app, { tab = 'hat' } = {}) => {
  const child = currentChild();
  if (!child) return go('pick');
  app.append(topbar(child, { title: "🛍️ Sprout's Shop" }));
  const preview = h('div', { class: 'sprout-wrap shop-preview', html: sproutSVG(child.wearing) });
  const msg = bubble('Tap something to try it on!');
  const grid = h('div', { class: 'shop-grid' });
  const tabs = h('div', { class: 'tabs' });
  let current = tab;

  function isOn(it) {
    if (it.type === 'world') return 'world-' + currentWorld() === it.id;
    return child.wearing[it.type] === it.id;
  }

  function renderTabs() {
    tabs.innerHTML = '';
    TABS.forEach((t) => tabs.append(h('button', { class: 'tab' + (t.id === current ? ' on' : ''), onclick: () => { current = t.id; renderTabs(); renderGrid(); } }, t.icon + ' ' + t.name)));
  }

  function renderGrid() {
    grid.innerHTML = '';
    SHOP.filter((it) => it.type === current).forEach((it) => {
      const owned = child.owned.includes(it.id) || it.price === 0;
      const on = isOn(it);
      const pic = it.swatch ? h('span', { class: 'swatch', style: { background: it.swatch } }) : h('span', { class: 'shop-icon' }, it.icon);
      grid.append(h('button', { class: 'shop-item' + (on ? ' on' : '') + (owned ? ' owned' : ''), onclick: () => choose(it) },
        pic, h('span', { class: 'shop-name' }, it.name),
        h('span', { class: 'shop-price' }, on ? '✔ Wearing' : owned ? 'Yours!' : `🪙 ${it.price}`)));
    });
  }

  function choose(it) {
    const owned = child.owned.includes(it.id) || it.price === 0;
    if (!owned) {
      if (child.coins < it.price) {
        const need = it.price - child.coins;
        const t = `You need ${need} more coins for the ${it.name}. Keep learning to earn more!`;
        setBubble(msg, t);
        say(t);
        sfx.soft();
        return;
      }
      child.coins -= it.price;
      child.owned.push(it.id);
      sfx.coin();
      refreshCoins(child);
    }
    if (it.type === 'world') { child.world = it.id; applyLook(); }
    else child.wearing[it.type] = it.id;
    save();
    preview.innerHTML = sproutSVG(child.wearing);
    document.querySelector('.mini-sprout').innerHTML = sproutSVG(child.wearing);
    dance(preview);
    const t = owned ? `Looking good!` : `You bought the ${it.name}! Hooray!`;
    setBubble(msg, t);
    say(t);
    renderGrid();
  }

  renderTabs();
  renderGrid();
  app.append(h('div', { class: 'shop' }, h('div', { class: 'shop-side' }, msg, preview), h('div', { class: 'card shop-main' }, tabs, grid)));
  say('Welcome to the shop! Tap something to try it on.');
};
