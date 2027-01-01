// Fogadás a saját pálya futamaira: galopp- és ügetőnapokon három futam, fix szorzókkal, a játék pénzéért. Patkóval nem lehet fogadni, és nyerni sem lehet patkót.
// Az esélyeket a futam.js fizikájával lefuttatott sok ezer futamhoz illesztettük, a szorzóból a pálya 12%-ot tart meg: hosszú távon senki sem nyer rajta.
// Tiszta szabály, nem nyúl a képernyőhöz. A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
import { runOut } from './futam.js';
const R = Math.random, { min, max, round, floor, exp } = Math, gauss = () => R() + R() + R() + R() - 2;
export const CUT = .12, BTIME = [660, 800, 940], BMAX = 3, OWNMAX = 20; // a pálya része; a futamok ideje; ennyi szelvény futamonként; a saját lóra adott legnagyobb szorzó
export const BTYPE = { tet: 'Tét', hely: 'Hely', bef: 'Befutó' };
let live = true; export const setBet = v => { live = !!v; }, betOn = S => live && S.b.galopp > 0; // az áruházi appban és a Beállításokban kikapcsolható
export const isBet = (S, d = S.day) => betOn(S) && (M.isGal(S, d) || M.isUg(S, d));
export const nextBet = S => { let d = S.day; while (!isBet(S, d) && d < S.day + 9) d++; return d; };
export const stakes = S => D.BETS[max(1, S.b.galopp) - 1];

/* ---------- a nap három futama ---------- */
function mix(L) { const A = [...L]; for (let i = A.length - 1; i > 0; i--) { const j = floor(R() * (i + 1));[A[i], A[j]] = [A[j], A[i]]; } return A; }
// f: a mezőny rajtszám szerint { h: ló, r: zsoké vagy hajtó, e: erő, st: stílus }; b: szelvények { t, a, b, s: tét, o: szorzó, w: nyeremény }; res: az első három, a többi sorrendje és az idők
export function tote(S) {
  if (!isBet(S)) return null; if (S.tote?.d === S.day) return S.tote; const k = M.isGal(S) ? 'g' : 'u', n = k === 'g' ? 8 : 7, base = (k === 'g' ? D.GAL : D.UGT)[S.b.galopp - 1].str, N = mix([...D.NAMES_K, ...D.NAMES_M]), J = mix(D.LAST.flatMap(l => mix(D.FIRST).slice(0, 2).map(f => l + ' ' + f))); let q = 0;
  return S.tote = { d: S.day, k, r: BTIME.map((t, i) => ({ t, di: (i + S.day) % 3, f: Array.from({ length: n }, () => ({ h: N[q], r: J[q++], e: round((base + (R() - .5) * 26) * 10) / 10, st: round((.3 + R() * .4) * 100) / 100 })), b: [], res: null })) };
}
export const raceD = (k, r) => (k === 'g' ? D.GDIST : D.UDIST)[r.di];

/* ---------- esélyek: P(első) = e^u / Σe^u, a második és a harmadik helyre laposabb eloszlással (Harville–Henery) ---------- */
function util(k, di, f) { const w = D.BETW[k][di]; return f.map((x, i) => { const l = (i - 3) / 3, t = (x.st - .5) * 2; return w[0] * x.e / 10 + w[1] * l + w[2] * l * l + w[3] * t + w[4] * t * t; }); }
export function chances(k, di, f) {
  const w = D.BETW[k][di], u = util(k, di, f), m = max(...u), E = u.map(v => exp(v - m)), F = u.map(v => exp((v - m) * w[5])), H = u.map(v => exp((v - m) * w[6])), sum = A => A.reduce((a, b) => a + b, 0), sE = sum(E), sF = sum(F), sH = sum(H), n = f.length, win = E.map(v => v / sE), pl = [...win], ex = win.map(() => Array(n).fill(0));
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (b !== a) { const p = ex[a][b] = win[a] * F[b] / (sF - F[a]); pl[b] += p; for (let c = 0; c < n; c++) if (c !== a && c !== b) pl[c] += p * H[c] / (sH - H[a] - H[b]); } return { win, pl, ex };
}
const toOdds = (p, top) => { const o = floor((1 - CUT) / p * 10) / 10; return o < 1.1 ? 0 : min(top, o); }; // 1,1 alatt nem vesznek fel fogadást
export const odds = (k, r, t, a, b) => { const c = chances(k, r.di, r.f); return t === 'tet' ? toOdds(c.win[a], 60) : t === 'hely' ? toOdds(c.pl[a], 15) : a === b || b == null ? 0 : toOdds(c.ex[a][b], 300); };
export const board = (k, r) => { const c = chances(k, r.di, r.f); return r.f.map((_, i) => [toOdds(c.win[i], 60), toOdds(c.pl[i], 15)]); };

