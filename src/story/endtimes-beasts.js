// Where each piece of the Beasts page belongs in the End times walk, so the two tell one story. The words, verses and pictures
// themselves stay in beasts.js. A step shows the rows named here; `main` also brings the picture, its sentence and its sources.
// step: [[beast, rows, main?]], more footnotes, a Life-study message
const AT = {
  gold: [[['babylon', [0, 1, 2, 3], 1]]], silver: [[['persia', [0, 1, 2, 3], 1]]], bronze: [[['greece', [0, 1, 2], 1]]], iron: [[['rome', [0, 1, 2, 3], 1]]],
  toes: [[['toes', [0, 1], 1]]], stone: [[['stone', [0, 2, 3, 4], 1]], ['Dan 2:35.1']],
  ramhorns: [[['duel', [0], 1]]], rampush: [[['duel', [1]]], ['Dan 8:4.1']], goat: [[['duel', [2]]]], broken: [[['duel', [3]]], ['Dan 8:8.1']], four: [[['duel', [4]]]], little: [[['duel', [5]]], ['Dan 8:9.1']], days: [[['duel', [6]]]],
  origin: [[['sea', [1]]], [], 'revelation/42'], middle: [[['sea', [6]]]],
  crowns: [[['sea', [2]]]], eleventh: [[['toes', [3, 4]]], ['Dan 7:8.1', 'Dan 7:8.2']], three: [[['toes', [2]]], ['Dan 7:8.1']], harlot: [[['harlot', [0, 1, 2, 3, 4, 5, 6], 1]]], burn: [[['harlot', [7]]], ['Rev 17:16.1']],
  hills: [[['heads', [], 1]]], dragon: [[['dragon', [0, 1, 2, 3, 4], 1]]], cast: [[['dragon', [5]]], ['Rev 12:12.3']], sand: [[['sea', [0]]], ['Rev 12:18.2', 'Rev 13:1.2']], spirit: [[['sea', [5]]], [], 'revelation/43'], eighth: [[['heads', [0]]], ['Rev 17:11.1', 'Rev 17:8.1']], number: [[['heads', [1]]]],
  looks: [[['sea', [3], 1]]], deal: [[['sea', [4]]]], saints: [[['sea', [7]], ['toes', [5]]]], prophet: [[['land', [0, 1, 2, 3, 4], 1]], ['Rev 13:11.3']], mark: [[['land', [5]]]],
  armies: [[['end', [0]]]], shake: [[['harlot', [8]]]], rider: [[['end', [1]]]], lake: [[['end', [2], 1]]], thousand: [[['end', [3]]]], mountain: [[['stone', [1]]], ['Dan 7:13.1', 'Dan 7:14.1']],
};
export const partsOf = (id) => { const a = AT[id]; return a && { list: a[0].map(([beast, rows, main]) => ({ beast, rows, main: !!main })), notes: a[1] || [], ls: a[2] }; };
export const homeOf = (beast) => Object.keys(AT).find((k) => AT[k][0].some(([b, , m]) => b === beast && m)); // the step that carries a beast's picture
