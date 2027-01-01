// A lovak mozgásigénye és feszültsége, jártatógép, szolárium, úsztatás, lóterápiás központ.
// Tiszta szabály, nem nyúl a képernyőhöz. A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, pick = a => a[Math.floor(R() * a.length)], rnd = (a, b) => a + R() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1)), clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const ST8 = ['lunge', 'walked', 'swims', 'swimsec', 'ther', 'thok', 'solar', 'lines', 'fords'];

/* ---------- régi mentések ---------- */
export const onNew8 = (x, z, r) => { for (const k in D.SITES8) { const [a, b, w, d] = D.SITES8[k]; if (Math.abs(x - a) < w / 2 + r && Math.abs(z - b) < d / 2 + r) return true; } return Math.abs(z - 22) < 1.5 + r && x < -46 && x > -72 || Math.abs(x - 27.2) < 1.2 + r && z > 32 && z < 46; };
export function upgrade8(S) {
  S.wq ??= []; S.wkb ??= 1; S.ther ??= { p: [] }; for (const k of ST8) S.st[k] ??= 0; if ((S.rev || 2) >= 8) return;
  const was = D.GOALS.filter(g => !(g[6] > 3)), at = was[S.goal]; if (!S.rev5) S.goal = at ? D.GOALS.indexOf(at) : D.GOALS.indexOf(was[was.length - 1]) + 1;
  for (const h of S.horses) h.ten ??= h.age < 3 || h.out ? 0 : h.id * 7 % 22; // mindenki nyugodtan kezd
  let back = 0; S.deco = S.deco.filter(o => { const e = D.DECO[o.k], hit = onNew8(o.x, o.z, e.r); if (hit) { if (e.g) S.free[o.k] = (S.free[o.k] || 0) + 1; else back += e.c; } return !hit; }); if (back) { S.money += back; S.log.unshift({ d: S.day, x: 'Kimérték az új telkeket, ezért néhány díszed árát visszakaptad: ' + M.ft(back) + '.', k: '' }); M.calcBeauty(S); }
  S.rev5 = 1; S.rev = 8; if (S.news !== 5) S.news = 8;
}

/* ---------- feszültség: aki napokig nem mozog, egyre nehezebben kezelhető ---------- */
export const ten = h => h.ten || 0;
export const calmE = h => clamp(h.calm - Math.max(0, ten(h) - 25) * .4, 1, 99); // ennyire nyugodt most
export const tenTag = h => { const t = ten(h); return t > 69 ? ['r', 'Feszült'] : t > 39 ? ['y', 'Nyugtalan'] : ['g', 'Kiegyensúlyozott']; };
export function moved(S, h, n) { h.mv = 1; h.still = 0; h.ten = Math.max(0, ten(h) - n); }
export const tenGrow = (S, h) => h.out || h.age < 3 ? 0 : (8 + Math.max(0, 70 - h.calm) * .14) * M.kaM(S, 'nyugi') * (1 - Math.min(.38, M.lvE(S.b.paddock) * .075)) * (h.age > 18 ? .6 : 1) * (h.preg ? .5 : 1) * (h.sick ? .4 : 1) * (h.owner && !h.job ? .75 : 1);
export const tense = S => S.horses.filter(h => ten(h) > 69);
export const restless = S => S.horses.filter(h => ten(h) > 39);
export const fidget = h => ten(h) > 65 && R() < (ten(h) - 45) / 80; // nem áll meg az ápoláshoz
export const tenGain = h => (1 - Math.max(0, ten(h) - 40) / 200) * (h.warm ? 1.12 : 1); // az edzés szorzója: feszültség és bemelegített izmok
export const therMax = h => { const c = calmE(h); return c < 45 ? 37 : c < 58 ? 56 : c < 70 ? 75 : 100; }; // ennél jobbra nem sikerülhet a terápia
// futószárazás saját kézzel
export const lungeMax = S => 3 + S.staff.instr;
export const lungeLeft = S => lungeMax(S) - (S.lun?.d === S.day ? S.lun.n : 0);
export const lungeProblem = (S, h) => h.age < 2 ? 'Még kicsi hozzá' : h.sick ? 'Beteg' : h.busy ? 'Most dolgozik' : h.lun ? 'Ma már megvolt' : h.preg && h.preg.due - S.day < 5 ? 'Hamarosan ellik' : h.en < 10 ? 'Fáradt' : lungeLeft(S) < 1 ? 'Mára ennyi fért bele' : '';
export function lunge(S, h) { if (lungeProblem(S, h)) return false; S.lun = { d: S.day, n: (S.lun?.d === S.day ? S.lun.n : 0) + 1 }; h.lun = 1; moved(S, h, 26); h.en = clamp(h.en - 6); h.mood = clamp(h.mood + 4); S.st.lunge++; M.emit('lunge', h); M.goals(S); return true; }

