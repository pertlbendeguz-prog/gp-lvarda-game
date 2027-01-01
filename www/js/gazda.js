// Gazdálkodás: hely a lovaknak, ridegtartás, kaszálók, szövetkezet, lovas egyesület, nyergek és alátétek, megbízások.
// Tiszta szabály, nem nyúl a képernyőhöz. A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, pick = a => a[Math.floor(R() * a.length)], rnd = (a, b) => a + R() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1)), clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), r5 = (v, k = 5e3) => Math.round(v / k) * k;

/* ---------- új mezők alapértéke, régi mentések átvezetése ---------- */
const START = { land: () => D.LAND.map(() => null), coop: () => null, assoc: () => null, sad: () => ({ uni: 1, poni: 0, ugro: 0, dij: 0, terep: 0, western: 0 }), sadq: () => ({ uni: 0, poni: 0, ugro: 0, dij: 0, terep: 0, western: 0 }), pads: () => ({}), lease: () => [], rent: () => 0, rents: () => 0, jobs: () => [], hq: () => .6, fw: () => [], tr: () => ({}) };
// a bálatelep telke és a hozzá vezető út a régi területre esik: ide nem kerülhet dísz, a régiek ára visszajár
export const onNew11 = (x, z, r) => { const [a, b, w, d] = D.SITES11.bala; return Math.abs(x - a) < w / 2 + r && Math.abs(z - b) < d / 2 + r || Math.abs(x - 32) < 1.5 + r && z < -44 && z > -49; };
export function upgradeBala(S) {
  S.hown ??= S.hay; let back = 0, n = 0; S.deco = S.deco.filter(o => { const e = D.DECO[o.k], hit = onNew11(o.x, o.z, e.r); if (hit) { n++; if (e.g) S.free[o.k] = (S.free[o.k] || 0) + 1; else back += e.c; } return !hit; });
  if (back) { S.money += back; S.log.unshift({ d: S.day, x: 'Kimérték a bálatelep telkét, ezért néhány díszed árát visszakaptad: ' + M.ft(back) + '.', k: '' }); } if (n) M.calcBeauty(S);
}
export function upgrade5(S) {
  const old = (S.rev || 2) < 5; for (const k in START) S[k] ??= START[k](); for (const k of ['inside', 'muck', 'land', 'mows', 'selfmow', 'ownhay', 'grants', 'grantsum', 'tenders', 'hosts', 'told', 'jobs', 'kids', 'winter', 'wild']) S.st[k] ??= 0;
  for (const h of S.horses) h.bed ??= 70; if (!old) return;
  const was = D.GOALS.filter(g => !g[6]), at = was[S.goal]; S.goal = at ? D.GOALS.indexOf(at) : D.GOALS.indexOf(was[was.length - 1]) + 1;
  // aki eddig is dolgozott a lovaival, annak legyen mivel folytatnia
  const cap = D.TACKCAP[S.b.tack || 0], n = Math.min(cap, M.conc(S) + (S.horses.some(h => h.plan) ? Math.min(3, 1 + S.staff.instr) : 0)); S.sad = { uni: Math.max(1, n), poni: 0, ugro: 0, dij: 0, terep: 0, western: 0 };
  for (const [k, b, l] of [['ugro', 'jump', 1], ['dij', 'sand', 2], ['terep', 'trail', 1]]) if (S.b[b] >= l) { S.sad[k] = 1; if (sadN(S) > cap && S.sad.uni > 1) S.sad.uni--; } const q = S.b.tack > 3 ? 2 : S.b.tack > 1 ? 1 : 0; for (const k in S.sadq) S.sadq[k] = q;
  // az egyesület házának telke a régi területre esik: az ott álló díszek ára visszajár
  let back = 0; const [x, z, w, d] = D.SITES5.assoc; S.deco = S.deco.filter(o => { const e = D.DECO[o.k], hit = Math.abs(o.x - x) < w / 2 + e.r && Math.abs(o.z - z) < d / 2 + e.r; if (hit) { if (e.g) S.free[o.k] = (S.free[o.k] || 0) + 1; else back += e.c; } return !hit; }); if (back) { S.money += back; S.log.unshift({ d: S.day, x: 'Kimérték az egyesület telkét, ezért néhány díszed árát visszakaptad: ' + M.ft(back) + '.', k: '' }); } M.calcBeauty(S);
  const g0 = trackAll(S); S.rev = 5; S.rev5 = 1; S.news = 5; S.news5 = g0;
}

