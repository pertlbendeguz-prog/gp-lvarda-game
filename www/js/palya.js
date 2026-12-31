// Saját pálya: útvonal az akadályok között, ellenőrzés, nehézség, elküldhető kód. Tiszta szabály, nem nyúl a képernyőhöz.
import * as D from './data.js';
import * as M from './sim.js';
const { sin, cos, atan2, hypot, PI, abs, floor, round, sqrt, acos, max, min } = Math, P2 = PI * 2, clamp = (v, a, b) => max(a, min(b, v)), mod = v => { v %= P2; return v < 0 ? v + P2 : v; };
export const PW = 68, PD = 48, GATE = [0, 23.4, PI], STEP = PI / 12; // a pálya mérete, a kapu, a forgatás lépése

/* ---------- görbe két irányított pont között: ív, egyenes vagy ív, ív; adott sugárral ---------- */
// póz: [x, z, r], r irányában halad: (sin r, cos r)
function dubins(a, b, R) {
  const dx = b[0] - a[0], dy = b[1] - a[1], A0 = PI / 2 - a[2], B0 = PI / 2 - b[2], Dd = hypot(dx, dy) / R, th = mod(atan2(dy, dx)), al = mod(A0 - th), be = mod(B0 - th), sa = sin(al), sb = sin(be), ca = cos(al), cb = cos(be), cab = cos(al - be), O = [];
  const put = (w, t, p, q) => { if (p >= 0 || p === 0) O.push([w, t, p, q]); };
  let p2 = 2 + Dd * Dd - 2 * cab + 2 * Dd * (sa - sb); if (p2 >= 0) { const t = atan2(cb - ca, Dd + sa - sb); put('LSL', mod(t - al), sqrt(p2), mod(be - t)); }
  p2 = 2 + Dd * Dd - 2 * cab + 2 * Dd * (sb - sa); if (p2 >= 0) { const t = atan2(ca - cb, Dd - sa + sb); put('RSR', mod(al - t), sqrt(p2), mod(t - be)); }
  p2 = -2 + Dd * Dd + 2 * cab + 2 * Dd * (sa + sb); if (p2 >= 0) { const p = sqrt(p2), t = atan2(-ca - cb, Dd + sa + sb) - atan2(-2, p); put('LSR', mod(t - al), p, mod(t - mod(be))); }
  p2 = -2 + Dd * Dd + 2 * cab - 2 * Dd * (sa + sb); if (p2 >= 0) { const p = sqrt(p2), t = atan2(ca + cb, Dd - sa - sb) - atan2(2, p); put('RSL', mod(al - t), p, mod(be - t)); }
  let q = (6 - Dd * Dd + 2 * cab + 2 * Dd * (sa - sb)) / 8; if (abs(q) <= 1) { const p = mod(P2 - acos(q)), t = mod(al - atan2(ca - cb, Dd - sa + sb) + p / 2); put('RLR', t, p, mod(al - be - t + p)); }
  q = (6 - Dd * Dd + 2 * cab + 2 * Dd * (sb - sa)) / 8; if (abs(q) <= 1) { const p = mod(P2 - acos(q)), t = mod(-al - atan2(ca - cb, Dd + sa - sb) + p / 2); put('LRL', t, p, mod(mod(be) - al - t + p)); }
  return O.map(([w, t, p, q]) => ({ w, s: [t, p, q].map(v => v * R), L: (t + p + q) * R }));
}
// a görbe pontjai negyed méterenként
function walk(a, c, R, ds = .25) { const P = []; let [x, z] = a, A = PI / 2 - a[2]; for (let i = 0; i < 3; i++) { const k = c.w[i], n = max(1, Math.ceil(c.s[i] / ds)), d = c.s[i] / n; if (c.s[i] < 1e-6) continue; for (let j = 0; j < n; j++) { const da = k === 'S' ? 0 : (k === 'L' ? 1 : -1) * d / R, m = A + da / 2, l = k === 'S' ? d : 2 * R * sin(d / R / 2); x += cos(m) * l; z += sin(m) * l; A += da; P.push([x, z]); } } return P; }
const ahead = (p, d) => [p[0] + sin(p[2]) * d, p[1] + cos(p[2]) * d, p[2]], line = (a, d, ds = .25) => { const n = max(1, Math.ceil(abs(d) / ds)); return Array.from({ length: n }, (_, i) => { const q = ahead(a, d * (i + 1) / n); return [q[0], q[1]]; }); };

