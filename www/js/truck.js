// Lószállítók: utánfutó terepjáróval, kamion, versenykamion, flotta. A járművek orra +x felé néz, a lerakodás a kapu felőli oldalon van.
import { T, Kit, BLD, label, flagpole } from './art.js';
const { sin, cos, PI, hypot, atan2, abs, max, min, round } = Math, PLUM = 0x5a2a6b, NIGHT = 0x3c2148, GOLD = 0xd8a52c, WHITE = 0xf4f1ea, CREAM = 0xe9dcc2, GLASS = 0x16212a, BLACK = 0x1b1c20, STEEL = 0x9aa0a8, ALU = 0xc4cad1, RUB = 0x2c2d31, STRAW = 0xe2b84e, WOODL = 0xa8733f, AMBER = 0xf08a1c, REDL = 0xc4201c, LAMP = 0xe6edf2;
const V = (x, y, z) => new T.Vector3(x, y, z), LQ = 14; // LQ: fényezett lemez és üveg

/* ---------- alakzatok ---------- */
// ahol a lapok lapos szögben találkoznak, ott összesimul a fényük, az élek élesek maradnak
function smooth(g, lim = .6) {
  const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, n = P.count, F = [], U = [], H = new Map(), K = [], a = V(), b = V(), c = V(), N = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); const f = b.sub(a).cross(c.sub(a)).clone(); F.push(f); U.push(f.clone().normalize()); }
  for (let i = 0; i < n; i++) { const k = ((round(P.getX(i) * 2e3) + 65536) * 131072 + round(P.getY(i) * 2e3) + 65536) * 131072 + round(P.getZ(i) * 2e3) + 65536; K.push(k); const h = H.get(k); h ? h.push(i / 3 | 0) : H.set(k, [i / 3 | 0]); }
  for (let i = 0; i < n; i++) { const f = i / 3 | 0; a.set(0, 0, 0); for (const j of H.get(K[i])) if (U[j].dot(U[f]) > lim) a.add(F[j]); a.normalize(); N[i * 3] = a.x; N[i * 3 + 1] = a.y; N[i * 3 + 2] = a.z; }
  q.setAttribute('normal', new T.BufferAttribute(N, 3)); return q;
}
const shape = f => { const s = new T.Shape(); f(s); return s; }, poly = p => new T.Shape(p.map(q => new T.Vector2(...q)));
const rrect = (x, y, w, h, r, S = T.Shape) => { const s = new S(); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s; };
// oldalnézeti körvonalból w széles test, lekerekített élekkel; warp: a pontok utólagos hajlítása
const hull = (s, w, { b = .07, steps = 1, warp, seg = 10, bs = b > .04 ? 3 : b > .02 ? 2 : 1, lim } = {}) => { const g = new T.ExtrudeGeometry(s, { depth: w - b * 2, steps, curveSegments: seg, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: bs }); g.translate(0, 0, b - w / 2); if (warp) { const P = g.attributes.position, v = V(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); warp(v); P.setXYZ(i, v.x, v.y, v.z); } } return smooth(g, lim); };
const rbox = (w, h, d, r = .04) => hull(rrect(-w / 2, -h / 2, w, h, r * 1.2), d, { b: r, seg: r > .035 ? 2 : 1, bs: r > .035 ? 2 : 1 });
const lathe = (p, n) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n).rotateX(PI / 2);
const disc = (r, t, n = 16) => { const g = new T.CylinderGeometry(r, r, t, n).rotateX(PI / 2); g.userData.b = 1; return g; };
const both = f => { for (const e of [-1, 1]) f(e); };
// lap mindkét oldalra, a z = ±z síkra; line: vékony illesztés
const skin = (k, s, col, z, t = .014, kind = LQ, only = 0) => both(e => { if (only && e !== only) return; k.add(new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: s.fine || 4 }).translate(0, 0, -t / 2), col, 0, 0, e * z, 0, 0, 0, false, kind); });
const line = (k, x0, y0, x1, y1, z, w = .016, col = 0x4a4650, only = 0) => both(e => { if (only && e !== only) return; const L = hypot(x1 - x0, y1 - y0); k.add(new T.BoxGeometry(L + w, w, .012), col, (x0 + x1) / 2, (y0 + y1) / 2, e * z, 0, 0, atan2(y1 - y0, x1 - x0), false, 0); });
const frame = (k, x, y, w, h, z, only = 0) => { line(k, x, y, x + w, y, z, .016, 0x4a4650, only); line(k, x, y + h, x + w, y + h, z, .016, 0x4a4650, only); line(k, x, y, x, y + h, z, .016, 0x4a4650, only); line(k, x + w, y, x + w, y + h, z, .016, 0x4a4650, only); };
// ablak gumikerettel, benne világos csillanás
const pane = (k, x, y, w, h, z, only = 0, r = .07) => { skin(k, rrect(x - .035, y - .035, w + .07, h + .07, r + .03), BLACK, z, .02, 0, only); skin(k, rrect(x, y, w, h, r), GLASS, z, .034, LQ, only); skin(k, poly([[x + w * .56, y + h * .94], [x + w * .74, y + h * .94], [x + w * .44, y + h * .06], [x + w * .26, y + h * .06]]), 0x3a4c58, z, .038, LQ, only); };