// 2.4: az 52 boxos istálló; az új célok közé csúszik a régi sorszám, a telken és az odavezető úton álló díszek ára visszajár
export function upgrade6(S) {
  S.b.big ??= 0; if ((S.rev || 2) >= 6) return; const was = D.GOALS.filter(g => !(g[6] > 1)), at = was[S.goal]; if (!S.rev5) S.goal = at ? D.GOALS.indexOf(at) : D.GOALS.indexOf(was[was.length - 1]) + 1;
  let back = 0; const [x, z, w, d] = D.SITES6.big; S.deco = S.deco.filter(o => { const e = D.DECO[o.k], hit = Math.abs(o.x - x) < w / 2 + e.r && Math.abs(o.z - z) < d / 2 + e.r || o.x > 6 && o.x < 64 && o.z > -54 && o.z < -44; if (hit) { if (e.g) S.free[o.k] = (S.free[o.k] || 0) + 1; else back += e.c; } return !hit; }); if (back) { S.money += back; S.log.unshift({ d: S.day, x: 'Kimérték az 52 boxos istálló telkét, ezért néhány díszed árát visszakaptad: ' + M.ft(back) + '.', k: '' }); M.calcBeauty(S); }
  S.rev = 6; S.rev5 = 1; if (S.news !== 5) S.news = 6;
}

/* ---------- box és ridegszállás ---------- */
export const boxes = S => D.BOXES[S.b.stable - 1] + D.BARN[S.b.barn || 0] + (S.b.big ? D.BIG : 0);
// az istállók szárnyai: 0 istálló, 1 nagyistálló, 2 az 52 boxos; a boxszámok ebben a sorrendben futnak
export const wingN = (S, w) => w === 2 ? S.b.big ? D.BIG : 0 : w ? D.BARN[S.b.barn || 0] : D.BOXES[S.b.stable - 1];
export const wingAt = (S, w) => w === 2 ? wingN(S, 0) + wingN(S, 1) : w ? wingN(S, 0) : 0;
export const wingOf = (S, b) => b < wingAt(S, 1) ? 0 : b < wingAt(S, 2) ? 1 : 2;
// bővítéskor a mögötte számozott boxok lakói a saját épületükben maradnak
export function grown(S, k, was) { const w = { stable: 0, barn: 1 }[k]; if (w == null) return; const from = wingAt(S, w) + was, by = wingN(S, w) - was; if (by > 0) for (const h of S.horses) if (h.box != null && h.box >= from) h.box += by; }
export const outCap = S => D.RIDEG[S.b.rideg || 0];
export const inBox = S => S.horses.reduce((a, h) => a + (h.out ? 0 : 1), 0);
export const outN = S => S.horses.length - inBox(S);
export const room = S => inBox(S) < boxes(S) ? 'box' : outN(S) < outCap(S) ? 'out' : '';
export const settle = (S, h) => { const r = room(S); if (r === 'out') h.out = 1; else delete h.out; h.bed = 100; return r; };
// állandó boxszám: aki egyszer kapott egyet, az ott lakik
export function boxNos(S) { const n = boxes(S), used = new Set(); for (const h of S.horses) { if (h.out) { delete h.box; continue; } if (h.box == null || h.box >= n || used.has(h.box)) h.box = null; else used.add(h.box); } let i = 0; for (const h of S.horses) if (!h.out && h.box == null) { while (used.has(i)) i++; h.box = i; used.add(i); } }
export const GRAZE = [.4, .25, .55, 1.2]; // a kint élő ló napi szénája évszakonként
export const hayNeed = S => Math.max(1, Math.ceil(S.horses.reduce((a, h) => a + (h.out ? GRAZE[M.seasonOf(S)] : 1), 0) * M.kaM(S, 'szena')));
export const hayDays = S => Math.floor(S.hay / hayNeed(S));
export const hard = h => D.HARD[h.b] || 0;
export const outProblem = (S, h) => h.sick ? 'Beteg' : h.busy ? 'Most dolgozik' : h.owner && !h.rb ? 'A gazdája boxot kért' : outN(S) >= outCap(S) ? (S.b.rideg ? 'Megtelt' : 'Nincs ridegszállás') : '';
export const inProblem = (S, h) => h.busy ? 'Most dolgozik' : inBox(S) >= boxes(S) ? 'Nincs szabad box' : '';
export function moveHorse(S, h) { if (h.out ? inProblem(S, h) : outProblem(S, h)) return false; if (h.out) { delete h.out; h.bed = 100; } else h.out = 1; M.goals(S); return true; }
// egy éjszaka kint: a hideg a beállótól és a fajtától függ
export function outNight(S, h, s, fed) {
  const pr = [0, .2, .4, .6, .75, .88][S.b.rideg], k = hard(h), cold = [.2, 0, .3, 1][s] * (S.wx === 'snow' ? 1.35 : S.wx === 'rain' ? 1.25 : 1) * (1 - pr) * (1 - Math.max(0, k) * .3) * (k < 0 ? 1.4 : 1) * (h.age > 20 ? 1.3 : 1);
  return { cold, en: (fed ? 36 : 12) + S.b.rideg * 3 - cold * 24 - (h.age > 18 ? 4 : 0), mood: (fed ? 0 : -16) + (h.mood < 94 ? 8 : 0) - cold * 12, clean: -20 - (S.wx === 'rain' ? 12 : 0), hp: fed ? 5 - cold * 9 : -5, ill: -.003 + cold * .035 };
}
// előrejelzés a ló lapjára: hogyan telelne kint
export const winterView = (S, h) => { const c = (1 - [0, .2, .4, .6, .75, .88][S.b.rideg]) * (1 - Math.max(0, hard(h)) * .3) * (hard(h) < 0 ? 1.4 : 1) * (h.age > 20 ? 1.3 : 1); return c < .3 ? ['g', 'Télen is jól lesz'] : c < .6 ? ['y', 'A telet megérzi'] : ['r', 'Télre hozd be']; };
export function muck(S, h) { if (h.out || (h.bed ?? 80) > 92) return false; h.bed = 100; h.mood = clamp(h.mood + 4); S.st.muck++; M.emit('muck', h); return true; }
// a ló elhagyja a tanyát: az alátétje visszakerül a kamrába, a megkezdett óráját még befejezi, a többi vendége új lovat kap
export function leave(S, h) { const i = S.horses.indexOf(h); if (i < 0) return; for (const g of S.guests) if (g.h === h.id) { if (g.s === 'run') M.endLesson(S, g, h); else if (g.s === 'wait') g.h = null; } M.K.left(S, h); S.horses.splice(i, 1); h.pad = null; if (S.auc) S.auc.own = S.auc.own.filter(o => o.id !== h.id); }

