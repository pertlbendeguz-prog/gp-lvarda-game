// Western: fajtahajlam, edzés, a western aréna versenynapjai, és a hordókerülés teljes fizikája (a ló mozgása, az ideális ív, a magától lovagló ló).
// Tiszta szabály, nem nyúl a képernyőhöz. A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, { sin, cos, atan2, hypot, PI, abs, max, min, floor, round } = Math, P2 = PI * 2, clamp = (v, a = 0, b = 100) => max(a, min(b, v)), gauss = () => R() + R() + R() + R() - 2, wrap = d => atan2(sin(d), cos(d));

/* ---------- régi mentések ---------- */
// az aréna telke a körúton kívül van, a hozzá vezető ösvény a régi területen megy át: ide nem kerülhet dísz
export const onNew10 = (x, z, r) => { const [a, b, w, d] = D.SITES10.western; return abs(x - a) < w / 2 + r && abs(z - b) < d / 2 + r || abs(z + 3.6) < 1.7 + r && x > 49 && x < 92; };
export function upgradeWest(S) {
  S.wtop ??= 0; S.sad.western ??= 0; S.sadq.western ??= 0; for (const k of ['west', 'wruns', 'wwins', 'wpod', 'wclean']) S.st[k] ??= 0;
  let back = 0, n = 0; S.deco = S.deco.filter(o => { const e = D.DECO[o.k], hit = onNew10(o.x, o.z, e.r); if (hit) { n++; if (e.g) S.free[o.k] = (S.free[o.k] || 0) + 1; else back += e.c; } return !hit; });
  if (back) { S.money += back; S.log.unshift({ d: S.day, x: 'Kimérték a western aréna telkét, ezért néhány díszed árát visszakaptad: ' + M.ft(back) + '.', k: '' }); } if (n) M.calcBeauty(S);
}

/* ---------- a ló western képessége: külön érték, mint a vágta és a hám ---------- */
export const isWest = h => (D.WESW[h.b] || 0) > 11;
export const wesP = h => clamp(round(h.p[2] * .36 + h.p[1] * .26 + h.calm * .16 + (D.WESW[h.b] || 0) + (h.id * 3 % 11 - 5) * .6), 15, 99);
export const wesV = h => min(wesP(h), max(h.wes || 0, wesP(h) * (.24 + .3 * (h.v[1] + h.v[2]) / max(1, h.p[1] + h.p[2]))));
export function wesGain(S, h, m = 1) { const P = wesP(h), V = wesV(h), g = (1 + max(.5, S.b.western || 0) * .42) * Math.sqrt(max(0, 1 - V / P)) * (.6 + h.mood / 250) * (h.age > 16 ? .5 : 1) * (M.padE(h) === 'wes' ? 1.06 : 1) * M.kaX(S, 'edzes') * m; h.wes = min(P, V + g); return h.wes - V; }

/* ---------- versenynapok: minden évszak 1. és 5. napja (5-én este árverés is van) ---------- */
const wday = d => d > 1 && [1, 5].includes(M.dayOf({ day: d }));
export const isWes = (S, d = S.day) => S.b.western > 0 && wday(d);
export const nextWes = S => { let d = S.day; while (!wday(d)) d++; return d; };
export const wesD = S => D.WESD[max(1, S.b.western) - 1];
export const wesStr = S => wesD(S).str + min(18, S.wtop * 1.1);
export const wesPow = (S, h, r) => wesV(h) * .8 + (r ? (r.v[0] + r.v[2]) * .07 : 5) + (h.bond[r?.id] || 0) * .05 + ((h.en + h.mood + h.hp) / 3 - 75) * .12 + S.b.smith * .5 + (M.sadHave(S, 'western') ? 1.5 + (S.sad.western ? S.sadq.western : 0) * 1.5 : -4) + (M.padE(h) === 'wes' || M.padE(h) === 'all' ? 1 : 0) + M.kaV(S, 'pont') + M.kaV(S, 'west') * .08;
export const wesRiders = (S, h) => [...S.riders].sort((a, b) => wesPow(S, h, b) - wesPow(S, h, a));
// ennyi másodperc egy jól meglovagolt kör e erejű lóval
export const parT = e => 20.55 - e * .034;
export function wesField(S, n = wesD(S).field) { const s = wesStr(S), off = S.day * 3 % D.RIVALS.length; return Array.from({ length: n }, (_, i) => { const [r, h] = D.RIVALS[(i + off) % D.RIVALS.length], e = s + 6 - i * (13 / n) + gauss() * 3; return { r, h, ...wesSim(e, s) }; }); }
export function wesSim(e, s) { const p = clamp(.15 - (e - s) / 150, .03, .45); let c = 0; for (let i = 0; i < 3; i++) if (R() < p * .5) c++; return { c, t: round((parT(e) + .55 + abs(gauss()) * .8) * 100) / 100 }; }
export const wesT = q => q.out ? 999 : round((q.t + q.c * 5) * 100) / 100; // minden feldöntött hordó öt másodperc
export function enterWes(S, h) { const T = wesD(S); if (!isWes(S) || M.entLeft(S, 'w') < 1 || S.money < T.fee || M.galProblem(S, h)) return false; M.enterBig(S, 'w', T.fee); M.freeH(S, h); return true; }
export function finishWes(S, h, r, q, field) {
  const all = [...field, { me: 1, r: r ? r.n : 'Te', h: h.n, ...q }].map(x => ({ ...x, T: wesT(x) })).sort((a, b) => a.T - b.T), pl = all.findIndex(x => x.me) + 1; if (!q.c && !q.out) S.st.wclean++; const z = M.bigReward(S, 'w', [h], r, pl, 1); const chest = pl === 1 ? 'western' : pl < 4 ? 'fa' : ''; if (chest) M.addChest(S, chest); return { ...z, all, chest };
}

