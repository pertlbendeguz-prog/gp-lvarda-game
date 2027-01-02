// Az év eseményei: lóárverés, nyári lovas tábor, lovasünnep, szüreti felvonulás, heti kihívás.
// Tiszta szabály, nem nyúl a képernyőhöz. A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, pick = a => a[Math.floor(R() * a.length)], rnd = (a, b) => a + R() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1)), clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), gauss = () => R() + R() + R() + R() - 2;
export const nice = v => { const p = Math.pow(10, Math.max(3, Math.floor(Math.log10(Math.max(1, v))) - 1)); return Math.max(1000, Math.round(v / p) * p); }; // két értékes jegyre kerekít
const ST9 = ['auc', 'aucbuy', 'aucsell', 'aucmax', 'camps', 'campkids', 'camp5', 'fests', 'festmax', 'harv', 'weeks', 'wmed', 'weekgold'];

/* ---------- régi mentések ---------- */
export const onNew9 = (x, z, r) => { const [a, b, w, d] = D.SITES9.camp; return Math.abs(x - a) < w / 2 + r && Math.abs(z - b) < d / 2 + r || Math.abs(z + 21) < 1.6 + r && x < -53 && x > -72; };
export function upgrade9(S) {
  S.auc ??= null; S.camp ??= null; S.fes ??= { acts: [], st: [] }; S.wk9 ??= { key: '', best: null, medal: 0, n: 0, fr: [] }; for (const k of ST9) S.st[k] ??= 0; if ((S.rev || 2) >= 9) return;
  const was = D.GOALS.filter(g => !(g[6] > 4)), at = was[S.goal]; if (S.rev5) delete S.rev5; else S.goal = at ? D.GOALS.indexOf(at) : D.GOALS.indexOf(was[was.length - 1]) + 1;
  let back = 0; S.deco = S.deco.filter(o => { const e = D.DECO[o.k], hit = onNew9(o.x, o.z, e.r); if (hit) { if (e.g) S.free[o.k] = (S.free[o.k] || 0) + 1; else back += e.c; } return !hit; }); if (back) { S.money += back; S.log.unshift({ d: S.day, x: 'Kimérték a tábor telkét, ezért néhány díszed árát visszakaptad: ' + M.ft(back) + '.', k: '' }); M.calcBeauty(S); }
  S.rev = 9; if (S.news !== 5) S.news = S.news === 8 ? 89 : 9; // 89: a 2.6 és a 2.7 újdonságai egymás után
}

/* ---------- naptár: minden évszak 5. napja árverés, a 9. ünnep (tavasszal, nyáron) vagy szüret (ősszel) ---------- */
const dayIn = d => M.dayOf({ day: d }), sea = d => M.seasonOf({ day: d });
export const isAuc = (S, d = S.day) => dayIn(d) === 5 && d > 4;
export const isFes = (S, d = S.day) => dayIn(d) === 9 && sea(d) < 2 && d > 8;
export const isHarv = (S, d = S.day) => dayIn(d) === 9 && sea(d) === 2;
export const nextEv = (S, f) => { let d = S.day; while (!f(S, d) && d < S.day + 60) d++; return d; };
// egy nap eseményei a naptárhoz: [ikon, név, lap]
export function dayEv(S, d) {
  const L = [], n = dayIn(d); if ([4, 8, 12].includes(n)) { const o = M.showOn(S, d); L.push(['cup', D.DISC[o.disc].n + (o.fin ? ', évadzáró' : ''), 'show']); } if (S.b.galopp && n % 4 === 2) L.push(['gallop', 'Galoppfutam', 'galopp|fut']); if (M.isUg(S, d)) L.push(['szulky', 'Ügetőverseny', 'galopp|ug']); if (S.b.fogat && n % 4 === 3) L.push(['cart', 'Hajtóverseny', 'fogat|cup']); if (M.isWes(S, d)) L.push(['hordo', 'Hordókerülés', 'rodeo|fut']); for (const k of M.SPK) if (M.isSp(S, k, d)) L.push([D.SPORT[k].i, D.SPORT[k].n, 'sp|' + k]);
  if (isAuc(S, d)) L.push(['hammer', 'Lóárverés', 'arv']); if (isFes(S, d)) L.push(['flag', 'Lovasünnep', 'unnep']); if (isHarv(S, d)) L.push(['grape', 'Szüreti felvonulás', 'szuret']); if (S.camp && d >= S.camp.d0 && d < S.camp.d0 + D.CAMPD) L.push(['tent', 'Lovas tábor', 'tabor']); if (M.isClass(S, d)) L.push(['school', 'Iskolai lovasóra', 'falu|main']); return L;
}