/* ---------- kerekek, lámpák, apróságok ---------- */
// kerék: gumi és felni egy forgástestből; al: könnyűfém küllők, különben teherautó-felni lyukakkal és csavarokkal
function wheel(k, x, z, r, w, al) {
  const e = z < 0 ? -1 : 1, ry = e < 0 ? PI : 0, ri = al ? .66 : .58, at = (g, col, a, R, d, kind, rz = a) => k.add(g, col, x + cos(a) * R * e, r + sin(a) * R, z + e * d, ry, 0, rz, false, kind);
  k.add(lathe([[ri * r, -.45 * w], [.86 * r, -.5 * w], [.96 * r, -.42 * w], [r, -.3 * w], [r, .3 * w], [.96 * r, .42 * w], [.86 * r, .5 * w], [ri * r, .45 * w]], 30), 0x202024, x, r, z, ry, 0, 0, false, 0);
  for (const q of [-.16, .16]) k.add(new T.TorusGeometry(r, .008, 3, 30), 0x0e0e10, x, r, z + q * w);
  k.add(lathe([[(ri + .02) * r, .45 * w], [ri * r, .49 * w], [(ri - .05) * r, .44 * w], [(ri - .09) * r, .16 * w]], 28), ALU, x, r, z, ry, 0, 0, false, 9);
  if (al) { k.add(disc((ri - .06) * r, .02, 26), 0x2a2c31, x, r, z + e * .16 * w, 0, 0, 0, false, 9); for (let i = 0; i < 5; i++) for (const s of [-.17, .17]) { const a = i / 5 * PI * 2 + s + .3; at(new T.BoxGeometry((ri - .1) * r, .1 * r, .05), ALU, a, r * ri * .5, .34 * w, 9); } k.add(disc(.13 * r, .07, 14), STEEL, x, r, z + e * .36 * w, 0, 0, 0, false, 9); }
  else { k.add(lathe([[(ri - .09) * r, .16 * w], [.34 * r, .2 * w], [.3 * r, .34 * w], [.17 * r, .36 * w], [.15 * r, .5 * w], [0, .52 * w]], 24), 0xd9dde2, x, r, z, ry, 0, 0, false, 9); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; at(disc(.055 * r, .03, 8), 0x24262b, a, .42 * r, .185 * w, 0); at(disc(.026 * r, .05, 6), 0x7d828a, a + .31, .24 * r, .37 * w, 9); } }
}
const arch = (k, x, y, z, r, w, col = BLACK, span = 0) => k.add(hull(shape(s => { s.absarc(x + span / 2, y, r + .035, 0, PI / 2); s.absarc(x - span / 2, y, r + .035, PI / 2, PI); s.lineTo(x - span / 2 - r, y); s.absarc(x - span / 2, y, r, PI, PI / 2, true); s.absarc(x + span / 2, y, r, PI / 2, 0, true); }), w, { b: .012, seg: 8 }), col, 0, 0, z, 0, 0, 0, false, LQ);
const lamp = (k, x, y, z, w, h, d, col) => k.add(rbox(w, h, d, min(w, h, d) * .3), col, x, y, z, 0, 0, 0, false, LQ);
const flap = (k, x, y, z, w) => k.box(.025, y, w, BLACK, x, .1, z, 0, 0, 0, 0);
const plate = (G, t, x, y, z, ry) => { const m = label(t, .52, .115, '#f3f3ee', '#17181c', '700 92px Asap, Arial, sans-serif'); m.position.set(x, y, z); m.rotation.y = ry; G.add(m); };
const bale = (k, x, y, z, ry = 0) => { k.box(.95, .42, .5, 0xd2a640, x, y, z, ry, 0, 0, 6); for (const q of [-.24, .24]) k.box(.03, .435, .515, 0xb0522e, x + cos(ry) * q, y - .003, z - sin(ry) * q, ry, 0, 0, 0); };
const bucket = (k, x, z, col) => { k.cyl(.17, .13, .3, col, x, 0, z, 14, 0, 0, 0, LQ); k.cyl(.15, .15, .015, 0x54b5d6, x, .26, z, 14); k.add(new T.TorusGeometry(.165, .01, 4, 14, PI), STEEL, x, .3, z, .5); };
const cone = (k, x, z) => { k.box(.36, .04, .36, 0xe0561c, x, 0, z, 0, 0, 0, 0); k.cyl(.03, .14, .5, 0xe8641f, x, .03, z, 14, 0, 0, 0, 0); k.cyl(.072, .1, .13, 0xf6f4ee, x, .22, z, 14, 0, 0, 0, 0); };
const net = (k, x, y, z, r = .2) => { k.ball(r, 0xb7a14a, x, y, z, 1, 1.25, 6); for (let i = 0; i < 4; i++) k.add(new T.TorusGeometry(r * 1.02, .008, 3, 12).scale(1, 1.25, 1), 0x3f7a4a, x, y, z, i * PI / 4); k.beam([x, y + r * 1.2, z], [x, y + r * 1.2 + .2, z], .01, 0x3f7a4a, 4); };

/* ---------- címer: lófej lobogó sörénnyel ---------- */
const HEAD = shape(s => { s.moveTo(-.56, -.62); s.bezierCurveTo(-.5, -.1, -.36, .32, -.02, .5); s.lineTo(.03, .74); s.bezierCurveTo(.1, .68, .14, .58, .15, .47); s.bezierCurveTo(.3, .36, .4, .1, .6, -.1); s.bezierCurveTo(.69, -.19, .66, -.33, .55, -.35); s.bezierCurveTo(.48, -.37, .43, -.33, .38, -.29); s.bezierCurveTo(.28, -.25, .2, -.24, .1, -.16); s.bezierCurveTo(.02, -.3, .04, -.46, .12, -.62); });
const MANE = [[[-.02, .56], [-.34, .52], [-.5, .3], [-.74, .3], [-.52, .2], [-.36, .24], [-.18, .34]], [[-.24, .36], [-.52, .26], [-.6, .02], [-.86, -.02], [-.62, -.12], [-.48, -.02], [-.34, .16]], [[-.4, .1], [-.62, -.06], [-.68, -.28], [-.92, -.36], [-.7, -.42], [-.56, -.3], [-.47, -.1]]].map(p => shape(s => { s.moveTo(...p[0]); s.bezierCurveTo(...p[1], ...p[2], ...p[3]); s.bezierCurveTo(...p[4], ...p[5], ...p[6]); }));
const emblem = (k, x, y, z, r, col = PLUM, col2 = GOLD) => both(e => { const f = (s, c) => { const g = new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -.006); g.scale(r, r, 1); k.add(g, c, x, y, e * z, 0, 0, 0, false, LQ); }; f(HEAD, col); MANE.forEach(m => f(m, col2)); });
// lendületes csík: a végei felé elvékonyodó hullám
const swoosh = (x0, y0, x1, y1, t, c) => { const w = x1 - x0; return shape(s => { s.fine = 14; s.moveTo(x0, y0); s.bezierCurveTo(x0 + w * .3, y0 - c, x0 + w * .55, y1 - c * .9, x1, y1); s.bezierCurveTo(x0 + w * .55, y1 - c * .9 - t, x0 + w * .3, y0 - c - t * 1.15, x0, y0); }); };

/* ---------- rámpa ---------- */
// bordás gumi, alumínium perem; az (x, y, z) élről +z felé ereszkedik a talajig
function ramp(k, x, y, z, w, len, gates = 1) {
  const a = Math.asin(min(.9, (y - .05) / len)), P = (t, h) => [y - sin(a) * t + cos(a) * h, z + cos(a) * t + sin(a) * h], put = (g, col, dx, t, h, kind) => { const [py, pz] = P(t, h); k.add(g, col, x + dx, py, pz, 0, a, 0, false, kind); };
  put(new T.BoxGeometry(w, .07, len), ALU, 0, len / 2, 0, 9); put(new T.BoxGeometry(w - .12, .02, len - .08), RUB, 0, len / 2, .042, 0); for (let t = .16; t < len - .1; t += .2) put(new T.BoxGeometry(w - .16, .035, .045), 0x3b3d42, 0, t, .055, 0);
  both(e => { put(new T.BoxGeometry(.05, .11, len), STEEL, e * (w / 2), len / 2, .02, 9); if (!gates) return; const X = x + e * (w / 2 - .02), p = (t, h) => { const [py, pz] = P(t, h); return [X, py, pz]; }, L = len * .8; k.beam(p(.06, .1), p(.06, 1.02), .022, ALU, 8, .022, 9); k.beam(p(L, .1), p(L, .8), .022, ALU, 8, .022, 9); k.beam(p(.06, 1.02), p(L, .8), .024, ALU, 8, .024, 9); k.beam(p(.06, .3), p(L, .28), .016, ALU, 6, .016, 9); const c = p(L / 2 + .03, .58); k.add(new T.BoxGeometry(.025, .42, L - .1), PLUM, c[0], c[1], c[2], 0, a + .07, 0, false, 0); });
}

