// A lovak közlekedése a tanyán: kétsávos útvonalak, várakozóhelyek, kerülendő akadályok, és hogy senki ne menjen bele a másikba.
import * as D from './data.js';
import { JUMPS, LOGS } from './art.js';
import { WALKR, SOLX, THERC, WGATE } from './mozgastelep.js';
const { sin, cos, atan2, hypot, PI, abs, max, min, random } = Math, P2 = PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = d => atan2(sin(d), cos(d));
const S8 = D.SITES8, [WX, WZ] = S8.walker, [SX, SZ] = S8.solar, [TX, TZ] = [S8.therapy[0] + THERC[0], S8.therapy[1] + THERC[1]];

export const PAD = [[-32, 8, 20, 16], [-32, -11, 20, 16], [-32, 26, 20, 14]], HUB = [0, 2, 1.05], RID = [-55, -66, 36, 32]; // karámok; RID: a ridegszállás legelője
export const RBLOCK = l => [[-60, -82.5, 5 + min(3, l) * 1.6], ...(l > 2 ? [[-42.5, -81.5, 5.4], [-46, -59, 1.8], [-43.2, -59, 1.8]] : []), ...(l > 3 ? [[-69.5, -55.5, 5.6]] : []), ...(l > 4 ? [[-53, -65.5, 6.6]] : [])]; // beállók és kút: ezeket kikerülik

/* ---------- útvonalak: [x, z, sáv]; a sáv: ennyivel megy az út közepétől jobbra, aki arra jár ---------- */
const LANE = .75, N1 = [[-6, 5.9], [-11, 6.1], [-20, 6.3], [-20, -10.2], [-20.3, -19], [-23.8, -28], [-23.8, -34], [-20, -46]];
export const ROUTE = {
  stable: [[0, -6, .95], [0, -7.9, .74], [0, -12.4, .74]], barn: [...N1, [-8, -52.5], [2, -53]], big: [...N1, [-8, -51.6], [14, -50.6], [34, -47.4], [60, -46.8], [60, -55.4, .6]], rideg: [...N1.slice(0, -1), [-24, -47], [-32.6, -54.1, .55], [-41, -55, .6]], p0: [[-6, 5.9], [-11, 6.1], [-19, 6.5], [-24, 8]], p1: [[-6, 5.9], [-11, 6.1], [-20, 6], [-20, -10.2], [-24, -11]], p2: [[-6, 5.9], [-11, 6.1], [-20, 6.5], [-19.9, 17.5], [-20, 25.2], [-24, 26]],
  foal: [[-6, 5.9], [-11, 6.1], [-20, 6.5], [-19.9, 17.5, .6], [-46, 17.5, .6], [-46, 2.8], [-51, 2]], round: [[-6, 5.9], [-11, 6.1], [-10.5, 7.3, .4]], sand: [[2, 14], [4.6, 18.2, .6], [10.4, 18.5, .55]], jump: [[6, -5], [19, -5.5], [28.6, -5.2], [28.8, 12.4], [32.6, 13]],
  walker: [[0, -6], [-12, -5.2], [-20.2, -5.8], [-20, -10.2], [-20.3, -19], [-23.9, -23.9, .6]], therapy: [[-6, 5.9], [-11, 6.1], [-20, 6.5], [-19.9, 17.5, .6], [-46, 17.5, .6], [-50, 21.6], [-62, 22.2], [-66.4, 24.8, .5], [-66.5, 34.6, .45], [-67.2, 37.8, .45], [-71, 38.9, .45]], solar: [[2, 14], [3.5, 32], [26.4, 32.4], [27.4, 44.6], [34, 46]],
  trail: [[6, -5], [19, -5.5], [28.6, -5.4], [48, -5.5], [54.6, -12.4]], western: [[6, -5], [19, -5.5], [28.6, -5.4], [48, -5.5], [62, -4.4], [76, -3.6], [88, -3.6], [94.5, -3.6]], hall: [[6, -5], [19, -5.5], [28.6, -5.4], [33, -6], [33, -12.6]], gate: [[2, 14], [2, 30], [0, 47]], kedv: [[1.4, 9.4]],
};
const VIA = { 'jump solar': [[32.6, 13], [28.9, 13.4], [28.5, 32], [27.4, 44.6], [34, 46]] };
// a nagyistálló ajtajához a szökőkút két oldalán megy az út; a kis istállónak egyszárnyú ajtaja van
const leg = (S, k) => k === 'barn' ? [...ROUTE.barn, ...(S.b.barn > 3 ? [[2, -54.6, 1.5], [2, -56.4, 3], [2, -58.6, 3.4], [2, -60.8, 3], [2, -62.4, 1.3]] : [[2, -58]]), [2, -65.6, .7]] : k === 'stable' && S.b.stable < 3 ? [[0, -6], [0, -8.6, .2], [0, -12.4, 0]] : ROUTE[k];
// két hely között a legközelebbi közös ponton fordulunk át, nem megyünk vissza az udvar közepéig
export function route(S, a, b) {
  const q = VIA[a + ' ' + b] || VIA[b + ' ' + a]; if (q) return VIA[a + ' ' + b] ? [...q] : [...q].reverse(); const A = a ? [...leg(S, a)].reverse() : [], B = leg(S, b);
  for (let i = 0; i < A.length; i++) for (let j = B.length - 1; j >= 0; j--) if (hypot(A[i][0] - B[j][0], A[i][1] - B[j][1]) < 2.6) return [...A.slice(0, i + 1), ...B.slice(j)]; return A.length && hypot(A.at(-1)[0] - B[0][0], A.at(-1)[1] - B[0][1]) < 8 ? [...A, ...B] : [...A, HUB, ...B];
}
// jobbra tarts: az út pontjai a menetirány szerinti sávban
export function lane(R) {
  const P = R.filter((p, i) => !i || hypot(p[0] - R[i - 1][0], p[1] - R[i - 1][1]) > .4); return P.map(([x, z, o = LANE], i) => { let nx = 0, nz = 0; for (const [p, q] of [[P[i - 1], P[i]], [P[i], P[i + 1]]]) if (p && q) { const l = hypot(q[0] - p[0], q[1] - p[1]); nx -= (q[1] - p[1]) / l; nz += (q[0] - p[0]) / l; } const l = hypot(nx, nz); if (l < .3) return [x, z]; const k = o * (i && i < P.length - 1 ? min(1.5, 2 / l) : 1) / l; return [x + nx * k, z + nz * k]; });
}