/* ---------- a pálya: lóherelevél három hordóval ---------- */
// méterben; z lefelé nő, a kapu és a rajtvonal elöl (+z). s: merre kell körbemenni (−1 jobbra, 1 balra)
export const BAR = [{ x: 12.5, z: -3, s: -1 }, { x: -12.5, z: -3, s: 1 }, { x: 0, z: -29, s: 1 }], LINE = 15, AREN = { x: 24, z0: -42, z1: 38 };
// az ideális ív: körök a hordók körül, köztük érintők. r: ekkora sugárral
export function clover(r = 3, k = 1, from = [0, LINE + 12], to = [0, LINE + 16]) {
  const C = [{ x: from[0] / k, z: from[1] / k, r: 0, s: 0 }, ...BAR.map(b => ({ ...b, r })), { x: to[0] / k, z: to[1] / k, r: 0, s: 0 }], P = [], T = [];
  // két irányított kör közös érintője: az a pont, ahol az elsőről lemegyünk, és ahol a másodikra érünk
  for (let i = 0; i < C.length - 1; i++) { const A = C[i], B = C[i + 1], dx = B.x - A.x, dz = B.z - A.z, d = hypot(dx, dz), h = atan2(dx, dz), q = Math.asin(clamp((B.r * B.s - A.r * A.s) / d, -1, 1)), a = h - q, nx = cos(a), nz = -sin(a); T.push([[A.x - nx * A.r * A.s, A.z - nz * A.r * A.s], [B.x - nx * B.r * B.s, B.z - nz * B.r * B.s]]); }
  for (let i = 0; i < T.length; i++) { const [a, b] = T[i], n = max(2, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]))); for (let j = 0; j < n; j++) P.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, 0, i]); const c = C[i + 1]; if (!c.r) { P.push([b[0], b[1], 0, i]); break; } const o = T[i + 1][0], a0 = atan2(b[0] - c.x, b[1] - c.z); let w = wrap(atan2(o[0] - c.x, o[1] - c.z) - a0) * c.s; while (w < 1.2) w += P2; const m = Math.ceil(w * c.r / .8); for (let j = 0; j < m; j++) { const e = a0 + c.s * w * j / m; P.push([c.x + sin(e) * c.r, c.z + cos(e) * c.r, 1, i]); } }
  return P.map(p => [p[0] * k, p[1] * k, p[2], p[3]]);
}

