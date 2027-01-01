// Ügető: a hajtott ügetőversenyek szabályai a galopp-pályán. A ló képessége, a napok, a mezőny és a nevezés; a futam fizikája a futam.js-ben van.
// Tiszta szabály, nem nyúl a képernyőhöz. A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, { min, max, round, floor } = Math, clamp = (v, a = 0, b = 100) => max(a, min(b, v)), gauss = () => R() + R() + R() + R() - 2;

/* ---------- régi mentések ---------- */
export function upgradeUg(S) { S.utop ??= 0; for (const k of ['uruns', 'uwins', 'upod', 'bets', 'betwin', 'betnet', 'betmax']) S.st[k] ??= 0; }

/* ---------- a ló ügetése: külön érték, mint a vágta és a hám. Állóképesség, tiszta mozgás és nyugodt fej kell hozzá ---------- */
export const ugP = h => clamp(round(h.p[2] * .42 + h.p[1] * .3 + (D.UGW[h.b] || 0) + (h.calm - 55) * .06 + (h.id * 9 % 11 - 5) * .6), 15, 99);
export const ugV = h => min(ugP(h), max(h.uge || 0, ugP(h) * (.22 + .36 * h.v[2] / max(1, h.p[2]))));
export function ugGain(S, h, m = 1) { const P = ugP(h), V = ugV(h), g = (1 + max(.5, S.b.galopp || 0) * .42) * Math.sqrt(max(0, 1 - V / P)) * (.6 + h.mood / 250) * (h.age > 16 ? .5 : 1) * M.kaX(S, 'edzes') * m; h.uge = min(P, V + g); return h.uge - V; }

/* ---------- versenynapok: minden évszak 1. 5. és 9. napja ---------- */
const uday = d => d > 1 && M.dayOf({ day: d }) % 4 === 1;
export const isUg = (S, d = S.day) => S.b.galopp > 0 && uday(d);
export const nextUg = S => { let d = S.day; while (!uday(d)) d++; return d; };
export const ugD = S => D.UGT[max(1, S.b.galopp) - 1];
export const ugDist = d => D.UDIST[floor((d - 1) / 4) % 3];
export const ugStr = S => ugD(S).str + min(18, S.utop * 1.1);
export const ugPow = (S, h, r, dist) => ugV(h) * .74 + h.v[2] * .1 + (r ? (r.v[1] + r.v[2]) * .08 : 5) + (h.bond[r?.id] || 0) * .04 + ((h.en + h.mood + h.hp) / 3 - 75) * .12 + S.b.smith * .7 + (dist?.k || 0) * (h.p[2] - h.p[1]) * .05 + M.kaV(S, 'pont');
export const ugDrivers = (S, h) => [...S.riders].sort((a, b) => ugPow(S, h, b) - ugPow(S, h, a));
// a nyugodt ló lassabban pörög fel a hajrában, vagyis ritkábban ugrik be vágtába
export const ugCalm = h => clamp(1.3 - h.calm / 200, .8, 1.2);
export function ugField(S, n = ugD(S).field) { const s = ugStr(S), off = S.day * 7 % D.RIVALS.length; return Array.from({ length: n }, (_, i) => { const [r, h] = D.RIVALS[(i + off) % D.RIVALS.length]; return { r, h, e: s + 5 - i * (13 / n) + gauss() * 3.4, st: .15 + R() * .7 }; }); }
export function enterUg(S, h) { const T = ugD(S); if (!isUg(S) || M.entLeft(S, 'u') < 1 || S.money < T.fee || M.galProblem(S, h)) return false; M.enterBig(S, 'u', T.fee); M.freeH(S, h); return true; }
export const finishUg = (S, h, r, pl) => M.bigReward(S, 'u', [h], r, pl, 1);
