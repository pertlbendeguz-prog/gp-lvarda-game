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

/* ---------- a munkatárskártyák alakjai ---------- */
const CHAT = {}, mid = (c, k) => new T.Color(c).multiplyScalar(k).getHex();
function cardHat(l) {
  const g = new Kit(), c = l.top, sph = (r, a, b, e, f) => new T.SphereGeometry(r, 26, 16, a, b, e, f);
  if (l.hat === 'sapka') { const o = sph(.1, 0, PI * 2, 0, PI * .5); o.scale(.93, 1.02, 1.13); g.add(o, c, 0, .104, -.016, 0, -.1, 0, false, 0); g.add(new T.SphereGeometry(.009, 8, 6), c, 0, .206, -.03, 0, 0, 0, false, 0); const q = new T.CylinderGeometry(.09, .094, .007, 20, 1, false, -PI * .42, PI * .84); q.scale(.95, 1, 1.15); g.add(q, mid(c, .7), 0, .112, .056, 0, .14, 0, false, 0); }
  if (l.hat === 'kalap') { const h = [0x5a4632, 0x3f4a38, 0x6b5a48][l.k % 3]; g.cyl(.152, .156, .009, h, 0, .1, -.01, 28, 0, -.05, 0, 0); g.cyl(.08, .104, .092, h, 0, .145, -.012, 22, 0, -.05, 0, 0); g.cyl(.1045, .1055, .022, 0x1f1712, 0, .113, -.012, 22, 0, -.05, 0, 0); if (l.k % 2) { const f = new T.ConeGeometry(.011, .1, 6); f.scale(1, 1, .35); g.add(f, 0x2f7a5d, .1, .165, -.03, -.5, 0, -.25, false, 0); } }
  if (l.hat === 'cilinder') { g.cyl(.142, .145, .008, 0x17151b, 0, .1, -.01, 30, 0, -.05, 0, 0); g.cyl(.104, .096, .15, 0x1c1a22, 0, .178, -.012, 26, 0, -.05, 0, 0); g.cyl(.0985, .0985, .028, 0x8f1f4f, 0, .119, -.012, 26, 0, -.05, 0, 0); }
  if (l.hat === 'sisak') { const h = l.top === 0xf0c020 ? 0xf6f2ea : 0xf2c414, o = sph(.112, 0, PI * 2, 0, PI * .5); o.scale(.95, 1.02, 1.12); g.add(o, h, 0, .1, -.014, 0, -.08, 0, false, 0); g.cyl(.118, .124, .01, h, 0, .096, -.012, 28, 0, -.05, 0, 0); const q = new T.CylinderGeometry(.1, .103, .008, 20, 1, false, -PI * .4, PI * .8); g.add(q, h, 0, .106, .05, 0, .12, 0, false, 0); g.box(.02, .012, .16, mid(h, .9), 0, .208, -.024, 0, -.1, 0); }
  if (l.kendo != null) { const dome = (r, open, th) => { const f = q => q.scale(1, 1.2, 1.08); g.add(f(sph(r, PI / 2 + open, PI * 2 - open * 2, 0, th)), l.kendo, 0, .058, -.012, 0, 0, 0, false, 0); g.add(f(sph(r * 1.004, 0, PI * 2, 0, .98)), l.kendo, 0, .058, -.012, 0, .1, 0, false, 0); }; dome(.1195, .7, 2.3); for (const e of [-1, 1]) g.add(new T.ConeGeometry(.026, .09, 8), l.kendo, e * .022, -.072, .082, 0, .35, e * .5, false, 0); }
  if (l.mou) for (const e of [-1, 1]) { const m = new T.SphereGeometry(1, 12, 8); m.scale(.026, .0085, .012); g.add(m, l.h, e * .02, .0285, .104, e * .25, 0, e * -.25, false, 0); }
  return g;
}
function cardChest(l) { // ami a mellkason van: kötény, csillag, érem; a test hálójának koordinátáiban
  const g = new Kit(); if (l.apron) { const q = new T.CylinderGeometry(.13, .152, .34, 18, 1, true, -.72, 1.44); q.scale(1.1, 1, 1.02); g.add(q, 0xf1e6cf, 0, 1.18, .002, 0, 0, 0, false, 0); for (const e of [-1, 1]) g.box(.016, .13, .005, 0xf1e6cf, e * .082, 1.33, .088, 0, -.34, 0); }
  const star = (x, y, z, r, c, ry) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, q = i % 2 ? r * .45 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } const e = new T.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1 }); g.add(e, c, x, y, z, ry, -.18, 0, false, 0); };
  if (l.star) star(.075, 1.385, .098, .03, 0xe9c04a, .35); if (l.gold) { for (const e of [-1, 1]) g.box(.014, .12, .004, 0x8f1f2f, e * .024, 1.42, .1, 0, -.3, e * -.38); g.cyl(.026, .026, .006, 0xf0c040, 0, 1.352, .128, 20, 0, PI / 2 - .1, 0, 0); star(0, 1.352, .131, .015, 0xfff0b0, 0); } return g;
}
export function cardPerson(k) {
  const l = D.CARD[k].l, we = l.hat === 'western', p = A.makePerson({ look: l.k, helmet: l.hat === 'kobak', hat: l.hat === 'kobak' ? l.gold ? 0x24243a : 0x1f3a34 : undefined, top: l.top, hair: l.h, long: !!l.long, loose: !!l.long && l.hat !== 'kobak' && !we, jacket: !!l.tie || l.hat === 'kobak', pants: we ? 0x3a4d70 : 0x39404f, ...(we ? { cowboy: l.gold ? 0xf3ead6 : [0x8a5a34, 0x5a3a26, 0xd9c39a][l.k % 3], kend: l.kend, boot: 0x5a3218 } : l.kend != null ? { kend: l.kend } : {}), gloves: false });
  CHAT[k] ||= [cardHat(l).mesh(false), cardChest(l).mesh(false)]; const b = p.userData.b, [hat, ch] = CHAT[k]; if (hat.children?.length || hat.geometry) b.head.add(hat.clone()); if (ch.children?.length || ch.geometry) { const q = ch.clone(), e = b.chest.userData.at ||= p.userData.at('chest'); q.position.set(-e[0], -e[1], -e[2]); b.chest.add(q); } return p;
}
export const cardFace = k => facePic('k' + k, () => { const p = cardPerson(k); p.userData.detail(true); return p; }, 1.34, { cilinder: .055, western: .028, kalap: .02 }[D.CARD[k].l.hat] ?? -.012, 320);