/* ---------- terepjáró ---------- */
function car(k, col) {
  const fx = 1.42, bx = -1.36, R = .37, A = .45, wing = v => { if (v.x > 1.5) v.x -= v.z * v.z * .2 * (v.x - 1.5) / .8; if (v.x < -1.8) v.x += v.z * v.z * .1; if (v.y > .8) v.z *= 1 - (v.y - .8) * .12; if (v.y < .5) v.z *= .97; };
  k.add(hull(shape(s => { s.moveTo(-2.2, .4); s.lineTo(bx - A, .36); s.absarc(bx, R, A, PI, 0, true); s.lineTo(fx - A, .33); s.absarc(fx, R, A, PI, 0, true); s.lineTo(2.18, .36); s.quadraticCurveTo(2.33, .42, 2.33, .62); s.bezierCurveTo(2.33, .9, 2.24, .98, 2.02, 1.03); s.bezierCurveTo(1.6, 1.1, 1.2, 1.12, .95, 1.13); s.lineTo(-2.12, 1.13); s.quadraticCurveTo(-2.3, 1.1, -2.3, .9); s.lineTo(-2.28, .5); }), 1.86, { b: .09, steps: 8, warp: wing }), col, 0, 0, 0, 0, 0, 0, false, LQ);
  const lean = v => { v.z *= 1 - max(0, v.y - 1.1) * .3; if (v.x > .1) v.x -= v.z * v.z * .16 * min(1, (v.x - .1) * 2); };
  k.add(hull(shape(s => { s.moveTo(-2.2, 1.08); s.lineTo(-2.0, 1.66); s.quadraticCurveTo(-1.94, 1.75, -1.75, 1.76); s.bezierCurveTo(-.9, 1.83, -.3, 1.81, .02, 1.74); s.lineTo(.96, 1.08); }), 1.68, { b: .06, steps: 6, warp: lean }), GLASS, 0, 0, 0, 0, 0, 0, false, LQ);
  k.add(hull(shape(s => { s.moveTo(-2.03, 1.655); s.quadraticCurveTo(-1.95, 1.79, -1.76, 1.8); s.bezierCurveTo(-.9, 1.87, -.3, 1.85, .05, 1.77); s.lineTo(.12, 1.7); s.bezierCurveTo(-.4, 1.76, -1, 1.77, -1.8, 1.69); }), 1.7, { b: .035, steps: 6, warp: lean }), col, 0, 0, 0, 0, 0, 0, false, LQ);
  both(e => {
    const zt = y => e * (.845 * (1 - (y - 1.1) * .3) + .005), post = (x0, y0, x1, y1, r, c = col) => k.beam([x0, y0, zt(y0)], [x1, y1, zt(y1)], r, c, 6, r, LQ); post(.98, 1.1, .06, 1.74, .042); post(-.42, 1.1, -.5, 1.76, .034, BLACK); post(-1.42, 1.1, -1.5, 1.74, .036, BLACK); post(-2.16, 1.1, -1.96, 1.7, .06);
    k.beam([-1.8, 1.88, e * .62], [-.15, 1.88, e * .62], .02, ALU, 6, .02, 9); for (const x of [-1.8, -.95, -.15]) k.beam([x, 1.76, e * .62], [x, 1.88, e * .62], .018, ALU, 5, .018, 9);
    k.add(rbox(.2, .15, .16, .05), col, .72, 1.2, e * 1.0, 0, 0, 0, false, LQ); k.add(rbox(.02, .11, .12, .008), GLASS, .615, 1.2, e * 1.0, 0, 0, 0, false, LQ); k.beam([.74, 1.14, e * .84], [.74, 1.16, e * .95], .02, BLACK, 5);
    for (const x of [.12, -.92]) k.add(rbox(.2, .035, .04, .012), ALU, x, .97, e * .925, 0, 0, 0, false, 9);
    k.add(rbox(1.7, .09, .12, .03), BLACK, .03, .36, e * .93, 0, 0, 0, false, 0); arch(k, fx, R, e * .905, A - .01, .09); arch(k, bx, R, e * .905, A - .01, .09);
    k.add(rbox(.14, .15, .4, .04), LAMP, 2.17, .84, e * .62, e * .32, 0, 0, false, LQ); k.add(disc(.055, .02, 14), 0x55606a, 2.245, .84, e * .56, PI / 2 + e * .3, 0, 0, false, LQ); lamp(k, -2.27, .93, e * .72, .06, .3, .2, REDL); lamp(k, 2.21, .5, e * .66, .06, .08, .16, LAMP);
  });
  line(k, .86, 1.08, .8, .42, .933); line(k, -.44, 1.08, -.44, .42, .933); line(k, -1.42, 1.08, -1.26, .83, .933); line(k, .8, .42, -.44, .42, .933);
  k.add(rbox(.08, .24, .86, .03), BLACK, 2.285, .8, 0, 0, 0, 0, false, 0); for (const y of [.73, .8, .87]) k.add(rbox(.03, .02, .8, .008), ALU, 2.33, y, 0, 0, 0, 0, false, 9); k.add(rbox(.1, .13, 1.5, .04), BLACK, 2.26, .45, 0, 0, 0, 0, false, 0); k.add(rbox(.1, .16, 1.6, .04), BLACK, -2.28, .48, 0, 0, 0, 0, false, 0);
  k.box(3.9, .34, 1.3, 0x17181b, 0, .24, 0, 0, 0, 0, 0); for (const x of [fx, bx]) both(e => wheel(k, x, e * .83, R, .25, 1));
  k.beam([-2.25, .42, 0], [-2.52, .42, 0], .035, STEEL, 8, .035, 9); k.ball(.045, STEEL, -2.52, .49, 0, 2, 1, 9);
}