/* ---------- akadály: [x, z, forgás lépésben, fajta, magasság 0–2] ---------- */
export const pose = f => [f[0], f[1], f[2] * STEP];
const HW = 2.75, HD = .55, inR = (f, x, z, mw, md) => { const r = f[2] * STEP, dx = x - f[0], dz = z - f[1], u = dx * cos(r) - dz * sin(r), v = dx * sin(r) + dz * cos(r); return abs(u) < HW + mw && abs(v) < HD + md; };
const corners = f => { const r = f[2] * STEP; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [f[0] + a * HW * cos(r) + b * HD * sin(r), f[1] - a * HW * sin(r) + b * HD * cos(r)]); };
export const fenceIn = f => corners(f).every(([x, z]) => abs(x) < PW / 2 - 1 && abs(z) < PD / 2 - 1) && !(abs(f[0]) < 5 && f[1] > 15.5);
export const fenceHit = (f, g) => { if (hypot(f[0] - g[0], f[1] - g[1]) > 8) return false; for (const [a, b] of [[f, g], [g, f]]) { for (const [x, z] of [...corners(a), [a[0], a[1]]]) if (inR(b, x, z, .5, .9)) return true; for (let u = -2.4; u <= 2.4; u += .6) { const r = a[2] * STEP; if (inR(b, a[0] + u * cos(r), a[1] - u * sin(r), .5, .9)) return true; } } return false; };
const inside = (x, z) => abs(x) < PW / 2 - 1.3 && abs(z) < PD / 2 - 1.3;
const RS = [12, 9.5, 7.6, 6.2, 5.1], ENDS = [[4.4, 5.4], [3.7, 4.4], [3.2, 3.6]];
// egy szakasz két akadály között; a: honnan (póz), b: hová; skip: a két végpont akadálya
function leg(F, a, b, i, j) {
  let best = null, bc = 1e9, bad = null, bb = 1e9; for (const [e0, e1] of i < 0 ? [[1.5, 5.4], [1.5, 4.4], [1.5, 3.6]] : ENDS) {
    const A = ahead(a, e0), B = ahead(b, -e1); for (const R of RS) for (const c of dubins(A, B, R)) {
      const cost = c.L + max(0, 8.5 - R) * 4 + (5.4 - e1) * 3 + (c.w[1] !== 'S' ? 6 : 0); if (cost >= bc && cost >= bb) continue; const P = walk(A, c, R); let w = ''; for (let k = 0; k < P.length; k += 2) { const [x, z] = P[k]; if (!inside(x, z) && !(i < 0 && z > 20 && abs(x) < 3)) { w = 'out'; break; } for (let q = 0; q < F.length; q++) if (inR(F[q], x, z, .45, q === i || q === j ? .35 : 1)) { w = 'hit'; break; } if (w) break; }
      if (!w && cost < bc) { bc = cost; best = { P, A, B, e0, e1, R }; } else if (w && cost < bb) { bb = cost; bad = { P, A, B, e0, e1, R, w }; } } } return best || bad;
}
// kész pálya tű-éles visszafordulói helyére valódi ív kerül, különben a ló egy helyben pördülne meg. Az akadályok helye, a pontok száma és az úthossz nem változik; visszaadja az átírt szakaszokat
// P: [x, z] pontok egyenletesen, ds távolságra; F: { i, x, z, r } akadályok; R0: ennél kisebb sugár számít élesnek; RR: a kipróbált sugarak nagytól kicsiig; free(x, z): járható-e
export function ease(P, ds, F, R0, RR, free) {
  const N = P.length - 1, dir = i => { const a = P[max(0, i - 1)], b = P[min(N, i + 1)]; return atan2(b[0] - a[0], b[1] - a[1]); }, w = round(1 / ds), turn = i => { const d = dir(min(N, i + w)) - dir(max(0, i - w)); return abs(atan2(sin(d), cos(d))); }, lim = 2 / R0, Z = [];
  for (let i = w; i <= N - w; i++) if (turn(i) > lim) { const z = Z[Z.length - 1]; if (z && i - z[1] < 9) z[1] = i; else Z.push([i, i]); }
  const out = []; Z.forEach((z, q) => {
    let best = null, bc = 1e9; for (const [e0, e1] of [[2.6, 4.4], [2.2, 3.4]]) { if (best) break;
    let lo = 2, hi = N - 2; for (const f of F) { if (f.i <= (z[0] + z[1]) / 2) lo = max(lo, f.i + round(e0 / ds)); else hi = min(hi, f.i - round(e1 / ds)); } if (q) lo = max(lo, Z[q - 1][1] + 3); if (Z[q + 1]) hi = min(hi, Z[q + 1][0] - 3);
    const S = [0, 2, 4, 6, 8, 11, 14, 17, 20, 24, 28, 33, 38, 44, 50].map(m => m / 2 / ds); for (const da of S) for (const db of S) { const a = max(lo, round(z[0] - da)), b = min(hi, round(z[1] + db)); if (b - a < 4 || a > z[1] || b < z[0]) continue; const l = (b - a) * ds, A = [...P[a], dir(a)], B = [...P[b], dir(b)];
      RR.forEach((R, k) => { for (const c of dubins(A, B, R)) { const e = c.L / l - 1, cost = k * 1.1 + (e > 0 ? e * 16 : -e * 11) + (abs(e) > .14 ? 6 : 0); if (cost >= bc) continue; const W = walk(A, c, R); if (W.some(([x, y], i) => i % 2 === 0 && (!free(x, y) || F.some(f => { const dx = x - f.x, dy = y - f.z, u = abs(dx * cos(f.r) - dy * sin(f.r)), v = abs(dx * sin(f.r) + dy * cos(f.r)); return u < 3.1 && v < 1.5; })))) continue; bc = cost; best = { a, b, W: [P[a], ...W] }; } }); } }
    if (!best) return; const { a, b, W } = best; out.push([a, b]); const C = [0]; for (let i = 1; i < W.length; i++) C.push(C[i - 1] + hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1])); let k = 0; const T = C[C.length - 1]; for (let i = a + 1; i < b; i++) { const t = (i - a) / (b - a) * T; while (k < C.length - 2 && C[k + 1] < t) k++; const u = (t - C[k]) / max(1e-6, C[k + 1] - C[k]); P[i] = [W[k][0] + (W[k + 1][0] - W[k][0]) * u, W[k][1] + (W[k + 1][1] - W[k][1]) * u]; }
  }); return out;
}
// egy új, utolsó akadály ára: a hozzá vezető út hossza, büntetéssel, ha nem jó helyen van
export function legCost(F, f) { const n = F.length, q = leg([...F, f], n ? pose(F[n - 1]) : GATE, pose(f), n - 1, n); return (q ? q.P.length * .25 : 200) + (!q || q.w ? 80 : 0) + (fenceIn(f) ? 0 : 60) + (F.some(g => fenceHit(f, g)) ? 60 : 0); }
export const MSG = { out: (i, j) => i < 0 ? 'Az első akadályhoz nem fér be az ív' : (i + 1) + '. és ' + (j + 1) + '. akadály: nincs hely a fordulásra', hit: (i, j) => i < 0 ? 'Az első akadályhoz vezető úton áll valami' : (i + 1) + '. és ' + (j + 1) + '. akadály: útban van egy másik akadály', near: (i, j) => (i + 1) + '. és ' + (j + 1) + '. akadály: túl közel vannak', wall: i => (i + 1) + '. akadály: túl közel a kerítéshez vagy a kapuhoz', end: () => 'Az utolsó akadály után nincs hely megállni' };
// a teljes útvonal: pontok fél méterenként, akadályok helye az ívhosszon, hibák
export function route(F) {
  const err = [], legs = [], pts = [[GATE[0], GATE[1]]], at = []; if (!F.length) return { ok: false, err, legs, L: 0, pt: [], f: [] };
  F.forEach((f, i) => { if (!fenceIn(f)) err.push({ k: 'wall', i, j: i }); for (let j = i + 1; j < F.length; j++) if (fenceHit(f, F[j])) err.push({ k: 'near', i, j }); });
  let from = GATE; F.forEach((f, j) => { const p = pose(f), q = leg(F, from, p, j - 1, j); pts.push(...line(from, q.e0), ...q.P, ...line(q.B, q.e1)); at.push(pts.length - 1); if (q.w) err.push({ k: q.w, i: j - 1, j }); legs.push({ bad: q.w || '', a: j ? at[j - 1] : 0, b: at[j], R: q.R }); from = p; });
  // kifutó: egyenesen, vagy amerre elfér egy enyhe ív
  { const n = F.length - 1, A = ahead(from, 4.2); let ok = null; for (const [w, R] of [['S', 9], ['L', 9], ['R', 9], ['L', 6.5], ['R', 6.5], ['L', 5], ['R', 5]]) { const P = [...line(from, 4.2), ...walk(A, { w: w + 'SS', s: [7, 0, 0] }, R)]; if (P.every(([x, z]) => inside(x, z)) && !P.slice(8).some(([x, z]) => F.some((g, q) => q !== n && inR(g, x, z, .5, .8)))) { ok = P; break; } } if (!ok) { ok = [...line(from, 4.2), ...line(A, 5)]; err.push({ k: 'end', i: n, j: n }); } pts.push(...ok); }
  // egyenletes mintavétel
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = cum[cum.length - 1], N = floor(L * 2), pt = []; let k = 0; for (let i = 0; i <= N; i++) { const s = i / N * L; while (k < cum.length - 2 && cum[k + 1] < s) k++; const u = clamp((s - cum[k]) / max(1e-6, cum[k + 1] - cum[k]), 0, 1); pt.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u]); }
  const tg = pt.map((_, i) => { const a = pt[max(0, i - 2)], b = pt[min(N, i + 2)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const f = F.map((q, i) => ({ s: cum[at[i]], i: round(cum[at[i]] / L * N), h: D.AKADH[q[4]] ?? .9, t: q[3], ox: q[3] === 2 || q[3] === 7 })); f.forEach((q, i) => { if (i && q.s - f[i - 1].s < 8.6 && !err.some(e => e.j === i)) err.push({ k: 'near', i: i - 1, j: i }); });
  return { ok: !err.length, err, legs: legs.map(l => ({ ...l, a: cum[l.a] / L, b: cum[l.b] / L })), L, N, pt, tg, f };
}
/* ---------- értékelés ---------- */
export const PMIN = 4, palN = S => D.AKADN[Math.min(3, S.b.jump || 0)], palT = S => D.AKAD.map((a, i) => i).filter(i => D.AKAD[i].lv <= (S.b.jump || 0));
export function palStars(F, Q = route(F)) { if (F.length < PMIN || !Q.ok) return 0; const kinds = new Set(F.map(f => f[3])).size, dif = F.reduce((a, f) => a + D.AKAD[f[3]].d * [.8, 1, 1.25][f[4]], 0), gaps = Q.f.slice(1).filter((q, i) => q.s - Q.f[i].s < 13).length, tight = Q.legs.filter(l => l.R < 7).length, v = dif * .5 + kinds * .5 + gaps * .8 + tight * .15; return v < 2.8 ? 1 : v < 4.4 ? 2 : v < 6.2 ? 3 : v < 8.2 ? 4 : 5; }
export const palPar = Q => +(Q.L / 6.7 * .9 * .82).toFixed(2); // jó idő: hibátlan, végig jó tempóban
export const PMED = [1.34, 1.14, 1];
export const palMedal = (v, par) => v == null ? 0 : v <= par * PMED[2] ? 3 : v <= par * PMED[1] ? 2 : v <= par * PMED[0] ? 1 : 0;
export const palFmt = v => v < 60 ? v.toFixed(2).replace('.', ',') + ' mp' : floor(v / 60) + ':' + (v % 60).toFixed(2).padStart(5, '0').replace('.', ',');
// azonosító: ugyanaz a pálya ugyanazt adja mindenkinél
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const palId = F => hash(F.map(f => f.join()).join(';')).toString(36);

/* ---------- állapot ---------- */
export function upgradePal(S) { S.pal ??= { c: [null, null, null], fr: [], rk: '', rn: 0 }; for (const k of ['palok', 'palnul', 'palst', 'palfr', 'palwin']) S.st[k] ??= 0; }
export const clean = F => F.map(f => [clamp(round(f[0] * 2) / 2, -31, 31), clamp(round(f[1] * 2) / 2, -21, 21), ((round(f[2]) % 24) + 24) % 24, clamp(floor(f[3]), 0, D.AKAD.length - 1), clamp(floor(f[4]), 0, 2)]);
export function palSave(S, i, n, F) { F = clean(F); const o = S.pal.c[i], id = palId(F), same = o && o.id === id; S.pal.c[i] = { n: String(n || (i + 1) + '. pálya').trim().slice(0, 20), f: F, id, best: same ? o.best : null, fl: same ? o.fl : 0, top: same ? o.top : [] }; const st = palStars(F); return st; }
export const palDel = (S, i) => { S.pal.c[i] = null; };
// eredmény saját pályán: v = idő + hibapont
export function palDone(S, c, v, fl) { S.st.palok++; const nb = c.best == null || v < c.best; if (nb) { c.best = v; c.fl = fl; } if (!fl) S.st.palnul++; S.st.palst = max(S.st.palst, palStars(c.f)); M.goals(S); return nb; }
// eredmény egy barát pályáján; aki veri a barátja idejét, naponta egyszer patkót kap
export function palFrDone(S, c, v, fl) { const nb = c.mine == null || v < c.mine, was = c.won; if (nb) { c.mine = v; c.mfl = fl; } S.st.palok++; if (!fl) S.st.palnul++; let g = 0; if (!was && c.v != null && c.mine < c.v) { c.won = 1; S.st.palwin++; const k = M.dayKey(); if (S.pal.rk !== k) { S.pal.rk = k; S.pal.rn = 0; } if (S.pal.rn < 2) { S.pal.rn++; g = 5; M.addGems(S, g); } } M.goals(S); return { nb, g, won: !!c.won && !was }; }

/* ---------- véletlen, de szabályos pálya ---------- */
export function palRandom(n = 7, types = [0, 1, 2], rnd = Math.random) {
  let best = null; for (let tr = 0; tr < 40; tr++) { const F = [], way = []; let p = GATE; for (let k = 0; k < 90 && F.length < n; k++) { const a = p[2] + (rnd() - .5) * 3, d = 11 + rnd() * 17, x = p[0] + sin(a) * d, z = p[1] + cos(a) * d, f = clean([[x, z, round((a + (rnd() - .5) * 1.1) / STEP), types[floor(rnd() * types.length)], F.length < 1 ? 0 : floor(rnd() * 2.5)]])[0]; if (abs(x) > 29 || abs(z) > 19 || !fenceIn(f) || F.some(g => hypot(g[0] - f[0], g[1] - f[1]) < 6.5) || way.some(q => inR(f, q[0], q[1], .5, 1))) continue; const q = leg([...F, f], p, pose(f), F.length - 1, F.length); if (!q || q.w || q.P.length * .25 + 9 > d * 1.5 + 5) continue; way.push(...line(p, q.e0), ...q.P); F.push(f); p = pose(f); }
    if ((!best || F.length > best.length) && F.length >= PMIN && route(F).ok) { best = F; if (F.length >= n || tr > 14 && F.length >= n - 1) return F; } }
  return best || [[-14, 6, 21, 0, 0], [-20, -8, 14, 1, 0], [0, -13, 6, 2, 1], [18, -6, 2, 0, 1], [16, 9, 21, 2, 1], [0, 2, 16, 0, 1]].slice(0, n);
}

/* ---------- elküldhető kód: a pálya, a név, az idő és egy ellenőrző szám ---------- */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', enc = b => { let s = ''; for (let i = 0; i < b.length; i += 3) { const n = b[i] << 16 | (b[i + 1] || 0) << 8 | (b[i + 2] || 0); s += B64[n >> 18] + B64[n >> 12 & 63] + (i + 1 < b.length ? B64[n >> 6 & 63] : '') + (i + 2 < b.length ? B64[n & 63] : ''); } return s; }, dec = s => { const b = []; for (let i = 0; i < s.length; i += 4) { const q = [...s.slice(i, i + 4)].map(c => B64.indexOf(c)); if (q.some(v => v < 0)) return null; const n = q[0] << 18 | (q[1] || 0) << 12 | (q[2] || 0) << 6 | (q[3] || 0); b.push(n >> 16); if (q.length > 2) b.push(n >> 8 & 255); if (q.length > 3) b.push(n & 255); } return b; };
const utf = (s, m) => { let o = String(s || ''); const E = new TextEncoder(); while (E.encode(o).length > m) o = [...o].slice(0, -1).join(''); return [...E.encode(o)]; }, chk = b => { let h = 7; for (const v of b) h = (h * 31 + v + 1) % 65521; return [h >> 8, h & 255]; };
// c: { n, f }, v: idő hibapontokkal, fl: hibapont, who: a lovarda neve; own: az én pályám-e
export function palCode(c, v, fl, who, by) { const N = utf(c.n, 22), W = utf(who, 22), Y = by ? utf(by, 22) : [], t = v == null ? 0 : clamp(round(v * 100), 1, 65535), b = [2, c.f.length]; for (const f of c.f) { const n = (round(f[0] * 2) + 64) << 17 | (round(f[1] * 2) + 48) << 10 | f[2] << 5 | f[3] << 2 | f[4]; b.push(n >> 16 & 255, n >> 8 & 255, n & 255); } b.push(t >> 8, t & 255, clamp(round((fl || 0) / 4), 0, 255), N.length, ...N, W.length, ...W, Y.length, ...Y); return 'P' + enc([...b, ...chk(b)]); }
export function palRead(x) {
  const m = /(?:#p=|\b)(P[A-Za-z0-9_-]{24,170})/.exec(String(x || '')); if (!m) return null; const b = dec(m[1].slice(1)); if (!b || b[0] !== 2) return null; const n = b[1]; if (n < PMIN || n > 12 || b.length < 2 + n * 3 + 8) return null; const c = chk(b.slice(0, -2)); if (c[0] !== b[b.length - 2] || c[1] !== b[b.length - 1]) return null;
  const F = []; for (let i = 0; i < n; i++) { const q = b[2 + i * 3] << 16 | b[3 + i * 3] << 8 | b[4 + i * 3]; F.push([((q >> 17) - 64) / 2, ((q >> 10 & 127) - 48) / 2, (q >> 5 & 31) % 24, q >> 2 & 7, min(2, q & 3)]); } let p = 2 + n * 3; const t = b[p] << 8 | b[p + 1], fl = b[p + 2] * 4; p += 3; const str = () => { const l = b[p], s = new TextDecoder().decode(Uint8Array.from(b.slice(p + 1, p + 1 + l))); p += 1 + l; return s.replace(/[\u0000-\u001f<>]/g, '').trim(); }, nm = str(), who = str(), by = str(); if (!route(F).ok) return null;
  return { f: F, id: palId(F), n: nm || 'Pálya', who: who || 'Barátod', by, v: t ? t / 100 : null, fl };
}
// kód befogadása: barát pályája, vagy valakinek az eredménye a te pályádon. Visszaadja a teendőt
export function palTake(S, x) {
  const r = palRead(x); if (!r) return { e: 'A kód hiányos vagy elírták' }; const own = S.pal.c.findIndex(c => c && c.id === r.id); if (own >= 0) { const c = S.pal.c[own]; if (r.v == null || r.who === S.name && r.v === c.best) return { e: 'Ez a te saját pályád' }; c.top = [...(c.top || []).filter(t => t.n !== r.who), { n: r.who, v: r.v, fl: r.fl }].sort((a, b) => a.v - b.v).slice(0, 12); return { own, r }; }
  const o = S.pal.fr.find(c => c.id === r.id); if (o) { if (r.by && r.v != null && r.who !== o.who) { o.top = [...(o.top || []).filter(t => t.n !== r.who), { n: r.who, v: r.v }].sort((a, b) => a.v - b.v).slice(0, 12); } else if (r.v != null && (o.v == null || r.v < o.v)) { o.v = r.v; o.fl = r.fl; if (o.mine != null && o.mine >= r.v) o.won = 0; } return { fr: S.pal.fr.indexOf(o), r }; }
  S.pal.fr.unshift({ id: r.id, n: r.n, who: r.by || r.who, f: r.f, v: r.v, vn: r.who, fl: r.fl, mine: null, d: S.day }); S.st.palfr++; if (S.pal.fr.length > 12) S.pal.fr.length = 12; M.goals(S); return { fr: 0, r };
}
export const PLINK = 'https://pertlbendeguz-prog.github.io/gp-lvarda-game/#p=';
// a kipróbáláshoz mindenkinek ugyanaz a ló: így csak a lovaglás számít
export function palRide(S) {
  const V = M.newGame('Pálya'); V.day = 18; V.wx = 'sun'; V.league.tier = 2; V.sad = {}; V.col = S?.col || 'lila'; V.cols = S?.cols || ['lila'];
  const h = M.makeHorse(V, { n: 'Iránytű', b: 'holst' in D.BREEDS ? 'holst' : 'sport', sex: 'h', age: 9, g: { E: 'EE', A: 'AA', C: 'nn', G: 'nn', T: 'nn', R: 'nn' }, p: [96, 96, 96], v: [92, 92, 92], calm: 74, en: 95, clean: 100, x: { sock: 13, blaze: 2, id: 9e8 + 77, ten: 0, mood: 90, hp: 100 } }); return { V, h };
}