/* ---------- várakozóhelyek a pályák szélén, hogy a dolgozó lovak útjában senki ne álljon ---------- */
const WAIT = { kedv: () => [1.4, 9.4, .42],
  sand: i => [12 + i % 6 * 2.1, 27.4, PI], jump: i => [33.1, 13 + [3.1, -3.1, 5.6, -5.6, 8.1, 10.6, 13][i % 7], PI / 2], western: i => [107.6 + i % 3 * 2.2, .1, PI], trail: i => [57 + i % 6 * 2.1, -7.8, PI],
  round: i => [[-15.3, 9.3, PI / 2], [-17.6, 12.6, 0], [-17.6, 15.8, 0], [-17.6, 19, 0], [-17.6, 22.2, 0]][i % 5], therapy: i => [[TX - 1.9, TZ + .9, PI / 2], [TX + 2.4, TZ - 1, PI / 2], [TX + .2, TZ + 2.2, PI / 2]][i % 3],
};
export const RGATE = [[-10.5, 7.4], [-9.9, 11]]; // a körkarám kapuja: kívül, belül
export function seat(W, a) { if (a.ws == null) { const used = new Set(); for (const b of W.act.values()) if (b !== a && b.place === a.place && !b.path && b.ws != null) used.add(b.ws); a.ws = 0; while (used.has(a.ws)) a.ws++; } return WAIT[a.place]?.(a.ws); }
// új helyre indul, vagy munkába áll: a régi hely minden emléke törlődik
export function fresh(a) { a.ws = a.tx = a.js = null; a.jn = a.tk = a.inn = a.wz = a.wq = a.sv = a.bl = a.av = a.stuck = 0; }