/* ---------- kétlovas utánfutó ---------- */
// keresztmetszet: padlótól padlóig, fent ívelt tetővel; s: orr felé szűkül
const RIB = Array.from({ length: 27 }, (_, i) => { const t = i / 26; if (t < .16) return [-1, t / .16 * .74]; if (t > .84) return [1, (1 - t) / .16 * .74]; const a = PI - (t - .16) / .68 * PI, c = cos(a), q = sin(a); return [Math.sign(c) * abs(c) ** .7, .74 + .26 * q ** .82]; });
function shell(k, col, { x0, x1, nose, W, y0, H, inset = 0, flip, kind = LQ }) {
  const S = []; for (let i = 0; i < 8; i++) S.push([x0 + (x1 - x0) * i / 7, 1]); for (let i = 1; i <= 14; i++) { const u = i / 14; S.push([x1 + (nose - inset) * sin(u * PI / 2) ** .9, max(.02, (1 - sin(u * PI / 2) ** 3.4) ** (1 / 3.4))]); }
  const p = [], ix = [], n = RIB.length; for (const [x, s] of S) for (const [z, y] of RIB) { const yy = y * (H - inset); p.push(x, y0 + (yy < H * .42 ? yy : H * .42 + (yy - H * .42) * s), z * (W / 2 - inset) * (.25 + .75 * s) * (s < .03 ? 0 : 1)); }
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; flip ? ix.push(a, c, b, b, c, d) : ix.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); k.add(g, col, 0, 0, 0, 0, 0, 0, false, kind);
}
function trailer(k, g) {
  const W = 1.8, y0 = .5, H = 1.95, x0 = -1.65, x1 = .75, Z = W / 2 + .004, o = { x0, x1, nose: .85, W, y0, H }; shell(k, WHITE, o); shell(k, 0xd6d0c4, { ...o, inset: .05, flip: 1, kind: 0 });
  // hátsó keret és a letekert ponyva
  const ring = i => RIB.map(([z, y]) => new T.Vector2(z * (W / 2 - i), y0 + y * (H - i))), sh = new T.Shape(ring(-.012)); sh.holes.push(new T.Path(ring(.075).map((v, i, a) => i && i < a.length - 1 ? v : new T.Vector2(v.x, y0 + .02)))); k.add(new T.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: false }).rotateY(PI / 2), ALU, x0 - .05, 0, 0, 0, 0, 0, false, 9); k.add(disc(.075, 1.1, 16), PLUM, x0 + .07, y0 + H - .19, 0, 0, 0, 0, false, 0); both(e => k.box(.06, .16, .03, GOLD, x0 + .03, y0 + H - .28, e * .4));
  // belső tér: gumipadló, szalma, párnázott válaszfal, mellrúd, szénaháló
  k.box(2.36, .05, W - .1, RUB, -.44, y0, 0, 0, 0, 0, 0); k.box(1.7, .05, W - .24, STRAW, -.14, y0 + .04, 0, 0, 0, 0, 6); k.box(1.9, .8, .05, 0x8a8f96, -.42, y0 + .3, 0, 0, 0, 0, 9); k.add(rbox(1.94, .56, .11, .04), PLUM, -.42, y0 + 1.18, 0, 0, 0, 0, false, 0); k.beam([x0 + .1, y0, 0], [x0 + .1, y0 + 1.5, 0], .025, ALU, 8, .025, 9); both(e => { k.add(rbox(2.2, .5, .06, .025), PLUM, -.45, y0 + .98, e * (W / 2 - .1), 0, 0, 0, false, 0); net(k, .55, y0 + 1.22, e * .44, .19); }); k.beam([.35, y0 + .95, -.85], [.35, y0 + .95, .85], .035, ALU, 8, .035, 9);
  // alváz, sárvédő, kerekek
  k.box(3.3, .1, 1.5, STEEL, -.05, y0 - .1, 0, 0, 0, 0, 9); k.add(rbox(3.25, .09, W + .05, .03), ALU, -.02, y0 + .02, 0, 0, 0, 0, false, 9); both(e => { arch(k, 0, .33, e * (W / 2 + .13), .38, .28, WHITE, .72); for (const x of [-.36, .36]) wheel(k, x, e * (W / 2 + .13), .32, .2, 1); flap(k, -.76, .32, e * (W / 2 + .13), .24); lamp(k, .8, y0 + .1, e * (W / 2 + .03), .1, .05, .03, AMBER); lamp(k, x0 - .055, y0 + .16, e * .77, .05, .24, .13, REDL); lamp(k, x0 - .06, y0 + .32, e * .77, .05, .07, .13, AMBER); lamp(k, x0 - .055, y0 + 1.4, e * .86, .04, .1, .05, REDL); });
  // festés, ajtó, ablak, címer
  skin(k, poly([[x0 + .02, y0 + .1], [x1 + .04, y0 + .1], [x1 + .04, y0 + .4], [x0 + .02, y0 + .52]]), PLUM, Z); skin(k, poly([[x0 + .02, y0 + .56], [x1 + .04, y0 + .43], [x1 + .04, y0 + .47], [x0 + .02, y0 + .62]]), GOLD, Z); frame(k, .14, y0 + .12, .56, .98, Z + .012); k.add(rbox(.1, .04, .03, .01), BLACK, .24, y0 + .72, Z + .02, 0, 0, 0, false, 0); k.add(rbox(.1, .04, .03, .01), BLACK, .24, y0 + .72, -Z - .02, 0, 0, 0, false, 0); emblem(k, -1.1, y0 + .86, Z, .3);
  both(e => k.add(new T.CylinderGeometry(.36, .36, .012, 28).rotateX(PI / 2).scale(.62, .34, 1), GLASS, -.24, y0 + .87, e * (Z + .004), 0, 0, 0, false, LQ));
  // vonórúd, támkerék, kézifék
  both(e => k.beam([.7, .46, e * .62], [2.45, .47, 0], .045, STEEL, 8, .045, 9)); k.beam([2.3, .47, 0], [2.86, .5, 0], .045, STEEL, 8, .04, 9); k.add(rbox(.24, .1, .13, .03), REDL, 2.84, .52, 0, 0, 0, 0, false, LQ); k.beam([2.2, .16, .13], [2.2, .95, .13], .028, ALU, 8, .028, 9); k.add(disc(.1, .07, 16), BLACK, 2.2, .1, .13); k.beam([2.2, .95, .13], [2.32, .95, .13], .012, STEEL, 5); k.beam([2.42, .5, -.08], [2.2, .86, -.08], .016, BLACK, 5); k.add(rbox(.34, .2, .3, .03), BLACK, 1.78, .6, 0, 0, 0, 0, false, 0);
  g.userData.names = [-1, 1].map(e => [-.5, y0 + 1.28, e * (Z + .008), 1.7, .3, e > 0 ? 0 : PI, '#5a2a6b']); plate(g, 'GP LO-011', x0 - .09, y0 + .01, 0, -PI / 2);
}