/* ---------- bérló betegsége: a gazda dolga és költsége ---------- */
export function tellOwner(S, h) {
  if (h.own || !h.sick || h.told) return false; h.told = 1; const quick = h.sick > 2; if (h.sat != null) h.sat = clamp(h.sat + (quick ? 12 : 4)); S.st.told++; h.hp = clamp(h.hp + 25);
  if (S.b.vet) { const m = 18e3 + S.b.vet * 9e3; M.pay(S, m, 'Rendelő'); h.sick = S.b.vet > 1 ? 0 : 1; M.note(S, h.owner + ' a te rendelődben kezeltette ' + h.n + ' lovát, és kifizette: ' + M.ft(m) + '.', 'good'); if (!h.sick) h.told = 0; }
  else { h.sick = Math.min(h.sick, 2); M.note(S, h.owner + ' megköszönte, hogy szóltál, és orvost küldött ' + h.n + ' lovához. Neked nem kerül semmibe.', 'good'); }
  M.goals(S); return true;
}

/* ---------- kaszálók ---------- */
export const haOwn = S => S.land.reduce((a, l, i) => a + (l ? D.LAND[i].ha : 0), 0);
export const dung = S => Math.round(30 * Math.min(1, S.horses.length / Math.max(1, haOwn(S) * 2))) / 100; // istállótrágya: több ló, dúsabb fű
export const cutYield = (S, i, q = 1) => Math.round(D.LAND[i].ha * D.HAHAY * Math.min(1, S.land[i].g / 100) * (1 + dung(S)) * q);
export const mowFee = (S, i, self) => S.coop ? 0 : D.LAND[i].ha * (self ? 8e3 : 24e3);
export const mowProblem = (S, i) => { const l = S.land[i]; return !l ? 'Nem a tiéd' : l.st ? 'Szárad a rend' : l.g < 50 ? 'Még alacsony' : ''; };
export const mowable = S => S.land.filter((l, i) => l && !mowProblem(S, i)).length;
export const haySell = S => (S.coop ? D.COOP[S.coop.lv - 1].sell : .6) + M.faluHay(S);
export const hayTag = q => q > .86 ? 'kiváló' : q > .7 ? 'jó' : q > .5 ? 'közepes' : 'gyenge';
export const dryNeed = S => S.coop?.lv > 1 ? 1 : D.DRY;
export function buyLand(S, i) { const l = D.LAND[i]; if (S.land[i] || S.money < l.c || S.rep < l.rep) return false; M.pay(S, -l.c, 'Földvétel'); S.land[i] = { g: [55, 60, 50, 10][M.seasonOf(S)], st: 0, dry: 0, q: 1, y: 0 }; S.st.land++; M.note(S, 'A tiéd lett: ' + l.n + ', ' + l.ha + ' hektár.', 'good'); M.emit('land', i); M.goals(S); return true; }
// self: te magad ültél a traktoron; neat: mennyire lett szép munka (0–1)
export function mow(S, i, self = false, neat = 1) {
  const l = S.land[i]; if (mowProblem(S, i)) return null; const fee = mowFee(S, i, self); if (S.money < fee) return null; if (fee) M.pay(S, -fee, 'Földek');
  l.q = l.g > 112 ? Math.max(.5, 1 - (l.g - 112) * .014) : l.g < 70 ? .94 : 1; l.y = cutYield(S, i, self ? .92 + neat * .18 : 1); l.st = 1; l.dry = 0; l.wet = 0; l.g = 0; S.st.mows++; if (self) S.st.selfmow++; M.emit('mow', i); M.goals(S); return l;
}
export const hayOwn = S => Math.min(S.hay, S.hown ?? S.hay); // ennyi a saját termés a tárolóban; a lovak előbb a vettet eszik
// a saját szénáért a szövetkezet ára jár, a boltban vettért kevesebb, mint amennyibe aznap kerül: venni és rögtön eladni nem éri meg
export const hayPay = (S, n) => { const a = Math.min(n, hayOwn(S)), w = hayWorth(S); return a * w + (n - a) * Math.min(w, Math.round(S.hayPrice * .09) * 10); };
export function sellHay(S, n) { n = Math.min(n, S.hay); if (n <= 0) return false; M.pay(S, hayPay(S, n), 'Szénaeladás'); S.hown = Math.max(0, hayOwn(S) - n); S.hay -= n; return true; }
// a rendelés gombjai: kis tárolónál 10, 30, 100 adag, nagynál nagyobb lépések, a végén az, ami még befér
export function haySteps(S) { const c = M.hayCap(S), f = c - S.hay, L = c > 5000 ? [100, 1000, f] : c > 900 ? [50, 300, f] : [10, 30, 100].filter((x, i) => !i || c > x); return f > 0 ? [...new Set(L.map(x => Math.min(x, f)))].sort((a, b) => a - b) : []; }
export const hayWorth = S => Math.round(S.hayPrice0 * haySell(S) * (.6 + .4 * (S.hq ?? .6)) / 10) * 10;
function bring(S, i, notes) {
  const l = S.land[i], free = Math.max(0, M.hayCap(S) - S.hay), put = Math.min(l.y, free), rest = l.y - put; S.hq = ((S.hq ?? .6) * S.hay + l.q * put) / Math.max(1, S.hay + put); S.hown = hayOwn(S) + put; S.hay += put; S.st.ownhay += l.y; let x = D.LAND[i].n + ': ' + l.y + ' adag ' + hayTag(l.q) + ' széna.';
  if (rest) { const m = Math.round(rest * S.hayPrice0 * haySell(S) * (.6 + .4 * l.q) / 500) * 500; M.pay(S, m, 'Szénaeladás'); x += put ? ' ' + rest + ' adag nem fért be, azt eladtuk: ' + M.ft(m) + '.' : ' Tele a tároló, ezért eladtuk: ' + M.ft(m) + '.'; }
  notes.push(['good', x]); l.st = 0; l.g = 0; l.y = 0; l.dry = 0; l.bal = S.day + 1;
}
function fieldNight(S, s, notes) {
  const w = S.wx, d = dung(S); S.land.forEach((l, i) => {
    if (!l) return; if (!l.st) { if (s === 3) { if (l.g > 45) notes.push(['bad', D.LAND[i].n + ': a lábon maradt füvet elvitte a tél.']); l.g = Math.min(l.g, 20); } else l.g = Math.min(140, l.g + D.GROW[s] * (w === 'rain' ? 1.4 : w === 'heat' ? .55 : 1) * (1 + d * .6)); return; }
    if (w === 'rain' || w === 'snow') { l.q = Math.max(.3, l.q - .16); l.wet = 1; } else l.dry += w === 'cloud' ? .6 : 1; if (l.dry >= dryNeed(S) - .01) bring(S, i, notes);
  });
}

