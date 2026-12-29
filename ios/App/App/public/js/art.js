// 3D modellek kódból: lovak, emberek, épületek, növények. Külső képfájl nincs.
import * as T from '../vendor/three.module.min.js';
import { has, dbl, size } from './sim.js';
import * as D from './data.js';
export { T };
export const C = h => new T.Color(h);
const V = (x, y, z) => new T.Vector3(x, y, z);
export const seed = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
const mix = (a, b, t) => a.clone().lerp(b, t);

/* ---------- anyagok ---------- */
export const M = {
  flat: new T.MeshLambertMaterial({ vertexColors: true }),
  coat: new T.MeshPhongMaterial({ vertexColors: true, shininess: 26, specular: 0x2a2622 }),
  hair: new T.MeshPhongMaterial({ vertexColors: true, shininess: 14, specular: 0x1c1a18, side: T.DoubleSide, flatShading: true }),
  glow: new T.MeshLambertMaterial({ color: 0x5b6f86, emissive: 0xffc56a, emissiveIntensity: 0 }),
  water: new T.MeshPhongMaterial({ color: 0x4fb4d8, shininess: 90, specular: 0xffffff, transparent: true, opacity: .88 }),
};

/* ---------- építőkészlet: színes alakzatok egy közös hálóba ---------- */
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; }
  add(geo, col, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, glow) {
    const m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1));
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m); g.computeVertexNormals(); const P = g.attributes.position.array;
    if (glow) { this.g.push(...P); return this; }
    this.p.push(...P); this.n.push(...g.attributes.normal.array); const c = col.isColor ? col : C(col); for (let i = 0; i < P.length; i += 3) this.c.push(c.r, c.g, c.b); return this;
  }
  box(w, h, d, col, x, y, z, ry, rx, rz) { return this.add(new T.BoxGeometry(w, h, d), col, x, y + h / 2, z, ry, rx, rz); }
  cyl(r1, r2, h, col, x, y, z, seg = 10, ry, rx, rz) { return this.add(new T.CylinderGeometry(r1, r2, h, seg), col, x, y + h / 2, z, ry, rx, rz); }
  ball(r, col, x, y, z, d = 1, sy = 1) { const g = new T.IcosahedronGeometry(r, d); g.scale(1, sy, 1); return this.add(g, col, x, y, z); }
  win(w, h, x, y, z, ry = 0) { this.box(w + .24, h + .24, .1, 0xffffff, x, y - .12, z, ry); const o = .06, dx = Math.sin(ry) * o, dz = Math.cos(ry) * o; this.add(new T.BoxGeometry(w, h, .06), 0, x + dx, y + h / 2, z + dz, ry, 0, 0, true); return this.box(.07, h, .1, 0xffffff, x + dx, y, z + dz, ry); }
  beam(a, b, r, col, seg = 6) { const A = V(...a), B = V(...b), L = A.distanceTo(B), g = new T.CylinderGeometry(r, r, L, seg), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); g.applyQuaternion(q); const m = A.add(B).multiplyScalar(.5); return this.add(g, col, m.x, m.y, m.z); }
  tri(w, h, d, col, x, y, z, ry = 0) { const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return this.add(g, col, x, y, z, ry); }
  // cserepes nyeregtető: gerinc az x (vagy ry szerint elforgatott) tengelyen, soronként kissé más árnyalat
  roof(w, h, d, col, x, y, z, ry = 0, rows = 6) {
    rows = Math.round(rows * 1.5);
    const a = C(col), sl = Math.hypot(d / 2, h), an = Math.atan2(h, d / 2);
    for (const s of [1, -1]) for (let i = 0; i < rows; i++) {
      const t = (i + .5) / rows, cy = h * (1 - t), cz = s * (d / 2) * t, g = new T.BoxGeometry(w + (i % 2) * .06, .16, sl / rows + .12); g.rotateX(s * an + (s > 0 ? -.05 : .05) * -1); g.translate(0, cy + .06, cz);
      this.add(g, mix(a, C(i % 2 ? 0x4a1a10 : 0xffd2a0), i % 2 ? .05 : .035), x, y, z, ry);
    }
    const r = new T.CylinderGeometry(.14, .14, w + .1, 6); r.rotateZ(Math.PI / 2); return this.add(r, mix(a, C(0x3a120c), .25), x, y + h + .1, z, ry);
  }
  mesh(shadow = true) {
    const G = new T.Group();
    if (this.p.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); const m = new T.Mesh(g, M.flat); m.castShadow = m.receiveShadow = shadow; G.add(m); }
    if (this.g.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.g, 3)); g.computeVertexNormals(); G.add(new T.Mesh(g, M.glow)); }
    return G;
  }
}