/* ---------- kerülendő dolgok helyenként ---------- */
// B: [x, z, fél szélesség, fél mélység, sugár]; R: a kerítés belső széle; G: a kapu előtti rész, ahol nem ácsorog senki
const bar = (x, z, ry, h, r = .3) => { const n = Math.ceil(h / .35), o = []; for (let i = -n; i <= n; i++) o.push([x + cos(ry) * h * i / n, z - sin(ry) * h * i / n, 0, 0, r]); return o; }, box = (x, z, w, d) => [x - w / 2, x + w / 2, z - d / 2, z + d / 2], K0 = new Map();
function make(k, l) {
  if (k[0] === 'p') { const i = +k[1], [x, z, w, d] = PAD[i], P = (a, b) => [x + a, z + b, .06, .06, .07], B = [[x - w / 2 + 2.2, z - d / 2 + 1.2, 1.1, .4, 0]]; if (l > 3) { B.push([x, z + 2.5 - d / 2, 1, .5, 0]); for (const a of [-3.4, 3.4]) for (const b of [1, 5]) B.push(P(a, b - d / 2)); } if (l > 5) for (const a of [-7.5, -3.5, 3.5, 7.5]) for (const b of [1.8, 5]) B.push(P(a, b)); return { R: box(x, z, w, d), B, G: [x + w / 2 - 1.4, z, 3] }; }
  if (k === 'foal') return { R: box(-60, 2, 22, 26), B: [[-65, -7, 3, 1.75, 0], ...(l > 1 ? [...bar(-57, 5, .3, 2.8, .36), ...bar(-54, -3, 1.2, 2.8, .36)] : [])], G: [-50.4, 2, 3] };
  if (k === 'rideg') return { R: box(...RID), B: RBLOCK(l).map(([x, z, r]) => [x, z, 0, 0, r - .6]), G: [-39, -54.6, 3.2] };
  if (k === 'jump') return { R: box(43, 13, 24, 30), B: JUMPS.slice(0, 2 + l * 2).flatMap(([x, z, r]) => bar(43 + x, 13 + z, r, 2.75)) };
  if (k === 'trail') return { B: LOGS(l).flatMap(([x, z, r]) => bar(66 + x, -20 + z, r, 2)) };
  if (k === 'sand') return { R: box(17, 14, 18, 30), B: [] };
  if (k === 'therapy') return { B: [[-3.1, -1.8], [3.2, 1.4], [.4, 0]].map(([x, z]) => [TX + x, TZ + z, 0, 0, .3]) };
  if (k === 'walker') return { B: [[WX, WZ, 0, 0, WALKR[min(3, l)] + 1.5]] };
  if (k === 'solar') { const X = SOLX[min(3, l)], W = [0, 5.6, 8.4, 14][min(3, l)]; return { B: [[SX - W / 2 + .13, SZ - 1.2, .13, 2.7, 0], [SX + W / 2 - .13, SZ - 1.2, .13, 2.7, 0], ...X.slice(1).map((x, i) => [SX + (x + X[i]) / 2, SZ - 1.2, .07, 2.5, 0]), [SX - W / 2 + .9, SZ + 2.6, .65, .14, 0], [SX + W / 2 - .9, SZ + 2.6, .65, .14, 0]] }; }
  if (k === 'round') return { B: [[-9, 16, 0, 0, (l > 1 ? 7 : 6) + .1]] };
  return null;
}
export function blocks(S, k) { const l = S.b[k[0] === 'p' ? 'paddock' : k] || 0, q = k + l; if (!K0.has(q)) K0.set(q, make(k, l)); return K0.get(q); }
const out = (q, x, z) => { const a = max(0, abs(x - q[0]) - q[2]), b = max(0, abs(z - q[1]) - q[3]); return hypot(a, b) - q[4]; }; // távolság egy akadály szélétől
const hits = (K, x, z, m) => { for (const q of K.B) if (out(q, x, z) < m) return true; const R = K.R; return !!R && (x < R[0] + m + .3 || x > R[1] - m - .3 || z < R[2] + m + .3 || z > R[3] - m - .3); };