/* ---------- szövetkezet ---------- */
export const coopD = S => S.coop ? D.COOP[S.coop.lv - 1] : null;
export const coopInc = S => S.coop ? S.coop.m * coopD(S).inc : 0;
export const coopNext = S => D.COOP[S.coop ? S.coop.lv : 0] || null;
export function growCoop(S, name) { const c = coopNext(S); if (!c || S.money < c.c || S.rep < c.rep) return false; M.pay(S, -c.c, 'Alapítás'); if (S.coop) S.coop.lv++; else S.coop = { lv: 1, n: String(name || S.name + ' Szövetkezet').slice(0, 30), m: 1, auto: 0 }; M.note(S, S.coop.lv > 1 ? S.coop.n + ': ' + S.coop.lv + '. szint.' : 'Megalakult: ' + S.coop.n + '.', 'good'); M.emit('coop', S.coop.lv); M.goals(S); return true; }
function coopNight(S) { if (!S.coop) return; const c = coopD(S); M.pay(S, coopInc(S), 'Szövetkezet'); if (S.coop.m < c.m && R() < .3 + S.coop.lv * .08) S.coop.m = Math.min(c.m, S.coop.m + 1 + (S.coop.lv > 3 ? 1 : 0)); }
export function coopMorning(S) { if (!(S.coop?.lv > 1) || !S.coop.auto) return; S.land.forEach((l, i) => { if (l && !l.st && l.g >= 96 && S.wx !== 'rain' && S.fw[0] !== 'rain' && S.fw[0] !== 'snow') mow(S, i); }); }