/* ---------- ló ---------- */
// gyűrűkből húzott test: [y, z, félszélesség, félmagasság, x?]
function loft(rings, seg = 14) {
  const P = [], I = [], n = rings.length;
  for (let i = 0; i < n; i++) {
    const a = rings[Math.max(0, i - 1)], b = rings[Math.min(n - 1, i + 1)], r = rings[i]; let ty = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(ty, tz) || 1; ty /= l; tz /= l;
    for (let k = 0; k < seg; k++) { const an = k / seg * Math.PI * 2, c = Math.cos(an) * r[2], s = Math.sin(an) * r[3]; P.push((r[4] || 0) + c, r[0] + s * tz, r[1] - s * ty); }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg, c = a + seg, d = b + seg; I.push(a, b, c, b, d, c); }
  for (const [e, f] of [[0, 1], [n - 1, 0]]) { const q = P.length / 3, r = rings[e], o = e * seg; P.push(r[4] || 0, r[0], r[1]); for (let k = 0; k < seg; k++) f ? I.push(q, o + (k + 1) % seg, o + k) : I.push(q, o + k, o + (k + 1) % seg); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  // ha kifordult, fordítsuk vissza
  const nrm = g.attributes.normal, mid = Math.floor(n / 2) * seg; if (nrm.getX(mid) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); } return g;
}
// köztes gyűrűk a simább formához (Catmull–Rom)
function fine(R, m) { const o = [], n = R.length, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < n - 1; i++) for (let k = 0; k < m; k++) { const t = k / m, a = R[Math.max(0, i - 1)], b = R[i], c = R[i + 1], d = R[Math.min(n - 1, i + 2)]; o.push(b.map((_, q) => { const v = cr(a[q], b[q], c[q], d[q], t); return q > 1 ? Math.max(.012, v) : v; })); } o.push(R[n - 1]); return o; }
const RG = {
  body: [[1.33, -1.07, .03, .04], [1.33, -1.04, .17, .19], [1.325, -.95, .285, .31], [1.315, -.78, .365, .395], [1.3, -.58, .372, .405], [1.255, -.36, .345, .375], [1.225, -.1, .365, .39], [1.212, .12, .365, .405], [1.22, .33, .335, .42], [1.255, .5, .3, .405], [1.27, .64, .262, .36], [1.27, .765, .185, .27], [1.27, .83, .07, .1], [1.27, .85, .02, .03]],
  neck: [[-.17, -.17, .03, .05], [-.13, -.14, .25, .32], [0, -.03, .245, .365], [.14, .09, .205, .335], [.29, .21, .168, .27], [.44, .32, .143, .215], [.58, .42, .124, .172], [.71, .5, .112, .142], [.8, .55, .1, .122], [.86, .58, .06, .07]],
  tail: [[0, .03, .035, .04], [-.02, -.05, .05, .055], [-.14, -.13, .075, .075], [-.36, -.17, .1, .09], [-.6, -.155, .1, .085], [-.8, -.12, .07, .06], [-.95, -.09, .015, .015]],
  fu: [[.12, 0, .1, .15], [0, 0, .115, .155], [-.18, .01, .095, .12], [-.36, .01, .068, .08], [-.5, .015, .062, .07], [-.56, .015, .055, .06]],
  fl: [[.03, 0, .056, .062], [-.05, 0, .055, .058], [-.2, -.005, .042, .046], [-.33, -.005, .043, .05], [-.385, .005, .053, .06], [-.43, .02, .044, .05], [-.445, .025, .058, .066], [-.53, .045, .078, .09], [-.531, .045, .02, .02]],
  hu: [[.2, .02, .12, .2], [.02, .03, .15, .25], [-.16, .02, .13, .2], [-.34, -.04, .085, .115], [-.48, -.1, .062, .08], [-.56, -.13, .055, .07]],
  hl: [[.04, -.01, .055, .07], [-.05, 0, .056, .065], [-.2, .02, .045, .05], [-.35, .035, .045, .052], [-.405, .045, .054, .062], [-.45, .06, .045, .052], [-.47, .065, .058, .068], [-.55, .085, .08, .092], [-.551, .085, .02, .02]],
};
RG.neck = fine(RG.neck, 3); RG.body = fine(RG.body, 2);
const GEO = {}; for (const k in RG) GEO[k] = loft(RG[k], k === 'body' ? 24 : k === 'neck' ? 22 : 10);
{ const n = GEO.neck.attributes.normal, p = GEO.neck.attributes.position, v = new T.Vector3(); for (let i = 0; i < n.count; i++) { const t = 1 - T.MathUtils.smoothstep(p.getY(i) + p.getZ(i), -.1, .5); if (t > 0) { v.set(n.getX(i), n.getY(i) + t * 1.05, n.getZ(i) + t * .15).normalize(); n.setXYZ(i, v.x, v.y, v.z); } } const b = GEO.body.attributes.normal, q = GEO.body.attributes.position; for (let i = 0; i < b.count; i++) { const t = T.MathUtils.smoothstep(q.getZ(i), .15, .5) * T.MathUtils.smoothstep(q.getY(i), 1.25, 1.5); if (t > 0) { v.set(b.getX(i) * (1 + t * .5), b.getY(i) * (1 - t * .3), b.getZ(i)).normalize(); b.setXYZ(i, v.x, v.y, v.z); } } }
// fej: rögzített tengely mentén [s, felső ív, alsó ív, félszélesség]; s=0 a tarkó, a végén az orr
const HA = [-.68, .733], HN = [.733, .68], HP = fine([[-.105, .03, .03, .015], [-.09, .075, .08, .075], [-.04, .118, .15, .105], [.03, .136, .212, .121], [.105, .138, .24, .127], [.18, .124, .222, .121], [.255, .106, .168, .103], [.33, .092, .126, .088], [.405, .084, .108, .081], [.47, .083, .106, .084], [.525, .078, .104, .085], [.565, .062, .088, .074], [.588, .036, .062, .05], [.596, .008, .03, .016]], 2);
const hpt = (s, n, x = 0) => [x, HA[0] * s + HN[0] * n, HA[1] * s + HN[1] * n], hAt = s => { let i = 0; while (i < HP.length - 2 && HP[i + 1][0] < s) i++; const a = HP[i], b = HP[i + 1], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a.map((v, q) => v + (b[q] - v) * t); };
function headLoft(rs, seg, grow = 0) { const P = [], I = []; rs.forEach(([s, a, b, w]) => { for (let k = 0; k < seg; k++) { const an = k / seg * Math.PI * 2, c = Math.cos(an), q = Math.sin(an), n = q > 0 ? q * (a + grow) : q * (b + grow), x = Math.sign(c) * Math.abs(c) ** .86 * (w + grow) * (q < 0 ? 1 - .3 * q * q : 1 - .1 * q); P.push(...hpt(s, n, x)); } }); for (let i = 0; i < rs.length - 1; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; I.push(a, b, a + seg, b, b + seg, a + seg); } if (!grow) { const q = P.length / 3, o = (rs.length - 1) * seg, e = rs[rs.length - 1]; P.push(...hpt(e[0] + .003, (e[1] - e[2]) / 2)); for (let k = 0; k < seg; k++) I.push(q, o + k, o + (k + 1) % seg); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
GEO.head = headLoft(HP, 20); const band = (s, w) => headLoft([hAt(s), hAt(s + w)], 20, .007);
// sörény: a nyak felületére simuló, tincsekre bontott lepel; hair = hossz
function maneGeo(hair, col, sd) {
  const R = RG.neck, P = [], I = [], cc = [], J = 7, rr = seed(sd * 13 + 7), i0 = 5, i1 = R.length - 3; let row = 0;
  for (let i = i0; i <= i1; i++, row++) {
    const a = R[i - 1], b = R[i + 1], r = R[i]; let ty = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(ty, tz); ty /= l; tz /= l; const t = row / (i1 - i0), ed = Math.min(1, t * 5 + .12) * Math.min(1, (1 - t) * 4 + .45), span = Math.min(92, (row % 2 ? 78 : 60) * hair) * (.86 + rr() * .3) * (.62 + .38 * Math.sin(Math.PI * (.2 + t * .7))), sh = (row % 2 ? .86 : 1.08) * (.96 + rr() * .08);
    for (let j = 0; j <= J; j++) { const u = j / J, an = (112 - u * (22 + span)) * Math.PI / 180, off = (.03 * (1 - u) ** .6 + .012) * ed * Math.min(1.3, hair), top = Math.max(0, 1 - Math.abs(an - Math.PI / 2) * 2.4) * .022 * ed, c = Math.cos(an) * (r[2] + off), s = Math.sin(an) * (r[3] + off + top); P.push(-c, r[0] + s * tz, r[1] - s * ty); cc.push(col.r * sh, col.g * sh, col.b * sh); }
    if (row) for (let j = 0; j < J; j++) { const p = (row - 1) * (J + 1) + j, q = p + J + 1; I.push(p, p + 1, q, p + 1, q + 1, q); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); return g;
}
const NOISE = (x, y, z, s) => Math.sin(x * 3.1 + s) * Math.cos(z * 2.7 + s * 1.7) + Math.sin(y * 4.3 + s * 2.3 + z * 1.9) * .7 + Math.sin((x + y) * 6.1 + s) * .25;

export function coatColors(h) {
  const g = h.g, e = has(g, 'E'), a = has(g, 'A'), c1 = has(g, 'C'), c2 = dbl(g, 'C'), flax = D.BREEDS[h.b].flax; let body, pt, mane;
  if (c2) { body = C(0xf0dfc0); pt = C(0xead3ac); mane = C(0xfaf1df); }
  else if (!e) { body = C(c1 ? 0xd9a441 : h.id % 3 ? 0x9a4a22 : 0x7a3418); pt = c1 ? C(0xcf9a3c) : body.clone().multiplyScalar(.82); mane = c1 ? C(0xf8ecd2) : flax ? C(0xf0dcae) : C(0x8d3f1b); }
  else if (a) { body = C(c1 ? 0xcfa25a : h.id % 3 === 0 ? 0x5b2c18 : h.id % 3 === 1 ? 0x7d3f1e : 0x6b3218); pt = C(0x1d1512); mane = C(0x17110f); }
  else { body = C(c1 ? 0x2f2622 : 0x211d20); pt = C(0x161316); mane = C(0x131013); }
  const G = has(g, 'G'), age = h.age; let gw = 0; if (G) { gw = T.MathUtils.clamp((age - 1.5) / 11, .12, 1); body = mix(body, C(0xeeeeee), .25 + gw * .72); pt = mix(pt, C(0x9a9aa0), .15 + gw * .7); mane = mix(mane, C(0xf4f4f4), .2 + gw * .75); if (gw < .7) body = mix(body, C(0x6e727c), .45 * (1 - gw)); }
  return { body, pt, mane, G, gw, dap: G && gw > .15 && gw < .8, roan: has(g, 'R'), tob: has(g, 'T'), pts: e && a && !c2, sock: h.sock, blaze: h.blaze, s: h.id * 1.37 + 2 };
}
const WHITE = C(0xf7f3ec), PINK = C(0xd9a79c), HOOF = C(0x3b322c);
function paint(geo, k, K, off, li = 0) {
  const g = geo.clone(), p = g.attributes.position, col = new Float32Array(p.count * 3), sockH = [.55, .3, .42, .2][li];
  const white = K.tob || (K.sock >> li & 1);
  for (let i = 0; i < p.count; i++) {
    const lx = p.getX(i), ly = p.getY(i), lz = p.getZ(i), x = lx + off[0], y = ly + off[1], z = lz + off[2]; let c = K.body;
    if (k === 'body') { c = mix(K.body, K.pt, Math.max(0, (1.0 - y) * .5)); if (y > 1.45) c = mix(c, WHITE, .05); }
    if (k === 'neck') c = mix(K.body, K.pt, .05);
    const hs = ly * HA[0] + lz * HA[1], hn = ly * HN[0] + lz * HN[1]; if (k === 'head') { const m = T.MathUtils.smoothstep(hs, .33, .52); c = mix(K.body, K.G ? C(0x55525a) : K.pt, m * (K.pts || K.G ? .9 : .35)); }
    const leg = k[0] === 'f' || k[0] === 'h' && k !== 'head';
    if (leg) { const low = k[1] === 'l' ? 1 : T.MathUtils.smoothstep(-ly, .1, .5); c = mix(K.body, K.pt, K.pts || K.G ? low : low * .4); }
    if (K.dap && (k === 'body' || k === 'neck' || leg && k[1] === 'u')) { const d = Math.sin(x * 21 + K.s) * Math.sin(y * 19 + 1) * Math.sin(z * 17 + K.s); c = mix(c, WHITE, Math.max(0, d) * .55); }
    if (K.roan && !(k === 'head') && !(leg && k[1] === 'l')) { const d = Math.sin(x * 97 + z * 61) * Math.sin(y * 83 + z * 47); c = mix(c, WHITE, .3 + d * .16); }
    if (K.tob && !leg && k !== 'head') c = mix(c, WHITE, T.MathUtils.smoothstep(NOISE(x * .75, y * .9, z * 1.05, K.s), .12, .34));
    if (K.tob && k === 'fu' + '' && NOISE(x, y, z, K.s) > .1) c = WHITE;
    if (k[1] === 'l' && leg) { if (white && ly < -.36 + sockH * .55) c = WHITE; if (ly < -.455) c = white ? C(0xb59f86) : HOOF; }
    if (k === 'head' && K.blaze && hn > hAt(hs)[1] * .5 && hs > (K.blaze === 3 ? .03 : .02) && hs < (K.blaze === 3 ? .13 : K.blaze === 2 ? .57 : .46)) { const bw = K.blaze === 2 ? .05 : K.blaze === 1 ? .022 : .04; c = mix(WHITE, c, T.MathUtils.smoothstep(Math.abs(lx), bw - .014, bw + .02)); }
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); return g;
}
const solid = (geo, c) => { const n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo; };
const mesh = (g, m = M.coat) => { const o = new T.Mesh(g, m); o.castShadow = true; o.receiveShadow = false; return o; };

export function makeHorse3D(h) {
  const K = coatColors(h), B = D.BREEDS[h.b], G = new T.Group(), rig = new T.Group(); G.add(rig); const R = { K };
  rig.add(mesh(paint(GEO.body, 'body', K, [0, 0, 0])));
  const neck = R.neck = new T.Group(); neck.position.set(0, 1.33, .47); rig.add(neck); neck.add(mesh(paint(GEO.neck, 'neck', K, [0, 1.33, .47])));
  const hair = (B.hair || 1) * (h.age < 1.5 ? .5 : 1); neck.add(mesh(maneGeo(hair, K.mane, h.id), M.hair));
  const head = R.head = new T.Group(); head.position.set(0, .83, .59); neck.add(head); head.add(mesh(paint(GEO.head, 'head', K, [0, 2.16, 1.06])));
  head.scale.setScalar((B.hs || 1) * 1.05); const put = (g, c, s, n, x, m) => { const o = mesh(solid(g, c), m); o.position.set(...hpt(s, n, x)); head.add(o); return o; }, dark = mix(K.body, C(0x120c0a), .72);
  for (const s of [1, -1]) {
    const lid = put(new T.SphereGeometry(.043, 10, 8), mix(K.body, K.pt, .2), .098, .062, s * .1); lid.scale.set(.62, .95, 1.15); put(new T.SphereGeometry(.03, 10, 8), C(0x0d0a08), .103, .056, s * .114); put(new T.SphereGeometry(.0085, 6, 5), C(0xffffff), .097, .07, s * .138);
    const ear = new T.Group(); ear.position.set(...hpt(-.035, .108, s * .066)); ear.rotation.set(.16, s * .35, -s * .2); head.add(ear); ear.add(mesh(solid(fine2([[-.03, 0, .026, .024], [.03, 0, .042, .03], [.08, .004, .041, .027], [.125, .012, .027, .018], [.168, .022, .003, .003]]), mix(K.body, K.pt, .2)))); const inn = mesh(solid(fine2([[0, .02, .018, .012], [.045, .022, .028, .014], [.09, .023, .022, .01], [.135, .026, .002, .002]]), dark)); ear.add(inn);
    const no = put(new T.SphereGeometry(.021, 9, 7), C(0x140d0d), .54, .018, s * .072); no.scale.set(.55, 1.25, .85); no.rotation.x = .5;
    const lip = new Kit(); lip.beam(hpt(.583, -.03, s * .05), hpt(.54, -.043, s * .0795), .0055, 0x1b1110, 5); lip.beam(hpt(.54, -.043, s * .0795), hpt(.475, -.05, s * .081), .0055, 0x1b1110, 5); const lm = lip.mesh(false); head.add(lm);
  }
  put(new T.SphereGeometry(.042, 10, 8), mix(K.body, K.G ? C(0x55525a) : K.pt, K.pts || K.G ? .9 : .35), .505, -.088, 0).scale.set(1.25, .8, 1.1);
  { const f = hair > 1 ? 1.25 : 1, pt = [[-.075, .135], [-.03, .162], [.03, .168], [.09, .16], [.145 * f, .142], [.185 * f, .122]], w = [.03, .045, .05, .046, .03, .004]; const fg = solid(loft(fine(pt.map(([s, n], i) => { const q = hpt(s, n); return [q[1], q[2], w[i] * f, i === 5 ? .004 : .02]; }), 2), 8), K.mane); head.add(mesh(fg, M.hair)); }
  bake(head);
  const tail = R.tail = new T.Group(); tail.position.set(0, 1.5, -.99); rig.add(tail); const tg = solid(GEO.tail.clone(), K.mane); tg.scale(hair > 1 ? 1.25 : 1, h.age < 1.5 ? .6 : 1, hair > 1 ? 1.2 : 1); tail.add(mesh(tg));
  R.legs = [];
  [['f', .165, 1.09, .47], ['f', -.165, 1.09, .47], ['h', .18, 1.11, -.67], ['h', -.18, 1.11, -.67]].forEach(([t, x, y, z], i) => {
    const u = new T.Group(); u.position.set(x, y, z); rig.add(u); u.add(mesh(paint(GEO[t + 'u'], t + 'u', K, [x, y, z], i))); const l = new T.Group(); l.position.set(0, t === 'f' ? -.55 : -.55, t === 'f' ? .015 : -.12); u.add(l); l.add(mesh(paint(GEO[t + 'l'], t + 'l', K, [x, y - .55, z], i))); R.legs.push([u, l]);
    if (B.hair && h.age > 2) { const f = mesh(solid(loft([[-.28, 0, .045, .05], [-.4, .01, .085, .09], [-.47, .03, .1, .11], [-.5, .04, .04, .05]], 8), K.mane)); l.add(f); }
  });
  // nyereg, alátét, kantár
  const tack = R.tack = new T.Group(); tack.visible = false; rig.add(tack); const kit = new Kit();
  const padc = C(h.pad || 0x5a2a6b); const pad = loft([[1.27, -.38, .385, .395], [1.25, -.3, .39, .405], [1.24, -.12, .388, .41], [1.235, .05, .385, .415], [1.24, .2, .36, .41]], 30); kit.add(cutLow(pad, .98), padc); const pad2 = loft([[1.28, -.4, .378, .386], [1.265, -.365, .388, .4]], 30); kit.add(cutLow(pad2, .96), 0xffffff);
  kit.add(cutLow(loft([[1.33, -.3, .2, .36], [1.3, -.22, .3, .37], [1.27, -.05, .385, .385], [1.28, .1, .33, .39], [1.31, .18, .18, .38]], 14), .86), 0x4a2614); kit.box(.3, .09, .1, 0x5b3019, 0, 1.66, -.27); tack.add(kit.mesh());
  const bk = new Kit(), LE = 0x2b1a12; bk.add(band(.335, .034), LE); bk.add(band(-.012, .024), LE); for (const s of [1, -1]) { bk.beam(hpt(0, .06, s * .123), hpt(.2, -.02, s * .128), .009, LE, 5); bk.beam(hpt(.2, -.02, s * .128), hpt(.46, -.045, s * .09), .009, LE, 5); bk.add(new T.TorusGeometry(.026, .006, 5, 12).rotateY(Math.PI / 2), 0xd9d9de, ...hpt(.468, -.05, s * .092)); } for (const s of [1, -1]) bk.beam(hpt(.47, -.055, s * .094), [s * .17, -.62, -.62], .01, LE, 4); const bridle = R.bridle = bk.mesh(); bridle.visible = false; head.add(bridle);
  const s = size(h), baby = h.age < 3 ? 1 - h.age / 3 : 0; G.scale.set(s * B.w, s, s); if (baby) { rig.scale.set(1 - baby * .12, 1, 1 - baby * .2); R.legs.forEach(l => l[0].scale.y = 1 + baby * .1); rig.position.y = baby * .1; R.head.scale.multiplyScalar(1 + baby * .14); }
  G.userData = R; R.rig = rig; R.y0 = rig.position.y; R.s = s; R.ph = Math.random(); R.graze = 0; return G;
}
// egy csoport hálóit egyetlen hálóvá olvasztja (kevesebb rajzolási hívás telefonon)
function bake(G) { const P = [], N = [], Q = [], keep = G.scale.x; G.scale.setScalar(1); G.position.set(0, 0, 0); const pos = [0, .83, .59]; G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(); G.traverse(o => { if (!o.isMesh) return; const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); Q.push(...g.attributes.color.array); o.geometry.dispose(); }); G.clear(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Q, 3)); G.add(mesh(g)); G.scale.setScalar(keep); G.position.set(...pos); }
function fine2(R) { return loft(fine(R, 2), 9); }
function cutLow(g, y) { const n = g.toNonIndexed(), p = n.attributes.position.array, o = []; for (let i = 0; i < p.length; i += 9) if (Math.max(p[i + 1], p[i + 4], p[i + 7]) > y) o.push(...p.slice(i, i + 9)); const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(o, 3)); return r; }

