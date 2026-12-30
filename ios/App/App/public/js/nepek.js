// A falubeliek alakja és arcképe: kendő, szalmakalap, molnársapka, bajusz.
import * as A from './art.js';
import * as D from './data.js';
import { facePic } from './world.js';
const { T, Kit } = A, PI = Math.PI;
const HAT = {}; // a kalap, kendő, bajusz egyszer készül el, utána közös
export function villager(k) {
  const q = D.FNEP[k], p = A.makePerson({ look: q.look, helmet: false, top: q.top, hair: q.hair, long: !!q.long, jacket: !!q.jacket, pants: q.long ? 0x3b4a63 : 0x39404f }), g = new Kit(), dome = (r, col, open, th) => { const f = (g0) => g0.scale(1, 1.2, 1.08); g.add(f(new T.SphereGeometry(r, 26, 18, PI / 2 + open, PI * 2 - open * 2, 0, th)), col, 0, .058, -.012, 0, 0, 0, false, 0); g.add(f(new T.SphereGeometry(r * 1.004, 26, 8, 0, PI * 2, 0, .98)), col, 0, .058, -.012, 0, .1, 0, false, 0); };
  if (HAT[k]) { p.userData.b.head.add(HAT[k].clone()); return p; }
  if (k === 'rozi') { dome(.1195, 0x2f4f8f, .7, 2.3); for (const e of [-1, 1]) g.add(new T.ConeGeometry(.026, .09, 8), 0x2f4f8f, e * .022, -.072, .082, 0, .35, e * .5, false, 0); for (let i = 0; i < 26; i++) { const a = PI / 2 + 1 + i * .173, y = .35 + (i % 4) * .42, r = .121; g.add(new T.SphereGeometry(.0052, 6, 5), 0xffffff, -Math.cos(a) * Math.sin(y) * r, .058 + Math.cos(y) * r * 1.2, -.012 + Math.sin(a) * Math.sin(y) * r * 1.08, 0, 0, 0, false, 0); } }
  if (k === 'bela') { g.cyl(.2, .205, .012, 0xdcb865, 0, .112, -.01, 28, 0, -.06, 0, 0); g.cyl(.092, .118, .095, 0xe4c478, 0, .115, -.012, 22, 0, -.06, 0, 0); g.cyl(.119, .12, .024, 0x7a1f33, 0, .121, -.012, 22, 0, -.06, 0, 0); }
  if (k === 'gergo') { g.cyl(.128, .112, .085, 0xf4f1ea, 0, .112, -.014, 22, 0, -.05, 0, 0); g.cyl(.112, .113, .03, 0xe4ddcc, 0, .096, -.012, 22, 0, -.05, 0, 0); }
  if (k === 'piros') for (const [x, y, z, c] of [[.082, .125, .03, 0xd8433b], [.095, .1, .012, 0xffffff], [.066, .146, .018, 0xf0b52e]]) { for (let j = 0; j < 5; j++) g.add(new T.SphereGeometry(.011, 8, 6), c, x + Math.cos(j * 1.257) * .013, y + Math.sin(j * 1.257) * .013, z + .012, 0, 0, 0, false, 0); g.add(new T.SphereGeometry(.0085, 8, 6), 0xffc52e, x, y, z + .02, 0, 0, 0, false, 0); }
  if (k === 'laci' || k === 'bela' || k === 'imre') for (const e of [-1, 1]) { const m = new T.SphereGeometry(1, 12, 8); m.scale(k === 'imre' ? .02 : .026, .008, .012); g.add(m, q.hair, e * .02, .0285, .104, e * .25, 0, e * -.25, false, 0); }
  p.userData.b.head.add((HAT[k] = g.mesh(false)).clone()); return p;
}
export const vface = k => facePic('v' + k, () => { const p = villager(k); p.userData.detail(true); return p; });
