// Who is where, which places, and how long, taken from the Revelation animation's data and tied to the steps of the End times walk.
import { WHO, ROADS, PLACES, TIMES } from './revanim-data.js';
import { STEPS } from './endtimes-data.js';

// where each event of the Revelation animation now stands in this walk; the rest kept their names
const MAP = { trumpets: 'silence', war: 'cast', abyss: ['key', 'hades'], beast: 'middle', army: 'east', gather: 'armies', armageddon: 'rider', rome: 'romefall', where: 'thousand', loosed: 'letout', gog: 'loosed', city: 'golden' };
const num = Object.fromEntries(STEPS.map((s) => [s.id, s.i])), at = (id) => num[MAP[id] || id];
export const revStep = (id) => STEPS[at(id)];
const PIN = { heaven: 'throne', zion: 'thief', air: 'cloud', outer: 'outer', jerus: 'witness', rome: 'romefall', wild: 'woman', hades: 'hades', paradise: 'hades', chasm: 'hades', torment: 'hades', tart: 'hades', abyss: ['key', 'hades'], lake: 'lake', city: 'descend' };
const fix = (g, x) => ((g === 'ac' || g === 'fp') && x.s.id === 'armageddon' ? num.lake : at(x.s.id));
export const GROUPS = Object.values(WHO).map((g) => ({ ...g, road: ROADS[g.id].map((x) => ({ i: fix(g.id, x), w: x.w })).sort((a, b) => a.i - b.i) }));
export const SPOTS = Object.values(PLACES).flatMap((p) => [].concat(PIN[p.id]).map((k) => ({ ...p, i: num[k] })));
export const SPANS = TIMES.map((t) => ({ ...t, i: at(t.s.id) })).sort((a, b) => a.i - b.i);
export const whoAt = (i) => GROUPS.map((g) => ({ g, w: g.road.find((x) => x.i === i)?.w })).filter((x) => x.w);
export const placesAt = (i) => SPOTS.filter((p) => p.i === i);
export const spansAt = (i) => SPANS.filter((t) => t.i === i);
// everyone's place in the story once this step has happened
export const everyoneAt = (i) => GROUPS.map((g) => ({ g, w: g.road.filter((x) => x.i <= i).at(-1)?.w })).filter((x) => x.w);