/* ================= lóárverés ================= */
export const econ = S => 1 + clamp(S.ema / 1.1e6, 0, 14); // ennyivel gazdagabb a mezőny, ha te is az vagy
export const aucEst = (S, h, star) => nice(M.value(h) * (star ? 1.9 + econ(S) * 1.05 : 1.04 + Math.min(.5, S.ema / 1.2e7)));
function lotHorse(S, i) {
  const t = Math.min(8, S.league.tier), star = i === 4 && S.rep > 420, h = M.makeHorse(S, star ? { q: rnd(17, 24) + t * 1.2, age: irnd(4, 8), sex: pick(['k', 'm']) } : i === 0 ? { q: rnd(6, 13) + t, age: rnd(1.1, 2.4), sex: pick(['k', 'm']) } : { q: rnd(-2, 8) + t * 2.2, age: irnd(3, 11) });
  if (star) { h.star = 1; h.v = h.p.map(x => Math.round(x * rnd(.62, .8))); h.n = pick(h.sex === 'k' ? D.STARN[0] : D.STARN[1]); } h.clean = 96; h.mood = 85; return { h, est: aucEst(S, h, star), star: star ? 1 : 0 };
}
// két nappal előtte készül el a katalógus
export function aucMorning(S) {
  const n = dayIn(S.day); if (n >= 3 && n <= 5 && S.day > 2) { const d = S.day + 5 - n; if (S.auc?.d !== d) { S.auc = { d, i: 0, lots: [0, 1, 2, 3, 4].map(i => lotHorse(S, i)), own: [], done: 0, log: [] }; } } else if (S.auc && S.day > S.auc.d) { for (const o of S.auc.own) { const h = S.horses.find(x => x.id === o.id); if (h) delete h.auc; } S.auc = null; }
}
export const presX = h => 1 + (h.clean - 50) / 100 * .16 + (h.mood - 50) / 100 * .12 - Math.max(0, M.ten(h) - 25) / 100 * .16 + Math.min(.12, (h.ros || 0) * .015); // a felvezetés hatása az árra
export const ownEst = (S, h) => nice(M.sellPrice(h, S) * 1.24 * presX(h) * (1 + (h.jegy?.length || 0) * .04));
export const aucProblem = (S, h) => !S.auc || S.auc.done ? 'Most nincs árverés' : S.day >= S.auc.d && S.auc.i ? 'Már megkezdődött' : h.auc ? 'Be van adva' : S.auc.own.length >= 3 ? 'Legfeljebb három lovat adhatsz be' : !h.own ? 'Bérló' : h.age < 1 ? 'Még túl kicsi' : h.sick ? 'Beteg' : h.preg && h.preg.due - S.day < 5 ? 'Hamarosan ellik' : S.horses.length < 3 || M.lastOwn(S, h) ? 'Kevés lovad van' : '';
export function aucEnter(S, h, r = 1) { if (aucProblem(S, h)) return false; h.auc = 1; S.auc.own.push({ id: h.id, r }); M.goals(S); return true; }
export function aucBack(S, h) { delete h.auc; if (S.auc) S.auc.own = S.auc.own.filter(o => o.id !== h.id); return true; }
export const RESV = [['Bármi áron', .5], ['Tisztes áron', .85], ['Csak drágán', 1.12]];
// a tételek sorban: a tieid az elején, a csillag a végén
export function aucList(S) { const A = S.auc; if (!A) return []; const own = A.own.map(o => { const h = S.horses.find(x => x.id === o.id); return h ? { h, own: 1, r: o.r, est: ownEst(S, h), res: nice(ownEst(S, h) * RESV[o.r][1]) } : null; }).filter(Boolean); return [A.lots[0], ...own, ...A.lots.slice(1)].filter(Boolean); }
// a licitálók vérmérséklete és ízlése szabja meg, meddig mennek el
export function openLot(S, L) {
  const e = L.est, h = L.h, B = D.BIDR.map((b, i) => { const like = b.t(h, M) ? 1.16 : 1, lim = nice(e * like * clamp(rnd(.74, 1.13) + gauss() * .05, .6, 1.34) * (L.star ? rnd(.9, 1.12) : 1)); return { i, lim, like: like > 1, out: false, next: rnd(.6, 3) }; }); const p = nice(e * (L.own ? .42 : .5));
  return { L, p, st: Math.max(1000, nice(e * .045)), who: -1, t: D.AUCT + 1.2, B, n: 0, jump: 0, ev: [], over: 0, pass: 0 };
}
export const nextP = (A, k = 1) => A.who < 0 ? A.p : A.p + A.st * k;
// who: 9 te vagy; k: ennyi lépcsőt emel
export function bid(A, who, k = 1) { if (A.over || A.who === who) return false; A.p = nextP(A, k); A.who = who; A.t = D.AUCT; A.n++; A.called = 0; A.ev.push(['bid', who, A.p, k]); if (who === 9 && k > 1) { A.jump++; for (const b of A.B) { if (A.jump < 4) b.lim *= .965; if (!b.out && !b.like && R() < .24 / A.jump) { b.out = true; A.ev.push(['out', b.i]); } } } if (A.p > A.L.est * 1.05 && A.st < A.L.est * .08) A.st = nice(A.st * 1.0); return true; }
export function tickAuc(A, dt) {
  if (A.over) return; A.t -= dt; const np = nextP(A); for (const b of A.B) if (!b.out && b.i !== A.who && np > b.lim) { b.out = true; A.ev.push(['out', b.i]); }
  for (const b of A.B) { if (b.out || b.i === A.who) continue; b.next -= dt; if (b.next > 0) continue; const w = D.BIDR[b.i].w, left = (b.lim - np) / A.L.est; b.next = rnd(.7, 2.6) / w; if (R() < clamp(.42 + left * .9, .16, .9)) { bid(A, b.i, left > .4 && R() < .18 ? 2 : 1); break; } }
  const c = A.t < D.AUCT * .3 ? 2 : A.t < D.AUCT * .62 ? 1 : 0; if (c > (A.called || 0) && A.who >= 0) { A.called = c; A.ev.push(['call', c]); } if (A.t <= 0) { A.over = 1; A.ev.push(['end', A.who, A.p]); }
}
// a tétel lezárása: visszaadja, mi történt
export function closeLot(S, A) {
  const L = A.L, h = L.h, no = A.who < 0; let r = 'none';
  if (L.own) { if (no || A.p < L.res) { r = 'back'; delete h.auc; } else { r = 'sold'; const m = Math.round(A.p * .95 / 1e3) * 1e3; M.pay(S, m, 'Lóvásár'); S.st.aucsell++; S.st.aucmax = Math.max(S.st.aucmax, A.p); delete h.auc; M.leave(S, h); if (h.home) S.br += 1; M.note(S, h.n + ' ' + M.ft(A.p) + 'ért kelt el az árverésen. Vevő: ' + D.BIDR[A.who].s.replace(/\.$/, '') + '.', 'good'); } S.auc.own = S.auc.own.filter(o => o.id !== h.id); }
  else if (A.who === 9) { r = 'won'; M.pay(S, -A.p, 'Lóvásár'); S.auc.lots = S.auc.lots.filter(x => x !== L); M.settle(S, h); h.ten = 25; S.horses.push(h); M.K.put(S, h); S.st.aucbuy++; M.note(S, h.n + ' a tiéd lett az árverésen, ' + M.ft(A.p) + 'ért.', 'good'); M.emit('horse', h); } else S.auc.lots = S.auc.lots.filter(x => x !== L);
  S.auc.log.push({ n: h.n, r, p: A.p, w: no ? '' : A.who === 9 ? 'te' : D.BIDR[A.who].s, star: L.star }); M.goals(S); return r;
}
export function aucEnd(S) { if (!S.auc) return; for (const o of S.auc.own) { const h = S.horses.find(x => x.id === o.id); if (h) delete h.auc; } S.auc.own = []; S.auc.lots = []; S.auc.done = 1; S.st.auc++; M.addRep(S, 6); M.goals(S); }
// este: ha beadtál lovat, de nem mentél el, az árverésvezető nélküled adja el
export function aucNight(S, notes) { const A = S.auc; if (!A || A.done || S.day !== A.d) return; for (const L of aucList(S).filter(l => l.own)) { const q = openLot(S, L); for (let i = 0; i < 2000 && !q.over; i++) tickAuc(q, .1); const n = L.h.n, r = closeLot(S, q); notes.push([r === 'sold' ? 'good' : '', r === 'sold' ? n + ' nélküled is elkelt az árverésen: ' + M.ft(q.p) + '.' : n + ' nem érte el a kikötött árat, hazahozták.']); } A.done = 1; }