/* ---------- kamionfülke ---------- */
// a fülke háta x = 0-nál van; w szélesség, h magasság, c az első tengely helye
function cab(k, col, { w = 2.3, h = 2.5, r = .43, len = 1.8, c = .78, trim = GOLD, lux = 0 } = {}) {
  const A = r + .1, y0 = .52, ws = 1.5, Z = w / 2 + .003, bow = v => { if (v.x > len - .75) v.x -= v.z * v.z * .11 * (v.x - len + .75) / .75; if (v.y > ws) v.z *= 1 - (v.y - ws) * .045; }, fx = y => y < ws ? len - .02 : len - .02 - (y - ws) / (h - .16 - ws) * .36, bz = z => z * z * .11;
  k.add(hull(shape(s => { s.moveTo(.0, y0 + .22); s.lineTo(c - A, y0 + .1); s.absarc(c, r, A, PI - .5, .3, true); s.lineTo(len - .06, y0 - .1); s.quadraticCurveTo(len + .03, y0 - .06, len + .03, y0 + .1); s.lineTo(len, ws - .08); s.quadraticCurveTo(len - .01, ws, len - .04, ws + .08); s.lineTo(len - .36, h - .16); s.quadraticCurveTo(len - .42, h, len - .62, h); s.lineTo(.08, h); s.quadraticCurveTo(0, h, 0, h - .08); }), w, { b: .09, steps: 8, warp: bow, seg: 14 }), col, 0, 0, 0, 0, 0, 0, false, LQ);
  // szélvédő, napellenző, ablaktörlők
  k.add(hull(poly([[fx(ws + .04) - .06, ws + .04], [fx(ws + .04) + .02, ws + .04], [fx(h - .24) + .02, h - .24], [fx(h - .24) - .06, h - .24]]), w - .2, { b: .012, steps: 8, warp: bow }), GLASS, 0, 0, 0, 0, 0, 0, false, LQ);
  k.add(hull(poly([[fx(h - .2) - .02, h - .16], [fx(h - .2) + .2, h - .27], [fx(h - .2) + .21, h - .25], [fx(h - .2), h - .12]]), w - .24, { b: .005, steps: 8, warp: bow }), lux ? col : 0x3a3340, 0, 0, 0, 0, 0, 0, false, LQ);
  both(e => k.beam([fx(ws) + .02 - bz(.1), ws + .05, e * .1 - .05], [fx(ws + .42) + .035 - bz(.62), ws + .42, e * .62 - .05], .011, BLACK, 4)); k.beam([fx(ws + .1) + .012, ws + .08, -w * .3], [fx(ws + .1) + .012, ws + .08, w * .3], .012, BLACK, 4);
  // hűtőrács, lökhárító, lámpák
  const X = len + .012; k.add(hull(rrect(X - .05, y0 + .42, .07, .5, .02), w * .74, { b: .015, steps: 5, warp: bow, seg: 2 }), BLACK, 0, 0, 0, 0, 0, 0, false, 0); for (let i = 0; i < 4; i++) k.add(hull(rrect(X + .005, y0 + .48 + i * .115, .03, .035, .01), w * .7, { b: .008, steps: 5, warp: bow, seg: 2 }), lux ? ALU : 0x5a5d64, 0, 0, 0, 0, 0, 0, false, 9); k.add(disc(.13, .03, 22).rotateY(PI / 2), trim, X + .035, y0 + .67, 0, 0, 0, 0, false, 9); { const g = new T.ExtrudeGeometry(HEAD, { depth: .02, bevelEnabled: false }).scale(.14, .14, 1).rotateY(PI / 2); k.add(g, WHITE, X + .05, y0 + .665, .01, 0, 0, 0, false, LQ); }
  k.add(hull(rrect(X - .16, y0 - .17, .22, .42, .05), w + .02, { b: .04, steps: 6, warp: bow, seg: 3, bs: 2 }), lux ? col : 0x3a3c42, 0, 0, 0, 0, 0, 0, false, LQ); k.add(hull(rrect(X + .05, y0 - .02, .025, .08, .01), w * .5, { b: .008, steps: 5, warp: bow, seg: 2 }), BLACK, 0, 0, 0, 0, 0, 0, false, 0);
  both(e => {
    const z = w / 2 - .27, q = X - bz(z); k.add(rbox(.1, .22, .42, .045), 0x24262b, q, y0 + .34, e * z, e * .22, 0, 0, false, LQ); k.add(rbox(.07, .17, .36, .03), LAMP, q + .03, y0 + .34, e * z, e * .22, 0, 0, false, LQ); for (const d of [-.09, .09]) k.add(disc(.06, .02, 16).rotateY(PI / 2), 0x7d8a95, q + .07 - e * d * .22, y0 + .34, e * (z + d), 0, 0, 0, false, LQ); lamp(k, q - .13, y0 + .36, e * (w / 2 - .02), .16, .13, .05, AMBER); k.add(disc(.055, .03, 14).rotateY(PI / 2), LAMP, q + .055, y0 + .02, e * (z + .02), 0, 0, 0, false, LQ);
    // ajtó, oldalablak, kilincs, fellépő, tükör
    const wz = y => e * (w / 2 * (1 - max(0, y - ws) * .045) - .004), win = poly([[.46, ws + .02], [len - .2, ws - .06], [len - .46, h - .3], [.46, h - .28]]); k.add(new T.ExtrudeGeometry(win, { depth: .02, bevelEnabled: false }).translate(0, 0, -.01), GLASS, 0, 0, wz(ws + .3), 0, e * -.045, 0, false, LQ);
    k.add(rbox(.2, .045, .04, .012), BLACK, .52, ws - .14, e * Z, 0, 0, 0, false, 0); for (const y of [.3, .56]) k.add(rbox(.44, .05, .14, .02), 0x3a3c42, .16, y, e * (w / 2 - .06), 0, 0, 0, false, 9);
    k.add(rbox(.1, .44, .24, .04), lux ? col : BLACK, len - .06, ws + .42, e * (w / 2 + .24), e * .1, 0, 0, false, LQ); k.add(rbox(.02, .38, .19, .008), 0x7f93a0, len - .115, ws + .42, e * (w / 2 + .24), e * .1, 0, 0, false, LQ); for (const y of [.26, .6]) k.beam([len - .2, ws + y, e * (w / 2 - .03)], [len - .06, ws + y, e * (w / 2 + .18)], .014, BLACK, 5);
    arch(k, c, r, e * (w / 2 - .02), A - .005, .09, BLACK);
  });
  line(k, .4, h - .2, .4, ws - .3, Z); line(k, .4, ws - .3, .52, r + A * .8, Z); line(k, len - .14, ws - .12, len - .16, y0 + .32, Z);
}
function chassis(k, x0, x1, w) { both(e => k.box(x1 - x0, .2, .09, 0x26272b, (x0 + x1) / 2, .66, e * .42, 0, 0, 0, 9)); for (let x = x0 + .3; x < x1; x += .9) k.box(.08, .14, .84, 0x26272b, x, .69, 0, 0, 0, 0, 9); k.box(x1 - x0 - .1, .05, w - .1, 0x2b2c31, (x0 + x1) / 2, .88, 0, 0, 0, 0, 9); }