/* ---------- jártatógép: magától azokat viszi, akik a legrégebben álltak ---------- */
// egy kör 150 perc, ebből nagyjából egy óra az oda- és visszaút; a nagyobb gépen egy álláson naponta több ló is sorra kerül
export const WROUND = 150, WLEAD = 55;
const walkable = (S, h) => M.adult(h) && !h.out && !h.sick && !h.busy && !h.shown && !(h.preg && h.preg.due - S.day < 5) && (S.wkb || h.own);
export function morning8(S) {
  for (const h of S.horses) { delete h.wk; delete h.lun; delete h.sol; } S.wq = [];
  if (S.b.walker) S.wq = S.horses.filter(h => walkable(S, h) && ten(h) > 9 && !(h.own && h.plan && M.canTrain(S, h.plan.a))).sort((a, b) => ten(b) - ten(a)).slice(0, D.WALKER[S.b.walker]).map(h => h.id);
}
export const walkN = (S, T = -1e9) => S.horses.reduce((a, h) => a + (h.wk > T ? 1 : 0), 0);
const walkedH = (S, h) => { moved(S, h, 24); h.en = clamp(h.en - 4); h.mood = clamp(h.mood + 2); S.st.walked++; };
const nextW = (S, T) => { while (S.wq.length) { const h = S.horses.find(x => x.id === S.wq[0]); S.wq.shift(); if (h && !h.mv && !h.wk && walkable(S, h) && !S.guests.some(g => g.h === h.id && g.s === 'wait' && g.t < T + WROUND + 5)) return h; } return null; };
function walkTick(S, T) {
  const l = S.b.walker, per = Math.ceil(D.WALKER[l] / D.WSLOT[l] / 4); for (const h of S.horses) if (h.wk) { if (h.busy || h.shown || h.sick) delete h.wk; else if (T >= h.wk) { delete h.wk; walkedH(S, h); for (let i = 1; i < per; i++) { const q = nextW(S, T - WROUND + 30); if (q) walkedH(S, q); } } }
  let n = walkN(S, T + WLEAD); while (n < D.WSLOT[l] && T < 960) { const h = nextW(S, T); if (!h) break; h.wk = T + WROUND - n * 9; n++; } // az állások kicsit eltolva indulnak
}

/* ---------- szolárium: este a legfáradtabbak kapnak meleget ---------- */
export const solarSet = S => S.horses.filter(h => !h.out && h.en < 88).sort((a, b) => a.en - b.en).slice(0, D.SOLAR[S.b.solar || 0]);
export const solarEn = S => [0, 16, 19, 22][S.b.solar || 0];

/* ---------- úsztatás ---------- */
export const swimProblem = (S, h) => M.seasonOf(S) === 3 || S.wx === 'snow' ? 'Télen befagyott a patak.' : h.swim ? 'Ma már úszott.' : M.rideProblem(S, h);
// secs: ennyi ideig úszott, n: a megkerült bóják (0–3)
export function swimHome(S, h, r, secs, n) {
  if (secs < 3) return 0; const full = Math.min(1, secs / 26) * .55 + n / 3 * .45; h.swim = full; moved(S, h, 30 + 30 * full); h.mood = clamp(h.mood + 8 * full + (S.wx === 'heat' ? 6 : 0)); h.clean = clamp(h.clean + 30); h.hp = clamp(h.hp + 6 * full); S.st.swims++; S.st.swimsec += Math.round(secs);
  const g = M.gain(S, h, 2, .3 + full * 1.1, r); M.goals(S); return g;
}