/* ================= nyári lovas tábor ================= */
export const campMax = S => D.CAMPN[S.b.camp || 0];
export const campOn = (S, d = S.day) => !!S.camp && d >= S.camp.d0 && d < S.camp.d0 + D.CAMPD;
export const campProblem = S => !S.b.camp ? 'Előbb kell egy táborhely' : campOn(S) || S.camp && S.day < S.camp.d0 ? 'Már folyik a szervezés' : M.seasonOf(S) !== 1 ? 'Csak nyáron lehet tábort tartani' : dayIn(S.day) > D.SEASON_DAYS - D.CAMPD ? 'Ebbe a nyárba már nem fér bele' : S.horses.filter(h => M.canWork(S, h)).length < Math.ceil(campMax(S) / 4) ? 'Legalább ' + Math.ceil(campMax(S) / 4) + ' dolgozó ló kell hozzá' : '';
export function campStart(S) {
  if (campProblem(S)) return false; const n = campMax(S); S.camp = { d0: S.day + 1, wish: pick(Object.keys(D.CAMPA).filter(k => !D.CAMPA[k].eve && k !== 'kocsi')), plan: null, sc: [], used: {}, kids: Array.from({ length: n }, (_, i) => ({ n: pick(D.FIRST), age: irnd(8, 14), look: irnd(0, 9999) })) }; S.camp.plan = campAuto(S, S.day + 1); M.note(S, n + ' gyerek jelentkezett a táborba, holnap reggel érkeznek.', 'good'); M.emit('camp', 1); M.goals(S); return true;
}
export const az = n => /^5/.test(n) || n == 1 || n > 999 && n < 2000 ? 'az' : 'a'; // névelő a szám elé
export const wxOf = (S, d) => d === S.day ? S.wx : S.fw[d - S.day - 1];
// miért nem választható egy program; i: az idősáv (0–2 nappal, 3 este)
export function actProblem(S, k, i, wx = S.wx) { const a = D.CAMPA[k]; if (!!a.eve !== (i === 3)) return a.eve ? 'Esti program' : 'Nappali program'; if (a.dry && (wx === 'rain' || wx === 'snow')) return 'Esőben nem megy'; if (a.sun && wx !== 'sun' && wx !== 'heat') return a.eve ? 'Felhős az ég' : 'Hideg hozzá a víz'; if (k === 'kocsi' && !Object.keys(S.carr).some(c => S.carr[c] && !D.CARR[c].w)) return 'Nincs hozzá kocsid'; return ''; }
export const actVal = (S, k, c = S.camp, wx = S.wx) => { const a = D.CAMPA[k], u = c.used[k] || 0, f = Math.pow(.72, u); return { fun: (a.f + (wx === 'heat' && k === 'uszas' ? 1.5 : 0) + (c.wish === k ? 1.5 : 0)) * f, ski: a.s * Math.pow(.86, u), tire: a.t }; };
export function campAuto(S, d = S.day) { const wx = wxOf(S, d) || 'sun', c = S.camp, P = []; for (let i = 0; i < 4; i++) { const L = Object.keys(D.CAMPA).filter(k => !P.includes(k) && !actProblem(S, k, i, wx)).map(k => { const v = actVal(S, k, c, wx); return [k, v.fun * 1.1 + v.ski * (i < 2 ? 1 : .6) - v.tire * .4]; }).sort((a, b) => b[1] - a[1]); P.push(L[0][0]); } return P; }
export function campScore(S, P = S.camp.plan, wx = S.wx) { let fun = 0, ski = 0, tire = 0; const seen = {}; P.forEach((k, i) => { if (!k) return; const bad = actProblem(S, k, i, wx), v = actVal(S, k, S.camp, wx), q = seen[k] ? .45 : 1; seen[k] = 1; fun += bad ? .4 : v.fun * q; ski += bad ? 0 : v.ski * q; tire += v.tire; }); if (tire > 6) fun *= 1 - (tire - 6) * .09; if (tire < 1) fun *= .85; return { fun, ski, tire, q: Math.round(clamp(fun / 13.5 * 54 + ski / 8 * 30 + (S.b.camp - 1) * 3 + Math.min(4, S.staff.instr) * 1.2, 4, 100)) }; }
export function campMorning(S) {
  const c = S.camp; if (!c) return; if (S.day >= c.d0 + D.CAMPD) { S.camp = null; return; } if (!campOn(S)) return; if (c.pd !== S.day) { if (c.sc.length) c.plan = campAuto(S); else c.plan = c.plan.map((k, i) => actProblem(S, k, i) ? campAuto(S)[i] : k); c.pd = S.day; }
}
// napközben a gyerekek lovagolnak és ápolnak: a lovak tényleg dolgoznak
export function campTick(S, t0, T) {
  if (!campOn(S)) return; const c = S.camp; c.plan.forEach((k, i) => { const at = D.CAMPT[i]; if (t0 < at && T >= at) { const n = Math.ceil(c.kids.length / 4);
    if (k === 'lovas') { const L = S.horses.filter(h => M.canWork(S, h) && !h.busy && !h.shown && h.en > 25 && !S.guests.some(g => g.h === h.id && g.s === 'wait' && g.t < at + 80)).sort((a, b) => M.calmE(b) - M.calmE(a)).slice(0, n); c.short = L.length < n ? 1 : 0; L.forEach((h, j) => { h.busy = { at: S.b.sand ? 'sand' : 'round', till: at + 75, out: 1, kid: c.kids[j].look }; h.en = clamp(h.en - 13); M.moved(S, h, 16); }); }
    if (k === 'apol') { let q = c.kids.length; for (const h of [...S.horses].sort((a, b) => a.clean - b.clean)) if (!h.care && q-- > 0) M.care(S, h, true); }
    if (k === 'kocsi') { const L = M.bestTeam(S, 2, 1); if (L && !S.cout) { const cr = Object.keys(S.carr).filter(q => S.carr[q] && !D.CARR[q].w)[0]; S.cout = { h: L.map(h => h.id), c: cr, till: at + 150, sz: Math.min(D.CARR[cr].seats, 4), look: c.kids[0].look, k: 'csalad' }; for (const h of L) { h.busy = { at: 'kocsi', till: at + 150, out: 1 }; h.en = clamp(h.en - 12); M.moved(S, h, 18); } } }
    c.now = i; M.emit('campact', k); } });
}
export const campPay = (S, q) => Math.round(S.camp.kids.length * D.CAMPP[S.b.camp] * (.5 + q / 100 * .8) * M.faluEv(S) * M.kaX(S, 'rendez') / 1e3) * 1e3;
export function campNight(S, notes) {
  const c = S.camp; if (!campOn(S)) return; const r = campScore(S), q = c.short ? Math.round(r.q * .85) : r.q, m = campPay(S, q); c.sc.push(q); c.short = 0; for (const k of c.plan) c.used[k] = (c.used[k] || 0) + 1; M.pay(S, m, 'Lovas tábor'); if (c.sc.length < D.CAMPD) return;
  const av = c.sc.reduce((a, b) => a + b, 0) / c.sc.length, st = clamp(Math.ceil(av / 20.5), 1, 5); S.st.camps++; S.st.campkids += c.kids.length; if (st > 4) S.st.camp5++; M.addRep(S, st * 7); M.addGems(S, st); S.boost += st > 3 ? 2 : 1; if (st > 2 && S.appl.length < 4) { const a = M.makeRider(S, clamp(S.rep / 220 + 1, 0, 5)); a.tal = +rnd(1.25, 1.55).toFixed(2); a.n = pick(D.LAST) + ' ' + pick(c.kids).n; S.appl.push(a); notes.push(['good', a.n + ' a táborban szeretett bele a lovakba, és jelentkezett a klubba.']); } S.campR = { st, av: Math.round(av), n: c.kids.length }; notes.push([st > 2 ? 'good' : 'bad', 'Véget ért a tábor: ' + st + ' csillag a szülőktől. ' + (st > 4 ? 'Jövőre dupla ennyien jönnének.' : st > 3 ? 'Sírtak, amikor haza kellett menni.' : st > 2 ? 'Jól érezték magukat.' : 'Unalmas volt nekik, változatosabb napok kellenek.')]);
}