/* ---------- lószállító felépítmény ---------- */
// L hosszú doboz a fülke mögött (x = 0-tól hátrafelé), a fülke fölé nyúló alkóvval; door: [x, szélesség] az oldalrámpa nyílása
function box(k, { L, H, w, y0 = .92, over = 1.35, oy = 2.58, col = WHITE, door, len = 2.25, ly = y0 - .2 }) {
  const s = shape(s => { s.moveTo(-L, y0); s.lineTo(-L, H - .22); s.quadraticCurveTo(-L, H, -L + .24, H); s.lineTo(over * .35, H); s.bezierCurveTo(over * .85, H, over + .06, H - .28, over + .1, oy + .2); s.quadraticCurveTo(over + .11, oy, over - .1, oy); s.lineTo(-.06, oy); s.lineTo(-.06, y0); });
  if (door) s.holes.push(rrect(door[0], y0 + .06, door[1], H - y0 - .36, .05, T.Path));
  k.add(hull(s, w, { b: .075, steps: 1, seg: 14 }), col, 0, 0, 0, 0, 0, 0, false, LQ); k.add(rbox(L - .02, .07, w + .03, .02), ALU, -L / 2 - .02, y0 + .02, 0, 0, 0, 0, false, 9); // alsó perem
  both(e => { for (const y of [H - .07]) k.beam([-L + .2, y, e * (w / 2 - .055)], [over * .3, y, e * (w / 2 - .055)], .028, ALU, 6, .028, 9); for (let i = 0; i < 4; i++) lamp(k, -L + .5 + i * (L - .9) / 3, y0 + .1, e * (w / 2 + .012), .1, .045, .03, AMBER); lamp(k, over - .12, oy + .5, e * .7, .1, .05, .16, AMBER); });
  // hátfal: két szárny, zárrudak, lámpák, lökhárító
  const X = -L - .006; for (const [y, z, hh, ww] of [[y0 + .08, 0, .012, w - .3], [H - .3, 0, .012, w - .3]]) k.box(.012, hh, ww, 0x4a4650, X, y, z, 0, 0, 0, 0); for (const z of [-(w / 2 - .15), 0, w / 2 - .15]) k.box(.012, H - .38 - y0, .014, 0x4a4650, X, y0 + .08, z, 0, 0, 0, 0); both(e => { k.beam([X - .025, y0 + .12, e * .22], [X - .025, H - .34, e * .22], .016, ALU, 6, .016, 9); k.box(.03, .05, .2, ALU, X - .035, y0 + .75, e * .14, 0, 0, 0, 9); lamp(k, -L - .02, ly, e * (w / 2 - .22), .07, .13, .34, REDL); lamp(k, -L - .03, ly, e * (w / 2 - .46), .07, .13, .1, AMBER); lamp(k, -L + .02, H - .16, e * (w / 2 - .2), .06, .05, .12, REDL); }); k.add(rbox(.1, .14, w - .1, .03), 0x3a3c42, -L - .02, ly - .2, 0, 0, 0, 0, false, 9); both(e => k.box(.06, .3, .08, 0x26272b, -L + .02, ly - .16, e * .5));
  if (!door) return; const [dx, dw] = door, cx = dx + dw / 2, dh = H - y0 - .36, yf = y0 + .06;
  // belső tér a nyílás mögött: hátfal, gumipadló, szalma, párnázott válaszfalak
  k.box(dw + .02, dh + .02, .06, 0xd6d0c4, cx, yf, -w / 2 + .06, 0, 0, 0, 0); k.box(dw + .16, dh + .16, .02, col, cx, yf - .08, -w / 2 + .009, 0, 0, 0, LQ); k.box(dw, .03, w - .14, RUB, cx, yf, 0, 0, 0, 0, 0); k.box(dw - .1, .04, w * .6, STRAW, cx, yf + .02, -.36, 0, 0, 0, 6); k.add(rbox(dw - .06, .6, .06, .025), PLUM, cx, yf + 1.0, -w / 2 + .11, 0, 0, 0, false, 0); both(e => k.add(rbox(.06, .62, w - .5, .025), PLUM, cx + e * (dw / 2 - .035), yf + 1.0, -.1, 0, 0, 0, false, 0));
  for (const q of [.34, .69]) { const x = dx + dw * q; k.box(.05, .72, w * .72, 0x8a8f96, x, yf + .25, -.28, 0, 0, 0, 9); k.add(rbox(.1, .6, w * .72, .035), PLUM, x, yf + 1.2, -.28, 0, 0, 0, false, 0); k.beam([x, yf, w * .1], [x, yf + dh, w * .1], .028, ALU, 8, .028, 9); } for (const q of [.17, .52]) net(k, dx + dw * q, yf + 1.3, -w / 2 + .34, .18);
  // a nyílás kerete, a felhajtott felső szárny és a rámpa
  for (const [x, W, y, h] of [[dx - .02, .05, yf, dh], [dx + dw + .02, .05, yf, dh]]) k.box(W, h, .03, ALU, x, y, w / 2 + .006, 0, 0, 0, 9); k.add(rbox(dw + .06, .05, .74, .02), WHITE, cx, yf + dh + .16, w / 2 + .33, 0, -.32, 0, false, LQ); k.box(dw - .1, .012, .6, PLUM, cx, yf + dh + .195, w / 2 + .33, 0, -.32, 0, LQ); both(e => k.beam([cx + e * (dw / 2 - .05), yf + dh - .35, w / 2 + .02], [cx + e * (dw / 2 - .05), yf + dh + .2, w / 2 + .52], .013, ALU, 5, .013, 9));
  ramp(k, cx, yf, w / 2, dw - .06, len);
}
const vents = (k, xs, H) => { for (const x of xs) { k.add(rbox(.62, .09, .62, .03), 0xe4e6e8, x, H + .03, 0, 0, 0, 0, false, LQ); k.add(rbox(.5, .07, .5, .03), 0x8fa5b2, x + .02, H + .12, 0, 0, 0, .12, false, LQ); } };
const locker = (k, x, w, y, h, z, col = 0xd9dde2) => { skin(k, rrect(x, y, w, h, .025), col, z, .03, LQ); both(e => k.add(rbox(.1, .035, .03, .01), BLACK, x + w / 2, y + h * .72, e * (z + .02), 0, 0, 0, false, 0)); };
const tank = (k, x, z, L, r = .23) => { k.add(new T.CylinderGeometry(r, r, L, 20).rotateZ(PI / 2), ALU, x, .56, z, 0, 0, 0, false, 9); for (const q of [-.3, .3]) k.add(new T.TorusGeometry(r + .008, .016, 5, 20).rotateY(PI / 2), 0x3b3f46, x + q * L, .56, z); };


/* ---------- kis lószállító furgonalvázon ---------- */
function van(k, g, col, col2) {
  const L = 3.35, w = 2.04, H = 2.78, y0 = .52, len = 2.05, c = 1.2, r = .35, A = .43, Z = w / 2 + .006, ww = 1.94, bow = v => { if (v.x > 1) v.x -= v.z * v.z * .2 * (v.x - 1); if (v.y > 1.15) v.z *= 1 - (v.y - 1.15) * .13; };
  k.add(hull(shape(s => { s.moveTo(-.02, .42); s.lineTo(c - A, .34); s.absarc(c, r, A, PI, 0, true); s.lineTo(len - .08, .28); s.quadraticCurveTo(len + .02, .3, len + .02, .5); s.bezierCurveTo(len + .02, .86, len - .04, 1.0, len - .24, 1.1); s.quadraticCurveTo(1.6, 1.24, 1.42, 1.28); s.lineTo(.74, 2.08); s.quadraticCurveTo(.62, 2.2, .42, 2.21); s.lineTo(-.02, 2.22); }), ww, { b: .08, steps: 8, warp: bow, seg: 12 }), col, 0, 0, 0, 0, 0, 0, false, LQ);
  k.add(hull(poly([[1.36, 1.3], [1.42, 1.32], [.77, 2.09], [.7, 2.08]]), ww - .2, { b: .01, steps: 8, warp: bow }), GLASS, .012, .012, 0, 0, 0, 0, false, LQ); both(e => k.add(new T.ExtrudeGeometry(poly([[.1, 1.3], [1.18, 1.26], [.66, 1.96], [.1, 2.02]]), { depth: .02, bevelEnabled: false }).translate(0, 0, -.01), GLASS, 0, 0, e * (ww / 2 * (1 - .4 * .13) + .012), 0, e * -.13, 0, false, LQ));
  k.add(hull(rrect(len - .03, .62, .07, .24, .02), 1.0, { b: .012, steps: 5, warp: bow, seg: 2 }), BLACK, 0, 0, 0, 0, 0, 0, false, 0); for (const y of [.68, .75]) k.add(hull(rrect(len + .035, y, .02, .03, .008), .94, { b: .006, steps: 5, warp: bow, seg: 2 }), ALU, 0, 0, 0, 0, 0, 0, false, 9); k.add(hull(rrect(len - .1, .26, .16, .22, .04), ww, { b: .035, steps: 6, warp: bow, seg: 3 }), 0x3a3c42, 0, 0, 0, 0, 0, 0, false, LQ);
  both(e => { k.add(rbox(.26, .22, .3, .05), LAMP, len - .15, .84, e * .72, e * .42, 0, -.25, false, LQ); k.add(rbox(.12, .32, .2, .04), BLACK, 1.12, 1.46, e * 1.14, e * .1, 0, 0, false, LQ); k.add(rbox(.02, .26, .15, .008), 0x7f93a0, 1.05, 1.46, e * 1.14, e * .1, 0, 0, false, LQ); k.beam([1.14, 1.36, e * .94], [1.12, 1.4, e * 1.08], .018, BLACK, 5); k.add(rbox(.18, .04, .04, .012), BLACK, .22, 1.08, e * .985, 0, 0, 0, false, 0); arch(k, c, r, e * .95, A - .01, .08); wheel(k, c, e * .86, r, .24, 1); wheel(k, -2.1, e * .88, r, .26, 1); arch(k, -2.1, r, e * .9, .43, .3); lamp(k, 1.62, .66, e * .975, .1, .05, .03, AMBER); });
  line(k, .06, 2.0, .06, .5, ww / 2 + .004); line(k, 1.2, 1.2, 1.22, .82, ww / 2 + .004); both(e => k.box(L + .6, .16, .09, 0x26272b, -L / 2 + .3, .36, e * .4, 0, 0, 0, 9));
  box(k, { L, H, w, y0, over: .62, oy: 2.27, col: col2, door: [-2.05, 1.55], len: 1.62, ly: .72 }); vents(k, [-2.6], H);
  skin(k, poly([[-L + .03, .62], [-2.1, .62], [-2.1, .98], [-L + .03, 1.14]]), GOLD, Z, .014, LQ, 1); skin(k, swoosh(-L + .06, 1.05, -.1, 1.75, .26, .36), GOLD, Z, .014, LQ, -1); pane(k, -L + .22, 1.75, .85, .5, Z); emblem(k, -.24, 1.62, Z, .17, GOLD, WHITE); plate(g, 'GP LO-004', len + .072, .4, 0, PI / 2);
}

