// Sprout's Learning Garden – entry point.
import './screens/home.js';
import './screens/breaks.js';
import './screens/shop.js';
import './screens/teacher.js';
import { boot } from './screens/home.js';
import { startSproutLife, setDanceSource, ownedDances } from './character.js';
import { currentChild } from './ui.js';

setDanceSource(() => ownedDances(currentChild()));
startSproutLife();
boot();