/* ================= lovasünnep ================= */
const goodH = (S, h) => M.canWork(S, h) && !h.shown && (!h.busy || h.busy.out);
export const stallE = (S, k) => D.STALL[k].e * (D.STALL[k].wx[S.wx] ?? 1); // bevétel vendégenként a mai időben
const top = (S, f) => S.horses.filter(h => goodH(S, h)).sort((a, b) => f(b) - f(a)), sum = (L, f) => L.reduce((a, h) => a + f(h), 0);
// termet: 0 shetlandi, 1 nagyobb póni, 2 ló
export const build3 = h => { const s = M.size(h); return s < .75 ? 0 : s < .89 ? 1 : 2; };
// n egymáshoz illő ló: a hasonló méretűek közül a legjobbak (w: ennyi lehet a különbség); ha olyan nincs elég, a legjobb n
function alike(L, f, n, w = .12) {
  let best = L.slice(0, n), bs = -1e9; for (const z of new Set(L.map(M.size))) { const q = L.filter(h => M.size(h) >= z && M.size(h) <= z + w).slice(0, n); if (q.length === n && sum(q, f) > bs) { bs = sum(q, f); best = q; } } return best;
}
// a fogatparádé párjai: egy kocsi elé összeillő két ló kerül
function duos(S, n) {
  let P = top(S, M.fogV).slice(0, 24); const out = []; while (out.length < n * 2 && P.length > 1) { let bp = null, bs = -1; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const s = M.fogV(P[i]) + M.fogV(P[j]) + M.pairFit(P[i], P[j]) * 46; if (s > bs) { bs = s; bp = [P[i], P[j]]; } } out.push(...bp); P = P.filter(h => !bp.includes(h)); } return out;
}
// szereplők és erő egy műsorszámhoz
export function actCast(S, k) {
  if (k === 'csiko') { const L = S.horses.filter(h => h.own && h.age < 3 && !h.sick).sort((a, b) => M.avgP(b) - M.avgP(a)).slice(0, 3); return { L, p: L.length ? 38 + L.length * 9 + M.avgP(L[0]) * .3 : 0, no: 'Csikó kell hozzá' }; }
  if (k === 'fogat') { const c = Object.keys(S.carr).filter(q => S.carr[q] && !D.CARR[q].w), L = duos(S, Math.min(2, c.length)); return { L, c, p: L.length ? 24 + c.length * 7 + sum(L, M.fogV) / L.length * .42 : 0, no: 'Kocsi és két ló kell hozzá' }; }
  const A = D.ACTS[k], n = A.n2, f = h => A.f(h, M); let L = top(S, f); if (A.min) L = L.filter(h => f(h) >= A.min); if (A.big) L = L.filter(h => build3(h) > 1);
  if (A.even) L = [2, 1, 0].map(q => L.filter(h => build3(h) === q)).filter(g => g.length >= n).map(g => alike(g, f, n)).sort((a, b) => sum(b, f) - sum(a, f))[0] || [];
  else if (n === 1 && L.length) { const B = L.filter(h => build3(h) && f(h) >= f(L[0]) * .8); if (B.length) L = B; } // shetlandi csak akkor, ha nincs nála alig gyengébb nagyobb
  L = L.slice(0, n); const ok = L.length >= n; return { L: ok ? L : [], p: ok ? clamp(sum(L, f) / n * .86 + sum(L, h => h.mood + h.clean - M.ten(h) * 1.4) / n * .07, 5, 100) : 0, no: A.no };
}
export const fesVis = S => Math.round((120 + S.rep * 1.5 + Math.min(600, S.beauty * .7) + (S.assoc?.lv || 0) * 60 + (S.b.hotel || 0) * 80) * ({ sun: 1, heat: .88, cloud: .86, rain: S.b.hall ? .62 : .42, snow: .4 }[S.wx] ?? 1) / 10) * 10;
export const stallCost = (S, L = S.fes.st) => L.reduce((a, k) => a + D.STALL[k].c, 0) * (1 + Math.min(4, S.rep / 220));
// a műsor íve: nyitány, változatosság, erős finálé
export function fesArc(acts) { let q = 0; const n = acts.length, W = acts.map(k => D.ACTS[k]); if (!n) return { q: 0, x: [] }; const x = []; if (W[0].w >= 3) { q += 8; } else x.push('Kezdd valami látványossal.'); if (W[n - 1].w >= 4) q += 14; else x.push('A végére a legnagyobb szám kerüljön.'); let same = 0; for (let i = 1; i < n; i++) if (W[i].g === W[i - 1].g) same++; if (!same) q += 9; else { q -= same * 5; x.push('Két hasonló szám ne menjen egymás után.'); } if (new Set(W.map(w => w.g)).size > 2) q += 7; else x.push('Legyen benne gyors, szép és vidám is.'); if (n < 5) { q -= (5 - n) * 7; x.push('Még ' + (5 - n) + ' szám belefér.'); } return { q, x }; }
export const fesReady = S => S.fes.acts.length > 2;
export const fesProblem = S => !isFes(S) ? 'Az évszak 9. napján lesz' : S.fes.d === S.day ? 'Ma már volt' : S.phase !== 'day' ? 'Mára vége' : !fesReady(S) ? 'Legalább három szám kell' : S.fes.acts.some(k => !actCast(S, k).L.length) ? 'Valamelyik számhoz nincs meg a ló' : S.money < stallCost(S) ? 'Nincs pénz a standokra' : '';
export function fesAuto(S) { const L = Object.keys(D.ACTS).map(k => [k, actCast(S, k)]).filter(x => x[1].L.length).sort((a, b) => b[1].p + D.ACTS[b[0]].w * 8 - a[1].p - D.ACTS[a[0]].w * 8).map(x => x[0]); let best = [], bq = -1e9; const rec = (A, rest) => { if (A.length === Math.min(5, L.length)) { const q = fesArc(A).q + A.reduce((s, k) => s + D.ACTS[k].w * 2, 0); if (q > bq) { bq = q; best = [...A]; } return; } for (const k of rest) rec([...A, k], rest.filter(x => x !== k)); }; rec([], L.slice(0, 6)); S.fes.acts = best; if (!S.fes.st.length) S.fes.st = Object.keys(D.STALL).slice(0, 3); return best; }
// res: számonként 0–1, mennyire sikerült
export function finishFes(S, res) {
  const A = S.fes.acts, arc = fesArc(A), v = fesVis(S); let s = 0, sw = 0; A.forEach((k, i) => { const c = actCast(S, k), w = 2 + D.ACTS[k].w; s += (c.p * .4 + (res[i] ?? .5) * 60) * w; sw += w; }); const q = clamp(Math.round(s / Math.max(1, sw) * .78 + arc.q * .58), 5, 100), st = clamp(Math.ceil(q / 19), 1, 5), cost = Math.round(stallCost(S) / 1e3) * 1e3, gate = v * (380 + S.rep * .65) + S.ema * .45, sp = S.fes.st.reduce((a, k) => a + stallE(S, k), 0) * v * (.6 + S.rep / 2000) * (.5 + q / 120), m = Math.round((gate * (.5 + q / 140) + sp) * (1 + (S.b.club || 0) * .05) * M.faluEv(S) * M.kaX(S, 'rendez') / 1e3) * 1e3;
  if (cost) M.pay(S, -cost, 'Rendezvény'); M.pay(S, m, 'Rendezvény'); M.addRep(S, 8 + st * 8); M.trust(S, 1 + Math.floor(st / 2)); const ap = M.assocPts(S, st * 5); S.boost += st > 3 ? 3 : 1; S.st.fests++; S.st.festmax = Math.max(S.st.festmax, q); M.addGems(S, st > 4 ? 6 : st > 3 ? 3 : 1); const used = new Set(); for (const k of A) for (const h of actCast(S, k).L) used.add(h); for (const h of used) { h.en = clamp(h.en - 16); h.clean = clamp(h.clean - 10); h.mood = clamp(h.mood + 5); M.moved(S, h, 26); } S.fes.d = S.day; S.fes.last = q; M.note(S, 'Lovasünnep: ' + v + ' vendég, ' + st + ' csillag.', st > 2 ? 'good' : ''); if (M.on(S, 'boss') && S.phase === 'day') M.autoAssign(S); M.goals(S); return { q, st, v, m, cost, ap, tips: arc.x };
}
export function fesNight(S, notes) { if (!isFes(S) || S.fes.d === S.day || !fesReady(S) || S.fes.acts.some(k => !actCast(S, k).L.length) || S.money < stallCost(S)) return; const r = finishFes(S, S.fes.acts.map(() => rnd(.35, .6))); notes.push(['good', 'A lovasünnepet nélküled is megtartották: ' + r.v + ' vendég, ' + r.st + ' csillag, ' + M.ft(r.m) + ' bevétel.']); }

