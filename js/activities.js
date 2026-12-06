// Registry of all activities, grouped into zones of the garden.
import { LITERACY } from './content/literacy.js';
import { PHONICS } from './content/phonics.js';
import { MATHS } from './content/maths.js';
import { SCIENCE } from './content/science.js';

export const ACTIVITIES = [...LITERACY, ...PHONICS, ...MATHS, ...SCIENCE];
export const byId = (id) => ACTIVITIES.find((a) => a.id === id);

export const ZONES = [
  { id: 'literacy', name: 'Story Garden', sub: 'Words & sentences – The Night Gardener', icon: '📖', colour: '#ff7a59' },
  { id: 'phonics', name: 'Sound Workshop', sub: 'Phonics – special friends', icon: '🔤', colour: '#8338ec' },
  { id: 'maths', name: 'Number Workshop', sub: 'Maths', icon: '🔢', colour: '#3a86ff' },
  { id: 'science', name: 'Science Greenhouse', sub: 'Science', icon: '🔬', colour: '#2a9d8f' },
];
export const zone = (id) => ZONES.find((z) => z.id === id);