/* ---------- mozgás ---------- */
const BODY = [-1, -.35, .35, 1.1], ENDS = [-.95, 0, 1.05], TRY = [0, .35, .7, 1.05, 1.4, 1.8, 2.3];
// egy pont távolsága egy másik ló testétől
const gap = (b, x, z) => { const p = b.o.position, r = b.o.rotation.y, s = b.o.userData.s, n = sin(r), c = cos(r), u = clamp((x - p.x) * n + (z - p.z) * c, -.95 * s, 1.05 * s); return hypot(x - p.x - n * u, z - p.z - c * u) - .34 * s; };
// a b ló teste belelóg-e az a ló előtti sávba; ha igen, milyen messze van az orrától
function inWay(a, b, ux, uz) { const p = a.o.position, q = b.o.position, s = a.o.userData.s, e = b.o.userData.s, n = sin(b.o.rotation.y) * e, c = cos(b.o.rotation.y) * e, dx = q.x - p.x, dz = q.z - p.z; let m = 9; for (const k of ENDS) { const x = dx + n * k, z = dz + c * k, al = x * ux + z * uz; if (al > .3 && abs(x * uz - z * ux) < .36 * (s + e) + .1) m = min(m, al - 1.1 * s - .36 * (s + e)); } return m; }
// az útja következő nyolc métere, lépésenként; az első pont a fara, a második ő maga
const STEP = .7;
function future(a) { const o = a.o, p = o.position, r = o.rotation.y, s = o.userData.s, F = [[p.x - sin(r) * s, p.z - cos(r) * s], [p.x, p.z]]; let x = p.x, z = p.z, i = a.i, l = STEP; while (F.length < 13 && i < a.path.length) { const [X, Z] = a.path[i], d = hypot(X - x, Z - z); if (d <= l) { l -= d; x = X; z = Z; i++; } else { x += (X - x) / d * l; z += (Z - z) / d * l; l = STEP; F.push([x, z]); } } const B = F.box = [1e9, -1e9, 1e9, -1e9]; for (const [X, Z] of F) { if (X < B[0]) B[0] = X; if (X > B[1]) B[1] = X; if (Z < B[2]) B[2] = Z; if (Z > B[3]) B[3] = Z; } return F; }
// ha két ló útja összeér: [nekem, neki] hány lépés odáig
function meet(a, b) { const A = a.fu, B = b.fu, m = .4 * (a.o.userData.s + b.o.userData.s) + .04, P = A.box, Q = B.box; let da = 99, db = 99; if (P[0] < Q[1] + m && P[1] > Q[0] - m && P[2] < Q[3] + m && P[3] > Q[2] - m) for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) if (abs(A[i][0] - B[j][0]) < m && abs(A[i][1] - B[j][1]) < m && hypot(A[i][0] - B[j][0], A[i][1] - B[j][1]) < m) { if (i < da) da = i; if (j < db) db = j; } return [max(0, da - 1) * STEP, max(0, db - 1) * STEP]; }
// körbe várnak egymásra: a legkisebb sorszámú kikerüli a többit
function ring(a) { let b = a.by; for (let i = 0; b && i < 30; i++) { if (b === a) return true; if (b.n < a.n) return false; b = b.by; } return false; }
// egyforma távolságnál egy irányba menők közül az elöl lévő, különben a kisebb sorszámú
function first(a, b) { const r = a.o.rotation.y, q = b.o.rotation.y; if (cos(r - q) < .4) return a.n < b.n; const p = a.o.position, e = b.o.position, d = (e.x - p.x) * (sin(r) + sin(q)) + (e.z - p.z) * (cos(r) + cos(q)); return d < 0 || d === 0 && a.n < b.n; }
// mennyire szabad előre az út (0: meg kell állni, 1: mehet); ahol két út összeér, ott az megy előbb, aki közelebb van
export function ahead(W, a, ux, uz, dt) {
  a.ux = ux; a.uz = uz; a.by = null; a.fu = a.path ? future(a) : null; if (a.gh > 0) { a.gh -= dt; return 1; } const p = a.o.position, open = a.path && a.i === 0 && a.K !== undefined; let k = 1; // open: szabad terepen indul, ott a többieket kerülgeti
  for (const b of W.act.values()) {
    if (b === a || !b.o.visible) continue; const q = b.o.position, d = max(abs(q.x - p.x), abs(q.z - p.z)); let e = 1;
    if (a.fu && b.path && b.fu) { if (d > 14) continue; let [x, y] = meet(a, b); if (x > 0 && a.bl > .5) x += 4; if (y > 0 && b.bl > .5) y += 4; /* aki úgyis áll, előreengedi a másikat */ if (x > 60 || x < y || x === y && first(a, b)) continue; e = clamp((x - 2.1 - .4 * (a.o.userData.s + b.o.userData.s - 1)) / 1.5, 0, 1); }
    else { if (d > 6 || open) continue; const m = inWay(a, b, ux, uz); if (m > 2.2 || a.tk && b.tk && a.n < b.n && inWay(b, a, b.ux, b.uz) < 2.6) continue; e = clamp((m - .3) / 1.6, 0, 1); }
    if (e < k) { k = e; a.by = b; }
  }
  if (k < .06) { a.bl = (a.bl || 0) + dt; if (a.bl > 1.2 && ring(a)) { a.bl = 0; a.av = 1.6; } if (a.bl > 6) { a.bl = 0; a.gh = .9; } } else a.bl = max(0, (a.bl || 0) - dt); return k;
}
// kitolja a ló testét az akadályokból, a kerítésből és a többi lóból; lim: legfeljebb ennyit egy lépésben
export function fit(W, a, K, lim) {
  const o = a.o, p = o.position, s = o.userData.s, n = sin(o.rotation.y) * s, c = cos(o.rotation.y) * s, r = .4 * s, push = (x, z) => { const l = hypot(x, z), k = l > lim ? lim / l : 1; p.x += x * k; p.z += z * k; };
  if (K) for (const e of BODY) { for (const [bx, bz, w, d, q] of K.B) { const x = p.x + n * e - bx, z = p.z + c * e - bz, vx = x - clamp(x, -w, w), vz = z - clamp(z, -d, d), l = hypot(vx, vz), m = q + r; if (l >= m) continue; if (l > .001) push(vx / l * (m - l), vz / l * (m - l)); else { const ax = w - abs(x) + m, az = d - abs(z) + m; if (ax < az) push(x < 0 ? -ax : ax, 0); else push(0, z < 0 ? -az : az); } } const R = K.R; if (R) { const x = p.x + n * e, z = p.z + c * e, m = r + .12; push(x < R[0] + m ? R[0] + m - x : x > R[1] - m ? R[1] - m - x : 0, z < R[2] + m ? R[2] + m - z : z > R[3] - m ? R[3] - m - z : 0); } }
  for (const b of W.act.values()) { if (b === a || !b.o.visible) continue; const q = b.o.position; if (abs(q.x - p.x) > 3 || abs(q.z - p.z) > 3) continue; const e = b.o.userData.s, bn = sin(b.o.rotation.y) * e, bc = cos(b.o.rotation.y) * e; let m = 9, x = 0, z = 0; for (const i of BODY) for (const j of BODY) { const dx = p.x + n * i - q.x - bn * j, dz = p.z + c * i - q.z - bc * j, l = hypot(dx, dz); if (l < m) { m = l; x = dx; z = dz; } } const g = .36 * (s + e) + .06 - m; if (g > 0) push(x / (m || 1) * g * .6, z / (m || 1) * g * .6); }
}
// szabad mozgás egy pont felé: ha akadály vagy másik ló van előtte, oldalt kerüli; visszaadja a hátralévő távolságot
export function go(W, a, tx, tz, st, dt, K) {
  const o = a.o, p = o.position, s = o.userData.s, dx = tx - p.x, dz = tz - p.z, l = hypot(dx, dz); if (l < max(.3, st)) return l; const w = atan2(dx, dz), N = []; for (const b of W.act.values()) if (b !== a && b.o.visible && hypot(b.o.position.x - p.x, b.o.position.z - p.z) < 7) N.push(b); const fast = st > dt * 3.5;
  const free = g => { const n = sin(g), c = cos(g); for (const d of fast ? [1, 2, 3.1, 4.3] : [.9, 1.8, 2.9]) { if (d > l + .1) break; const x = p.x + n * d, z = p.z + c * d; if (K && hits(K, x, z, .5 * s + .1)) return false; if (d < 2.5 || fast) for (const b of N) if (gap(b, x, z) < .46 * s) return false; } return true; };
  let g = w, f = 0; for (const e of TRY) { const q = a.sd || 1; if (free(w + e * q)) { g = w + e * q; f = 1; break; } if (e && free(w - e * q)) { g = w - e * q; a.sd = -q; f = 1; break; } }
  const e = wrap(g - o.rotation.y), m = st / .9 + dt * 1.5, v = st * (f ? 1 : .3) * max(.1, cos(min(1.5, abs(e)))); o.rotation.y += clamp(e, -m, m); a.ux = sin(o.rotation.y); a.uz = cos(o.rotation.y); p.x += a.ux * v; p.z += a.uz * v; fit(W, a, K, max(st, dt * 2)); return l;
}
// az útvonal követése: karámból a kapuig kerülgetve, az úton a saját sávban, követési távolsággal; igaz, ha odaért
export function follow(W, a, st, dt) {
  const q = a.path[a.i], p = a.o.position; if (!q) return true; const open = a.i === 0 && a.K !== undefined, dx = q[0] - p.x, dz = q[1] - p.z, l = hypot(dx, dz) || 1, k = ahead(W, a, dx / l, dz / l, dt), kk = a.kk ?? 1; a.kk = k < kk ? k : min(k, kk + dt * 3);
  if (open || a.av > 0) { a.av -= dt; const v = (open ? min(st, dt * 4.2) : st * .7) * (a.av > 0 ? 1 : a.kk); if (go(W, a, q[0], q[1], v, v && dt, open ? a.K : null) < max(open ? .9 : .6, st)) a.i++; if (open && (a.stuck += dt) > 14) a.i++; return a.i >= a.path.length; }
  if (k < .06 && a.by && !a.by.path && a.bl > 1) { a.bl = 0; a.av = 1.5; } // álló lovat kikerül
  let d = st * a.kk; if (d > 0) { const o = a.o, e = wrap(atan2(dx, dz) - o.rotation.y); o.rotation.y += e * (1 - Math.exp(-d / .55)); }
  while (d > 0 && a.i < a.path.length) { const [x, z] = a.path[a.i], X = x - p.x, Z = z - p.z, L = hypot(X, Z); if (L <= d) { p.x = x; p.z = z; a.i++; d -= L; } else { p.x += X / L * d; p.z += Z / L * d; d = 0; } } return a.i >= a.path.length;
}
// kiléphet-e már az ajtón: előbb elindult társa legyen elég messze
export function clear(W, a, x, z) { const one = a.place === 'stable' && W.S.b.stable < 3; for (const b of W.act.values()) { if (b === a || !b.o.visible) continue; const q = b.o.position, d = hypot(q.x - x, q.z - z); if (d < 3.1 && !(b.path && b.dest === a.place && !one) || one && b.path && b.dest === a.place && d < 6) return false; } return true; }
// új legelőhely: nem akadályban, nem a kapunál, és a többiektől minél messzebb
export function pick(W, a, K) { const R = K.R; let bd = -1; for (let i = 0; i < 14 && bd < 3.4; i++) { const x = R[0] + 1.9 + random() * (R[1] - R[0] - 3.8), z = R[2] + 1.9 + random() * (R[3] - R[2] - 3.8); if (hits(K, x, z, .8) || K.G && hypot(x - K.G[0], z - K.G[1]) < K.G[2] + .8) continue; let d = 9; for (const b of W.act.values()) if (b !== a && b.place === a.place && !b.path) d = min(d, hypot(b.o.position.x - x, b.o.position.z - z), b.tx == null ? 9 : hypot(b.tx - x, b.tz - z)); if (d > bd) { bd = d; a.tx = x; a.tz = z; } } }