/* ================= szüreti felvonulás ================= */
export const harvCarr = S => { const L = Object.keys(S.carr).filter(k => S.carr[k] && !D.CARR[k].w).sort((a, b) => D.CARR[b].st - D.CARR[a].st); return L.length ? L : ['homok']; }; // akinek nincs kocsija, a falutól kap egyet
export const harvProblem = S => !isHarv(S) ? 'Ősszel, az évszak 9. napján lesz' : S.harvd === S.day ? 'Ma már volt' : S.phase !== 'day' ? 'Mára vége' : !M.bestTeam(S, 2) ? 'Két kipihent, legalább négyéves ló kell hozzá' : '';
// q: 0–1, a tömeg kedve és a menet rendje; n: hány csoportnak integettél jókor
export function finishHarv(S, L, q, n) { const st = clamp(Math.ceil(q * 5.2), 1, 5), m = Math.round((220e3 + S.rep * 1100 + S.ema * .35) * (.4 + q * .85) * M.faluEv(S) * M.kaX(S, 'rendez') / 1e3) * 1e3; M.pay(S, m, 'Rendezvény'); M.addRep(S, 6 + st * 7); M.trust(S, 2 + st); M.addGems(S, st > 4 ? 5 : st > 2 ? 2 : 1); M.assocPts(S, st * 3); S.st.harv++; S.boost += 1; S.harvd = S.day; for (const h of L) { h.dr = (h.dr || 0) + 1; h.en = clamp(h.en - 16); h.clean = clamp(h.clean - 8); h.mood = clamp(h.mood + 6); M.moved(S, h, 24); M.fogGain(S, h, 1.2); } M.note(S, 'Szüreti felvonulás: ' + st + ' csillag, ' + n + ' csoportnak integettél.', st > 2 ? 'good' : ''); M.goals(S); return { st, m }; }