const PH = { walk: [.25, .75, 0, .5], trot: [0, .5, .5, 0], canter: [.62, .32, .32, 0] };
const GA = { walk: [.36, .5, 0], trot: [.5, .95, .05], canter: [.72, 1.15, .07] };
export const STRIDE = { walk: 1.75, trot: 2.7, canter: 3.7 };
// mód: idle, graze, walk, trot, canter, jump; ph: fázis (0..1), t: idő
export function poseHorse(G, mode, ph, t, o = {}) {
  const R = G.userData, L = R.legs, S = Math.sin, P2 = Math.PI * 2; let neck = 0, head = 0, pitch = 0, y = 0, tail = .08 * S(t * 1.7 + R.ph * 9);
  if (mode === 'idle' || mode === 'graze') {
    R.graze += ((mode === 'graze' ? 1 : 0) - R.graze) * .06; const z = R.graze, r = R.ph * 7; neck = z * 1.5 + S(t * .8 + r) * .03; head = -z * .3 + S(t * 2.3 + r) * .05 * z;
    L.forEach(([u, l], i) => { u.rotation.set(i === 0 ? -z * .22 : i === 1 ? z * .12 : 0, 0, 0); l.rotation.x = i === 3 && !z ? .0 : 0; });
  } else if (mode === 'jump') {
    R.graze = 0; const k = ph, up = S(Math.PI * k); pitch = -.42 * Math.cos(Math.PI * k); neck = .25 * up - .05; head = -.1;
    const f = T.MathUtils.smoothstep(k, 0, .25) * (1 - T.MathUtils.smoothstep(k, .68, .95)), hb = 1 - T.MathUtils.smoothstep(k, .0, .3), hf = T.MathUtils.smoothstep(k, .35, .6);
    for (const i of [0, 1]) { L[i][0].rotation.x = -1.25 * f - .55 * (1 - f) * (k > .5 ? 1 : .3); L[i][1].rotation.x = 1.9 * f; } for (const i of [2, 3]) { L[i][0].rotation.x = .75 * hb - .1 + (hf ? .35 * hf * (1 - T.MathUtils.smoothstep(k, .85, 1)) : 0); L[i][1].rotation.x = 1.25 * hf * (1 - T.MathUtils.smoothstep(k, .82, 1)); }
  } else {
    R.graze *= .85; const [A, Bn, bob] = GA[mode], pr = PH[mode], amp = o.amp ?? 1;
    L.forEach(([u, l], i) => { const p = ph + pr[i], a = S(P2 * p), up = Math.max(0, Math.cos(P2 * p)); u.rotation.x = -A * amp * a * (i < 2 ? 1 : .85) - up * (i < 2 ? .3 : .22) * amp; l.rotation.x = Bn * up * (i < 2 ? 1.15 : .95) * amp; });
    y = bob * Math.abs(S(P2 * (mode === 'trot' ? ph : ph * .5 + .2))); if (mode === 'canter') { pitch = .075 * S(P2 * ph + .6); neck = .12 * S(P2 * ph + 2.2) + .22; head = -.05; tail += .55; } else if (mode === 'trot') { neck = o.frame ? -.12 : .06; head = o.frame ? .62 : 0; tail += .2; } else { neck = .2 + .05 * S(P2 * ph * 2); }
    neck += R.graze * 1.45;
  }
  if (o.frame && mode === 'canter') { neck = -.05 + .06 * S(P2 * ph + 2.2); head = .55; }
  { const k = Math.max(0, Math.min(1, neck / 1.5)); R.neck.position.set(0, 1.33 - .085 * k, .47 - .05 * k); } R.neck.rotation.x = neck; R.head.rotation.x = head; R.rig.rotation.x = pitch; R.rig.position.y = R.y0 + y; R.tail.rotation.set(tail, 0, .12 * S(t * 2.1 + R.ph * 5));
}