/* ---------- jártatógép: csak a kapun át, a karok között ---------- */
// wz: 0 kint vár, 2 befelé megy, 3 körbejár, 4 kifelé megy; visszaadja a megtett utat, kilépéskor null
const wslots = S => D.WSLOT[min(3, S.b.walker)];
export function walker(W, a, mv, leave) {
  const S = W.S, n = wslots(S), r = WALKR[min(3, S.b.walker)], RO = r + 3.15, gx = sin(WGATE), gz = cos(WGATE), o = a.o, p = o.position, V = 1.75, d0 = (RO - r) / (V * r), at = i => wrap(W.wa + i * P2 / n - WGATE), px = p.x, pz = p.z;
  if (!a.wz) {
    if (leave) return null; a.wq ||= W.wqn = (W.wqn || 0) + 1; let q = 0, used = new Set(); for (const b of W.act.values()) if (b !== a && b.place === 'walker' && !b.path) { if (b.wz) used.add(b.sl); else if (b.wq < a.wq) q++; }
    if (q || used.size >= n) { go(W, a, WX + 9.2 - q * 2.3, WZ + 10.6, mv * 2.2, mv, blocks(S, 'walker')); return hypot(p.x - px, p.z - pz); }
    const l = go(W, a, WX + gx * RO, WZ + gz * RO, mv * 2.6, mv, blocks(S, 'walker')); if (l < max(.4, mv * 2.6)) { const e = wrap(WGATE + PI - o.rotation.y); o.rotation.y += clamp(e, -mv * 2.4, mv * 2.4); if (abs(e) < .3) for (let i = 0; i < n; i++) { const d = -at(i); if (!used.has(i) && d < d0 && d > d0 - .14) { a.sl = i; a.wz = 2; break; } } } return hypot(p.x - px, p.z - pz);
  }
  let d = at(a.sl); if (a.wz === 2 && d >= 0) a.wz = 3; if (a.wz === 3 && leave && d >= 0 && d < .25) a.wz = 4; if (a.wz === 3) { const an = W.wa + a.sl * P2 / n; p.set(WX + sin(an) * r, 0, WZ + cos(an) * r); W.turn(o, atan2(cos(an), -sin(an)), .3); return hypot(p.x - px, p.z - pz); }
  const u = r + V * r * abs(d); p.set(WX + gx * u, 0, WZ + gz * u); W.turn(o, a.wz === 2 ? WGATE + PI : WGATE, .3); a.ux = null; if (a.wz === 4 && u >= RO) return null; return hypot(p.x - px, p.z - pz);
}
export const inside = W => { let n = 0, out = 0; for (const a of W.act.values()) if (a.place === 'walker' && a.wz) { n++; if (a.lv) out = 1; } return [n, out]; };

