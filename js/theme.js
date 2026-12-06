// Seasonal theme. Christmas now; the teacher can switch it to "Everyday" in Settings.
import { settings } from './store.js';
import { pick } from './util.js';

const THEMES = {
  christmas: {
    id: 'christmas',
    name: 'Christmas',
    defaultWorld: 'snow',
    title: "Sprout's Winter Garden",
    things: ['🎁', '⛄', '🎄', '⭐', '🔔', '🦌', '🍪', '🧦'],
    shopItems: ['🧸', '🎈', '🍭', '🪀', '🚂', '🧦', '🍪', '🎅'],
    groupWord: 'sack',
    groupIcon: '🛍️',
    hello: ['Hello! It is nearly Christmas in the garden.', 'Hello! The garden is all snowy today.', 'Hello again! I have been building a snowman.'],
  },
  everyday: {
    id: 'everyday',
    name: 'Everyday',
    defaultWorld: 'night',
    title: "Sprout's Learning Garden",
    things: ['🍎', '🌼', '🐞', '⭐', '⚽', '🐟', '🍓', '🦋'],
    shopItems: ['🧸', '🎈', '🍭', '🪀', '🚂', '⚽', '🍪', '🖍️'],
    groupWord: 'basket',
    groupIcon: '🧺',
    hello: ['Hello! The garden is growing today.', 'Hello again! I have been watering the flowers.', 'Hello! I am so happy to see you.'],
  },
};

const INTEREST_THINGS = {
  animals: ['🐶', '🐱', '🐰', '🐻', '🐼'],
  space: ['🚀', '🪐', '⭐', '👽', '🌙'],
  vehicles: ['🚗', '🚂', '🚒', '✈️', '🚜'],
  sport: ['⚽', '🏀', '🎾', '🏈', '🏓'],
  dinosaurs: ['🦕', '🦖', '🥚'],
  music: ['🎵', '🥁', '🎸', '🎺', '🎹'],
  art: ['🎨', '🖍️', '✏️', '🖌️'],
  food: ['🍕', '🍩', '🍎', '🧁', '🍌'],
};

export const INTERESTS = Object.keys(INTEREST_THINGS);

export function theme() { return THEMES[settings().theme] || THEMES.christmas; }
export const THEME_LIST = Object.values(THEMES);

/** An object picture to count with, matched to the child's interests half of the time. */
export function countThing(child) {
  const ints = (child?.profile?.interests || []).filter((i) => INTEREST_THINGS[i]);
  if (ints.length && Math.random() < 0.5) return pick(INTEREST_THINGS[pick(ints)]);
  return pick(theme().things);
}