/* ---------- nagy versenykamion lakórésszel ---------- */
function coach(k, g, { col, body, sw, sw2, open, no }) {
  const w = 2.48, L = 7.3, H = 3.92, y0 = 1, Z = w / 2 + .006, door = open ? [-4.35, 2.1] : null; chassis(k, -L + .05, 1.8, w); cab(k, col, { w: 2.42, h: 3.0, r: .5, len: 2.12, c: .92, lux: 1 }); box(k, { L, H, w, y0, over: 1.62, oy: 3.07, col: body, door, len: 2.35, ly: .78 });
  both(e => { wheel(k, .92, e * 1.02, .5, .32); for (const x of [-6.15, -5.05]) { wheel(k, x, e * 1.0, .5, .4); arch(k, x, .5, e * 1.0, .56, .46); } flap(k, -6.8, .55, e * 1.0, .44); });
  // szoknya rekeszekkel, gázolajtartály, tetőszellőzők, klíma, tetőkorlát
  both(e => { k.add(rbox(open ? 1.9 : 4.0, .52, .06, .025), col, open ? -1.12 : -2.2, .7, e * (w / 2 - .05), 0, 0, 0, false, LQ); }); if (!open) locker(k, -4.05, 1.2, .5, .4, w / 2 - .02, col); locker(k, -2.0, .85, .5, .4, w / 2 - .02, col); locker(k, -1.05, .85, .5, .4, w / 2 - .02, col); vents(k, [-6.5, -4.9, -3.4], H); k.add(rbox(1.0, .2, .8, .06), 0xe4e6e8, -1.3, H + .1, 0, 0, 0, 0, false, LQ); for (let i = 0; i < 4; i++) k.box(.7, .02, .05, 0x7d828a, -1.3, H + .2, -.24 + i * .16);
  // ablakok és a lakórész ajtaja lépcsővel
  pane(k, -7.0, 2.55, 1.0, .5, Z); pane(k, -5.75, 2.55, 1.0, .5, Z); if (!open) { pane(k, -4.5, 2.55, 1.0, .5, Z); } else pane(k, -4.3, 2.55, 1.0, .5, Z, -1); pane(k, -.72, 2.05, .62, .6, Z, 1); pane(k, .2, 3.3, .85, .32, Z); pane(k, -2.4, 2.2, 1.5, .62, Z, -1);
  const X = -1.72; skin(k, rrect(X, y0 + .1, .78, 1.98, .05), body === WHITE ? CREAM : 0x4a2358, Z, .03, LQ, 1); frame(k, X - .01, y0 + .09, .8, 2.0, Z + .012, 1); skin(k, rrect(X + .16, y0 + 1.2, .46, .62, .06), GLASS, Z + .012, .03, LQ, 1); k.add(rbox(.12, .04, .05, .012), ALU, X + .68, y0 + .92, w / 2 + .05, 0, 0, 0, false, 9); for (const [y, d] of [[.72, .16], [.44, .42], [.16, .68]]) { k.box(.74, .05, .27, ALU, X + .39, y, w / 2 + d, 0, 0, 0, 9); k.box(.68, .012, .22, RUB, X + .39, y + .05, w / 2 + d, 0, 0, 0, 0); } both(e => k.beam([X + .39 + e * .36, .9, w / 2 + .04], [X + .39 + e * .36, .1, w / 2 + .8], .02, STEEL, 6, .02, 9));
  // napellenző
  const ax = -.98, aw = 2.35, ad = 1.75, ay = 3.42, n = 9; k.add(disc(.075, aw + .1, 14).rotateY(PI / 2), ALU, ax, ay, w / 2 + .07, 0, 0, 0, false, 9); for (let i = 0; i < n; i++) { const c = i % 2 ? WHITE : sw; k.add(new T.BoxGeometry(aw / n + .002, .025, ad), c, ax - aw / 2 + (i + .5) * aw / n, ay - .2, w / 2 + ad / 2 + .06, 0, .24, 0, false, 0); k.add(new T.CylinderGeometry(aw / n / 2, aw / n / 2, .02, 12, 1, false, -PI / 2, PI).rotateX(PI / 2).scale(1, 1.1, 1), c, ax - aw / 2 + (i + .5) * aw / n, ay - .42, w / 2 + ad + .05, 0, 0, 0, false, 0); } k.beam([ax - aw / 2, ay - .41, w / 2 + ad + .04], [ax + aw / 2, ay - .41, w / 2 + ad + .04], .03, ALU, 8, .03, 9); both(e => k.beam([ax + e * (aw / 2 - .04), .02, w / 2 + ad + .02], [ax + e * (aw / 2 - .04), ay - .41, w / 2 + ad + .02], .022, ALU, 8, .022, 9));
  // festés
  if (open) { skin(k, poly([[-L + .03, 1.12], [-4.42, 1.12], [-4.42, 1.72], [-L + .03, 2.12]]), sw, Z, .014, LQ, 1); skin(k, poly([[-L + .03, 2.18], [-4.42, 1.78], [-4.42, 1.85], [-L + .03, 2.27]]), sw2, Z, .014, LQ, 1); } else { skin(k, swoosh(-L + .1, 2.1, -1.78, 2.42, .5, .72), sw, Z, .014, LQ, 1); skin(k, swoosh(-L + .1, 2.3, -1.78, 2.5, .14, .62), sw2, Z, .014, LQ, 1); }
  skin(k, swoosh(-L + .1, 1.9, 1.3, 3.02, .56, .8), sw, Z, .014, LQ, -1); skin(k, swoosh(-L + .1, 2.12, 1.3, 3.1, .15, .72), sw2, Z, .014, LQ, -1); emblem(k, 1.3, 3.5, Z, .24, sw, sw2);
  plate(g, 'GP LO-00' + no, 2.2, .47, 0, PI / 2);
}
// kempingszék és asztal a napellenző alá
const chair = (k, x, z, ry, col) => { const c = cos(ry), s = sin(ry), P = (a, y, b) => [x + a * c + b * s, y, z - a * s + b * c]; both(e => { k.beam(P(e * .24, 0, -.2), P(e * .24, .5, .22), .014, STEEL, 5, .014, 9); k.beam(P(e * .24, 0, .22), P(e * .24, .92, -.26), .014, STEEL, 5, .014, 9); k.beam(P(e * .26, .62, -.16), P(e * .26, .62, .24), .02, WOODL, 5); }); k.box(.46, .03, .42, col, ...P(0, .44, 0), ry, 0, 0, 0); const q = P(0, .72, -.2); k.add(new T.BoxGeometry(.46, .42, .025), col, ...q, ry, -.2, 0, false, 0); };
const table = (k, x, z) => { k.cyl(.36, .36, .035, WHITE, x, .68, z, 22, 0, 0, 0, 0); k.cyl(.025, .025, .68, STEEL, x, 0, z, 8); k.cyl(.2, .22, .03, STEEL, x, 0, z, 14); k.cyl(.055, .04, .12, GOLD, x - .1, .715, z + .06, 12); k.cyl(.04, .035, .1, 0xd8433b, x + .13, .715, z - .08, 10, 0, 0, 0, 0); };
const trunk = (k, x, z, ry, col) => { k.add(rbox(1.0, .5, .5, .035), col, x, .31, z, ry, 0, 0, false, LQ); k.add(rbox(1.04, .1, .54, .03), GOLD, x, .56, z, ry, 0, 0, false, LQ); };