/* ================= heti kihívás: mindenkinek ugyanaz a pálya és ugyanaz a ló ================= */
export function weekKey(now = Date.now()) { const d = new Date(now), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + '-' + String(Math.ceil(((t - y0) / 864e5 + 1) / 7)).padStart(2, '0'); }
export const weekSeed = k => { let h = 2166136261; for (const c of 'lovarda' + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 2147483000 + 1; };
export const weekEnd = (now = Date.now()) => { const d = new Date(now), n = d.getDay() || 7, e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 8 - n); return Math.ceil((e - d) / 36e5); }; // ennyi óra van hátra
export const weekIdx = (now = Date.now()) => { const d = new Date(now); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7); }; // hányadik hét 1970 óta, hétfőtől számítva
export function weekGet(S, now) { const k = weekKey(now); if (S.wk9.key !== k) S.wk9 = { key: k, best: null, medal: 0, n: 0, fr: [] }; const sd = weekSeed(k), w = +k.split('-')[1]; return { key: k, w, seed: sd, t: D.WEEK[weekIdx(now) % D.WEEK.length] }; }
// v: eredmény (kisebb a jobb): idő másodpercben, hibapontokkal
export const weekMedal = (t, v, par) => v == null ? 0 : v <= par * t.m[2] ? 3 : v <= par * t.m[1] ? 2 : v <= par * t.m[0] ? 1 : 0;
// a hét kölcsönlova és pályája: mindenkinél ugyanaz, a tanya szintjétől függetlenül
export function weekRide(S, W) {
  const s = W.seed, k = W.t.k, q = { ugro: ['sport', { E: 'EE', A: 'AA' }], futam: ['teliver', { E: 'EE', A: s % 2 ? 'AA' : 'nn' }], terep: ['kisber', { A: 'AA' }], dij: ['lipicai', { E: 'EE', A: 'AA', G: 'GG' }] }[k], V = M.newGame('Heti kihívás'); V.day = s % 9973 * 48 + [6, 18, 30, 6][s % 4]; V.wx = 'sun'; V.league.tier = 2; V.b.galopp = 3; V.sad = {}; V.col = S.col; V.cols = S.cols; V.wq = [];
  const h = M.makeHorse(V, { n: D.NAMES_M[s % D.NAMES_M.length], b: q[0], sex: 'h', age: 9, g: { E: 'nn', A: 'nn', C: 'nn', G: 'nn', T: 'nn', R: 'nn', ...q[1] }, p: [96, 96, 96], v: [92, 92, 92], calm: 70, en: 95, clean: 100, x: { sock: s % 16, blaze: s % 4, id: 9e8 + s % 1e6, gal: 88, ten: 0, mood: 90, hp: 100 } });
  return { V, h, k, disc: { ugro: 0, dij: 1, terep: 2 }[k], dist: D.GDIST[s % 3] };
}
// a mérce: ennyit megy egy hibátlan, jól beosztott kör
export const weekPar = (R, s) => R.k === 'dij' ? 26 : R.k === 'futam' ? +(R.dist.m * .06175 + .4).toFixed(2) : +(s.L / s.pace * (R.k === 'terep' ? .895 : .76)).toFixed(2);
export const weekVal = (k, r) => k === 'dij' ? +(100 - r.pct).toFixed(2) : k === 'futam' ? +r.t.toFixed(2) : +(r.t + r.f).toFixed(2); // a kisebb a jobb
export const weekFmt = (k, v) => k === 'dij' ? (100 - v).toFixed(1).replace('.', ',') + '%' : v < 60 ? v.toFixed(2).replace('.', ',') + ' mp' : Math.floor(v / 60) + ':' + (v % 60).toFixed(2).padStart(5, '0').replace('.', ',');
export const WMED = ['Nincs érem', 'Bronz', 'Ezüst', 'Arany'], WGEM = [0, 3, 7, 14];
export function weekDone(S, v, par, now) { const W = weekGet(S, now), Q = S.wk9; Q.n++; if (Q.n === 1) S.st.weeks++; const nb = Q.best == null || v < Q.best; if (nb) Q.best = v; Q.par = par; const m = weekMedal(W.t, v, par); let g = 0; if (m && !Q.medal) S.st.wmed++; if (m > Q.medal) { g = WGEM[m] - WGEM[Q.medal]; if (m === 3) S.st.weekgold++; Q.medal = m; M.addGems(S, g); } M.goals(S); return { nb, m, g }; }
// kód a barátnak: hét, eredmény, név; az utolsó két jel ellenőrző
const A32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', chk = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1024; return A32[h >> 5] + A32[h & 31]; };
export function weekCode(key, v, name) { let n = Math.round(v * 100), s = ''; do { s = A32[n & 31] + s; n >>= 5; } while (n); const nm = String(name || '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').slice(0, 10), b = key.slice(2, 4) + key.slice(5) + '-' + s.padStart(4, '2') + '-' + (nm || 'Barat'); return 'L' + b + '-' + chk(b); }
export function weekRead(c) { const m = /L(\d{2})(\d{2})-([2-9A-HJ-NP-Z]{4,6})-([A-Za-z0-9]{1,10})-([2-9A-HJ-NP-Z]{2})/.exec(String(c)); if (!m || chk(`${m[1]}${m[2]}-${m[3]}-${m[4]}`) !== m[5]) return null; let n = 0; for (const q of m[3]) n = n * 32 + A32.indexOf(q); return { key: '20' + m[1] + '-' + m[2], v: n / 100, n: m[4] }; }
export function weekFriend(S, c, now) { const r = weekRead(c), W = weekGet(S, now); if (!r) return 'A kód hiányos vagy elírták'; if (r.key !== W.key) return 'Ez egy másik hét kódja'; const L = S.wk9.fr.filter(x => x.n !== r.n); L.push({ n: r.n, v: r.v }); S.wk9.fr = L.sort((a, b) => a.v - b.v).slice(0, 12); return ''; }

/* ---------- a nap menete; a sim.js hívja ---------- */
export function morning9(S) { aucMorning(S); campMorning(S); S.wk9 ??= { key: '', best: null, medal: 0, n: 0, fr: [] }; }
export const evTodo = S => S.phase !== 'day' ? 0 : (isAuc(S) && S.auc && !S.auc.done ? 1 : 0) + (isFes(S) && S.fes.d !== S.day ? 1 : 0) + (isHarv(S) && S.harvd !== S.day && M.bestTeam(S, 2) ? 1 : 0);