/* ---------- szolárium: a beálló előtt megfordul, és hátrafelé áll be a lámpák alá ---------- */
export function solarium(W, a, mv) {
  const S = W.S, X = SOLX[min(3, S.b.solar)], o = a.o, p = o.position; if (a.sl == null || !a.sv) { const used = new Set(); for (const b of W.act.values()) if (b !== a && b.place === 'solar' && !b.path && b.sv) used.add(b.sl); let i = 0; while (used.has(i)) i++; a.sl = i % X.length; a.sv = 1; } const x = SX + X[a.sl], F = SZ + 4.3, B = SZ - 1.1;
  if (a.sv === 1) { const q = p.x, w = p.z; if (go(W, a, x, F, mv * 2, mv, blocks(S, 'solar')) < max(.4, mv * 2)) a.sv = 2; return hypot(p.x - q, p.z - w); }
  if (a.sv === 2) { const e = wrap(-o.rotation.y), m = mv * 1.5; o.rotation.y += clamp(e, -m, m); p.x += clamp(x - p.x, -m * .5, m * .5); if (abs(e) < .03 && abs(x - p.x) < .03) { o.rotation.y = 0; a.sv = 3; a.ph += 20; } return .001; }
  const m = min(p.z - B, mv * 1.15); if (m > .005) { p.z -= m; return -m; } return 0;
}
export const solarOut = (S, a) => a.sv > 1 ? [[SX + SOLX[min(3, S.b.solar)][a.sl], SZ + 4.3]] : [];