/* ---------- ember ---------- */
const SKIN = [0xf1c7a5, 0xe5b08a, 0xc98d64, 0xf6d5bb], HAIR = [0x2a1a14, 0x5a3420, 0xb9803f, 0xe0bd74, 0x7a2e18, 0x151318], TOPS = [0x2d6fb7, 0xd8433b, 0x2f8f6b, 0xf0a92b, 0x7c4bb0, 0xe26a94, 0x28405e, 0xf3efe6];
export function makePerson(o = {}) {
  const r = seed((o.look || 1) * 7 + 3); r(); const sk = C(SKIN[Math.floor(r() * 4)]), ha = C(HAIR[Math.floor(r() * 6)]), top = C(o.top ?? TOPS[Math.floor(r() * 8)]), pants = C(o.pants ?? (r() < .5 ? 0xf1ece2 : 0x39404f)), boot = C(0x221713), G = new T.Group(), R = {}, long = o.long ?? r() < .6;
  const lm = (rings, c, s = 9) => mesh(solid(loft(rings, s), c), M.flat); const body = R.body = new T.Group(); body.position.y = .9; G.add(body);
  body.add(lm([[-.08, 0, .02, .02], [-.06, 0, .15, .11], [.1, 0, .145, .1], [.3, .01, .175, .115], [.44, .01, .19, .11], [.52, 0, .13, .085], [.56, 0, .055, .055], [.64, .01, .05, .05]], top, 10));
  const hd = R.hd = new T.Group(); hd.position.set(0, .74, .02); body.add(hd); const hg = new T.SphereGeometry(.125, 12, 9); hg.scale(.92, 1.08, 1); hd.add(mesh(solid(hg, sk), M.flat));
  for (const s of [1, -1]) { const e = mesh(solid(new T.SphereGeometry(.014, 6, 5), C(0x1a1210)), M.flat); e.position.set(s * .045, .015, .115); hd.add(e); }
  if (o.helmet !== false) { const k = new Kit(), hc = o.hat ?? 0x1d1a24; k.add(new T.SphereGeometry(.148, 12, 7, 0, 7, 0, 1.62), hc, 0, .02, -.005); k.box(.2, .02, .11, hc, 0, .02, .15); hd.add(k.mesh()); }
  else { const k = new Kit(); k.add(new T.SphereGeometry(.14, 10, 7, 0, 7, 0, 1.75), ha, 0, .015, -.018, 0, -.25); hd.add(k.mesh()); }
  if (long) { const pt = lm([[.02, -.11, .03, .03], [-.04, -.16, .05, .045], [-.18, -.17, .045, .04], [-.3, -.15, .01, .01]], ha, 7); hd.add(pt); }
  R.arm = []; R.leg = [];
  for (const s of [1, -1]) {
    const a = new T.Group(); a.position.set(s * .2, .45, 0); body.add(a); a.add(lm([[.04, 0, .05, .05], [0, 0, .058, .058], [-.24, 0, .045, .045], [-.27, 0, .03, .03]], top, 7)); const f = new T.Group(); f.position.y = -.25; a.add(f); f.add(lm([[.02, 0, .042, .042], [-.18, 0, .035, .035]], top, 7)); f.add(lm([[-.17, 0, .034, .034], [-.25, .01, .034, .04], [-.28, .01, .01, .01]], sk, 6)); R.arm.push([a, f]);
    const l = new T.Group(); l.position.set(s * .085, .9, 0); G.add(l); l.add(lm([[.03, 0, .075, .085], [-.1, 0, .083, .092], [-.4, 0, .058, .062], [-.45, 0, .05, .05]], pants, 8)); const k = new T.Group(); k.position.y = -.42; l.add(k); k.add(lm([[.03, 0, .06, .066], [-.1, -.01, .063, .068], [-.36, 0, .045, .05], [-.4, .02, .05, .075], [-.47, .05, .05, .115], [-.475, .05, .01, .01]], boot, 8)); R.leg.push([l, k]);
  }
  R.k = o.kid ? .66 : 1; G.scale.setScalar(R.k); G.userData = R; return G;
}
export function posePerson(G, mode, ph = 0, o = {}) {
  const R = G.userData, S = Math.sin, a = R.arm, l = R.leg;
  if (mode === 'walk' || mode === 'stand') { const k = mode === 'walk' ? 1 : 0, s = S(ph * Math.PI * 2) * k; R.body.position.set(0, .9, 0); R.body.rotation.x = 0; l.forEach(([u, d], i) => { const q = i ? -s : s; u.position.y = .9; u.rotation.set(-.5 * q, 0, 0); d.rotation.x = Math.max(0, i ? Math.cos(ph * 6.283) : -Math.cos(ph * 6.283)) * -.0 + Math.max(0, -q) * .5; }); a.forEach(([u, f], i) => { u.rotation.set((i ? -1 : 1) * .5 * s, 0, (i ? -1 : 1) * .1); f.rotation.x = -.35; }); return; }
  // lovaglóülés: a figura origója a nyereg
  const j = mode === 'jump' ? 1 : mode === 'half' ? .55 : 0, b = o.bob || 0; R.body.position.set(0, .02 + j * .16 + b, j * .05); R.body.rotation.x = .06 + j * .75;
  l.forEach(([u, d], i) => { const s = i ? -1 : 1; u.position.set(s * .12, .02 + j * .12 + b, .02); u.rotation.set(-.95 - j * .15, 0, s * .52); d.rotation.x = 1.05 + j * .35; });
  a.forEach(([u, f], i) => { u.rotation.set(-.55 - j * .5, 0, (i ? -1 : 1) * .08); f.rotation.x = -.95 + j * .5; });
}
// lovas a lóra: visszaadja a figurát a nyeregben
export function mount(horse, person) { const g = new T.Group(); g.position.set(0, 1.6, -.1); const s = horse.scale; g.scale.set(1 / s.x, 1 / s.y, 1 / s.z); g.add(person); horse.userData.rig.add(g); horse.userData.tack.visible = horse.userData.bridle.visible = true; posePerson(person, 'sit'); return g; }
export function unmount(horse, g) { horse.userData.rig.remove(g); horse.userData.tack.visible = horse.userData.bridle.visible = false; }

/* ---------- felirat ---------- */
export function label(text, w, h, bg, fg, font = '900 92px Sansita, Georgia, serif') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d'); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); } x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = c.height * .74; do { x.font = font.replace('92px', s + 'px'); s -= 4; } while (x.measureText(text).width > 950 && s > 10); x.fillText(text, 512, c.height * .54);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t, transparent: !bg }));
}