/* ---------- éjszaka: a sim.js endDay hívja lovanként, miután a többi érték már megvan ---------- */
export function nightHorse(S, h, sol) {
  if (h.mv) { h.still = 0; if (h.out) h.ten = Math.max(0, ten(h) - 10); }
  else if (h.out || h.age < 3) { h.ten = Math.max(0, ten(h) - 16); h.still = 0; }
  else if (h.owner && !h.job && R() < .12) { h.ten = Math.max(0, ten(h) - 18); h.still = 0; } // a gazdája kijött lovagolni
  else { h.ten = clamp(ten(h) + tenGrow(S, h)); h.still = (h.still || 0) + 1; }
  if (ten(h) > 69) { h.mood = clamp(h.mood - 3); if (h.owner && !h.job) h.sat = clamp(h.sat - 3); }
  if (h.swim) { h.en = clamp(h.en + 15 * h.swim); h.hp = clamp(h.hp + 4); delete h.swim; }
  delete h.warm; if (sol?.has(h.id)) { h.warm = 1; h.en = clamp(h.en + solarEn(S)); h.mood = clamp(h.mood + 3); h.hp = clamp(h.hp + 3); h.ten = Math.max(0, ten(h) - 8); S.st.solar++; }
  h.mv = 0;
}
export function nightNote(S, notes) {
  const L = tense(S).sort((a, b) => ten(b) - ten(a)); if (!L.length || (S.tenN || 0) > S.day) return; S.tenN = S.day + 3;
  notes.push(['bad', (L.length === 1 ? L[0].n + ' napok óta nem mozgott, és feszült' : L.slice(0, 3).map(h => h.n).join(', ') + (L.length > 3 ? ' és még ' + (L.length - 3) + ' ló' : '') + ' napok óta nem mozgott, és feszült') + '. Lovagold ki, futószárazd meg, vagy ' + (S.b.walker ? 'bővítsd a jártatógépet.' : 'építs jártatógépet.')]);
}

/* ---------- lóterápiás központ ---------- */
export const therCap = S => S.b.therapy ? Math.min(D.THERN[S.b.therapy], 2 + S.staff.terap * 2) : 0;
function client(S) { const k = pick(Object.keys(D.THER)), T = D.THER[k]; return { id: S.nid++, k, n: pick(D.FIRST), age: irnd(T.age[0], T.age[1]), look: irnd(0, 9999), v: 0, of: T.of }; }
export function therMorning(S) { const P = S.ther.p; if (!S.b.therapy) return; while (P.length < D.THERN[S.b.therapy]) P.push(client(S)); }
// a mai csoport: a legrégebben várók, délelőtt és kora délután, egymás után
export function therGuests(S) {
  const n = therCap(S); if (!n) return []; therMorning(S); const P = [...S.ther.p].sort((a, b) => (a.d || 0) - (b.d || 0) || a.v - b.v).slice(0, n), step = Math.max(80, Math.min(110, Math.floor(480 / n / 10) * 10));
  return P.map((c, i) => { c.d = S.day; return { id: S.nid++, n: c.n + ' (' + c.age + ' éves)', k: 'ter', t: 510 + i * step, lv: 0, wish: null, h: null, s: 'wait', stars: 0, look: c.look, c: c.id, kid: c.age < 13 ? 1 : 0, pay: D.LESSON.ter.pay * S.b.therapy }; });
}
export const therClient = (S, g) => S.ther.p.find(c => c.id === g.c);
// a terápia pontjai: a ló nyugalma a legfontosabb
export function therSuit(S, h, add) { const c = calmE(h); add((c - 66) * 1.15, c >= 66 ? 'Türelmes' : 'Túl élénk hozzá'); if (h.thb) add(10, 'Terápiás ló'); add(S.b.therapy * 3 - 3, 'Jól felszerelt központ'); if (S.staff.terap) add(4 + 3 * M.skill(S, 'terap'), 'Terapeuta vezeti'); if (M.size(h) > 1.02) add(-6, 'Magas hozzá'); }
export function therDone(S, g, h, st) {
  S.st.ther++; if (st > 3) { h.tc = (h.tc || 0) + 1; if (h.tc === 10) { h.thb = 1; h.calm = Math.min(99, h.calm + 6); M.note(S, h.n + ' kiérdemelte a „Terápiás ló” címet.', 'good'); M.emit('jegy', { h, j: 'Terápiás ló' }); } }
  const c = therClient(S, g); if (!c) return; c.v += st > 4 ? 1.5 : st > 3 ? 1 : st > 2 ? .4 : 0; if (c.v < c.of) return;
  const T = D.THER[c.k]; S.ther.p.splice(S.ther.p.indexOf(c), 1); S.st.thok++; M.addRep(S, 26); M.addGems(S, 2); const x = pick(T.x).replace('{n}', c.n).replace('{ló}', h.n); M.note(S, x, 'good'); (S.ther.w ||= []).unshift({ d: S.day, x, look: c.look }); if (S.ther.w.length > 20) S.ther.w.length = 20; M.emit('ther', { c, h, x });
}

/* ---------- a nap menete; a sim.js hívja ---------- */
export function dayTick8(S, t0, T) {
  if (S.b.walker && T >= 420) walkTick(S, T);
  if (S.b.solar && t0 < 930 && T >= 930) solarSet(S).filter(h => !h.busy).slice(0, D.SSTALL[S.b.solar]).forEach(h => { h.sol = 1; });
}
export const moveTodo = S => tense(S).length;