/* ---------- lovas egyesület ---------- */
export const assocD = S => S.assoc ? D.ASSOC[S.assoc.lv - 1] : null;
export const assocProblem = S => { const a = D.ASSOC[0]; return S.rep < a.rep ? (a.rep / 200).toFixed(1).replace('.', ',') + ' csillag hírnév kell hozzá.' : S.riders.length < a.rid ? 'Legalább ' + a.rid + ' lovas tag kell hozzá, most ' + S.riders.length + ' van.' : ''; };
const absSeason = S => Math.floor((S.day - 1) / D.SEASON_DAYS);
export function foundAssoc(S, name) { const a = D.ASSOC[0]; if (S.assoc || assocProblem(S) || S.money < a.c) return false; M.pay(S, -a.c, 'Alapítás'); S.assoc = { lv: 1, n: String(name || S.name + ' Lovas Egyesület').slice(0, 34), pts: 0, tot: 0, kids0: S.st.kids, ten: [], off: [], hs: -1, host: null, last: null }; rollTenders(S); M.note(S, 'Bejegyezték: ' + S.assoc.n + '.', 'good'); M.emit('assoc', 1); M.goals(S); return true; }
export function assocPts(S, n) { const a = S.assoc; if (!a) return 0; n = Math.max(0, Math.round(n)); a.pts += n; a.tot += n; while (a.lv < D.ASSOC.length && a.tot >= D.ASSOC[a.lv].need) { a.lv++; M.addRep(S, 20); M.addGems(S, 5); M.note(S, a.n + ' előrelépett: ' + D.ASSOC[a.lv - 1].n + '.', 'good'); M.emit('assoc', a.lv); } return n; }
export const showPts = (S, pl, home) => S.assoc ? Math.round((D.PTS[pl - 1] || .5) * (1 + S.league.tier * .6) * (home ? 1.2 : 1)) : 0;
// az évszak végén járó támogatás, tételesen
export function grantOf(S) { const a = S.assoc; if (!a) return null; const m = assocD(S).mult, res = r5(a.pts * 3200 * (1 + S.league.tier * .5) * m), youth = r5((S.riders.length * 9e3 + (S.st.kids - a.kids0) * 1800) * m); return { pts: a.pts, res, youth, kids: S.st.kids - a.kids0, riders: S.riders.length }; }
export const tenMax = S => S.assoc?.lv > 2 ? 2 : 1;
export const tenAt = (S, t) => clamp(D.TENDER[t.k][2](S) - (D.TENDER[t.k][5] ? 0 : t.base), 0, t.n);
export const tenX = t => D.TENDER[t.k][1].replace('{n}', t.n);
export const seasonLeft = S => D.SEASON_DAYS - M.dayOf(S) + 1;
export function rollTenders(S) { const a = S.assoc, l = a.lv - 1, pool = Object.keys(D.TENDER).filter(k => !D.TENDER[k][4] || D.TENDER[k][4](S)); a.ten = []; a.off = []; while (a.off.length < 3 && pool.length) { const k = pool.splice(Math.floor(R() * pool.length), 1)[0]; a.off.push({ k, n: D.TENDER[k][3][l], pay: r5(Math.max(220e3, S.ema * rnd(.9, 1.6)) * (1 + l * .12), 1e4) }); } }
export function takeTender(S, i) { const a = S.assoc, t = a?.off[i]; if (!t || a.ten.length >= tenMax(S)) return false; a.off.splice(i, 1); a.ten.push({ ...t, base: D.TENDER[t.k][5] ? 0 : D.TENDER[t.k][2](S) }); return true; }
function seasonEnd(S, notes) {
  const a = S.assoc; if (!a) return null; const g = grantOf(S), tens = a.ten.map(t => ({ x: D.TENDER[t.k][0], n: tenAt(S, t), of: t.n, ok: tenAt(S, t) >= t.n, pay: t.pay })), won = tens.filter(t => t.ok), sum = g.res + g.youth + won.reduce((q, t) => q + t.pay, 0);
  if (sum) { M.pay(S, sum, 'Támogatás'); S.st.grants++; S.st.grantsum += sum; } S.st.tenders += won.length; if (won.length) { M.addRep(S, 8 * won.length); assocPts(S, 6 * won.length); } a.last = { s: M.seasonOf(S), y: M.yearOf(S), ...g, tens, sum }; a.pts = 0; a.kids0 = S.st.kids; rollTenders(S); return a.last;
}
export const hostCost = (S, k) => r5(Math.max(140e3, S.ema * D.HOST[k].c), 1e4);
export const hostProblem = (S, k) => { const h = D.HOST[k], a = S.assoc; return !a ? 'Előbb alapíts egyesületet' : a.host ? 'Már készültök rá' : a.hs === absSeason(S) ? 'Ebben az évszakban már volt' : h.need && !S.b[h.need] ? D.BUILD[h.need].n + ' kell hozzá' : S.money < hostCost(S, k) ? 'Nincs rá elég pénz' : ''; };
export function host(S, k) { if (hostProblem(S, k)) return false; const c = hostCost(S, k); M.pay(S, -c, 'Rendezvény'); S.assoc.host = { k, d: S.day + 1, c }; S.assoc.hs = absSeason(S); return true; }
export const hostOdds = (S, wx) => clamp(.42 * Math.min(1, S.beauty / (60 + S.rep * .22)) + .28 * ({ sun: 1, cloud: .8, heat: .7, rain: S.b.hall ? .65 : .1, snow: S.b.hall ? .6 : .15 }[wx] ?? .7) + .18 * Math.min(1, S.b.club / 4) + .12 * Math.min(1, S.riders.length / 10), 0, 1);
function hostNight(S, notes) { const h = S.assoc?.host; if (!h || h.d > S.day) return; const X = D.HOST[h.k], q = clamp(hostOdds(S, S.wx) + rnd(-.12, .12), 0, 1), m = r5(h.c * (X.lo + (X.hi - X.lo) * q) * (1 + (M.faluEv(S) - 1) * .5)); M.pay(S, m, 'Rendezvény'); M.trust(S, 2); M.addRep(S, X.rep * (.4 + q)); const p = assocPts(S, X.pts * (.5 + q)); S.st.hosts++; S.boost += 2; S.assoc.host = null; notes.push([m >= h.c ? 'good' : 'bad', X.n + ': ' + M.ft(m) + ' bevétel, ' + M.ft(h.c) + ' költség mellett. ' + (q > .75 ? 'Napokig erről beszél a környék.' : q > .45 ? 'Jól érezték magukat a vendégek.' : 'Kevesen jöttek el.') + ' +' + p + ' egyesületi pont.']); }