/* ---------- épületek (bejárat +z felé) ---------- */
const WALL = 0xf6efe0, WALL2 = 0xe9dcc2, STONE = 0xa79a8a, TILE = 0xb5482c, WOOD = 0x7a4a2a, WOODL = 0xa8733f, GREEN = 0x2f5d4a, PLUM = 0x5a2a6b, SAND = 0xe3c78f, STRAW = 0xe2b84e;
const halfDoor = (k, x, z, w = 1.5, col = GREEN) => { k.box(w + .3, 2.6, .12, 0xffffff, x, .3, z); k.box(w, 2.35, .14, 0x2a1a14, x, .32, z + .02); k.box(w, 1.15, .2, col, x, .32, z + .05); k.beam([x - w / 2 + .1, .4, z + .17], [x + w / 2 - .1, 1.4, z + .17], .04, 0xffffff, 4); k.beam([x + w / 2 - .1, .4, z + .17], [x - w / 2 + .1, 1.4, z + .17], .04, 0xffffff, 4); };
const muskatli = (k, x, y, z, w = 1.2) => { k.box(w, .2, .28, WOOD, x, y, z); for (let i = 0; i < 5; i++) k.ball(.13, i % 2 ? 0xe23b4a : 0xf06a78, x - w / 2 + .12 + i * (w - .24) / 4, y + .27, z + .02, 0); for (let i = 0; i < 4; i++) k.ball(.12, 0x3f8f3a, x - w / 2 + .25 + i * (w - .3) / 4, y + .18, z + .05, 0); };
export const STABLEW = [10, 15, 19, 23, 27];
export const BLD = {
  stable(l) {
    const k = new Kit(), w = STABLEW[l - 1], n = [3, 4, 6, 7, 8][l - 1], d = 7; k.box(w, .3, d, STONE, 0, 0, 0); k.box(w - .2, 3.1, d - .2, WALL, 0, .3, 0); k.box(w - .1, .5, d - .1, 0xc9b79c, 0, .3, 0);
    k.tri(d + .1, 2.7, .3, WALL, w / 2 - .25, 3.4, 0, Math.PI / 2); k.tri(d + .1, 2.7, .3, WALL, -w / 2 + .25, 3.4, 0, Math.PI / 2); k.roof(w + 1, 2.9, d + (l > 1 ? 1.2 : 1.2), TILE, 0, 3.35, 0, 0, 8);
    const gap = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + gap * (i + .5); if (l > 2 && Math.abs(x) < 1.6) continue; halfDoor(k, x, d / 2 - .08); }
    if (l > 1) { for (let i = 0; i <= n; i++) { const x = -w / 2 + gap * i; k.box(.22, 2.9, .22, WOODL, x, 0, d / 2 + 1.7); k.beam([x, 2.4, d / 2 + 1.7], [x + .55, 2.95, d / 2 + 1.7], .06, WOODL, 4); if (i) k.beam([x, 2.4, d / 2 + 1.7], [x - .55, 2.95, d / 2 + 1.7], .06, WOODL, 4); } k.box(w + .5, .2, .24, WOODL, 0, 2.9, d / 2 + 1.7); const g = new T.BoxGeometry(w + .9, .12, 2.4); g.rotateX(.2); k.add(g, 0x9d3d25, 0, 3.22, d / 2 + .85); k.box(w, .12, 2.2, STONE, 0, 0, d / 2 + .9); for (let i = 1; i < n; i += 2) muskatli(k, -w / 2 + gap * i, 1.1, d / 2 + 1.75, 1); }
    if (l > 2) { k.box(4, 5, 1, WALL, 0, .3, d / 2 - .3); k.tri(4.6, 1.8, 1, WALL, 0, 5.3, d / 2 - .3); k.roof(2.6, 1.9, 5.2, TILE, 0, 5.3, d / 2 - .8, Math.PI / 2, 5); k.box(2.8, 3.1, .2, 0x2a1a14, 0, .3, d / 2 + .2); k.box(1.35, 3.0, .16, GREEN, -1.8, .32, d / 2 + .36, .5); k.box(1.35, 3.0, .16, GREEN, 1.8, .32, d / 2 + .36, -.5); k.win(.9, .9, 0, 4.2, d / 2 + .22); }
    if (l > 3) { k.box(1.5, 1.4, 1.5, 0xffffff, 0, 6.2, -.6); for (const r of [0, Math.PI / 2]) k.box(.9, .8, 1.56, GREEN, 0, 6.5, -.6, r); k.add(new T.ConeGeometry(1.35, 1.3, 4), TILE, 0, 8.25, -.6, Math.PI / 4); k.cyl(.03, .03, .9, 0x333333, 0, 8.8, -.6); k.box(.9, .1, .04, 0xd8a52c, .1, 9.5, -.6); k.box(.3, .32, .04, 0xd8a52c, .5, 9.5, -.6); }
    if (l > 4) for (const s of [1, -1]) { k.box(5.5, 3.6, 9, WALL, s * (w / 2 + 1.6), .0, 1.6); k.box(5.6, .4, 9.1, STONE, s * (w / 2 + 1.6), 0, 1.6); k.tri(5.6, 2.2, .3, WALL, s * (w / 2 + 1.6), 3.6, 6.0); k.roof(9.8, 2.4, 6.6, TILE, s * (w / 2 + 1.6), 3.55, 1.6, Math.PI / 2, 7); k.win(1.2, 1.3, s * (w / 2 + 1.6) - 1.3, 1.3, 6.1); k.win(1.2, 1.3, s * (w / 2 + 1.6) + 1.3, 1.3, 6.1); }
    for (const s of [-1, 1]) if (l < 5) k.win(1, .9, s * (w / 2 - .02), 1.6, 0, s * Math.PI / 2); return k.mesh();
  },
  hay(l) {
    const k = new Kit(), w = 7 + l * 1.4; for (const x of [-w / 2, 0, w / 2]) for (const z of [-2.6, 2.6]) k.box(.3, 3.6, .3, WOOD, x, 0, z); k.box(w, .15, 5.6, 0xc9a86b, 0, 0, 0); k.box(w, 2, .12, WOODL, 0, 1.6, -2.65); k.roof(w + 1, 2, 6.8, l > 2 ? TILE : 0x8d6a48, 0, 3.6, 0, 0, 6);
    const r = seed(5), rows = 1 + l; for (let y = 0; y < Math.min(3, rows); y++) for (let i = 0; i < Math.floor(w / 1.5) - y; i++) for (let z = 0; z < 2; z++) k.box(1.35, .85, 1.4, mix(C(STRAW), C(0xb98a2e), r() * .4), -w / 2 + 1 + i * 1.5 + y * .7, .15 + y * .87, -1.5 + z * 1.6, r() * .1 - .05);
    const g = new T.CylinderGeometry(.75, .75, 1.3, 14); g.rotateX(Math.PI / 2); k.add(g, STRAW, w / 2 + 1.6, .75, 1.2, .4); if (l > 1) k.add(g, 0xd2a640, w / 2 + 1.8, .75, -.7, .1); if (l > 2) k.add(g, STRAW, w / 2 + 1.7, 2.1, .3, .3); return k.mesh();
  },
  round(l) { const k = new Kit(), r = l > 1 ? 7 : 6; k.cyl(r, r, .1, SAND, 0, .02, 0, 36); fenceRing(k, r, l > 1 ? 0xffffff : WOODL, l > 1 ? 3 : 2); return k.mesh(); },
  paddockAt(i, l) { const k = new Kit(), [w, d] = [20, i === 2 ? 14 : 16]; fence(k, w, d, l > 1 ? 0xffffff : WOODL, l > 2 ? 3 : 2, [w / 2, 0]); k.box(2.2, .5, .8, 0x8a8f96, -w / 2 + 2.2, .0, -d / 2 + 1.2); k.box(1.9, .06, .55, 0x54b5d6, -w / 2 + 2.2, .46, -d / 2 + 1.2); if (l > 3) { for (const [x, z] of [[-3.4, 0], [3.4, 0], [-3.4, 4], [3.4, 4]]) k.box(.2, 2.6, .2, WOOD, x, 0, z - d / 2 + 1); const g = new T.BoxGeometry(8, .15, 5.2); g.rotateX(-.12); k.add(g, TILE, 0, 2.75, 3 - d / 2); k.box(2, .9, 1, STRAW, 0, 0, 2.5 - d / 2); } if (l > 4) { const q = seed(i * 13 + 7); for (let j = 0; j < 30; j++) { const e = j % 2 ? 1 : -1, x = (q() - .5) * (w - 3), z = e * (d / 2 - .7 - q() * .8); k.ball(.24, 0x4f8f3e, x, .16, z, 0); k.ball(.1, [0x9a7be0, 0xffffff, 0xffd54a][j % 3], x + .05, .42, z, 0); } } if (l > 5) for (const x of [-5.5, 5.5]) { for (const [a, b] of [[-2, -1.6], [2, -1.6], [2, 1.6], [-2, 1.6]]) k.cyl(.06, .08, 2.9, 0xffffff, x + a, 0, 3.4 + b, 6); const g = new T.BoxGeometry(4.8, .08, 4); g.rotateX(.14); k.add(g, i % 2 ? 0xffc52e : 0xfaf4e6, x, 3, 3.4); } return k.mesh(); },
  sand(l) { const k = new Kit(), w = 18, d = 30; k.box(w, .1, d, l > 2 ? 0xeedaae : SAND, 0, .02, 0); if (l < 2) fence(k, w, d, WOODL, 2, [-w / 2, 6], true); else { for (const s of [-1, 1]) { for (let i = 0; i < 10; i++) k.box(.14, .42, 2.7, 0xffffff, s * w / 2, .1, -d / 2 + 1.5 + i * 3); for (let i = 0; i < 6; i++) if (s < 0 || Math.abs(i - 2.5) > 1) k.box(2.7, .42, .14, 0xffffff, -w / 2 + 1.5 + i * 3, .1, s * d / 2); } const L = [[-1, 0, 'E'], [1, 0, 'B'], [-1, 10, 'K'], [1, 10, 'F'], [-1, -10, 'H'], [1, -10, 'M'], [0, -15, 'C']]; for (const [s, z] of L) { k.box(.7, .9, .7, PLUM, s ? s * (w / 2 + .9) : 0, 0, z + (s ? 0 : -.9)); k.ball(.42, 0x4fa044, s ? s * (w / 2 + .9) : 0, 1.15, z + (s ? 0 : -.9), 1); k.ball(.18, 0xffd54a, s ? s * (w / 2 + .9) : .1, 1.5, z + (s ? 0 : -.7), 0); } } if (l > 2) { k.box(4, .5, 3, WOODL, 0, 0, -d / 2 - 3.4); k.box(3.6, 2.2, .15, WALL, 0, .5, -d / 2 - 4.7); k.box(.15, 2.2, 2.6, WALL, -1.8, .5, -d / 2 - 3.5); k.box(.15, 2.2, 2.6, WALL, 1.8, .5, -d / 2 - 3.5); k.roof(4.4, 1, 3.6, PLUM, 0, 2.7, -d / 2 - 3.4, 0, 4); } return k.mesh(); },
  club(l) { const k = new Kit(), w = 8 + l; k.box(w + 1, .35, 7.4, STONE, 0, 0, .4); k.box(w, 3, 5.6, l > 2 ? WALL : 0xf3e3c3, 0, .35, 0); k.tri(5.7, 2.2, .25, WALL, w / 2 - .2, 3.35, 0, Math.PI / 2); k.tri(5.7, 2.2, .25, WALL, -w / 2 + .2, 3.35, 0, Math.PI / 2); k.roof(w + 1, 2.4, 7, TILE, 0, 3.3, 0, 0, 7); k.box(1.4, 2.3, .15, PLUM, 0, .35, 2.82); for (const s of [-1, 1]) { k.win(1.3, 1.3, s * 2.6, 1.3, 2.82); muskatli(k, s * 2.6, 1.0, 3.0, 1.4); if (w > 9) k.win(.9, 1.3, s * 4.3, 1.3, 2.82); } k.box(.6, 1.6, .6, 0xa9553c, w / 4, 5, -.8); if (l > 1) { k.box(w, .2, 4, WOODL, 0, .15, 5.2); for (const s of [-1, 1]) { k.cyl(.05, .05, 2.3, 0xffffff, s * 2.8, .3, 5.4); k.add(new T.ConeGeometry(1.5, .7, 8), s > 0 ? 0xffc52e : PLUM, s * 2.8, 2.8, 5.4); k.cyl(.6, .6, .08, 0xffffff, s * 2.8, 1.05, 5.4); for (let i = 0; i < 3; i++) k.box(.4, .5, .4, WOOD, s * 2.8 + Math.cos(i * 2.1) * 1.05, .35, 5.4 + Math.sin(i * 2.1) * 1.05); } } if (l > 2) { k.box(5, 2.4, 4.4, WALL, 0, 4.8, 0); k.roof(5.8, 1.6, 5.4, TILE, 0, 7.2, 0, 0, 5); k.win(1.2, 1.2, -1.2, 5.4, 2.24); k.win(1.2, 1.2, 1.2, 5.4, 2.24); } return k.mesh(); },
  jump(l) { const k = new Kit(), w = 24, d = 30; k.box(w, .1, d, l > 1 ? SAND : 0x8fb964, 0, .02, 0); fence(k, w, d, 0xffffff, 2, [-w / 2, 0]); JUMPS.slice(0, 2 + l * 2).forEach(([x, z, r], i) => obstacle(k, x, z, r, .7 + l * .12, i)); if (l > 2) for (let i = 0; i < 6; i++) flagpole(k, -10 + i * 4, -d / 2 - 1, i); return k.mesh(); },
  trail(l) { const k = new Kit(); const lg = (x, z, r) => { for (const y of [.3, .75]) k.beam([x - Math.cos(r) * 2, y, z + Math.sin(r) * 2], [x + Math.cos(r) * 2, y, z - Math.sin(r) * 2], .26, 0x7d5433, 8); }; lg(-8, 6, .3); lg(2, -3, -.4); lg(9, 5, .9); k.box(1, 1.5, .12, WOOD, -13, 0, 9, .4); k.box(1.6, .6, .1, 0xf3e3c3, -13, 1.1, 9.1, .4); if (l > 1) { k.box(3.4, 1, .9, 0x3d7a37, -2, 0, -10, .5); k.box(3.6, .3, 1, WOODL, -2, 0, -10, .5); lg(8, -11, 1.4); } return k.mesh(); },
  tack(l) { const k = new Kit(); k.box(6, .3, 5, STONE, 0, 0, 0); k.box(5.6, 2.6, 4.6, l > 1 ? WALL : WOODL, 0, .3, 0); k.tri(4.7, 1.7, .2, l > 1 ? WALL : WOODL, 2.7, 2.9, 0, Math.PI / 2); k.tri(4.7, 1.7, .2, l > 1 ? WALL : WOODL, -2.7, 2.9, 0, Math.PI / 2); k.roof(6.6, 1.8, 5.8, l > 1 ? TILE : 0x5e7a68, 0, 2.85, 0, 0, 5); k.box(1.2, 2.1, .14, WOOD, -1, .3, 2.32); k.win(1.4, 1.1, 1.3, 1.1, 2.32); k.beam([3.6, .9, 1.4], [3.6, .9, -1.4], .2, WOOD, 8); k.box(.1, .9, .1, WOOD, 3.6, 0, 1.2); k.box(.1, .9, .1, WOOD, 3.6, 0, -1.2); k.box(.7, .16, .6, 0x4a2614, 3.6, 1.05, .5); k.box(.7, .16, .6, 0x7a3f1d, 3.6, 1.05, -.5); return k.mesh(); },
  vet(l) { const k = new Kit(), w = 5 + l * 1.4; k.box(w + .4, .3, 5.4, STONE, 0, 0, 0); k.box(w, 2.8, 5, 0xffffff, 0, .3, 0); k.tri(5.1, 1.8, .2, 0xffffff, w / 2 - .1, 3.1, 0, Math.PI / 2); k.tri(5.1, 1.8, .2, 0xffffff, -w / 2 + .1, 3.1, 0, Math.PI / 2); k.roof(w + 1, 1.9, 6.2, 0x3e8c96, 0, 3.05, 0, 0, 6); k.box(1.3, 2.2, .14, 0x3e8c96, -.9, .3, 2.52); k.win(1.3, 1.1, 1.2, 1.2, 2.52); k.box(.9, .26, .1, 0xd8433b, 1.2, 2.72, 2.56); k.box(.26, .9, .1, 0xd8433b, 1.2, 2.4, 2.56); if (l > 1) { k.cyl(2.6, 2.6, .5, 0x9fb3bd, w / 2 + 3.4, 0, 0, 20); k.cyl(2.3, 2.3, .06, 0x54b5d6, w / 2 + 3.4, .5, 0, 20); } return k.mesh(); },
  foal(l) { const k = new Kit(), w = 22, d = 26; fence(k, w, d, 0xffffff, 3, [w / 2, 0]); k.box(6, 2.3, 3.4, 0x9b5f36, -5, 0, -9); k.box(5, 1.8, .2, 0x2a1a14, -5, 0, -7.3); k.roof(7, 1.3, 4.6, 0x5e7a68, -5, 2.3, -9, 0, 4); for (let i = 0; i < 9; i++) k.ball(.16, [0xffffff, 0xffd54a, 0xe78bb0][i % 3], -8 + (i * 47 % 17), .16, -3 + (i * 31 % 13), 0); if (l > 1) { obstacle(k, 3, 3, .3, .25, 1); obstacle(k, 6, -5, 1.2, .25, 4); for (let i = 0; i < 5; i++) k.beam([-4 + i * .9, .08, 8], [-4 + i * .9, .08, 10.4], .08, i % 2 ? 0xffffff : 0xd8433b, 6); } return k.mesh(); },
  truck(l) { const k = new Kit(); k.box(11, .06, 9, 0xb9b0a2, 0, .02, 0); const wh = (x, z, r = .45) => { const g = new T.CylinderGeometry(r, r, .3, 12); g.rotateX(Math.PI / 2); k.add(g, 0x222226, x, r, z); k.add(new T.CylinderGeometry(r * .5, r * .5, .32, 8).rotateX(Math.PI / 2), 0xcccccc, x, r, z); }; if (l === 1) { k.box(2.9, 1.9, 1.8, 0xffffff, -2, .5, 0); k.box(2.95, .4, 1.84, PLUM, -2, 1, 0); k.add(new T.CylinderGeometry(.92, .92, 2.9, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), 0xeeeeee, -2, 2.38, 0); wh(-2.4, .95); wh(-1.6, .95); k.box(3.6, .9, 1.7, 0x2d6fb7, 2.2, .5, 0); k.box(2, .8, 1.5, 0x9fd0e6, 2.1, 1.35, 0); wh(1.1, .85); wh(3.3, .85); } else { const L = l === 2 ? 5.2 : 7; k.box(L, 2.6, 2.3, 0xffffff, -1, .8, 0); k.box(L + .04, .55, 2.34, PLUM, -1, 1.3, 0); k.box(L + .05, .14, 2.35, 0xffc52e, -1, 1.95, 0); for (let i = 0; i < l + 1; i++) k.box(.7, .5, 2.36, 0x7db7cf, -1 - L / 2 + 1 + i * 1.4, 2.5, 0); k.box(1.7, 2.3, 2.2, PLUM, L / 2 + .1, .6, 0); k.box(.3, .9, 2, 0x9fd0e6, L / 2 + .85, 1.7, 0); for (const x of [-1 - L / 2 + 1, -1 - L / 2 + 2, L / 2]) wh(x, 1.05, .55); } return k.mesh(); },
  hall(l) { const k = new Kit(), w = 24, d = 16; k.box(w, .4, d, STONE, 0, 0, 0); k.box(w - .3, 4.4, d - .3, 0xefe4cf, 0, .3, 0); k.box(w - .2, 1.5, d - .2, WOODL, 0, .3, 0); k.tri(d, 4, .3, 0xefe4cf, w / 2 - .3, 4.7, 0, Math.PI / 2); k.tri(d, 4, .3, 0xefe4cf, -w / 2 + .3, 4.7, 0, Math.PI / 2); k.roof(w + 1.2, 4.2, d + 1.8, l > 1 ? PLUM : 0x47695c, 0, 4.6, 0, 0, 10); for (let i = 0; i < 7; i++) if (i !== 3) k.win(1.9, 1.3, -9 + i * 3, 2.5, d / 2 - .1); k.box(4, 4, .2, 0x2a1a14, 0, .3, d / 2); k.box(1.9, 3.9, .2, GREEN, -2.9, .3, d / 2 + .15); k.box(1.9, 3.9, .2, GREEN, 2.9, .3, d / 2 + .15); if (l > 1) { k.box(8, 1.2, .2, PLUM, 0, 5, d / 2 + .4); for (let i = 0; i < 5; i++) flagpole(k, -10 + i * 5, d / 2 + 3, i); k.box(5, 3, 5, WALL, w / 2 + 2, 0, 3); k.roof(6, 1.6, 6, PLUM, w / 2 + 2, 3, 3, 0, 4); k.win(1.6, 1.4, w / 2 + 2, 1.1, 5.55); } return k.mesh(); },
  smith(l) {
    const k = new Kit(); k.box(9.6, .3, 6.2, STONE, 0, 0, 0); k.box(4.4, 2.9, 5, 0xb9ac9a, -2.4, .3, -.3); for (let i = 0; i < 9; i++) k.box(.9, .42, .08, i % 2 ? 0xa39684 : 0xc9bdab, -4 + (i * 37 % 34) / 10, .5 + (i * 23 % 21) / 10, 2.22);
    for (const [x, z] of [[4.2, 2.1], [4.2, -2.6], [.2, 2.1]]) k.box(.3, 2.9, .3, WOOD, x, .3, z); k.box(4.4, 2.9, .16, WOODL, 2, .3, -2.7); k.tri(5.2, 1.9, .2, 0xb9ac9a, -4.5, 3.2, -.3, Math.PI / 2); k.tri(5.2, 1.9, .2, WOODL, 4.3, 3.2, -.3, Math.PI / 2); k.roof(9.8, 2, 6.6, l > 1 ? TILE : 0x6b5a4c, 0, 3.15, -.3, 0, 7);
    k.box(1.3, 6.4, 1.3, 0xa9553c, .9, .3, -2); k.box(1.6, .25, 1.6, 0x7d3c28, .9, 6.6, -2); k.box(1.9, .95, 1.4, 0x8d7f6e, 2.1, .3, -1.7); k.add(new T.BoxGeometry(1.3, .16, .9), 0, 2.1, 1.32, -1.7, 0, 0, 0, true); // izzó kohó
    k.cyl(.36, .42, .62, WOOD, 2.5, .3, .6, 10); k.box(.95, .22, .34, 0x3b3f46, 2.5, 1.05, .6); k.box(.4, .16, .28, 0x3b3f46, 2.5, .9, .6); k.add(new T.ConeGeometry(.15, .5, 8).rotateZ(Math.PI / 2), 0x3b3f46, 3.15, 1.16, .6); k.box(1.2, 2.2, .14, WOOD, -3.4, .3, 2.24); k.win(1.2, 1, -1.5, 1.4, 2.24);
    k.add(new T.TorusGeometry(.62, .15, 6, 16, Math.PI * 1.45).rotateZ(-Math.PI * .225 + Math.PI), 0xffc52e, 2.2, 3.85, 2.95); k.cyl(.42, .4, .66, 0x7a5a3a, 4.9, 0, 1.2, 10); k.cyl(.36, .36, .04, 0x54b5d6, 4.9, .64, 1.2, 10);
    if (l > 1) { k.box(2.6, .1, .5, WOODL, 2, 1.7, -2.4); for (let i = 0; i < 5; i++) k.add(new T.TorusGeometry(.17, .045, 5, 10, Math.PI * 1.4), 0xb9c0c9, 1 + i * .5, 2.15, -2.56); muskatli(k, -1.5, 1.05, 2.4, 1.3); } if (l > 2) { k.box(3.4, 2.2, 3.4, WALL, -6, 0, -.8); k.roof(3.9, 1.2, 4.2, TILE, -6, 2.2, -.8, 0, 4); k.win(1, 1, -6, .9, .95); for (const x of [-4.4, 4.6]) flagpole(k, x, 3.2, 4, 4); } return k.mesh();
  },
  academy(l) {
    const k = new Kit(), Y = 0xf0d9a8; k.box(13.4, .35, 6.8, STONE, 0, 0, -1.4); k.box(13, 3.6, 6.2, Y, 0, .35, -1.4); k.box(13.1, .25, 6.3, 0xffffff, 0, 3.75, -1.4); k.tri(6.3, 2.5, .2, Y, 6.4, 4, -1.4, Math.PI / 2); k.tri(6.3, 2.5, .2, Y, -6.4, 4, -1.4, Math.PI / 2); k.roof(14, 2.7, 7.6, TILE, 0, 3.95, -1.4, 0, 8);
    k.box(3.8, 5.2, 1.4, 0xffffff, 0, .35, 1.9); k.tri(4.4, 1.5, 1.4, 0xffffff, 0, 5.5, 1.9); k.roof(2.4, 1.6, 4.9, TILE, 0, 5.5, 1.7, Math.PI / 2, 4); k.box(1.7, 2.6, .14, GREEN, 0, .35, 2.62); k.add(new T.CylinderGeometry(.66, .66, .12, 20).rotateX(Math.PI / 2), 0xffffff, 0, 4.4, 2.64); k.add(new T.CylinderGeometry(.72, .72, .1, 20).rotateX(Math.PI / 2), PLUM, 0, 4.4, 2.6); k.box(.07, .5, .04, 0x2c1733, 0, 4.4, 2.72); k.box(.36, .07, .04, 0x2c1733, .16, 4.38, 2.72); k.box(2.6, .2, 1.2, STONE, 0, 0, 3);
    for (const x of [-5.2, -3.2, 3.2, 5.2]) { k.win(1.2, 1.6, x, 1.4, 1.74); k.box(1.5, .14, .2, 0xffffff, x, 3.1, 1.78); } for (const x of [-7.2, 7.2]) { k.cyl(.55, .45, .6, 0xffffff, x, 0, 2.6, 10); k.ball(.6, 0x3d8a3c, x, .95, 2.6, 1); }
    if (l > 1) { k.box(2.1, 2.2, 2.1, 0xffffff, 0, 6.3, -1.4); for (const q of [0, Math.PI / 2]) k.box(1.2, 1.3, 2.16, GREEN, 0, 6.7, -1.4, q); k.add(new T.ConeGeometry(1.9, 1.9, 4), 0x3f7a6a, 0, 9.4, -1.4, Math.PI / 4); k.cyl(.04, .04, 1, 0xffc52e, 0, 10.2, -1.4); k.ball(.14, 0xffc52e, 0, 11.2, -1.4, 1); k.box(3.2, .9, .8, 0x7a4a2a, -5, 0, 4.6); k.ball(.75, 0x8a5a3a, -5, 1.4, 4.6, 1, .8); k.beam([-4.5, 1.6, 4.6], [-4, 2.5, 4.6], .22, 0x8a5a3a, 7); k.box(.62, .3, .28, 0x8a5a3a, -3.8, 2.4, 4.6, 0, 0, -.4); } // gyakorló műló
    if (l > 2) { for (let i = 0; i < 5; i++) flagpole(k, 2 + i * 1.5, 4.9, i, 5); k.box(5, .12, 2.6, 0x4a7fb5, 4.9, 0, 3.4); } return k.mesh();
  },
  inn(l) {
    const k = new Kit(), w = 11 + Math.min(2, l), W0 = 0xfaf4e6; k.box(w + .6, .35, 6.4, STONE, 0, 0, -1.6); k.box(w, 3, 5.6, W0, 0, .35, -1.6); k.box(w + .1, .7, 5.7, 0x8fb6c9, 0, .35, -1.6); k.tri(5.7, 2.6, .2, W0, w / 2 - .1, 3.35, -1.6, Math.PI / 2); k.tri(5.7, 2.6, .2, W0, -w / 2 + .1, 3.35, -1.6, Math.PI / 2); k.roof(w + 1.2, 2.9, 7, 0x8d6a48, 0, 3.25, -1.6, 0, 9);
    const n = 5; for (let i = 0; i <= n; i++) k.cyl(.17, .2, 2.7, 0xffffff, -w / 2 + .4 + i * (w - .8) / n, .35, 2.6, 8); k.box(w, .22, .3, WOODL, 0, 3, 2.6); const g = new T.BoxGeometry(w + .4, .12, 1.9); g.rotateX(.2); k.add(g, 0x7a583a, 0, 3.3, 2); k.box(w, .3, 1.9, STONE, 0, 0, 2); // tornác
    k.box(1.3, 2.3, .14, 0x3e6f86, 0, .35, 1.26); for (const s of [-1, 1]) for (const q of [2.4, 4.6]) { k.win(1.1, 1.3, s * q, 1.3, 1.26); for (const e of [-1, 1]) k.box(.34, 1.4, .08, 0x3e6f86, s * q + e * .78, 1.28, 1.28); muskatli(k, s * q, 1.02, 1.42, 1.1); }
    k.box(.7, 1.6, .7, 0xa9553c, w / 4, 5.1, -2.4); for (const s of l > 1 ? [-3.4, 0, 3.4] : [0]) { k.box(1.7, 1.5, 1.6, W0, s, 3.8, .3); k.tri(1.9, .8, .15, W0, s, 5.3, 1.05); k.roof(1.9, .85, 2.2, 0x8d6a48, s, 5.25, .3, Math.PI / 2, 3); k.win(.8, .85, s, 4.1, 1.12); }
    if (l > 1) for (const s of [-1, 1]) { k.cyl(.05, .05, 2.2, 0xffffff, s * 6.8, 0, 3.4); k.add(new T.ConeGeometry(1.3, .6, 8), s > 0 ? 0xe2453a : 0x3e6f86, s * 6.8, 2.4, 3.4); k.cyl(.55, .55, .07, 0xffffff, s * 6.8, .75, 3.4); for (let i = 0; i < 3; i++) k.box(.38, .45, .38, WOOD, s * 6.8 + Math.cos(i * 2.1), 0, 3.4 + Math.sin(i * 2.1)); }
    if (l > 2) { k.box(5.4, .2, 3, 0xf3e3c3, 0, 0, 4.5); k.box(4.6, .06, 2.2, 0x46b4dc, 0, .18, 4.5); for (let i = 0; i < 3; i++) { k.box(.7, .25, 1.5, 0xffffff, 3.6 + i * .95, .1, 4.8); k.box(.7, .5, .1, 0xffffff, 3.6 + i * .95, .3, 4.1, 0, -.5); } }
    if (l > 3) { k.box(4, 2.6, 4.4, 0x9fd0e6, -w / 2 - 1.6, .2, -1.4); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.box(.2, 2.8, .2, 0xffffff, -w / 2 - 1.6 + a * 2, 0, -1.4 + b * 2.2); k.box(4.4, .2, 4.8, 0xffffff, -w / 2 - 1.6, 2.8, -1.4); k.ball(1.5, 0xbfe3f5, -w / 2 - 1.6, 2.9, -1.4, 2, .6); for (const s of [-1, 1]) k.ball(.5, 0x3d8a3c, -w / 2 - 1.6 + s * 1.4, .5, 1.6, 1); } return k.mesh();
  },
};
// a legfelső alakon túli szintek díszei: zászlók, virágládák, aranyozott lámpaoszlopok
export function gala(n, w, d) {
  const k = new Kit(), x = w / 2 + .3, z = d / 2 + .3; for (const s of [-1, 1]) { flagpole(k, s * x - (s > 0 ? 0 : .6), z, 4, 5.4); k.cyl(.46, .38, .55, 0xffffff, s * (x - 1.3), 0, z, 10); k.ball(.42, 0x3d8a3c, s * (x - 1.3), .8, z, 1, .8); for (let i = 0; i < 5; i++) k.ball(.12, i % 2 ? 0xe23b4a : 0xffc52e, s * (x - 1.3) + Math.cos(i * 1.26) * .32, 1.02, z + Math.sin(i * 1.26) * .32, 0); }
  if (n > 1) for (const s of [-1, 1]) for (const q of [-1, 1]) { k.cyl(.07, .11, 3.1, 0xd8a52c, s * x, 0, q * z * .45, 8); k.add(new T.CylinderGeometry(.26, .18, .5, 6), 0, s * x, 3.35, q * z * .45, 0, 0, 0, true); k.add(new T.ConeGeometry(.36, .3, 6), 0xd8a52c, s * x, 3.75, q * z * .45); }
  if (n > 2) { flagpole(k, x, -z, 3, 5.4); flagpole(k, -x - .6, -z, 3, 5.4); } const c = [0xd8433b, 0xffc52e, 0xffffff, PLUM], m = Math.round(w / .8); for (let i = 0; i < m; i++) { const u = (i + .5) / m, y = 4.6 - Math.sin(u * Math.PI) * .7; k.add(new T.ConeGeometry(.2, .42, 3).rotateX(Math.PI), c[i % 4], -x + u * 2 * x, y, z); } return k.mesh();
}
const JUMPS = [[-7, 0, 0], [7, 0, 0], [0, 4, .5], [1, -6, -.4], [-1, 11, 1.57], [-1, -12, 1.2], [9.4, 11, -.6], [-9.4, -11, .6]];
export function flagpole(k, x, z, i = 0, h = 4.4) { k.cyl(.05, .06, h, 0xffffff, x, 0, z, 6); const c = [0xd8433b, 0xffffff, 0x2f8f4b, PLUM, 0xffc52e][i % 5]; const g = new T.PlaneGeometry(1.3, .8, 3, 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin((p.getX(j) + i) * 3) * .12); k.add(g, c, x + .68, h - .5, z); g.rotateY(Math.PI); k.add(g, c, x + .68, h - .5, z); }
const BAR = [[0xd8433b, 0xffffff], [0x2d6fb7, 0xffffff], [PLUM, 0xffc52e], [0x2f8f4b, 0xffffff], [0xf08a24, 0xffffff], [0x1fa3b8, 0xffe08a]];
export function obstacle(k, x, z, ry, h, i, w = 3.6, part = 0) { // part: 1 = felső rúd nélkül, 2 = csak a felső rúd
  const [a, b] = BAR[i % BAR.length], c = Math.cos(ry), s = Math.sin(ry), P = (u, v = 0) => [x + u * c + v * s, z - u * s + v * c]; for (const e of [-1, 1]) { if (part === 2) break; const [px, pz] = P(e * (w / 2 + .1)); k.box(.12, h + .45, .5, 0xffffff, px, 0, pz, ry); const [qx, qz] = P(e * (w / 2 + .45)); k.box(.5, h + .1, .08, b === 0xffffff ? a : b, qx, .1, qz, ry); const [tx, tz] = P(e * (w / 2 + .9)); k.ball(.34, 0x4c9a3e, tx, .3, tz, 1); k.ball(.13, 0xffd54a, tx, .62, tz + .1, 0); }
  const n = Math.max(2, Math.round(h / .3)), S = 6; for (let j = 0; j < n; j++) for (let q = 0; q < S; q++) { if (part === 1 && j === n - 1 || part === 2 && j < n - 1) continue; const u0 = -w / 2 + q * w / S, y = h * (j + 1) / n - .05, [ax, az] = P(u0), [bx, bz] = P(u0 + w / S); k.beam([ax, y, az], [bx, y, bz], .055, q % 2 ? b : a, 7); }
}
// kerítés téglalap mentén, kapu helye: [x, z]
export function fence(k, w, d, col, rails, gate, sand) {
  const step = 2.5, side = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / step); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, ax = x0 + (x1 - x0) * a, az = z0 + (z1 - z0) * a, bx = x0 + (x1 - x0) * b, bz = z0 + (z1 - z0) * b; k.box(.16, 1.35, .16, col, ax, 0, az); if (gate && Math.hypot((ax + bx) / 2 - gate[0], (az + bz) / 2 - gate[1]) < 1.6) continue; for (let r = 0; r < rails; r++) k.beam([ax, .45 + r * .75 / Math.max(1, rails - 1), az], [bx, .45 + r * .75 / Math.max(1, rails - 1), bz], .055, col, 4); } };
  const a = w / 2, b = d / 2; side(-a, -b, a, -b); side(a, -b, a, b); side(a, b, -a, b); side(-a, b, -a, -b);
}
function fenceRing(k, r, col, rails) { const n = 18; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, A = [Math.sin(a) * r, Math.cos(a) * r], B = [Math.sin(b) * r, Math.cos(b) * r]; k.box(.15, 1.3, .15, col, A[0], 0, A[1], a); if (i === 9) continue; for (let q = 0; q < rails; q++) k.beam([A[0], .45 + q * .7 / (rails - 1), A[1]], [B[0], .45 + q * .7 / (rails - 1), B[1]], .05, col, 4); } }