/* ---------- szelvények ---------- */
export const canBet = (S, r) => !!r && !r.res && !r.on && r.b.length < BMAX && (S.phase === 'day' ? S.t < r.t : S.phase !== 'eve');
export function bet(S, i, t, a, b, s) { const T = tote(S), r = T?.r[i]; if (!canBet(S, r) || !stakes(S).includes(s) || S.money < s) return null; const o = odds(T.k, r, t, a, b); if (!o) return null; M.pay(S, -s, 'Fogadás'); const q = { t, a, ...(t === 'bef' ? { b } : {}), s, o }; r.b.push(q); S.st.bets++; S.st.betnet -= s; return q; }
// indulók a mai, rejtett formájukkal; ezt futja le a 3D-s futam és a gyors eredmény is
export const starters = r => r.f.map((x, j) => ({ ...x, j, e: x.e + gauss() * 4 }));
const won = (q, o) => q.t === 'tet' ? o[0] === q.a : q.t === 'hely' ? o.slice(0, 3).includes(q.a) : o[0] === q.a && o[1] === q.b;
function credit(S, m, s) { if (!m) return; M.pay(S, m, 'Fogadás'); S.st.betwin++; S.st.betnet += m; S.st.betmax = max(S.st.betmax, m - s); }
// o: a sorrend a rajtszámok indexével, tm: a győztes ideje
export function payTote(S, i, o, tm) { const r = S.tote?.r[i]; if (!r || r.res) return null; r.res = { o, tm: round(tm * 10) / 10 }; delete r.on; let win = 0, st = 0; for (const q of r.b) { st += q.s; q.w = won(q, o) ? round(q.s * q.o) : 0; credit(S, q.w, q.s); win += q.w; } return { i, n: r.b.length, win, st, h: r.f[o[0]].h }; }
export function runTote(S, i) { const T = S.tote, r = T.r[i], L = runOut(starters(r), raceD(T.k, r).m, T.k); return payTote(S, i, L.map(q => q.j), L[0].ft); }
// napközben, a maga idejében lefut, amit nem néztél meg
export function toteTick(S, T) { const q = S.tote; if (!q || q.d !== S.day) return; q.r.forEach((r, i) => { if (r.res || T < r.t) return; const x = runTote(S, i); if (x?.n) M.emit('tote', x); }); }
export function toteNight(S, notes) { const q = S.tote; if (!q || q.d !== S.day) return; toteTick(S, 1e9); const b = q.r.flatMap(r => r.b); if (!b.length) return; const st = b.reduce((a, x) => a + x.s, 0), w = b.reduce((a, x) => a + (x.w || 0), 0); notes.push([w > st ? 'good' : '', 'Fogadás: ' + M.ft(st) + ' tét, ' + M.ft(w) + ' nyeremény.']); }

/* ---------- tét a saját lovadra, nevezéskor: csak a győzelme fizet ---------- */
export function ownOdds(S, k, h, r) {
  const g = k === 'g', d = M.nextOf(S, k), q = g ? M.galDist(d) : M.ugDist(d), di = (g ? D.GDIST : D.UDIST).indexOf(q), T = g ? M.galD(S) : M.ugD(S), s = g ? M.galStr(S) : M.ugStr(S), e = (g ? M.galPow : M.ugPow)(S, h, r, q) + 2, w = D.BETW[k][di], E = x => exp((x - s) * w[0] / 10), lo = g ? 0 : .15; let z = 0, m = 0;
  for (let i = 0; i < 20; i++) { const t = (lo + (1 - 2 * lo) * (i + .5) / 20 - .5) * 2; m += exp(w[3] * t + w[4] * t * t) / 20; } for (let i = 0; i < T.field; i++) z += E(s + 5 - i * (13 / T.field)) * m; return toOdds(E(e) / (E(e) + z), OWNMAX); // m: az ellenfelek stílusának átlagos hatása
}
export function betOwn(S, k, h, r, s) { const o = ownOdds(S, k, h, r); if (!betOn(S) || !o || !stakes(S).includes(s) || S.money < s) return null; M.pay(S, -s, 'Fogadás'); S.st.bets++; S.st.betnet -= s; return { s, o }; }
export function ownBack(S, q) { if (!q) return; M.pay(S, q.s, 'Fogadás'); S.st.bets--; S.st.betnet += q.s; }
export function ownEnd(S, q, pl) { if (!q) return 0; const m = pl === 1 ? round(q.s * q.o) : 0; credit(S, m, q.s); return m; }