/* ---------- nyergek ---------- */
export const sadN = S => Object.values(S.sad).reduce((a, b) => a + b, 0);
export const tackCap = S => D.TACKCAP[S.b.tack || 0] + D.TACKH[S.b.tackh || 0];
export const leased = (S, k) => S.lease.reduce((a, l) => a + (l.k === k && l.till >= S.day ? l.n : 0), 0);
export const sadHave = (S, k) => S.sad[k] + leased(S, k);
export const sadBusy = (S, k) => S.horses.reduce((a, h) => a + (h.busy?.sad === k && !h.busy.rent ? 1 : 0), 0);
export const sadMax = S => M.conc(S) + 1 + S.staff.instr + (S.b.hall ? 1 : 0) + (S.staff.coach ? 1 : 0); // ennyi ló dolgozhat egyszerre
export const sadCost = (S, k) => Math.round(D.SADDLE[k].c * [1, 2, 4.5][S.sadq[k]] / 5e3) * 5e3;
export const sadUp = (S, k) => S.sadq[k] < 2 ? Math.round(D.SADDLE[k].c * D.SADQC[S.sadq[k] + 1] / 1e4) * 1e4 : null;
export const leaseCost = k => Math.round(D.SADDLE[k].c * .1 / 500) * 500; // hat napra
export function sadPeak(S) { let p = 0; for (let t = 450; t < 1110; t += 30) p = Math.max(p, S.guests.filter(g => g.s === 'wait' && t >= g.t && t < g.t + D.LESSON[g.k].d).length); return p; } // egyszerre lovagló vendégek
// akt: foglalkozás kulcsa, vagy edzésnél a képesség sorszáma
export const wantSad = (h, act) => typeof act === 'number' ? ['ugro', 'dij', 'terep'][act] : act === 'ovi' ? (M.size(h) < .9 ? 'poni' : 'uni') : act === 'west' ? 'western' : act === 'ugro' || act === 'dij' || act === 'terep' ? act : 'uni';
export function sadPlan(S, h, act, free = k => sadHave(S, k) > sadBusy(S, k)) { const w = wantSad(h, act); if (free(w)) return { sad: w, rent: 0 }; if (S.rent && w !== 'uni' && w !== 'poni') return { sad: w, rent: 1 }; if (free('uni')) return { sad: 'uni', rent: 0 }; const o = ['terep', 'ugro', 'dij', 'western'].find(free); return o && w !== 'poni' ? { sad: o, rent: 0 } : { sad: w === 'poni' ? 'uni' : S.rent ? w : 'uni', rent: 1 }; }
export function takeSad(S, h, act) { const p = sadPlan(S, h, act); if (p.rent) { M.pay(S, -D.SADDLE[p.sad].r, 'Nyeregbérlés'); S.rents++; } return p; }
export const sadLikely = (S, h, act) => h.busy?.sad ? { sad: h.busy.sad, rent: h.busy.rent } : sadPlan(S, h, act, k => sadHave(S, k) > 0);
// p: pont az elégedettséghez, g: az edzés szorzója
export function sadFit(S, h, u, act) { const w = wantSad(h, act), q = u.rent ? 0 : S.sadq[u.sad]; if (u.sad === w || w === 'poni' && u.sad === 'uni') return u.rent ? { p: w === 'uni' ? -3 : 1, x: 'Bérelt nyereg', g: w === 'uni' ? .96 : 1.03 } : w === 'uni' || u.sad === 'uni' ? { p: 1 + q * 4, x: 'Jó nyereg', g: 1 + q * .04 } : { p: 5 + q * 3, x: w === 'poni' ? 'Póninyereg' : 'Hozzá való nyereg', g: 1.08 + q * .07 }; return typeof act === 'number' ? { p: 0, x: '', g: u.sad === 'uni' && !u.rent ? 1 + q * .02 : .95 } : { p: w === 'uni' ? -2 : -5, x: 'Nem ehhez való nyereg', g: .95 }; }
export const showSad = (S, a) => { const k = ['ugro', 'dij', 'terep'][a]; return sadHave(S, k) ? 1.5 + (S.sad[k] ? S.sadq[k] : 0) * 1.5 : S.league.tier > 0 ? -1.5 : 0; };
export function buySad(S, k) { const c = sadCost(S, k); if (S.money < c || sadN(S) >= tackCap(S)) return false; M.pay(S, -c, 'Felszerelés'); S.sad[k]++; M.goals(S); return true; }
export const sadBack = (S, k) => Math.round(sadCost(S, k) * .5 / 1e3) * 1e3;
export function sellSad(S, k) { if (S.sad[k] < 1 || sadN(S) < 2 || sadBusy(S, k) >= S.sad[k]) return false; S.sad[k]--; M.pay(S, sadBack(S, k), 'Felszerelés'); return true; }
export function upSad(S, k) { const c = sadUp(S, k); if (c == null || !S.sad[k] || S.money < c) return false; M.pay(S, -c, 'Felszerelés'); S.sadq[k]++; M.goals(S); return true; }
export function leaseSad(S, k) { const c = leaseCost(k); if (S.money < c || leased(S, k) >= 6) return false; M.pay(S, -c, 'Nyeregbérlés'); const l = S.lease.find(x => x.k === k && x.till === S.day + 5); if (l) l.n++; else S.lease.push({ k, n: 1, till: S.day + 5 }); return true; }