/* ---------- a négy szint ---------- */
const ground = (k, w = 11.5, d = 9.4) => { k.box(w, .06, d, 0xb9b0a2, 0, 0, 0); k.box(w + .24, .05, d + .24, 0x9a9083, 0, 0, 0, 0, 0, 0, 5); };
// a jármű saját csoportban áll: hely, irány; userData.names: ide kerül a lovarda neve
const park = (G, x, z, ry, f) => { const k = new Kit(), g = new T.Group(); f(k, g); g.add(k.mesh()); g.position.set(x, .06, z); g.rotation.y = ry; G.add(g); return g; };
const sides = (x, y, z, w, col, one) => (one ? [1] : [-1, 1]).map(e => [x, y, e * z, w, w * .18, e > 0 ? 0 : PI, col]);

function lorry(k, g) {
  const w = 2.3, L = 5.3, H = 3.4, Z = w / 2 + .006; chassis(k, -L + .05, 1.5, w); cab(k, PLUM, { w: 2.2, h: 2.52 }); box(k, { L, H, w, door: [-3.55, 1.95] });
  both(e => { wheel(k, .78, e * .94, .43, .28); wheel(k, -4.15, e * .93, .43, .34); arch(k, -4.15, .43, e * .93, .5, .42); flap(k, -4.72, .5, e * .93, .4); }); tank(k, -.85, -.8, 1); for (const y of [.46, .7]) k.box(1.7, .1, .03, ALU, -2.6, y, -w / 2 + .06, 0, 0, 0, 9); locker(k, -1.5, 1.2, .42, .44, w / 2 - .06); vents(k, [-4.2, -2.4], H);
  skin(k, swoosh(-L + .06, 1.52, -.1, 2.3, .34, .5), PLUM, Z, .014, LQ, -1); for (const [a, b] of [[-L + .03, -3.62], [-1.54, -.1]]) { const y = x => 1.46 - (x + L) * .055; skin(k, poly([[a, 1.02], [b, 1.02], [b, y(b)], [a, y(a)]]), PLUM, Z, .014, LQ, 1); skin(k, poly([[a, y(a) + .05], [b, y(b) + .05], [b, y(b) + .11], [a, y(a) + .11]]), GOLD, Z, .014, LQ, 1); }
  pane(k, -4.95, 2.2, .95, .5, Z); pane(k, -1.24, 2.12, .8, .52, Z, 1); pane(k, -3.2, 2.2, .95, .5, Z, -1); emblem(k, 1.08, 2.98, Z, .22);
  g.userData.names = [[-.42, 2.98, Z + .012, 1.9, .34, 0, '#5a2a6b'], [-.6, 2.98, -Z - .012, 2.4, .43, PI, '#5a2a6b']]; plate(g, 'GP LO-002', 1.885, .47, 0, PI / 2);
}
const LVL = [null,
  (G, k) => { park(G, 1.3, -.4, PI, trailer); park(G, 1.3 + 1.7, -.4, PI / 2, k => ramp(k, 0, .52, 0, 1.55, 1.55, 0)); park(G, -4.08 + .1, -.4, PI, (k, g) => { car(k, 0x2d5f8f); plate(g, 'GP LO-001', -2.345, .66, 0, -PI / 2); }); bale(k, -2.1, .06, 3.5, .3); bale(k, -1.05, .06, 3.3, -.2); bale(k, -1.6, .48, 3.4, .1); bucket(k, .1, 3.3, 0x2d6fb7); },
  (G, k) => { park(G, 1.6, -1.9, 0, lorry); bale(k, -4.4, .06, .9, .2); bale(k, -4.3, .48, .92, .05); bucket(k, -3.2, .7, REDL); trunk(k, 1.4, .1, .08, PLUM); cone(k, 4.7, .4); cone(k, 4.7, -3.9); },
  (G, k) => { const g = park(G, 2.75, -2.1, 0, (k, g) => coach(k, g, { col: PLUM, body: WHITE, sw: PLUM, sw2: GOLD, open: 1, no: 3 })); g.userData.names = sides(-1.0, 3.66, 1.262, 2.0, '#5a2a6b'); table(k, 2.55, .35); chair(k, 1.95, .55, .9, PLUM); chair(k, 3.2, .5, -.8, PLUM); trunk(k, -4.3, .5, .1, PLUM); bucket(k, -3.3, .55, 0x2d6fb7); cone(k, 5.3, .2); },
  (G, k) => { const g = park(G, 2.75, -2.75, 0, (k, g) => coach(k, g, { col: PLUM, body: PLUM, sw: GOLD, sw2: WHITE, no: 3 })), q = park(G, -2.0, 1.6, 0, (k, g) => van(k, g, PLUM, PLUM)); g.userData.names = sides(-1.0, 3.66, 1.262, 2.0, '#ffd76a'); q.userData.names = [[-2.74, 1.42, 1.04, 1.12, .2, 0, '#ffd76a'], [-1.5, 2.46, -1.04, 2.2, .4, PI, '#ffd76a']]; table(k, 2.6, -.25); chair(k, 2.0, -.05, .9, NIGHT); chair(k, 3.25, -.1, -.8, NIGHT); trunk(k, 1.7, 2.6, .5, PLUM); cone(k, 5.3, -.5); flagpole(k, -5.4, -4.4, 0, 5.8); flagpole(k, 5.4, -4.4, 1, 5.8); },
];
Object.assign(BLD, { truck(l) { const G = new T.Group(), k = new Kit(); ground(k); LVL[l](G, k); G.add(k.mesh()); return G; } });