/* ---------- egy futam ---------- */
// e: a páros ereje; a ló magától vágtázik, a lovas irányít és beosztja a tempót
export class Run {
  constructor(e) { this.e = clamp(e, 5, 120); this.x = 0; this.z = LINE + 14; this.a = PI; this.v = 0; this.tu = 0; this.t = 0; this.on = false; this.bi = 0; this.w = 0; this.q = null; this.c = 0; this.dn = [0, 0, 0]; this.end = false; this.ev = []; this.vm = 11.4 + this.e * .021; this.al = 9.6 + this.e * .042; }
  // st: kormány (−1 jobbra, 1 balra), m: 1 hajrá, 0 vágta, −1 összeszed
  step(dt, st, m) {
    this.ev.length = 0; if (this.end) { st *= .3; m = -1; } this.tu += (clamp(st, -1, 1) - this.tu) * min(1, dt * 8); const k = abs(this.tu), v1 = (m > 0 ? this.vm : m < 0 ? 5.4 : this.vm * (.8 - .34 * max(0, k - .3))) * (this.end ? .25 : 1);
    this.v += clamp(v1 - this.v, -dt * (m < 0 ? 11 : 4.5), dt * (this.v < 7 ? 8.5 : 4.6 + this.e * .012)); if (k > .35 && this.v > 6.6) this.v -= (k - .35) * (this.v - 6.6) * 1.9 * dt; // éles fordulóban a ló magától is visszavesz
    const om = min(2.5, this.al / max(2, this.v)); this.a = wrap(this.a + this.tu * om * dt); this.lat = this.tu * om * this.v; const z0 = this.z; this.x += sin(this.a) * this.v * dt; this.z += cos(this.a) * this.v * dt;
    if (abs(this.x) > AREN.x - 1) { this.x = clamp(this.x, 1 - AREN.x, AREN.x - 1); this.v = min(this.v, 4); this.a = wrap(this.a + clamp(wrap(atan2(-this.x, -6 - this.z) - this.a), -1, 1) * dt * 2.6); this.hit(); } if (this.z < AREN.z0 + 1 || this.z > AREN.z1 - 1) { this.z = clamp(this.z, AREN.z0 + 1, AREN.z1 - 1); if (!this.end) { this.v = min(this.v, 4); this.a = wrap(this.a + clamp(wrap(atan2(-this.x, -6 - this.z) - this.a), -1, 1) * dt * 2.6); this.hit(); } }
    if (this.on && !this.end) this.t += dt; if (!this.on && z0 > LINE && this.z <= LINE) { this.on = true; this.t = (LINE - this.z) / max(1, this.v); this.ev.push('start'); }
    const s = sin(this.a), c = cos(this.a); for (let i = 0; i < 3; i++) if (!this.dn[i]) for (const l of [1, 0, -.9]) if (hypot(this.x + s * l - BAR[i].x, this.z + c * l - BAR[i].z) < .68) { this.dn[i] = 1; this.c++; this.v *= .8; this.ev.push('knock' + i); break; }
    const B = BAR[this.bi]; if (B) { const dx = this.x - B.x, dz = this.z - B.z, d = hypot(dx, dz), an = atan2(dx, dz); if (d < 11) { if (this.q != null) this.w += wrap(an - this.q); this.q = an; if (abs(this.w) > 3.75) { this.bi++; this.w = 0; this.q = null; this.ev.push('turn'); } } else { if (abs(this.w) > .9 && this.q != null) this.ev.push('skip'); this.w = 0; this.q = null; } }
    else if (this.on && !this.end && z0 < LINE && this.z >= LINE) { this.t -= (this.z - LINE) / max(1, this.v); this.end = true; this.ev.push('end'); }
  }
  hit() { if (this.t - (this.ht ?? -9) > 1.2) { this.ht = this.t; this.ev.push('wall'); } }
}
// a ló segít a kormányban: a soron lévő hordó mellé tart, aztán köré fordul. Nincs emlékezete, ezért bárhonnan visszatalál
export function help(q, r = 3.3) {
  const B = BAR[q.bi]; if (!B) { const e = wrap(atan2(-q.x * .9, LINE + 14 - q.z) - q.a); return clamp(e * 2.4, -1, 1); }
  const dx = B.x - q.x, dz = B.z - q.z, d = hypot(dx, dz), h = atan2(dx, dz); if (d > r + 1.6) return clamp(wrap(h - B.s * Math.asin(min(1, r / d)) - q.a) * 2.6, -1, 1);
  const e = wrap(h - B.s * (PI / 2 - clamp((d - r) * .5, -.7, .7)) - q.a), f = q.v / r / min(2.5, q.al / max(2, q.v)); return clamp(B.s * min(1, f) + e * 2.2, -1, 1); // a körön: az ívhez kellő fordulás, plusz a sugár igazítása
}
// a lovas szándéka (u) és a ló segítsége egyben: kéz nélkül a ló keresi az utat, kézzel a lovasé a szó
export const guide = (q, u, m, k = .8) => { const h = help(q, m < 0 ? 3 : 3.6); return !u ? h * k : u * h > 0 ? Math.sign(u) * max(abs(u) * .5, min(1, abs(h) * (.5 + .5 * abs(u)) + abs(u) * .12)) : u * .8; };
// magától lovagló ló: az ideális ív egy előrébb lévő pontjára tart, a hordó előtt összeszedi magát
export class Bot {
  constructor(r = 3) { this.P = clover(r); this.i = 0; }
  drive(q) {
    const P = this.P, n = P.length; let b = 1e9, bi = this.i; for (let j = this.i; j < min(n, this.i + 14); j++) { const d = hypot(P[j][0] - q.x, P[j][1] - q.z); if (d < b) { b = d; bi = j; } } this.i = bi; const la = min(n - 1, bi + max(2, round(1.2 + q.v * .24))), T = P[la], e = wrap(atan2(T[0] - q.x, T[1] - q.z) - q.a); let arc = 0; const look = round(max(0, (q.v - 5.6) * 1.15)); for (let j = bi; j <= min(n - 1, bi + look); j++) if (P[j][2]) { arc = 1; break; } const here = P[bi][2]; let out = here; if (here) { out = 1; for (let j = bi; j < min(n, bi + 5); j++) if (!P[j][2]) { out = 0; break; } }
    return [clamp(e * 2.6, -1, 1), out ? -1 : here ? 0 : arc ? -1 : 1];
  }
}
