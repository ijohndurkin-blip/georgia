// Registry of all activities, grouped into zones of the garden.
import { LITERACY } from './content/literacy.js';
import { PHONICS } from './content/phonics.js';
import { MATHS } from './content/maths.js';
import { SCIENCE } from './content/science.js';

export const ACTIVITIES = [...LITERACY, ...PHONICS, ...MATHS, ...SCIENCE];

// Short, child-friendly names for the home screen (the full objective is shown when the activity starts).
const KID = {
  'lit-sentence': 'Build a sentence!',
  'lit-punct': 'End the sentence!',
  'lit-nounphrase': 'Paint with words!',
  'lit-simile': 'Make a simile!',
  'lit-conj': 'Join two ideas!',
  'lit-diary': 'Make a diary page!',
  'ph-spot': 'Spot the sounds!',
  'ph-build': 'Build a word!',
  'ph-real': 'Real or silly word?',
  'ma-pv': 'Build a number!',
  'ma-bonds': 'Fill the ten frame!',
  'ma-compare': 'Which is bigger?',
  'ma-line': 'Hop along the line!',
  'ma-groups': 'Fill the sacks!',
  'ma-money': 'Pay with coins!',
  'ma-shapes': 'Find the shapes!',
  'sci-plants': 'Grow a plant!',
  'sci-living': 'Is it alive?',
  'sci-materials': 'What is it made of?',
  'sci-animals': 'Animal babies and homes!',
};
for (const a of ACTIVITIES) a.kid = KID[a.id] || a.title;
export const byId = (id) => ACTIVITIES.find((a) => a.id === id);

// name/sub/icon are for teachers; kid/kidIcon/hear are what children see and hear.
export const ZONES = [
  { id: 'literacy', name: 'Story Garden', sub: 'Words & sentences – The Night Gardener', icon: '📖', colour: '#ff7a59',
    kid: 'Words', kidIcon: '📖', hear: 'Words. Play with words and build sentences.' },
  { id: 'phonics', name: 'Sound Workshop', sub: 'Phonics – special friends', icon: '🔤', colour: '#8338ec',
    kid: 'Sounds', kidIcon: '👂', hear: 'Sounds. Spot sounds and build words.' },
  { id: 'maths', name: 'Number Workshop', sub: 'Maths', icon: '🔢', colour: '#3a86ff',
    kid: 'Numbers', kidIcon: '123', hear: 'Numbers. Count, add and use money.' },
  { id: 'science', name: 'Science Greenhouse', sub: 'Science', icon: '🔬', colour: '#2a9d8f',
    kid: 'Science', kidIcon: '🔬', hear: 'Science. Find out about plants, animals and materials.' },
];
export const zone = (id) => ZONES.find((z) => z.id === id);