/* ---------- nyeregalátétek: egy darab egy lovon ---------- */
export const padUsed = (S, k) => S.horses.reduce((a, h) => a + (h.pad === k ? 1 : 0), 0);
export const padFree = (S, k) => (S.pads[k] || 0) - padUsed(S, k);
export const padOk = (S, k) => padFree(S, k) > 0 || (D.PADS[k].g ? M.gems(S) >= D.PADS[k].g : S.money >= D.PADS[k].c);
export function setPad(S, h, k) { if (!k) { h.pad = null; return true; } if (h.pad === k) return true; if (padFree(S, k) < 1) { const p = D.PADS[k]; if (p.g) { if (!M.spend(S, p.g)) return false; } else { if (S.money < p.c) return false; M.pay(S, -p.c, 'Felszerelés'); } S.pads[k] = (S.pads[k] || 0) + 1; } h.pad = k; M.goals(S); return true; }
export const padE = h => h.pad ? D.PADS[h.pad]?.e : undefined;

/* ---------- kiképzési megbízások: más gazda lova, a te edzésed ---------- */
export const trainable = (S, h) => M.adult(h) && (h.own || !!h.job) && !h.sick && !(h.preg && h.preg.due - S.day < 5) && !M.retired(h);
export function makeJob(S) {
  const can = [0, 1, 2].filter(a => M.canTrain(S, a)); if (!can.length) return null; const a = pick(can), lv = clamp(S.rep / 1000, 0, 1), h = M.makeHorse(S, { q: rnd(0, 6 + lv * 14), age: irnd(4, 9) }); h.own = false; h.owner = M.person(); h.v[a] = Math.round(h.p[a] * rnd(.3, .45 + lv * .22)); const d = irnd(8, 14), to = Math.min(h.p[a] - 5, h.v[a] + d), days = Math.round((to - h.v[a]) * 1.05 + irnd(3, 5)); if (to - h.v[a] < 5) return null;
  return { h, a, to, days, pay: r5(17e3 * (to - h.v[a]) * (1 + to / 45) ** 2 * (.8 + lv * 1.2), 1e4) };
}
export function takeJob(S, i) { const j = S.jobs[i]; if (!j || inBox(S) >= boxes(S)) return false; S.jobs.splice(i, 1); const h = j.h; h.job = { a: j.a, to: j.to, from: h.v[j.a], due: S.day + j.days, pay: j.pay }; h.plan = { a: j.a, r: null }; h.bed = 100; S.horses.push(h); M.note(S, h.n + ' megérkezett kiképzésre. ' + D.ATTR[j.a] + ': ' + j.to + ' a cél.', 'good'); M.emit('horse', h); M.goals(S); return true; }
function jobNight(S, notes) {
  for (const h of S.horses.filter(h => h.job)) { const j = h.job, ok = h.v[j.a] >= j.to; if (!ok && S.day <= j.due) continue; const k = clamp((h.v[j.a] - j.from) / Math.max(1, j.to - j.from), 0, 1), m = ok ? j.pay : r5(j.pay * k * .5); if (m) M.pay(S, m, 'Megbízás'); if (ok) { S.st.jobs++; M.addRep(S, 9); } else M.addRep(S, -8); leave(S, h); notes.push(ok ? ['good', h.n + ' kiképzése kész. ' + h.owner + ' kifizette: ' + M.ft(m) + '.'] : ['bad', h.n + ' nem készült el időre. ' + h.owner + ' csak ' + M.ft(m) + ' fizetett.']); }
}

