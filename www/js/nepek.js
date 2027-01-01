// A falubeliek alakja és arcképe: kendő, szalmakalap, molnársapka, bajusz.
import * as A from './art.js';
import * as D from './data.js';
import { facePic } from './world.js';
import { TM } from './look.js';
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

/* ---------- csikós: bő ing és gatya, pitykés mellény, magas szárú csizma, pörge kalap darutollal ---------- */
const CS = {}, sm = T.MathUtils.smoothstep;
// bő ruha csöve a test körül: R = [[közép, oldal, előre, oldalsugár, elősugár, redő, lengés, [csont, csont, súly]], …]
function tubes(list, n, N, bi) {
  const P = [], I = [], F = [], SI = [], SW = []; for (const R of list) { const b0 = P.length / 3; for (const [c, u, v, r1, r2, pl, fl, [a, b, k]] of R) for (let j = 0; j <= n; j++) { const q = j / n * PI * 2, w = 1 + pl * Math.sin(q * N), s = Math.sin(q) * r1 * w, o = Math.cos(q) * r2 * w; for (let i = 0; i < 3; i++) P.push(c[i] + u[i] * s + v[i] * o); F.push(fl); SI.push(bi(a), bi(b), 0, 0); SW.push(1 - k, k, 0, 0); } for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const a = b0 + i * (n + 1) + j; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } }
  const g = new T.BufferGeometry(), A = (k, v, s) => g.setAttribute(k, new T.Float32BufferAttribute(v, s)); A('position', P, 3); A('aF', F, 1); A('skinWeight', SW, 4); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); g.setIndex(I); g.computeVertexNormals(); g.userData.sh = 1; g.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.6); return g;
}
function csGeo(bi) {
  if (CS.cloth) return CS; const X = [1, 0, 0], Z = [0, 0, 1], cloth = [], boot = [];
  for (const s of [0, 1]) { const g = s ? -1 : 1, m = v => [v[0] * g, v[1], v[2]];
    cloth.push([[.94, .09, .088, .118, 0, 0], [.86, .094, .1, .124, .01, 0], [.76, .1, .112, .13, .02, .04], [.64, .104, .124, .139, .035, .14], [.53, .106, .135, .15, .05, .35], [.44, .106, .147, .162, .065, .7], [.365, .106, .158, .174, .08, 1], [.36, .106, .15, .166, .08, 1]].map(([y, x, a, b, pl, fl]) => [[x * g, y, .002], X, Z, a, b, pl, fl, y > .78 ? ['hips', 'ul' + s, sm(.96 - y, 0, .16)] : ['ul' + s, 'll' + s, 1 - sm(y, .42, .58)]]));
    const A = [.16, 1.392, -.012], B = [.345, 1.19, -.02], H = [.505, .995, 0], row = (p, q, t, r, pl, fl, w) => { const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d), e = d.map(v => v / l), u = [-e[1], e[0], 0], ul = Math.hypot(...u), U = u.map(v => v / ul), W = [e[1] * U[2] - e[2] * U[1], e[2] * U[0] - e[0] * U[2], e[0] * U[1] - e[1] * U[0]]; return [m(p.map((v, i) => v + d[i] * t)), m(U), m(W), r, r, pl, fl, w]; };
    cloth.push([row(A, B, .0, .052, 0, 0, ['chest', 'ua' + s, .6]), row(A, B, .14, .066, .01, 0, ['chest', 'ua' + s, .85]), row(A, B, .45, .07, .03, .1, ['ua' + s, 'la' + s, 0]), row(A, B, .8, .072, .04, .2, ['ua' + s, 'la' + s, .2]), row(B, H, .12, .078, .05, .35, ['ua' + s, 'la' + s, .8]), row(B, H, .42, .09, .07, .6, ['ua' + s, 'la' + s, 1]), row(B, H, .72, .108, .09, 1, ['ua' + s, 'la' + s, 1]), row(B, H, .73, .1, .09, 1, ['ua' + s, 'la' + s, 1])]);
    boot.push([[.452, .074, .076], [.455, .078, .08], [.435, .078, .08], [.43, .073, .075], [.33, .07, .071], [.24, .064, .066], [.17, .056, .064], [.125, .053, .066], [.1, .05, .064]].map(([y, a, b]) => [[.101 * g, y, y < .2 ? -.01 : -.004], X, Z, a, b, y < .22 && y > .11 ? .02 : 0, 0, ['foot' + s, 'll' + s, sm(y, .08, .16)]])); }
  CS.cloth = tubes(cloth, 40, 13, bi); CS.boot = tubes(boot, 22, 5, bi);
  { const k = new Kit(), L = [[0, .124], [.045, .121], [.078, .108], [.094, .082], [.1, .045], [.104, .006], [.14, .0], [.172, .01], [.19, .034], [.194, .056], [.187, .057], [.181, .036], [.166, .017], [.138, .008], [.1, .004]].map(v => new T.Vector2(...v)), g = new T.LatheGeometry(L, 40); g.scale(.98, 1, 1.1); k.add(g, 0x15120f, 0, 0, 0, 0, 0, 0, false, 0); const r = new T.CylinderGeometry(.1045, .1075, .024, 32, 1, true); r.scale(.98, 1, 1.1); k.add(r, 0x3a3f58, 0, .02, 0, 0, 0, 0, false, 0); for (const [a, h] of [[-.35, .24], [-.62, .2], [-.15, .2]]) { const f = new T.ConeGeometry(.017, h, 7); f.scale(.45, 1, 1); f.translate(0, h / 2, 0); f.rotateX(a); k.add(f, 0xe8e6df, .1, .03, -.03, 0, 0, -.16, false, 0); } CS.hat = k.mesh(false); }
  { const k = new Kit(); for (const e of [-1, 1]) { const q = new T.SphereGeometry(1, 12, 8); q.scale(.03, .0085, .012); k.add(q, 0x2a1a12, e * .023, .0285, .104, e * .28, 0, e * -.3, false, 0); } CS.mou = k.mesh(false); }
  { const k = new Kit(); k.box(.066, .034, .052, 0x1c1411, .102, 0, -.05, 0, 0, 0, 0); CS.heel = k.mesh(false); }
  for (const q of [CS.hat, CS.mou, CS.heel]) q.traverse(o => { if (o.geometry) o.geometry.userData.sh = 1; }); return CS;
}
// o.wind: mennyire lobog a ruha (0–1)
export function csikos(o = {}) {
  const c = o.top ?? 0x2d4a86, p = A.makePerson({ look: 31, helmet: false, top: c, pants: o.pants ?? c, boot: 0x120e0c, vest: 0x17130f, long: false, hair: 0x2a1a12, ...o }), R = p.userData, b = R.b, N = R.S.bones.map(q => q.name), g = csGeo(n => N.indexOf(n)), U = { uT: TM, uF: { value: (o.wind ?? 0) * .03 + .003 } };
  const cm = new T.MeshStandardMaterial({ color: c, roughness: .86, envMapIntensity: .5, side: T.DoubleSide }), bm = new T.MeshStandardMaterial({ color: 0x15100e, roughness: .3, envMapIntensity: .9, side: T.DoubleSide }); cm.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aF;uniform float uT,uF;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=vec3(sin(uT*11.+position.y*17.+position.x*9.),0.,sin(uT*13.+position.y*14.-position.x*12.)-.7)*aF*uF;'); }; cm.customProgramCacheKey = () => 'csikos';
  for (const [ge, mt] of [[g.cloth, cm], [g.boot, bm]]) { const q = new T.SkinnedMesh(ge, mt); q.bind(R.S, new T.Matrix4()); q.castShadow = q.receiveShadow = true; q.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.6); R.rig.add(q); R.mats.push(mt); }
  const hat = g.hat.clone(); hat.position.set(0, .142, -.008); hat.rotation.x = -.04; b.head.add(hat, g.mou.clone()); for (const s of [0, 1]) { const q = g.heel.clone(), e = R.at('foot' + s); q.position.set(-e[0] - (s ? .204 : 0), -e[1], -e[2]); b['foot' + s].add(q); } R.detail(true); return p;
}