/* ---------- díszek ---------- */
const FL = [0xe23b4a, 0xffd54a, 0xe78bb0, 0xffffff, 0x8e5bd0];
export const DECO3D = {
  virag() { const k = new Kit(), r = seed(4); k.cyl(1.1, 1.2, .22, 0x6b4630, 0, 0, 0, 14); for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .95; k.cyl(.015, .015, .3, 0x3f8f3a, Math.cos(a) * d, .2, Math.sin(a) * d, 4); k.ball(.1, FL[i % 5], Math.cos(a) * d, .5 + r() * .12, Math.sin(a) * d, 0); } return k.mesh(); },
  bokor() { const k = new Kit(), r = seed(9); k.ball(.7, 0x3d8a3c, 0, .55, 0, 1, .85); k.ball(.45, 0x4b9c45, .45, .4, .2, 1); for (let i = 0; i < 16; i++) { const a = r() * 6.28, b = r() * 1.3; k.ball(.09, i % 3 ? 0xe23b6a : 0xff9ab8, Math.cos(a) * Math.cos(b) * .72, .55 + Math.sin(b) * .6, Math.sin(a) * Math.cos(b) * .72, 0); } return k.mesh(); },
  pad() { const k = new Kit(); for (let i = 0; i < 3; i++) k.box(1.8, .06, .14, WOODL, 0, .48, -.16 + i * .17); for (let i = 0; i < 2; i++) k.box(1.8, .14, .05, WOODL, 0, .68 + i * .2, -.28); for (const s of [-1, 1]) k.box(.08, .95, .5, 0x2b2b30, s * .7, 0, -.05); return k.mesh(); },
  lampa() { const k = new Kit(); k.cyl(.05, .09, 2.8, 0x24222a, 0, 0, 0, 8); k.cyl(.2, .2, .08, 0x24222a, 0, 0, 0, 8); k.add(new T.CylinderGeometry(.2, .13, .42, 6), 0, 0, 3.0, 0, 0, 0, 0, true); k.add(new T.ConeGeometry(.3, .25, 6), 0x24222a, 0, 3.34, 0); return k.mesh(); },
  hordo() { const k = new Kit(), r = seed(3); k.cyl(.45, .38, .75, WOOD, 0, 0, 0, 12); k.cyl(.47, .47, .07, 0x3a3a40, 0, .52, 0, 12); k.cyl(.43, .43, .07, 0x3a3a40, 0, .14, 0, 12); for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = r() * .42; k.ball(.13, i % 3 === 0 ? 0x3f8f3a : 0xe8384e, Math.cos(a) * d, .85 + r() * .2, Math.sin(a) * d, 0); } return k.mesh(); },
  zaszlo() { const k = new Kit(); k.cyl(.06, .08, 6, 0xffffff, 0, 0, 0, 8); k.ball(.12, 0xffc52e, 0, 6.05, 0, 1); [0xce2939, 0xffffff, 0x477050].forEach((c, i) => { k.box(2, .42, .05, c, 1.05, 5.4 - i * .42, 0); }); return k.mesh(); },
  nyir() { return treeKit('nyir', 1); }, jegenye() { return treeKit('jegenye', 1); },
  napra() { const k = new Kit(), r = seed(8); k.box(5.4, .08, 4.4, 0x7a5a3a, 0, 0, 0); for (let x = 0; x < 7; x++) for (let z = 0; z < 5; z++) { const px = -2.3 + x * .77 + r() * .2, pz = -1.7 + z * .85 + r() * .2, h = 1.4 + r() * .4; k.cyl(.03, .04, h, 0x4c8a35, px, 0, pz, 5); k.add(new T.CylinderGeometry(.27, .27, .05, 9), 0xffc222, px, h + .05, pz + .05, 0, 1.1); k.add(new T.CylinderGeometry(.13, .13, .07, 8), 0x4a2a14, px, h + .06, pz + .07, 0, 1.1); k.ball(.18, 0x5a9a3c, px + .12, h * .55, pz, 0, .4); } return k.mesh(); },
  szeker() { const k = new Kit(); const wh = (x, z, r) => { k.add(new T.TorusGeometry(r, .06, 5, 16), WOOD, x, r, z); for (let i = 0; i < 4; i++) k.beam([x - Math.cos(i * .785) * r, r - Math.sin(i * .785) * r, z], [x + Math.cos(i * .785) * r, r + Math.sin(i * .785) * r, z], .03, WOODL, 4); }; for (const z of [.85, -.85]) { wh(-1.2, z, .55); wh(1.2, z, .62); } k.box(3.8, .12, 1.4, WOODL, 0, .75, 0); for (const s of [1, -1]) for (let i = 0; i < 7; i++) k.beam([-1.8 + i * .6, .8, s * .7], [-1.9 + i * .63, 1.7, s * .95], .035, WOOD, 4); k.ball(1.25, STRAW, -.4, 1.5, 0, 1, .62); k.ball(1.1, 0xd2a640, .8, 1.45, .1, 1, .6); k.beam([1.9, .75, 0], [3.4, .4, 0], .06, WOOD, 5); return k.mesh(); },
  gemes() { const k = new Kit(); k.cyl(.95, 1, .9, 0xb7aa98, 0, 0, 0, 12); k.cyl(.75, .75, .05, 0x24303a, 0, .9, 0, 12); k.beam([-3, 0, 0], [-3, 4.4, 0], .14, WOOD, 7); k.beam([-3.1, 4.2, .2], [-3.1, 5, .5], .07, WOOD, 5); k.beam([-3.1, 4.2, -.2], [-3.1, 5, -.5], .07, WOOD, 5); k.beam([-6, 2.9, 0], [.1, 6.2, 0], .09, WOODL, 6); k.beam([.05, 6.2, 0], [.05, 1.9, 0], .03, 0x5a4030, 4); k.cyl(.24, .18, .4, WOOD, .05, 1.5, 0, 9); k.box(2.8, .5, .8, WOOD, 2.3, 0, 0); k.box(2.5, .06, .55, 0x54b5d6, 2.3, .46, 0); return k.mesh(); },
  golya() { const k = new Kit(), r = seed(6); k.cyl(.12, .16, 7, 0x8a6a4a, 0, 0, 0, 8); k.cyl(.95, .6, .5, 0x7a5a38, 0, 7, 0, 12); for (let i = 0; i < 16; i++) { const a = i * .39; k.beam([Math.cos(a) * .6, 7.15 + r() * .3, Math.sin(a) * .6], [Math.cos(a + .5) * 1.15, 7.3 + r() * .3, Math.sin(a + .5) * 1.15], .035, 0x5e4428, 4); } for (const [x, z, s] of [[-.2, 0, 1], [.45, .2, .8]]) { k.ball(.34 * s, 0xffffff, x, 8.05 * 1 + (s - 1) * .3, z, 1, .8); k.box(.2 * s, .22 * s, .5 * s, 0x1b1b1f, x, 7.95 + (s - 1) * .3, z - .3); k.beam([x, 8.2, z + .2], [x, 8.75 * 1 + (s - 1) * .4, z + .32], .07 * s, 0xffffff, 6); k.ball(.13 * s, 0xffffff, x, 8.8 + (s - 1) * .4, z + .34, 1); k.beam([x, 8.8 + (s - 1) * .4, z + .4], [x, 8.68 + (s - 1) * .4, z + .85], .035, 0xe2492f, 5); k.beam([x, 7.4, z], [x, 7.9, z], .03, 0xe2492f, 4); } return k.mesh(); },
  szokokut() { const k = new Kit(); k.cyl(2.4, 2.5, .55, 0xe8e0d2, 0, 0, 0, 24); k.cyl(.35, .5, 1.5, 0xf6f0e4, 0, .4, 0, 10); k.cyl(1.1, .3, .3, 0xf6f0e4, 0, 1.6, 0, 16); k.cyl(.12, .2, .7, 0xf6f0e4, 0, 1.9, 0, 8); const G = k.mesh(); for (const [r, y] of [[2.15, .57], [.98, 1.92]]) { const m = new T.Mesh(new T.CircleGeometry(r, 24).rotateX(-Math.PI / 2), M.water); m.position.y = y; G.add(m); } const j = new T.Mesh(new T.ConeGeometry(.5, 1.1, 10, 1, true).rotateX(Math.PI), M.water); j.position.y = 2.9; G.add(j); return G; },
  lugas() { const k = new Kit(), r = seed(12); for (const x of [-1.2, 1.2]) for (const z of [-.6, .6]) k.box(.1, 2.3, .1, 0xffffff, x, 0, z); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; k.box(.1, .1, 1.5, 0xffffff, Math.cos(a) * 1.2, 2.25 + Math.sin(a) * .8, 0); } for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 1.5 - Math.PI * .25, q = a < 0 || a > Math.PI, x = q ? (a < 0 ? 1.2 : -1.2) : Math.cos(a) * 1.25, y = q ? r() * 2.2 : 2.3 + Math.sin(a) * .85, z = (r() - .5) * 1.4; k.ball(.2, i % 3 ? 0x3d8a3c : 0x4b9c45, x, y, z, 0); k.ball(.11, i % 2 ? 0xe23b6a : 0xffb3c7, x + (r() - .5) * .3, y + .1, z + (r() - .5) * .3, 0); } k.box(1.6, .1, .45, WOODL, 0, .45, 0); for (const s of [-.6, .6]) k.box(.1, .45, .4, 0xffffff, s, 0, 0); return k.mesh(); },
  pavilon() { const k = new Kit(); k.cyl(2.7, 2.9, .5, 0xe8e0d2, 0, 0, 0, 8); k.cyl(2.6, 2.6, .06, WOODL, 0, .5, 0, 8); for (let i = 0; i < 8; i++) { const a = i * .785 + .39, x = Math.cos(a) * 2.35, z = Math.sin(a) * 2.35, b = a + .785; k.cyl(.09, .11, 2.6, 0xffffff, x, .5, z, 8); if (i !== 1) k.beam([x, 1.3, z], [Math.cos(b) * 2.35, 1.3, Math.sin(b) * 2.35], .05, 0xffffff, 5); k.beam([x, 3.05, z], [Math.cos(b) * 2.35, 3.05, Math.sin(b) * 2.35], .09, 0xffffff, 5); } k.add(new T.ConeGeometry(3.1, 1.7, 8), PLUM, 0, 3.95, 0, .39); k.add(new T.ConeGeometry(.8, .7, 8), 0xffc52e, 0, 5, 0, .39); k.ball(.16, 0xffc52e, 0, 5.5, 0, 1); k.box(1.1, .2, .5, WOODL, 0, .15, 2.8); return k.mesh(); },
  aranylo() { const G = DECO3D.szobor(), m = new T.MeshPhongMaterial({ color: 0xe0a21a, emissive: 0x4a2c00, shininess: 95, specular: 0xfff0b0 }); G.children[1].traverse(o => { if (o.isMesh) o.material = m; }); return G; },
  szobor() { const G = new T.Group(), k = new Kit(); k.box(3.4, .35, 2, 0xcfc5b5, 0, 0, 0); k.box(2.8, 1.1, 1.4, 0xe8e0d2, 0, .35, 0); k.box(1.2, .4, .06, 0xb88a2e, 0, .7, .72); G.add(k.mesh()); const h = makeHorse3D({ id: 1, b: 'sport', age: 8, g: { E: 'EE', A: 'nn', C: 'nn', G: 'nn', T: 'nn', R: 'nn' }, sock: 0, blaze: 0 }); const m = new T.MeshPhongMaterial({ color: 0x8a5a2c, shininess: 70, specular: 0xffc98a }); h.traverse(o => { if (o.isMesh) o.material = m; }); poseHorse(h, 'canter', .12, 0); h.userData.rig.rotation.x = -.5; h.userData.rig.position.y = .45; h.position.y = 1.45; h.rotation.y = Math.PI / 2; G.add(h); return G; },
};
/* ---------- fák ---------- */
export const LEAF = { 0: [0x7dbb4e, 0x9ccb5c, 0xf4b8cf], 1: [0x3f8a3a, 0x559b3f, 0x4a9440], 2: [0xd98a2b, 0xc4592a, 0xe0b03a], 3: [0xe9eef2, 0xdfe7ee, 0xf4f7fa] };
let season = 1; export const setSeason = s => { season = s; };
export function treeKit(kind, sd = 1) {
  const k = new Kit(), r = seed(sd * 97 + 5), L = LEAF[season], c = i => mix(C(L[i % 3]), C(0x204a20), r() * .18);
  if (kind === 'jegenye') { k.cyl(.14, .22, 2, 0x7a6248, 0, 0, 0, 7); for (let i = 0; i < 6; i++) k.ball(1.0 - Math.abs(i - 1.8) * .13, mix(C(LEAF[season][i % 2]), C(0x204a20), .12), (r() - .5) * .25, 2 + i * 1.25, (r() - .5) * .25, 1, 1.25); }
  else if (kind === 'nyir') { k.beam([0, 0, 0], [.2, 3.6, 0], .12, 0xf3f0ea, 7); for (let i = 0; i < 6; i++) k.box(.2, .06, .2, 0x2c2a2a, i * .03, .5 + i * .5, 0, i); for (let i = 0; i < 7; i++) k.ball(.75 + r() * .3, c(i % 2), (r() - .5) * 1.7 + .2, 3.2 + r() * 2.1, (r() - .5) * 1.7, 1, .9); }
  else if (kind === 'fenyo') { k.cyl(.16, .22, 1.2, 0x5e4230, 0, 0, 0, 7); for (let i = 0; i < 4; i++) k.add(new T.ConeGeometry(1.7 - i * .36, 1.9, 9), season === 3 && i % 2 ? 0xe9eef2 : mix(C(0x2f6a45), C(0x1d4a35), i * .15), 0, 1.7 + i * 1.05, 0, i); }
  else { k.cyl(.2, .34, 2.2, 0x6b4a32, 0, 0, 0, 8); k.beam([0, 1.7, 0], [.9, 2.7, .3], .12, 0x6b4a32); k.beam([0, 1.8, 0], [-.8, 2.8, -.2], .11, 0x6b4a32); const p = [[0, 3.9, 0, 1.6], [1.15, 3.2, .3, 1.15], [-1.1, 3.3, -.2, 1.2], [.2, 3.2, 1.05, 1.1], [-.2, 3.3, -1.1, 1.1], [.5, 4.7, -.3, 1]]; p.forEach(([x, y, z, q], i) => k.ball(q, sd % 5 === 0 && season === 0 ? mix(C(0xf4b8cf), C(0xffffff), r() * .3) : c(i % 2), x, y, z, 1, .88)); }
  return k.mesh();
}