/* ---------- a nap vége; a sim.js endDay hívja, még a nap váltása előtt ---------- */
export function nightBefore(S, notes) { const s = M.seasonOf(S), last = M.dayOf(S) === D.SEASON_DAYS; fieldNight(S, s, notes); coopNight(S); hostNight(S, notes); if (S.rents) { const l = S.led.find(e => e[0] === 'Nyeregbérlés'); if (S.st.closed < 40 || S.rents > 5) notes.push(['', 'Ma ' + S.rents + ' alkalommal nem volt elég saját nyereg, a bérlés ' + M.ft(-(l?.[1] || 0)) + ' volt.']); S.rents = 0; } S.lease = S.lease.filter(l => l.till > S.day); return last ? seasonEnd(S, notes) : null; }
export function nightAfter(S, notes) { jobNight(S, notes); if (S.day > 5 && S.jobs.length < 2 + (S.b.barn || S.b.big ? 1 : 0) && R() < .4) { const j = makeJob(S); if (j) S.jobs.push(j); } if (S.jobs.length > 1 && R() < .12) S.jobs.shift(); }

/* ---------- mesterségek ---------- */
export const trackAt = (S, k) => { const T = D.TRACKS[k], i = S.tr[k] || 0, s = T.s[i]; return { i, n: T.s.length, s, cur: s ? Math.min(s[2], Math.floor(s[1](S) || 0)) : 0 }; };
export function tracks(S) { for (const k in D.TRACKS) { let t; while ((t = trackAt(S, k)).s && t.cur >= t.s[2]) { S.tr[k] = t.i + 1; M.pay(S, t.s[3], 'Célok'); M.addGems(S, t.s[4]); M.note(S, D.TRACKS[k].n + ': ' + t.s[0] + ' – kész.', 'good'); M.emit('track', { k, s: t.s, last: t.i + 1 === t.n }); if (t.i + 1 === t.n) M.addChest(S, 'arany'); } } }
// első betöltéskor a régi eredményekért egy összegben jár a jutalom
export function trackAll(S) { let m = 0, g = 0, n = 0; for (const k in D.TRACKS) { let t; while ((t = trackAt(S, k)).s && t.cur >= t.s[2]) { S.tr[k] = t.i + 1; m += t.s[3]; g += t.s[4]; n++; } } S.money += m; S.gem = (S.gem ?? 10) + g; return { m, g, n }; }

/* ---------- mennyi tennivaló vár a Gazdaság lapon ---------- */
export const farmTodo = S => mowable(S) + S.horses.filter(h => h.owner && h.sick && !h.told).length + (S.assoc && S.assoc.off.length && S.assoc.ten.length < tenMax(S) ? 1 : 0);
