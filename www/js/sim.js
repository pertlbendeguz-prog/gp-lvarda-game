// Lovarda Tycoon – szabályok és szimuláció. Nem nyúl a képernyőhöz, így Node-ban is tesztelhető.
import * as D from './data.js';
import * as F from './gazda.js';
import * as Q from './birtok.js';
import * as N from './mozgas.js';
import * as K from './csalad.js';
import * as E9 from './esemeny.js';
import * as FE from './etetes.js';
import * as KO from './kozseg.js';
import * as PA from './palya.js';
import * as TI from './titok.js';
import * as WE from './western.js';
import * as KA from './kartya.js';
import * as SZ from './szena.js';
import * as UG from './ugeto.js';
import * as NE from './nevelo.js';
import * as UD from './udvar.js';
import * as SP from './sport.js';
import * as TU from './tura.js';
import { rollGenes, rollMarks, marks, foalGenes, foalMarks, fitGenes, has, coatOf, upgradeSzin } from './szin.js';
export * from './gazda.js';
export * from './birtok.js';
export * from './mozgas.js';
export * from './esemeny.js';
export * from './etetes.js';
export * from './kozseg.js';
export * from './titok.js';
export * from './western.js';
export * from './kartya.js';
export * from './szena.js';
export * from './ugeto.js';
export * from './fogadas.js';
export * from './szin.js';
export * from './nevelo.js';
export * from './udvar.js';
export * from './sport.js';
export * from './tura.js';
export * as P from './palya.js';
export * as K from './csalad.js';
export const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const R = Math.random, pick = a => a[Math.floor(R() * a.length)], rnd = (a, b) => a + R() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1));
const gauss = () => (R() + R() + R() + R() - 2) * 1.0;
export const ft = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0Ft';
export const ftk = n => { const a = Math.abs(n), s = n < 0 ? '−' : ''; const q = (v, n) => s + String(+v.toFixed(n)).replace('.', ','); return a >= 1e9 ? q(a / 1e9, 2) + '\u00a0Mrd' : a >= 1e6 ? q(a / 1e6, a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2) + '\u00a0M' : s + Math.round(a).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0'); };
export const clock = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
let listener = () => {};
export const onEvent = f => { listener = f; };
export const LAST = D.TIERS.length - 1;
export const lvE = l => l <= 3 ? l : 3 + (l - 3) * .5; // a magasabb szintek már kisebb lépések
let hush = false; // csendes javítás közben nem szól a felületnek
export const emit = (k, d) => hush || listener(k, d);

/* ---------- lovak és emberek ---------- */
export function makeHorse(S, o = {}) {
  const bk = o.b || pick(Object.keys(D.BREEDS)), B = D.BREEDS[bk], age = o.age ?? irnd(3, 14), sex = o.sex || pick(['k', 'k', 'm', 'h']);
  const q = o.q ?? 0; // minőségi eltolás
  const p = o.p || B.p.map(x => clamp(Math.round(x + q + gauss() * 9), 20, 97));
  const exp = clamp((age - 2.5) / 8, 0, 1);
  const v = o.v || p.map(x => Math.round(clamp(x * (.18 + .38 * exp + R() * .12), 5, x)));
  const g = o.g || rollGenes(bk); return { id: S.nid++, n: o.n || pick(sex === 'k' ? D.NAMES_K : D.NAMES_M), b: bk, sex, age, g, mk: o.mk || (o.x?.sock == null ? rollMarks(bk, R, g) : marks({ id: o.x.id ?? 1, b: bk, g, ...o.x })), p, v,
    calm: o.calm ?? Math.round(clamp(B.calm + gauss() * 12 + (age > 10 ? 6 : 0), 5, 99)), en: o.en ?? irnd(75, 95), mood: 75, hp: 90, clean: o.clean ?? 80, bond: {}, plan: null, own: true, edu: {}, jegy: [], ep: null, busy: null, sick: 0, care: 0, treat: 0, prac: 0, trained: 0, ros: 0, ...o.x };
}
export const adult = h => h.age >= 3;
export const retired = h => h.age >= 26 || !!h.nyug;
export const size = h => { const s = D.BREEDS[h.b].s; return h.age >= 3 ? s : s * (.52 + .16 * h.age); };
export const avgP = h => (h.p[0] + h.p[1] + h.p[2]) / 3;
export function value(h) {
  const best = Math.max(...h.v), pot = Math.max(...h.p), ageF = h.age < 3 ? .55 : h.age < 12 ? 1 : Math.max(.15, 1 - (h.age - 11) * .09);
  return Math.round((90e3 + Math.pow(best / 50, 3) * 420e3 + Math.pow(pot / 60, 5) * 160e3 + h.calm * 900) * D.BREEDS[h.b].x * ageF * (.6 + .4 * h.hp / 100) * (1 + (h.jegy?.length || 0) * .12) / 1e3) * 1e3;
}
export const person = () => pick(D.LAST) + ' ' + pick(D.FIRST);
export function makeRider(S, lv = 0) { const tr = pick(Object.keys(D.TRAITS)); return { id: S.nid++, n: person(), tr, v: [0, 1, 2].map(i => Math.round(clamp(8 + lv * 10 + gauss() * 8 + D.TRAITS[tr].a[i], 3, 90))), tal: +rnd(.75, 1.45).toFixed(2), mood: 80, idle: 0, fee: 4000 + Math.round(rnd(0, 5)) * 500, look: irnd(0, 9999), ros: 0 }; }
function makeStud(S) { const h = makeHorse(S, { sex: 'm', age: irnd(6, 14), q: rnd(2, 10 + Math.min(6, S.league.tier) * 4 + rank(S) * 2) }); h.fee = Math.round((40e3 + Math.pow(avgP(h) / 60, 6) * 160e3) / 5e3) * 5e3; return h; }
function makeBoarder(S) {
  const want = clamp(1 + Math.floor(S.rep / 220 + R()), 1, 5);
  const h = makeHorse(S, { q: rnd(-4, 6) }); h.own = false; h.owner = person(); h.want = want; h.fee = Math.round((11e3 + want * 5e3 + R() * 4e3) / 500) * 500; h.sat = 75;
  if (S.b.rideg && R() < .4) { h.b = pick(['hucul', 'hafling', 'conne', 'noniusz', 'mura', 'quarter', 'shetl', 'musztang', 'criollo', 'appa']); h.g = rollGenes(h.b); h.mk = rollMarks(h.b, R, h.g); h.rb = 1; h.fee = Math.round((5e3 + want * 1500 + R() * 2e3) / 500) * 500; } return h; // rideg bértartást kereső gazda
}
export function newGame(name) {
  const S = { v: 2, name: name || 'GP Lovarda', day: 1, t: D.DAY_START, phase: 'day', money: 450e3, rep: 30, nid: 1, horses: [], riders: [], guests: [], market: [], studs: [], board: [], appl: [],
    staff: { groom: 0, instr: 0, boss: 0 }, b: { stable: 1, hay: 1, round: 1, paddock: 1, sand: 0, club: 0, jump: 0, trail: 0, tack: 0, foal: 0, vet: 0, truck: 0, hall: 0 }, rev: 11, gem: 10, deco: [], beauty: 0,
    hay: 24, hayPrice: 2400, price: 1, league: { tier: 0, pts: 0 }, gpw: 0, shows: [], ros: [], goal: 0, st: { care: 0, assigned: 0, lessons: 0, five: 0, shows: 0, boarded: 0, podium: 0, wins: 0, foals: 0, grown: 0, homewin: 0, gp: 0, days: 0 },
    log: [], led: [], hist: [], wx: 'sun', ev: null, seen: [], boost: 0, cats: 0, tut: 0, sum: null };
  S.horses.push(makeHorse(S, { n: 'Öreg Harcos', b: 'osztrak', sex: 'm', age: 20, g: { E: 'En', A: 'AA', C: 'nn', G: 'nn', T: 'nn', R: 'nn' }, p: [78, 70, 60], v: [40, 34, 30], calm: 86, clean: 38, en: 90, x: { sock: 5, blaze: 2 } }));
  upgrade(S); refresh(S, true); startDay(S); return S;
}
/* ---------- korábbi mentések kiegészítése: minden új mező itt kap alapértéket ---------- */
export function upgrade(S) {
  const rv = S.rev || 2; SZ.splitHay(S);
  const old = (S.rev || 2) < 3; if (!S.epit && S.day > 1) S.n33 = 1; for (const k in D.BUILD) S.b[k] ??= 0; for (const k in D.STAFF) S.staff[k] ??= 0;
  for (const [k, v] of Object.entries({ sl: {}, auto: {}, free: {}, cols: ['lila'], col: 'lila', dbl: 0, top: 0, visits: 0, br: 0, got: {}, ads: {}, epit: {} })) S[k] ??= v;
  for (const k in S.epit) if (!D.BUILD[k] || D.BUILD[k].cost[S.b[k]] == null || !(S.epit[k]?.s > 0)) delete S.epit[k];
  S.st ||= {}; for (const k of ['trained', 'prac', 'treats', 'rides', 'decos', 'closed', 'edu', 'quests', 'world', 'worldhome', 'shoes', 'tours']) S.st[k] ??= 0;
  for (const h of [...S.horses, ...S.market, ...S.studs, ...S.board]) { h.edu ||= {}; h.jegy ||= []; h.ep ??= null; }
  S.ema ??= Math.max(0, S.hist.length ? S.hist.slice(-6).reduce((a, b) => a + b, 0) / Math.min(6, S.hist.length) : 0);
  if (old) {
    S.st.closed = Math.max(S.st.closed, S.day - 1); S.gem = 20 + S.goal * 2; for (const h of S.horses) if (h.home) S.br += clamp((avgP(h) - 55) / 5, 0, 8) + h.ros;
    let back = 0; S.deco = S.deco.filter(d => { const hit = Object.values(D.SITES).some(([x, z, w, q]) => Math.abs(d.x - x) < w / 2 + D.DECO[d.k].r && Math.abs(d.z - z) < q / 2 + D.DECO[d.k].r); if (hit) back += D.DECO[d.k].c || 0; return !hit; });
    if (back) { S.money += back; S.log.unshift({ d: S.day, x: 'Új telket mértek ki, ezért néhány díszed árát visszakaptad: ' + ft(back) + '.', k: '' }); } calcBeauty(S); S.rev = 3; S.news = 1;
  }
  if ((S.rev || 2) < 4) { S.news = old ? 3 : 2; S.rev = 4; } S.gem ??= 10; S.hayPrice0 ??= S.hayPrice; F.upgrade5(S); F.upgrade6(S); Q.upgrade7(S); const r9 = S.rev < 9, r0 = S.rev; N.upgrade8(S); K.upgradeTree(S); E9.upgrade9(S); FE.upgradeFeed(S); KO.upgradeFalu(S); PA.upgradePal(S); TI.upgradeTitok(S); WE.upgradeWest(S); UG.upgradeUg(S); upgradeSzin(S);
  // 3.2: a régi sorszámok az új célok közé csúsznak; a 9-esnél régebbi mentéseket a korábbi lépések már a helyükre tették
  if (S.rev < 10) { if (r0 === 9) { const was = D.GOALS.filter(g => !(g[6] > 5)), at = was[S.goal]; S.goal = at ? D.GOALS.indexOf(at) : D.GOALS.indexOf(was[was.length - 1]) + 1; } S.rev = 10; S.n32 = 1; }
  // 3.6: western és kártyák
  const o36 = S.rev < 11; if (o36) { const was = D.GOALS.filter(g => !(g[6] > 6)), at = was[S.goal]; S.goal = at ? D.GOALS.indexOf(at) : D.GOALS.indexOf(was[was.length - 1]) + 1; S.rev = 11; if (S.day > 1) S.n36 = 1; } KA.upgradeKa(S, o36 && S.day > 1);
  // 3.7: a bálatelep telke
  F.upgradeBala(S);
  // 3.8: háromféle bála, aszály, szerződések; a mesterségek közé két új lépcső került
  SZ.upgradeSzena(S); if (S.rev < 13) { S.rev = 13; if (S.day > 1 && !o36) S.n37 = 1; if (rv > 4 && S.tr.gazda > 4) S.tr.gazda += S.tr.gazda > 7 ? 2 : 1; } else if (S.rev < 14 && S.day > 1 && !S.n37) S.n38 = 1; S.rev = 14; // 3.8.1: a bálatelep megint külön sor
  const u15 = !S.sp; NE.upgradeNev(S); UD.upgradeUdvar(S); SP.upgradeSport(S); TU.upgradeTura(S); if (u15 && S.day > 1) S.n315 = 1;
  if (r9 && (S.news === 89 || S.news === 9)) S.news8 = F.trackAll(S); mendNight(S); return S;
}

/* ---------- segédek ---------- */
export const seasonOf = S => Math.floor((S.day - 1) / D.SEASON_DAYS) % 4;
export const yearOf = S => Math.floor((S.day - 1) / (D.SEASON_DAYS * 4)) + 1;
export const dayOf = S => (S.day - 1) % D.SEASON_DAYS + 1;
export const hayCap = S => D.HAYCAP[S.b.hay - 1] + D.BALA[S.b.bala || 0]; // a széna és a szenázs együtt
export const riderCap = S => 1 + S.b.club * 3 + (S.assoc ? S.assoc.lv : 0);
export const skill = (S, k) => S.staff[k] ? S.sl[k] || 1 : 0; // képzési szint, 0 ha nincs ilyen ember
export const on = (S, k) => S.staff[k] > 0 && S.auto[k] !== 0;
export const groomCap = S => S.staff.groom * (3 + 2 * Math.max(1, skill(S, 'groom'))) + KA.kaV(S, 'csutak');
export const lessonEn = (S, k, h) => Math.round(D.LESSON[k].en * (1 - .05 * S.b.smith) * (h && F.padE(h) === 'en' ? .9 : 1));
export const trainEn = S => 26 - S.b.smith * 2;
export const rank = S => { let i = 0; while (i < D.RANKS.length - 1 && (S.br || 0) >= D.RANKS[i + 1][0]) i++; return i; };
export function note(S, x, k = '') { S.log.unshift({ d: S.day, x, k }); if (S.log.length > 60) S.log.length = 60; emit('note', { x, k }); }
export function pay(S, n, why) { n = Math.round(n); S.money += n; const l = S.led.find(e => e[0] === why); if (l) l[1] += n; else S.led.push([why, n]); emit('money', n); }
export function addRep(S, n) { S.rep = clamp(S.rep + (n > 0 ? n * Math.max(.12, 1 - S.rep / 1050) * KA.kaX(S, 'hirnev') : n), 0, 1000); }
export const upkeep = S => Object.entries(S.b).reduce((a, [k, l]) => a + (l ? D.UPK[k]?.[l] ?? l * l * 900 : 0), 0);
export const wage = (S, k) => D.STAFF[k].wage * (1 + .25 * (Math.max(1, S.sl[k] || 1) - 1)) * KA.kaM(S, 'ber');
export const wages = S => Object.entries(S.staff).reduce((a, [k, n]) => a + wage(S, k) * n, 0);
export const dailyCost = S => upkeep(S) + wages(S);
export function facade(S) {
  const f = { pay: (n, w) => pay(S, n, w), addRep: n => addRep(S, n), note: (x, k) => note(S, x, k), hayCap: hayCap(S) - Math.ceil(S.szn || 0), sadFree: F.tackCap(S) - F.sadN(S) };
  f.pick = S.horses.find(h => h.id === S.ev?.h) || S.horses[0];
  return new Proxy(S, { get: (t, k) => k in f ? f[k] : t[k], set: (t, k, v) => { t[k] = v; return true; } });
}
const fix = S => { for (const h of S.horses) { h.en = clamp(h.en); h.mood = clamp(h.mood); h.hp = clamp(h.hp); h.clean = clamp(h.clean); } for (const r of S.riders) r.mood = clamp(r.mood); };

/* ---------- nap eleje ---------- */
function refresh(S, all) {
  const t = S.league.tier;
  if (all) { S.market = []; S.studs = []; S.board = []; S.appl = []; }
  if (!all && S.market.length > 3) S.market.splice(0, irnd(1, 2));
  while (S.market.length < 5) { const cheap = S.market.length < 2; const h = makeHorse(S, { q: cheap ? rnd(-14, 0) : rnd(-6, 5 + t * 3), b: cheap && S.day < 6 ? pick(['hucul', 'hafling', 'conne', 'noniusz']) : undefined, age: cheap ? irnd(9, 16) : undefined }); h.ask = Math.round(value(h) * rnd(.85, 1.2) / 5e3) * 5e3; if (h.age === 3) { h.bel = NE.belNew(); h.ask = Math.round(h.ask * .85 / 5e3) * 5e3; } S.market.push(h); }
  if (all || S.studs.length < 4 || S.day % 4 === 0) { if (S.studs.length >= 4) S.studs.shift(); while (S.studs.length < 4) S.studs.push(makeStud(S)); }
  const bm = 3 + S.b.barn + S.b.big * 4, bn = (S.b.barn ? 1 + (S.b.barn > 1 ? 1 : 0) + (S.b.barn > 2 && R() < .5 ? 1 : 0) : S.b.big || S.day % 2 === 0 ? 1 : 0) + S.b.big * 2; if (S.day > 3) for (let i = 0; i < bn && S.board.length < bm; i++) S.board.push(makeBoarder(S)); if (S.board.length > 2 && R() < .3) S.board.shift();
  if (S.day > 2 && S.appl.length < 3 && (S.day % 2 === 1)) S.appl.push(makeRider(S, clamp(S.rep / 200 + rnd(-1, 1), 0, 5))); if (S.appl.length > 2 && R() < .3) S.appl.shift();
}
export function nextShow(S) { // minden évszak 4., 8. és 12. napján
  let d = S.day; while (![4, 8, 0].includes((d - 1) % D.SEASON_DAYS + 1 === 12 ? 0 : (d - 1) % D.SEASON_DAYS + 1)) d++; return d;
}
export function showOn(S, d) { const i = Math.floor((d - 1) / 4); return { d, disc: S.league.tier === 0 ? [0, 1, 0][i % 3] : (i + Math.floor(i / 3)) % 3, fin: S.league.tier > 0 && (d - 1) % D.SEASON_DAYS === D.SEASON_DAYS - 1 }; } // az évszak utolsó napja: évadzáró
export const canShowTier = S => S.league.tier === 0 || S.b.truck > 0;
export const entries = S => Math.max(1, S.b.truck);
function weather(S, day = S.day) {
  const s = Math.floor((day - 1) / D.SEASON_DAYS) % 4, r = R(), kw = SZ.klimWx(S, day); if (day < 3) return 'sun'; if (kw) return kw;
  return [r < .6 ? 'sun' : r < .8 ? 'cloud' : 'rain', r < .66 ? 'sun' : r < .8 ? 'cloud' : r < .9 ? 'rain' : 'heat', r < .42 ? 'sun' : r < .7 ? 'cloud' : 'rain', r < .35 ? 'sun' : r < .65 ? 'cloud' : 'snow'][s];
}
export const WX = { sun: 'Napos', cloud: 'Felhős', rain: 'Esős', heat: 'Kánikula', snow: 'Havazik' };
export const conc = S => Math.max(1, 1 + S.staff.instr - (E9.campOn(S) ? 1 : 0)); // a tábor egy oktatót leköt
function makeGuests(S) {
  const kinds = Object.entries(D.LESSON).filter(([k, l]) => !l.ter && S.b[l.b] >= (l.lv || 1) && S.rep >= l.rep && (!l.w || F.sadHave(S, 'western') > 0)).map(e => e[0]);
  const wk = S.day % 7 >= 5 || S.day % 7 === 0 ? 1.25 : 1, bad = (S.wx === 'rain' || S.wx === 'snow') && !S.b.hall ? .62 : 1;
  const dem = [1.2, 1, .78][[.8, 1, 1.25].indexOf(S.price)] ?? 1;
  let n = Math.round((3 + S.rep / 85 + S.beauty / 45 + S.b.club * .8 + (S.b.round - 1) + S.b.inn * .5 + S.b.barn * 1.2 + S.b.big * 2.4 + S.b.western * .8) * wk * bad * dem * KA.kaX(S, 'vendeg') * (['rain', 'snow', 'heat'].includes(S.wx) ? KA.kaX(S, 'ido') : 1) + S.boost + KO.faluGuests(S) + rnd(-.4, .6)); S.boost = 0;
  if (S.day === 1) n = 2; n = Math.min(n, conc(S) * 9);
  const c = conc(S), at = {}, out = [];
  const free = (t, d) => { for (let x = t; x < t + d; x += D.SLOT) if ((at[x] || 0) >= c) return false; return true; };
  out.push(...NE.tanGuests(S, free, (t, d) => { for (let x = t; x < t + d; x += D.SLOT) at[x] = (at[x] || 0) + 1; }));
  for (let i = 0; i < n; i++) {
    const adv = S.rep / 1000, w = kinds.map(k => ({ futo: 1.5 - adv, ovi: 1.1 - adv * .7, okt: 1.6, dij: .4 + adv, ugro: .5 + adv, terep: .7 + adv * .5, west: .6 + S.b.western * .35 }[k]));
    let r = R() * w.reduce((a, b) => a + b, 0), ki = 0; while ((r -= w[ki]) > 0) ki++;
    const k = kinds[ki], L = D.LESSON[k], tries = []; for (let t = 450; t + L.d <= 1110; t += D.SLOT) if (free(t, L.d)) tries.push(t);
    if (!tries.length) continue; const t = S.day === 1 ? [540, 660][i] : pick(tries); for (let x = t; x < t + L.d; x += D.SLOT) at[x] = (at[x] || 0) + 1;
    const lv = k === 'futo' || k === 'ovi' ? 0 : clamp(Math.floor(rnd(0, 1.6) + adv * 4), k === 'okt' ? 0 : 1, 5);
    let wish = null; if (S.day > 2 && R() < .3) wish = k === 'ovi' ? pick(['poni', 'nyugodt']) : pick(['szurke', 'sotet', 'nagy', 'nyugodt', 'csinos', 'poni']);
    out.push({ id: S.nid++, n: k === 'ovi' ? pick(D.FIRST) + ' (' + irnd(3, 6) + ' éves)' : person(), k, t, lv, wish, h: null, s: 'wait', stars: 0, look: irnd(0, 9999), pay: Math.round(L.pay * (1 + lv * .16) * (.94 + R() * .14) * S.price * KO.faluPay(S) * (L.w ? KA.kaX(S, 'west') * (1 + .12 * (S.b.western - 1)) : 1) / 500) * 500 }); if (R() * 100 < KA.kaV(S, 'vip')) { const g = out[out.length - 1]; g.vp = 1; g.pay *= 2; }
  }
  return [...out, ...N.therGuests(S)].sort((a, b) => a.t - b.t);
}
// fw: a két következő nap időjárása, ezért a holnapi előrejelzés mindig igaz
export function startDay(S) {
  S.t = D.DAY_START; S.phase = 'day'; S.led = []; S.sum = null; S.rents = 0; SZ.rollKlim(S); S.wx = S.fw?.length ? S.fw.shift() : weather(S); S.fw ||= []; while (S.fw.length < 2) S.fw.push(weather(S, S.day + S.fw.length + 1)); S.ev = null; S.st.days = S.day; S.gains = {};
  SZ.klimMorning(S); SZ.hayMorning(S);
  for (const h of S.horses) { h.care = 0; h.treat = 0; h.prac = 0; h.tour = 0; h.busy = null; h.td = 0; h.shown = 0; h.dr = 0; }
  S.guests = makeGuests(S);
  if (on(S, 'coach')) coachPlans(S); F.coopMorning(S); Q.hotelMorning(S); FE.feedMorning(S); SZ.szerMorning(S); NE.nevReg(S); UD.udvMorning(S); KO.kerMorning(S);
  if (on(S, 'boss')) { autoAssign(S); const n = F.hayNeed(S); if (S.hay < n * 4) buyHay(S, Math.min(SZ.hayFree(S), n * 8), true); } N.morning8(S); E9.morning9(S);
  if (S.day > 2 && R() < .3) { const pool = D.EVENTS.map((e, i) => i).filter(i => !S.seen.includes(i) && D.EVENTS[i][2](facade(S))); if (pool.length) { const i = pick(pool), of = D.EVENTS[i][4] || (() => true), ok = S.horses.filter(h => adult(h) && !h.sick && of(h)); S.ev = { i, h: (pick(ok.length ? ok : S.horses) || {}).id, t: irnd(400, 620) }; S.seen.push(i); if (S.seen.length > 7) S.seen.shift(); } }
}
export function answerEvent(S, c) { const e = D.EVENTS[S.ev.i]; e[3][c][2](facade(S)); fix(S); S.ev = null; }

/* ---------- vendég és ló párosítása ---------- */
export function suits(S, g, h) {
  const L = D.LESSON[g.k], why = []; let q = 58; const add = (n, x) => { q += n; if (Math.abs(n) >= 5) why.push([n, x]); };
  const cm = N.calmE(h), tn = N.ten(h); if (tn > 45) add((45 - tn) * .3, 'Feszült, rég nem mozgott'); if (h.term && (g.lv < 2 || L.ter)) add(NE.termS(h), 'Természete: ' + NE.termT(h).n.toLowerCase()); if (g.tan) { const t = S.tan.find(x => x.id === g.tan); if (t && NE.tanKedv(t) === h.id) add(12, 'A kedvence'); }
  if (L.ter) N.therSuit(S, h, add); else if (g.k === 'futo' || g.k === 'ovi') add((cm - 60) * (g.k === 'ovi' ? .8 : .6), cm >= 60 ? 'Nyugodt' : 'Ideges a kezdőknek');
  else { const need = 14 + g.lv * 13, d = (L.w ? WE.wesV(h) : h.v[L.a]) - need, nm = L.w ? 'Western' : D.ATTR[L.a]; add(clamp(d * .9, -45, 26), d >= 0 ? nm + ' megvan' : nm + ' kevés'); if (L.w && WE.isWest(h)) add(7, 'Igazi western fajta'); if (g.lv < 2) add((cm - 55) * .4, cm >= 55 ? 'Nyugodt' : 'Ideges'); }
  if (g.k === 'ovi') add(size(h) < .9 ? 14 : -10, size(h) < .9 ? 'Pont jó méret' : 'Nagy a kicsiknek');
  if (h.clean < 55) add((h.clean - 55) * .5, 'Koszos'); else if (h.clean > 85) add(5, 'Ragyog');
  if (h.mood < 50) add((h.mood - 50) * .5, 'Rosszkedvű'); if (h.mood > 85) add(6, 'Jókedvű');
  if (h.hp < 60) add((h.hp - 60) * .5, 'Gyenge kondíció');
  if (enLeft(S, h, g) < 15) add(-22, 'Fáradt lesz'); 
  if (S.b.tack) add([0, 3, 6, 8, 10][S.b.tack], 'Ápolt szerszám'); const sf = F.sadFit(S, h, F.sadLikely(S, h, g.k), g.k); if (sf.x) add(sf.p, sf.x); const pe = F.padE(h); if (pe === 'sat' || pe === 'all') add(pe === 'sat' ? 3 : 2, 'Szép alátét'); if (pe === 'kid' && (g.k === 'ovi' || g.k === 'futo')) add(4, 'Pöttyös alátét'); if (Q.ownSad(S)) add(5, 'Saját nyerge van'); const f = S.b[L.b]; if (f > (L.lv || 1)) add(4 * (lvE(f) - (L.lv || 1)), 'Szép pálya'); if (skill(S, 'boss') > 1) add(3 * (skill(S, 'boss') - 1), 'Figyelmes fogadás');
  const kc = KA.kaV(S, 'csillag'); if (kc) add(kc, 'Kedves munkatársak');
  if ((g.k === 'futo' || g.k === 'ovi' || L.ter) && h.jegy?.includes('kez')) add(8, 'Kezes');
  if (S.wx === 'rain' || S.wx === 'snow') { if (S.b.hall) add(5, 'Fedél alatt'); else add(-14, S.wx === 'rain' ? 'Bőrig áznak' : 'Hideg van'); }
  if (g.wish) { const ok = wishOk(g.wish, h); add(ok ? 16 : -10, ok ? 'Ilyet kért' : 'Nem ilyet kért'); }
  if (!L.ter) { if (S.price > 1) add(-6, 'Drága'); if (S.price < 1) add(6, 'Kedvező ár'); }
  if (S.beauty > 20) add(Math.min(10, S.beauty / 20), 'Szép tanya'); if (L.ter) q = Math.min(clamp(q), N.therMax(h));
  return { q: clamp(q), stars: clamp(Math.floor(q / 19) + 1, 1, 5), why: why.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])) };
}
export const wishOk = (w, h) => w === 'szurke' ? has(h.g, 'G') : w === 'sotet' ? /fekete/.test(coatOf(h)) : w === 'poni' ? size(h) < .9 : w === 'nagy' ? size(h) >= 1.01 : w === 'nyugodt' ? h.calm >= 75 : h.clean >= 80;
export const enUse = (S, h) => S.guests.filter(g => g.h === h.id && g.s === 'wait').reduce((a, g) => a + lessonEn(S, g.k, h), 0);
export const enLeft = (S, h, g) => h.en - S.guests.filter(x => x !== g && x.h === h.id && x.s === 'wait').reduce((a, x) => a + lessonEn(S, x.k, h), 0) - (g ? lessonEn(S, g.k, h) : 0);
export function canWork(S, h) { return adult(h) && h.own && !h.bel && !h.mh && !h.sick && !(h.preg && h.preg.due - S.day < 5) && !retired(h); }
// ütközés másik vendéggel, vagy ha a ló épp edz, tábort visz, kocsit húz, és nem ér vissza (a hajnali munka 474-ig csak látvány)
export function clash(S, h, g) { const L = D.LESSON[g.k], b = h.busy; return !!b && b.g == null && b.till > Math.max(474, g.t) || S.guests.some(x => x !== g && x.h === h.id && (x.s === 'wait' || x.s === 'run') && x.t < g.t + L.d && g.t < x.t + D.LESSON[x.k].d); }
export function why(S, h, g) { return !adult(h) ? 'Csikó' : !h.own ? 'Bérló' : h.mh ? 'Még erősödik' : h.bel ? 'Még nincs belovagolva' : retired(h) ? 'Nyugdíjas' : h.sick ? 'Beteg' : h.preg && h.preg.due - S.day < 5 ? 'Hamarosan ellik' : h.shown ? 'Versenyen volt' : clash(S, h, g) ? 'Ütközik' : enLeft(S, h, g) < 0 ? 'Túl fáradt' : ''; }
// miért nem tudja megtartani a már kiosztott órát; ilyenkor a vendég ló nélkül maradna
export const noGo = (S, g, h) => h.shown ? 'Versenyen volt' : h.sick ? 'Beteg' : h.en < lessonEn(S, g.k, h) * .6 ? 'Túl fáradt' : '';
export function assign(S, g, h) { if (g.s !== 'wait') return false; if (!h) { g.h = null; return true; } if (why(S, h, g)) return false; if (!g.h) S.st.assigned++; g.h = h.id; return true; }
// L: csak ezeknek a vendégeknek keres lovat; nélküle mindenkinek, akinek nincs
export function autoAssign(S, L = S.guests) {
  for (const g of L) if (g.s === 'wait' && g.h) { const h = S.horses.find(x => x.id === g.h); if (!h || noGo(S, g, h)) g.h = null; }
  const open = L.filter(g => g.s === 'wait' && !g.h).sort((a, b) => b.pay - a.pay);
  for (const g of open) { let best = null, bs = 19; for (const h of S.horses) if (canWork(S, h) && !why(S, h, g)) { const q = suits(S, g, h).q + enLeft(S, h, g) * .12; if (q > bs) { bs = q; best = h; } } if (best) assign(S, g, best); }
}

/* ---------- ápolás, edzés ---------- */
// a feszült ló nem áll meg: fid jelzi, hogy most csak félig sikerült
export function care(S, h, by) { if (h.care && !by) return false; h.care = 1; const f = N.fidget(h); h.fid = f ? 1 : 0; h.clean = clamp(h.clean + (by ? 55 : 60) * (f ? .5 : 1)); h.mood = clamp(h.mood + (by ? 6 : 12) * (f ? .3 : 1)); h.hp = clamp(h.hp + 3); if (by && !h.out) h.bed = clamp((h.bed ?? 60) + 75); if (!by) { S.st.care++; NE.kotod(S, h, 2); if (S.st.care === 1 || !h.cb) { h.cb = 1; NE.em(S, h, 'sziv', 'Először én ápoltam le.'); } TI.titokBrush(S, h); emit('care', h); } return true; }
export function treat(S, h) { if (h.treat) return false; h.treat = 1; S.st.treats++; h.mood = clamp(h.mood + 9); NE.kotod(S, h, 1.5); h.fal = UD.falat(S, h); emit('treat', h); return true; }
export const healCost = S => Math.round((S.b.vet ? 35e3 : 70e3) * (S.staff.med ? .5 : 1) * KA.kaM(S, 'egeszseg') / 500) * 500;
export function heal(S, h) { if (!h.own) return F.tellOwner(S, h); const c = healCost(S); if (S.money < c) return false; pay(S, -c, 'Állatorvos'); h.sick = S.b.vet > 1 ? 0 : 1; h.hp = clamp(h.hp + 30); if (!h.sick) note(S, h.n + ' meggyógyult.'); return true; }
export function gain(S, h, a, mult = 1, r = null) {
  const lv = [S.b.jump, S.b.sand, S.b.trail][a], room = Math.max(0, 1 - h.v[a] / h.p[a]);
  let g = (1.1 + lvE(lv) * .45 + Math.min(4, S.staff.instr) * .12 + Math.max(0, skill(S, 'instr') - 1) * .16 + (S.b.hall ? .25 : 0)) * (1 + skill(S, 'coach') * .06) * Math.pow(room, .55) * (.6 + h.mood / 250) * N.tenGain(h) * FE.feedGain(h) * (h.age > 17 ? .5 : h.age < 6 ? 1.2 : 1) * KA.kaX(S, 'edzes') * NE.termG(h) * UD.bundaG(S, h) * mult; if (!Number.isFinite(g)) g = 0;
  if (r) { g *= .85 + r.v[a] / 220; const b = h.bond[r.id] || 0; h.bond[r.id] = clamp(b + (r.tr === 'turelmes' ? 4.2 : 2.8) * KA.kaX(S, 'barat') * mult * (1 - b / 130)); r.v[a] = Math.min(100, r.v[a] + .75 * (1 + S.b.academy * .16) * r.tal * (r.tr === 'szorgos' ? 1.35 : 1) * (1 - r.v[a] / 112) * mult); r.idle = 0; r.mood = clamp(r.mood + 4); }
  h.v[a] = Math.min(h.p[a], h.v[a] + g); h.trained = 1; (S.gains ||= {})[h.id] = ((S.gains || {})[h.id] || 0) + g; return g;
}
// edző: tervet ad a terv nélküli lovaknak, és ha egy képesség elérte a plafont, vált
export function coachPlans(S) {
  const can = [0, 1, 2].filter(a => canTrain(S, a)), nx = showOn(S, nextShow(S)).disc;
  for (const h of S.horses) if (h.age < 3 && !h.ep && S.b.foal) { const left = Object.keys(D.EDU).filter(k => !h.jegy.includes(k)); const best = h.p.indexOf(Math.max(...h.p)); h.ep = left.find(k => D.EDU[k].a === best) || left[0] || null; }
  if (!can.length) return; const load = {}; for (const h of S.horses) if (h.plan?.r) load[h.plan.r] = (load[h.plan.r] || 0) + 1;
  for (const h of S.horses) {
    if (!h.own || !adult(h) || h.bel || h.mh || retired(h) || (h.plan && !h.plan.c)) continue;
    if (h.plan && h.v[h.plan.a] < h.p[h.plan.a] - .5) { if (h.plan.r && S.riders.some(r => r.id === h.plan.r)) continue; }
    const a = can.map(x => [x, h.p[x] - h.v[x] + (h.p[x] === Math.max(...h.p) ? 14 : 0) + (x === nx ? 4 : 0)]).sort((x, y) => y[1] - x[1])[0][0], r = [...S.riders].sort((x, y) => (load[x.id] || 0) * 12 - (h.bond[x.id] || 0) - ((load[y.id] || 0) * 12 - (h.bond[y.id] || 0)))[0];
    h.plan = { a, r: r?.id ?? null, c: 1 }; if (r) load[r.id] = (load[r.id] || 0) + 1;
  }
}
// a nyereg és az alátét hatása az edzésre
export const gearGain = (S, h, a, u = F.sadLikely(S, h, a)) => (u?.sad ? F.sadFit(S, h, u, a).g : 1) * (Q.ownSad(S) ? 1.04 : 1) * (F.padE(h) === a ? 1.06 : 1);
export const canTrain = (S, a) => [S.b.jump, S.b.sand, S.b.trail][a] > 0;
export const PLACE = ['jump', 'sand', 'trail'];
const trainMax = S => 1 + S.staff.instr + (S.b.hall ? 1 : 0) + (S.staff.coach ? 1 : 0), trainReady = (S, h, T) => h.plan && !h.td && !h.busy && canTrain(S, h.plan.a) && F.trainable(S, h) && !h.shown && !S.guests.some(g => g.h === h.id && g.s === 'wait' && g.t < T + 60) && enLeft(S, h) >= 28;
// a soron következő edzések lovai: ők már előre kimennek a pályára
export const trainNext = S => S.phase !== 'day' || S.t < 400 || S.t >= 1100 ? [] : S.horses.filter(h => trainReady(S, h, S.t)).slice(0, trainMax(S)).map(h => h.id);

/* ---------- az idő múlása ---------- */
// egy óra lezárása; h hiányozhat, ha a ló közben új gazdához került: a vendég akkor is fizet
export function endLesson(S, g, h) {
  const L = D.LESSON[g.k]; let st = h ? suits(S, g, h).stars : 3; if (R() < .12) st = clamp(st + (R() < .5 ? -1 : 1), 1, 5);
  g.s = 'done'; g.stars = st; const p = Math.round(g.pay * (.55 + st * .11) * (S.day <= S.dbl ? 2 : 1) * (KA.kaX(S, 'penz') + (st === 5 ? KA.kaV(S, 'borra') / 100 : 0)) / 500) * 500; g.got = p; if (L.w) S.st.west++; pay(S, p, L.ter ? 'Lóterápia' : 'Vendégek'); addRep(S, [0, -4, -2, .8, 1.8, 3.2][st] * (L.ter && st > 2 ? 2.6 : 1)); S.st.lessons++; if (g.k === 'ovi' || g.k === 'futo') S.st.kids++; if (st === 5) S.st.five++;
  if (h) { const en = lessonEn(S, g.k, h); if (h.busy?.g === g.id) h.busy = null; h.en = clamp(h.en - en); h.clean = clamp(h.clean - 11); h.mood = clamp(h.mood - 2); N.moved(S, h, L.ter ? 12 : 18); if (L.ter) N.therDone(S, g, h, st); if (h.v[L.a] < h.p[L.a]) h.v[L.a] = Math.min(h.p[L.a], h.v[L.a] + .18); if (L.w) WE.wesGain(S, h, .16); } if (g.tan) NE.tanDone(S, g, h, st); emit('done', { g, h, p, st });
}
export function tick(S, dt) {
  if (S.phase !== 'day') return;
  const t0 = S.t; S.t = Math.min(D.DAY_END, S.t + dt); const T = S.t;
  if (t0 < 420 && T >= 420) { let n = groomCap(S); for (const h of [...S.horses].sort((a, b) => a.clean - b.clean)) if (n-- > 0) care(S, h, true); if (on(S, 'med')) for (const h of S.horses) if (h.sick > 1 && !h.told) heal(S, h); if (groomCap(S)) emit('groomed'); }
  if (S.ev && !S.ev.on && T >= S.ev.t) { if (D.EVENTS[S.ev.i][2](facade(S))) { S.ev.on = 1; emit('event', S.ev); } else S.ev = null; } // reggel óta változhatott a helyzet, például megtelt a nyeregtartó
  // előbb minden lezárul, ami letelt, és csak utána indul új: így a percre egymás után jövő edzés és óra nem írja felül egymást
  for (const g of S.guests) if (g.s === 'run' && T >= g.t + D.LESSON[g.k].d) endLesson(S, g, S.horses.find(x => x.id === g.h));
  for (const h of S.horses) if (h.busy?.tr && T >= h.busy.till) { const r = S.riders.find(x => x.id === h.plan?.r); const a = h.plan ? h.plan.a : 0; gain(S, h, a, gearGain(S, h, a, h.busy), r); N.moved(S, h, 22); h.busy = null; h.en = clamp(h.en - trainEn(S)); h.clean = clamp(h.clean - 10); S.st.trained++; emit('trained', h); }
  for (const g of S.guests) {
    const L = D.LESSON[g.k], h = S.horses.find(x => x.id === g.h);
    if (g.s === 'wait' && T >= g.t) {
      if (!h || noGo(S, g, h)) { g.s = 'miss'; g.stars = 0; addRep(S, -3); note(S, g.n + ' ló nélkül maradt, csalódottan ment haza.', 'bad'); emit('miss', g); }
      else { g.s = 'run'; h.busy = { at: L.at, till: g.t + L.d, g: g.id, ...F.takeSad(S, h, g.k) }; emit('start', g); }
    }
  }
  if (T >= 480 && T < 1110 && Math.floor(T / 15) !== Math.floor(t0 / 15)) {
    let run = S.horses.filter(h => h.busy?.tr).length; const max = trainMax(S);
    for (const h of S.horses) if (run < max && trainReady(S, h, T)) {
      const r = S.riders.find(x => x.id === h.plan.r) || null; if (r && S.horses.some(o => o.busy?.r === r.id)) continue; h.busy = { at: PLACE[h.plan.a], till: T + 60, tr: 1, r: r?.id, ...F.takeSad(S, h, h.plan.a) }; h.td = 1; run++; emit('train', h);
    }
  }
  Q.dayTick(S, t0, T); N.dayTick8(S, t0, T); E9.campTick(S, t0, T); UD.viharTick(S, t0, T); if (t0 < 1020 && T >= 1020 && on(S, 'mgr')) autoShow(S);
  goals(S);
  if (T >= D.DAY_END) endDay(S);
}
export function goalInfo(S) { const g = D.GOALS[S.goal]; if (!g) return null; return { ch: g[0], x: g[1], cur: Math.min(g[3], Math.floor(g[2](S))), max: g[3], rew: g[4], tip: g[5] }; }
export function goals(S) { let g; while ((g = D.GOALS[S.goal]) && g[2](S) >= g[3]) { S.goal++; pay(S, g[4], 'Célok'); addGems(S, 2); addRep(S, 5); note(S, 'Cél teljesítve: ' + g[1], 'good'); emit('goal', g); if (D.GOALS[S.goal]?.[0] !== g[0]) KA.addChest(S, KA.chapChest(g[0])); } F.tracks(S); TI.titokTick(S); }

export function endDay(S) {
  S.phase = 'eve'; const n = S.horses.length, notes = [], season = seasonOf(S);
  for (const g of S.guests) if (g.s === 'wait') { g.s = 'miss'; addRep(S, -3); }
  // széna
  const hungry = SZ.eatNight(S, notes); FE.feedNight(S, notes);
  // bértartás
  let bi = 0; for (const h of S.horses) if (!h.own && !h.job) { bi += h.fee; h.sat = clamp(h.sat + (h.clean > (h.rb ? 25 : 50) ? 3 : -8) + (h.mood > 55 ? 3 : -7) + (h.rb ? S.b.rideg * 2 >= h.want ? 2 : -4 : S.b.stable + S.b.paddock >= h.want + 1 ? 2 : -5) + (h.sick ? h.told ? 2 : -12 : 0)); if (h.sick && !h.told) notes.push(['bad', h.owner + ' haragszik, mert nem szóltál neki, hogy beteg a lova: ' + h.n + '.']); }
  if (bi) pay(S, bi * KA.kaX(S, 'klub'), 'Bértartás');
  for (const h of S.horses.filter(h => !h.own && !h.job && h.sat < 15)) { F.leave(S, h); addRep(S, -15); notes.push(['bad', h.owner + ' elvitte ' + h.n + ' nevű lovát, mert elégedetlen volt.']); }
  if (S.riders.length) pay(S, S.riders.reduce((a, r) => a + r.fee, 0) * KA.kaX(S, 'klub'), 'Tagdíj');
  const setp = UD.setBev(S); if (setp) pay(S, setp, 'Ménesi sétány'); if (S.b.inn) pay(S, S.b.inn * (14000 + S.rep * 48) * KA.kaX(S, 'szallo'), 'Vendégház');
  if (S.b.club) pay(S, S.b.club * (6000 + S.rep * 22 + S.guests.filter(g => g.s === 'done').length * 1200), 'Büfé');
  if (wages(S)) pay(S, -wages(S), 'Bérek'); pay(S, -upkeep(S), 'Fenntartás'); Q.nightInc(S, notes); E9.aucNight(S, notes); E9.campNight(S, notes); E9.fesNight(S, notes); KO.faluNight(S, notes); KA.kaNight(S, notes); const grant = F.nightBefore(S, notes);
  // lovasok
  for (const r of S.riders) { r.idle++; if (r.idle > 4) r.mood = clamp(r.mood - 7); }
  for (const r of S.riders.filter(r => r.mood < 12)) { dropRider(S, r); notes.push(['bad', r.n + ' kilépett, mert alig lovagolhatott.']); }
  // éjszaka
  const c = nightCtx(S, season, hungry, notes); S.day++; S.rep = Math.max(20, S.rep * .992);
  for (const h of [...S.horses]) nightOne(S, h, c);
  NE.nevNight(S, notes); UD.udvNight(S, notes, S.wx === 'rain');
  nightEnd(S, notes, grant);
}
const nightCtx = (S, season, hungry, notes) => ({ season, hungry, notes, winter: season === 3, wEnd: season === 3 && seasonOf({ day: S.day + 1 }) !== 3, hq: ((S.hq ?? .6) - .6) * 10, feed: (S.coop?.lv > 3 ? 5 : 0) + KA.kaV(S, 'ejjel'), well: KA.kaM(S, 'egeszseg'), sol: S.b.solar ? new Set(N.solarSet(S).map(h => h.id)) : null });
function nightOne(S, h, c) {
  const { season, hungry, notes, winter, wEnd, hq, feed, well, sol } = c;
  const fed = !hungry.has(h.id), o = h.out ? F.outNight(S, h, season, fed) : null; if (fed) h.en = clamp(h.en + (h.sz ? SZ.szEn(h) : hq) + feed);
  if (o) { h.en = clamp(h.en + o.en); h.clean = clamp(h.clean + o.clean); h.mood = clamp(h.mood + o.mood); h.hp = clamp(h.hp + o.hp); if (winter) h.wd = (h.wd || 0) + 1; if (h.age < 3) { h.tough = (h.tough || 0) + 1; if (h.tough % 4 === 0 && h.tough < 17) h.p[2] = Math.min(99, h.p[2] + 1); } if (wEnd) { if (h.wd > 8) S.st.winter++; h.wd = 0; } }
  else {
    const bed = h.bed ?? 70; h.bed = clamp(bed - 24); h.wd = 0;
    h.en = clamp(h.en + (fed ? 34 : 10) + lvE(S.b.paddock) * 6 + lvE(S.b.stable) * 3 + (h.age > 18 ? -6 : 0) - (bed < 25 ? 6 : 0)); h.clean = clamp(h.clean - 14 - (S.wx === 'rain' ? 10 : 0) + S.b.tack * 2 - (bed < 35 ? 8 : 0));
    h.mood = clamp(h.mood + (fed ? 0 : -18) + (h.mood < 60 + Math.min(4, S.b.paddock) * 8 ? 6 : -2) - (h.clean < 30 ? 6 : 0) - (bed < 25 ? 4 : 0)); h.hp = clamp(h.hp + (h.en > 45 && fed ? 4 : -5) + (h.clean < 25 ? -6 : 0));
  }
  if (fed) FE.feedHorse(S, h); N.nightHorse(S, h, sol); UD.udvHorse(S, h); NE.nevHorse(S, h, fed); const baby = h.age < 3, a0 = h.age; h.age = +(h.age + (baby ? 1 / 6 : 1 / 12)).toFixed(3); if (baby) { teach(S, h, 1); if (S.b.foal > 1) h.v = h.v.map((x, i) => Math.min(h.p[i], x + .6 + S.b.foal * .1)); }
  if (baby && h.age >= 2.99) { h.age = 3; if (h.tough > 9) S.st.wild++; if (h.home) S.st.grown++; NE.felno(S, h, notes); }
  if (a0 < 26 && h.age >= 26) notes.push(['', h.n + ' nyugdíjba ment. A karámban boldogan éldegél tovább.']);
  if (h.sick) { h.sick--; if (!h.sick) { h.told = 0; notes.push(['good', h.n + ' meggyógyult.']); } }
  else if (R() < (.006 + (h.hp < 45 ? .05 : 0) + (o ? o.ill : winter ? .006 : 0) + UD.bundaIll(S, h) - Math.min(2, S.b.vet) * .003 - Math.max(0, skill(S, 'med') - 1) * .003) * well) { h.sick = 4; h.told = 0; h.hp = clamp(h.hp - 15); notes.push(['bad', h.own ? h.n + ' köhög. Hívj hozzá állatorvost.' : h.n + ' köhög. Szólj a gazdájának: ' + h.owner + '.']); }
  nightFoal(S, h, notes);
}
function nightFoal(S, h, notes) {
  if (!h.preg || S.day < h.preg.due) return;
  const f = birth(S, h); if (F.room(S)) { if (h.out && F.outN(S) < F.outCap(S)) f.out = 1; else F.settle(S, f); S.horses.push(f); S.st.foals++; notes.push(['good', 'Megszületett ' + f.n + '! ' + cap(coatOf(f, 5)) + ' ' + (f.sex === 'k' ? 'kancacsikó' : 'méncsikó') + '.']); S.born = [S.born || []].flat().concat(f.id); } else { const p = Math.round(value(f) * .8 / 1e3) * 1e3; pay(S, p, 'Csikó'); S.st.foals++; notes.push(['', 'Csikó született, de nem volt neki hely, ezért jó helyre eladtad: ' + ft(p) + '.']); } h.preg = null;
}
function nightEnd(S, notes, grant) {
  F.nightAfter(S, notes); N.nightNote(S, notes);
  if (S.money < 0) { S.debt = (S.debt || 0) + 1; if (S.debt >= 5) { S.debt = 0; const c = 300e3; S.money += c; addRep(S, -40); notes.push(['bad', 'A falu összefogott, és ' + ft(c) + ' gyorssegélyt adott. A hírneved megsínylette.']); } else notes.push(['bad', 'Mínuszban vagy. Adj el egy lovat, vagy bocsáss el valakit.']); } else S.debt = 0;
  S.st.closed++; const dbl = S.day - 1 <= S.dbl ? .5 : 1, inc = S.led.reduce((a, e) => a + (e[0] === 'Vendégek' ? e[1] * dbl : ['Bértartás', 'Tagdíj', 'Büfé', 'Vendégház', 'Szövetkezet', 'Szálló', 'Kocsikázás', 'Lovastúra', 'Nyeregkölcsönző', 'Lóterápia', 'Malom', 'Iskola', 'Ménesi sétány', 'Tojás', 'Falusi piac'].includes(e[0]) ? e[1] : 0), 0); S.ema = S.ema * .82 + inc * .18;
  const net = S.led.reduce((a, e) => a + (['Építkezés', 'Lóvásár', 'Díszek', 'Képzés', 'Távollét', 'Ajándék', 'Pénzváltás', 'Csomag', 'Földvétel', 'Alapítás', 'Felszerelés', 'Támogatás', 'Rendezvény', 'Falufejlesztés', 'Pista bácsi', 'Ládák', 'Fogadás'].includes(e[0]) ? 0 : e[1]), 0); S.hist.push(Math.round(net)); if (S.hist.length > 24) S.hist.shift();
  S.sum = { grant, day: S.day - 1, led: S.led.map(e => [...e]), notes, g: S.guests.map(g => ({ n: g.n, k: g.k, st: g.stars, s: g.s })), gains: S.horses.filter(h => S.gains?.[h.id] > .3).map(h => [h.n, +S.gains[h.id].toFixed(1)]) };
  for (const x of notes) S.log.unshift({ d: S.day - 1, x: x[1], k: x[0] }); fix(S); refresh(S); goals(S); emit('eve', S.sum);
}
/* Ha egy hiba félbeszakítja az esti zárást, a nap 'eve' állapotban marad összegzés nélkül, és onnan a játék nem tudna továbblépni.
   Ez onnan folytatja, ahol abbamaradt: akinek már megvolt az éjszakája, azt nem viszi végig még egyszer. Betöltéskor és a játékhurokból is hívjuk. */
export function mendNight(S) {
  if (S.phase !== 'eve' || S.sum) return false; hush = true; const notes = [], go = f => { try { return f(); } catch (e) { console.error(e); } }, mid = S.day > S.st.days; let L = [...S.horses];
  const c = nightCtx({ ...S, day: S.day - (mid ? 1 : 0) }, seasonOf({ day: S.day - (mid ? 1 : 0) }), new Set(), notes); if (!mid) { S.day++; S.rep = Math.max(20, S.rep * .992); }
  else { // ellés közben szakadt meg: a félig bejegyzett csikó lapja törlődik, az ellés megismétlődik, a sorban utána jövő lovaké pedig lefut
    const i = L.findIndex(h => h.preg && S.day >= h.preg.due), e = S.tn[0]; if (i > -1) { if (e?.k === 'szul' && e.d === S.day && !S.horses.some(h => h.id === e.id)) { delete S.reg[e.id]; S.tn.shift(); } go(() => nightFoal(S, L[i], notes)); } L = i < 0 ? [] : L.slice(i + 1);
  }
  for (const h of L) go(() => nightOne(S, h, c)); go(() => nightEnd(S, notes, null)); S.sum ||= { grant: null, day: S.day - 1, led: S.led.map(e => [...e]), notes, g: [], gains: [] }; hush = false; return true;
}
export const cap = s => s[0].toUpperCase() + s.slice(1);
function birth(S, m) {
  const f = m.preg.sire, { b, g } = foalGenes(m, f), kin = m.preg.kin ? 8 : 0, bonus = foalBonus(S, kin) + FE.feedFoal(m) + (m.star ? 4 : 0) + (f.star ? 4 : 0);
  const h = makeHorse(S, { b, age: 0, sex: R() < .5 ? 'k' : 'm', g, mk: foalMarks(b, m, f, g), p: m.p.map((x, i) => Math.round(clamp((x + f.p[i]) / 2 + 2.5 + bonus + gauss() * 9, 20, 99))), v: [3, 3, 3], calm: Math.round(clamp((m.calm + f.calm) / 2 - kin + gauss() * 12, 5, 99)), clean: 90 });
  h.home = 1; h.par = [m.n, f.n]; h.gen = 1 + Math.max(m.gen || 0, f.gen || 0); h.pid = [m.id, f.id]; K.born(S, h, m, f); S.br += clamp((avgP(h) - 55) / 5, 0, 8); return h;
}
export const foalBonus = (S, kin = 0) => [0, 0, 3, 4, 5][S.b.foal] + (S.b.vet ? 1 : 0) + rank(S) + KA.kaV(S, 'csiko') - kin;
export const kin = (a, b) => { const p = a.pid || [], q = b.pid || []; return a.id === b.id || p.includes(b.id) || q.includes(a.id) || p.some(x => x != null && q.includes(x)); };
/* csikónevelés */
export const eduRate = S => 5 + S.b.foal * .5 + S.b.academy * .9;
export function teach(S, h, d) {
  if (!h.ep || !S.b.foal || h.jegy.includes(h.ep)) return; const E = D.EDU[h.ep], v = h.edu[h.ep] = Math.min(D.EDU_NEED, (h.edu[h.ep] || 0) + eduRate(S) * d); if (v < D.EDU_NEED) return;
  h.jegy.push(h.ep); h.ep = null; S.st.edu++; S.br += 2; if (E.a < 0) h.calm = Math.min(99, h.calm + 14); else { h.p[E.a] = Math.min(99, h.p[E.a] + 6); h.v[E.a] = Math.min(h.p[E.a], h.v[E.a] + 10); }
  K.graded(S, h, E.j); note(S, h.n + ' megkapta a nevelési jegyét: ' + E.j + '.', 'good'); emit('jegy', { h, j: E.j });
}
export function breed(S, m, sire, fee = 0) { if (m.sex !== 'k' || !adult(m) || m.preg || !S.b.foal || m.age > 20) return false; if (S.money < fee) return false; if (fee) pay(S, -fee, 'Fedeztetés'); m.preg = { due: S.day + 8, sire: { n: sire.n, b: sire.b, g: sire.g, p: sire.p, calm: sire.calm, gen: sire.gen || 0, id: sire.id, pid: sire.pid || null, star: sire.star || 0, ...K.sireRec(sire) }, kin: kin(m, sire) ? 1 : 0 }; m.plan = null; note(S, m.n + ' vemhes, a csikó ' + E9.az(S.day + 8) + ' ' + (S.day + 8) + '. napon várható.', 'good'); return true; }

/* ---------- vásárlás, építés ---------- */
// Az építkezés valódi időben halad, akkor is, ha a játék zárva van. Amíg tart, az épület a régi szintjén működik tovább.
const nice = s => s < 20 ? Math.round(s) : s < 60 ? Math.round(s / 5) * 5 : s < 600 ? Math.round(s / 30) * 30 : s < 3600 ? Math.round(s / 60) * 60 : Math.round(s / 300) * 300;
export const buildSec = (k, l, S) => { const E = D.EPIT; return Math.max(3, nice(Math.min(E.max, E.base * Math.pow(D.BUILD[k].cost[l] / E.cost, E.pow)) * (S ? KA.kaM(S, 'epites') : 1))); };
export const dur = s => { s = Math.ceil(s); const m = Math.floor(s / 60), h = Math.floor(m / 60); return s < 60 ? s + ' mp' : m < 60 ? m + ' perc' + (s % 60 ? ' ' + s % 60 + ' mp' : '') : h + ' óra' + (m % 60 ? ' ' + m % 60 + ' perc' : ''); };
// visszaszámláló: 0:07, 4:32, 1:12:05
export const tick2 = s => { s = Math.ceil(s); const p = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600); return (h ? h + ':' + p(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + p(s % 60); };
export function buildLeft(S, k, now = Date.now()) { const e = S.epit[k]; if (!e) return 0; if (now < e.a) e.a = now; return Math.max(0, e.s - (now - e.a) / 1e3); } // ha közben visszaállították az órát, onnan számoljuk újra
export const buildAt = (S, k, now) => S.epit[k] ? 1 - buildLeft(S, k, now) / S.epit[k].s : 0;
export const buildGems = (S, k, now) => Math.max(1, Math.ceil(D.EPIT.gem * Math.sqrt(buildLeft(S, k, now) / 60)));
export function build(S, k, now = Date.now()) { const l = S.b[k], c = D.BUILD[k].cost[l]; if (S.epit[k] || c == null || S.money < c || S.rep < D.BUILD[k].rep[l]) return false; pay(S, -c, 'Építkezés'); S.epit[k] = { a: now, s: buildSec(k, l, S) }; note(S, D.BUILD[k].n + ': elkezdődött a munka'); return true; }
export function built(S, k) { if (!S.epit[k]) return false; delete S.epit[k]; const l = S.b[k], was = k === 'stable' ? F.wingN(S, 0) : k === 'barn' ? F.wingN(S, 1) : 0; S.b[k]++; F.grown(S, k, was); if (k === 'hotel' && l === 0) { S.carr.homok = 1; Q.hotelMorning(S); } note(S, D.BUILD[k].n + ': ' + D.BUILD[k].d[l], 'good'); emit('build', k); goals(S); return true; }
export const buildDue = (S, now) => Object.keys(S.epit).filter(k => buildLeft(S, k, now) <= 0);
export function buildTick(S, now) { const L = buildDue(S, now); for (const k of L) built(S, k); return L; }
export function buildRush(S, k, now) { return !!S.epit[k] && spend(S, buildGems(S, k, now)) && built(S, k); }
export function buyHorse(S, h) { if (S.money < h.ask || !F.room(S)) return false; pay(S, -h.ask, 'Lóvásár'); S.market.splice(S.market.indexOf(h), 1); delete h.ask; F.settle(S, h); S.horses.push(h); h.ten = 12; K.put(S, h); note(S, h.n + ' megérkezett a tanyára.', 'good'); emit('horse', h); goals(S); return true; }
export const sellPrice = (h, S) => Math.round(value(h) * .82 * (S && h.home ? (1 + rank(S) * .08) * KA.kaX(S, 'kupec') : 1) * (S ? K.lineSell(S, h) : 1) / 1e3) * 1e3;
export const lastOwn = (S, h) => !S.horses.some(x => x.own && x !== h && !x.auc); // nélküle nem maradna saját ló (az árverésre beadott nem számít)
export function sellHorse(S, h) { if (!h.own || h.busy || h.mh || lastOwn(S, h)) return false; pay(S, sellPrice(h, S), 'Lóvásár'); F.leave(S, h); note(S, h.n + ' új gazdához került.'); return true; }
export const boardProblem = (S, h) => h.rb ? F.outN(S) < F.outCap(S) ? '' : 'Megtelt a ridegszállás' : F.inBox(S) < F.boxes(S) ? '' : 'Nincs szabad box';
export function takeBoarder(S, h) { if (boardProblem(S, h)) return false; S.board.splice(S.board.indexOf(h), 1); if (h.rb) h.out = 1; h.bed = 100; S.horses.push(h); S.st.boarded++; note(S, h.owner + ' nálad tartja a lovát: ' + h.n + '.', 'good'); goals(S); return true; }
export function dropBoarder(S, h) { F.leave(S, h); addRep(S, h.job ? -10 : -6); }
export function takeRider(S, r) { if (S.riders.filter(x => !x.tan).length >= riderCap(S)) return false; S.appl.splice(S.appl.indexOf(r), 1); S.riders.push(r); note(S, r.n + ' belépett a klubba.', 'good'); goals(S); return true; }
export function dropRider(S, r) { S.riders.splice(S.riders.indexOf(r), 1); S.horses.forEach(h => { if (h.plan?.r === r.id) h.plan.r = null; delete h.bond[r.id]; }); }
export function hire(S, k, d) { const n = S.staff[k] + d; if (n < 0 || n > D.STAFF[k].max || d > 0 && hireProblem(S, k)) return false; S.staff[k] = n; goals(S); return true; }
export function hireProblem(S, k) { const s = D.STAFF[k]; return s.rep && S.rep < s.rep ? (s.rep / 200).toFixed(1).replace('.', ',') + ' csillag kell' : s.need && !S.b[s.need] ? D.BUILD[s.need].n + ' kell' : ''; }
export function trainStaff(S, k) { const l = S.sl[k] || 1, c = D.TRAIN[l]; if (!S.staff[k] || c == null || S.money < c) return false; pay(S, -c, 'Képzés'); S.sl[k] = l + 1; note(S, D.STAFF[k].n + ': ' + (l + 1) + '. képzési szint.', 'good'); return true; }
export function buyHay(S, n, quiet) { n = Math.min(n, SZ.hayFree(S)); if (n <= 0 || S.money < n * S.hayPrice) return false; pay(S, -n * S.hayPrice, 'Széna'); S.hown = F.hayOwn(S); S.hay += n; if (!quiet) emit('hay', n); return true; }
export function placeDeco(S, k, x, z, r = 0) { const d = D.DECO[k]; if (d.g) { if (S.free[k] > 0) S.free[k]--; else if (!spend(S, d.g)) return false; } else { if (S.money < d.c) return false; pay(S, -d.c, 'Díszek'); } S.st.decos++; S.deco.push({ k, x, z, r }); calcBeauty(S); goals(S); emit('deco', k); return true; }
export function removeDeco(S, i) { const d = S.deco[i]; S.deco.splice(i, 1); if (D.DECO[d.k].g) S.free[d.k] = (S.free[d.k] || 0) + 1; else pay(S, D.DECO[d.k].c * .5, 'Díszek'); calcBeauty(S); }
export function calcBeauty(S) { const c = {}; S.beauty = Math.round(UD.setSzep(S) + UD.terSzep(S) + S.deco.reduce((a, d) => { c[d.k] = (c[d.k] || 0) + 1; return a + D.DECO[d.k].b * Math.pow(.88, c[d.k] - 1); }, 0)); }

/* ---------- verseny ---------- */
export const tierStr = (S, fin = showOn(S, nextShow(S)).fin) => D.TIERS[S.league.tier].str + (S.league.tier === LAST ? S.top * 1.5 : 0) + (fin ? 2.5 : 0);
export function pairPower(S, h, r, a) { const bond = h.bond[r?.id] || 0, form = (h.en + h.mood + h.hp) / 3; return h.v[a] * .62 + (r ? r.v[a] : 5) * .3 + bond * .12 + (form - 75) * .12 + (r && r.tr === 'bator' && a !== 1 ? 2 : 0) + (r && r.tr === 'preciz' && a === 1 ? 3 : 0) + (h.jegy?.some(k => D.EDU[k].a === a) ? 2.5 : 0) + S.b.smith * .8 - Math.max(0, N.ten(h) - 40) * .09 + F.showSad(S, a) + (F.padE(h) === a || F.padE(h) === 'all' ? 1 : 0) + (h.star ? 3 : 0) + FE.feedPow(h) + SZ.szPow(h) + KA.kaV(S, 'pont') + NE.termP(h) + NE.kedvP(S, h); }
export function showProblem(S, h) { return !canWork(S, h) ? why(S, h, { k: 'futo', t: 0 }) || 'Most nem indulhat' : h.shown ? 'Ma már versenyzett' : h.busy ? 'Épp dolgozik' : h.en < 40 ? 'Fáradt' : h.v.every(x => x < 12) ? 'Képzetlen' : ''; }
export function payFee(S) { pay(S, -D.TIERS[S.league.tier].fee, 'Nevezés'); }
export const baseTime = n => 34 + n * 5.2;
// eff: páros ereje a mezőnyhöz képest; visszaad: ugrásnál hiba+idő, díjlovaglásnál százalék
export function simRound(disc, eff, str, fences, base) {
  if (disc === 1) return { pct: +clamp(dressPct(eff, clamp(.7 + (eff - str) / 220 + gauss() * .09, .2, 1)), 30, 92).toFixed(2) };
  const p = clamp(.2 - (eff - str) / 120, .03, .7), n = disc === 2 ? fences + 5 : fences; let f = 0; for (let i = 0; i < n; i++) if (R() < p) f += R() < .12 ? 8 : 4;
  return { f, t: +((base || baseTime(n)) * (1.03 - (eff - str) / 500 + gauss() * .035) + f * .4).toFixed(2) };
}
export const dressPct = (eff, acc) => 24 + eff * .36 + acc * 28;
export function makeField(S, disc, base, n) { const T = D.TIERS[S.league.tier], fn = n ? n - (disc === 2 ? 5 : 0) : T.fences, str = tierStr(S), off = (S.day * 5) % D.RIVALS.length; return [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const [r, h] = D.RIVALS[(i + off) % D.RIVALS.length], e = str + 6 - i * 2 + gauss() * 5; return { r, h, ...simRound(disc, e, str, fn, base) }; }); }
// összevetés: a hibátlan ellenfelek rövidebb pályán, időre
export function jumpOff(S, field, base, s = tierStr(S)) { for (const f of field) if (f.f === 0) { const q = simRound(0, s + 3, s, 6, base); f.f2 = q.f; f.t2 = q.t; } return field; }
export const better = disc => disc === 1 ? (a, b) => b.pct - a.pct : (a, b) => a.f - b.f || (a.f2 ?? 99) - (b.f2 ?? 99) || (a.t2 ?? a.t) - (b.t2 ?? b.t);
export function finishShow(S, disc, h, r, res, field) {
  const T = D.TIERS[S.league.tier], tier = S.league.tier, fin = showOn(S, S.day).fin, me = { me: 1, r: r ? r.n : 'Te', h: h.n, ...res }, all = [...field, me].sort(better(disc)), pl = all.indexOf(me) + 1;
  const prize = Math.round([1, .6, .4, .25, .15][pl - 1] * T.prize * (fin ? 1.5 : 1) * KA.kaX(S, 'dij') || 0), pts = Math.round((D.PTS[pl - 1] || 0) * (fin ? 1.5 : 1));
  h.shown = 1; h.en = clamp(h.en - 38); h.clean = clamp(h.clean - 18); h.mood = clamp(h.mood + (pl <= 3 ? 10 : -2)); gain(S, h, disc, 1.6, r); N.moved(S, h, 30); if (pl <= 3) K.podium(S, h, pl, D.DISC[disc].n);
  S.st.shows++; if (prize) pay(S, prize, 'Versenydíj'); addRep(S, [16, 11, 8, 5, 4, 3, 2, 1, 1, 0][pl - 1] * (1 + Math.min(6, tier) * .55) * (F.padE(h) === 'rep' ? 1.15 : 1)); const ap = F.assocPts(S, F.showPts(S, pl, h.home)); S.league.pts += pts;
  if (pl <= 3) { S.st.podium++; if (h.home) S.st.homewin++; h.ros++; NE.em(S, h, 'cup', pl + '. hely: ' + D.DISC[disc].n.toLowerCase() + ', ' + T.n + '.'); if (r) r.ros++; S.ros.unshift({ pl, d: S.day, tier, disc, h: h.n, r: r ? r.n : '' }); } NE.kotod(S, h, r ? 1 : 4);
  if (h.home && pl <= 3) S.br += pl === 1 ? 2 : 1;
  if (pl === 1) { S.st.wins++; addGems(S, 2 + Math.floor(tier / 3)); if (tier >= 5) { S.st.gp++; S.gpw++; } if (tier === LAST) { S.st.world++; S.top++; if (h.home) S.st.worldhome++; } }
  let up = false; if (S.league.pts >= T.need && tier < LAST) { S.league = { tier: tier + 1, pts: 0 }; up = true; KA.addChest(S, 'arany'); note(S, 'Feljutottál: ' + D.TIERS[tier + 1].n + '!', 'good'); }
  note(S, h.n + ': ' + pl + '. hely, ' + D.DISC[disc].n + '.', pl <= 3 ? 'good' : ''); const chest = KA.podChest(KA.showPod(tier), pl); if (chest) KA.addChest(S, chest); goals(S); return { all, pl, prize, pts, up, fin, ap, chest };
}
// versenymenedzser: délután ötkor elindítja, akit te nem indítottál
export function autoShow(S) {
  const out = []; for (let i = 0; i < 6; i++) {
    if (nextShow(S) !== S.day || !canShowTier(S) || (S.ent?.d === S.day ? S.ent.n : 0) >= entries(S)) break; const o = showOn(S, S.day), T = D.TIERS[S.league.tier]; if (S.money < T.fee * 2) break;
    const c = S.horses.filter(h => !showProblem(S, h)).map(h => { const r = [...S.riders].sort((a, b) => pairPower(S, h, b, o.disc) - pairPower(S, h, a, o.disc))[0] || null; return { h, r, e: pairPower(S, h, r, o.disc) + 2 + skill(S, 'mgr') * 2 }; }).sort((a, b) => b.e - a.e)[0]; if (!c || !c.r || c.e < tierStr(S) - 16) break;
    payFee(S); S.ent = { d: S.day, n: (S.ent?.d === S.day ? S.ent.n : 0) + 1 }; S.guests.forEach(g => { if (g.h === c.h.id && g.s === 'wait') g.h = null; }); const R = finishShow(S, o.disc, c.h, c.r, simRound(o.disc, c.e, tierStr(S), T.fences), makeField(S, o.disc)); out.push([c.h.n, R.pl]); note(S, c.h.n + ' a menedzserrel: ' + R.pl + '. hely.', R.pl <= 3 ? 'good' : '');
  }
  if (out.length) { autoAssign(S); emit('autoshow', out); } return out;
}

/* ---------- arany patkó: a játékban szerzett a mentésben, a vásárolt a tárcában van ---------- */
export const wallet = { n: () => 0, take: () => {} };
export const gems = S => S.gem + wallet.n();
export function addGems(S, n) { S.gem += n; emit('gems', n); }
export function spend(S, g) { if (gems(S) < g) return false; const a = Math.min(S.gem, g); S.gem -= a; if (g > a) wallet.take(g - a); emit('gems', -g); return true; }
export const exchange = S => Math.round(Math.max(150e3, S.ema * .9) / 1e4) * 1e4;
export function gemProblem(S, k) { return k === 'csiko' && !S.horses.some(h => h.age < 3 || h.preg) ? 'Nincs csikó' : k === 'men' && !S.b.foal ? 'Csikólegelő kell' : k === 'energia' && S.horses.every(h => h.en > 85) ? 'Mind friss' : k === 'dupla' && S.dbl > S.day + 1 ? 'Már fut' : ''; }
export function useGem(S, k) {
  if (gemProblem(S, k) || !spend(S, D.GEMS[k].g)) return false;
  if (k === 'dupla') boost(S, 2); if (k === 'energia') S.horses.forEach(h => { h.en = clamp(h.en + 40); }); if (k === 'penz') pay(S, exchange(S), 'Pénzváltás');
  if (k === 'vasar') S.market = [0, 1, 2, 3, 4].map(() => { const h = makeHorse(S, { q: rnd(5, 11 + Math.min(6, S.league.tier) * 3), age: irnd(3, 8) }); h.ask = Math.round(value(h) * rnd(.85, 1.05) / 5e3) * 5e3; return h; });
  if (k === 'men') { const h = makeHorse(S, { sex: 'm', age: irnd(7, 13), q: rnd(16, 24) + Math.min(6, S.league.tier) * 2 + rank(S) * 2 }); h.fee = Math.round(60e3 + S.ema * .5); h.champ = 1; S.studs.unshift(h); if (S.studs.length > 5) S.studs.pop(); }
  if (k === 'csiko') for (const h of S.horses) { if (h.age < 3) { h.age = Math.min(2.98, h.age + 1); teach(S, h, 6); } if (h.preg) h.preg.due = Math.max(S.day + 1, h.preg.due - 6); }
  return true;
}
export function boost(S, d) { S.dbl = Math.max(S.day - 1, S.dbl) + d; }
export function buyCol(S, k) { const c = D.COLS.find(x => x[0] === k); if (!S.cols.includes(k)) { if (!spend(S, c[3])) return false; S.cols.push(k); } S.col = k; return true; }
export const colHex = S => (D.COLS.find(c => c[0] === S.col) || D.COLS[0])[2];

/* ---------- napi küldetések és látogatási ajándék (valódi naptári nap szerint) ---------- */
export const dayKey = (now = Date.now()) => { const d = new Date(now); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export function dailyRoll(S, now) {
  const k = dayKey(now); if (S.dq && S.dq.key >= k) return false; const l = S.rep < 200 ? 0 : S.rep < 550 ? 1 : 2, pool = Object.keys(D.QUESTS).filter(q => !D.QUESTS[q][3] || D.QUESTS[q][3](S)), list = [];
  while (list.length < 3 && pool.length) { const q = pool.splice(Math.floor(R() * pool.length), 1)[0], Q = D.QUESTS[q]; list.push({ q, n: Q[2][l], base: Q[1](S), g: 3 + l, ok: 0 }); } S.dq = { key: k, list, bonus: 0, visit: 0, vip: 0 }; S.ads = {}; return true;
}
export const questX = q => D.QUESTS[q.q][0].replace('{n}', q.n);
export const questAt = (S, q) => q.ok ? q.n : clamp(D.QUESTS[q.q][1](S) - q.base, 0, q.n);
export function claimQuest(S, i) { const q = S.dq?.list[i]; if (!q || q.ok || questAt(S, q) < q.n) return false; q.ok = 1; S.st.quests++; addGems(S, q.g); goals(S); return true; }
export function claimBonus(S) { if (!S.dq || S.dq.bonus || S.dq.list.some(q => !q.ok)) return false; S.dq.bonus = 1; addGems(S, 6); KA.addChest(S, 'ezust'); return true; }
export const visitGift = S => { const [k, n] = D.VISITS[S.visits % D.VISITS.length]; return { k, n: k === 'm' ? Math.round(Math.max(40e3, S.ema * 1.2) / 5e3) * 5e3 : n }; };
export function claimVisit(S) { if (!S.dq || S.dq.visit) return null; const g = visitGift(S); S.dq.visit = 1; S.visits++; if (g.k === 'g') addGems(S, g.n); if (g.k === 'm') pay(S, g.n, 'Ajándék'); if (g.k === 'hay') S.hay += Math.min(SZ.hayFree(S), g.n); if (g.k === 'en') S.horses.forEach(h => { h.en = clamp(h.en + g.n); }); return g; }
export const questReady = S => S.dq ? S.dq.list.filter(q => !q.ok && questAt(S, q) >= q.n).length + (S.dq.visit ? 0 : 1) + (!S.dq.bonus && S.dq.list.every(q => q.ok) ? 1 : 0) : 0;

/* ---------- kilovaglás: naponta öt elveszett patkó, természetes ugrások ---------- */
export function rideDay(S, now) { const k = dayKey(now); if (!S.ride || S.ride.key < k) S.ride = { ...S.ride, key: k, got: [0, 0, 0, 0, 0], all: 0 }; return S.ride; }
export const shoePay = S => Math.round(Math.max(12e3, S.ema * .12) / 1e3) * 1e3;
export function takeShoe(S, i) { const r = rideDay(S); if (r.got[i]) return null; r.got[i] = 1; S.st.shoes++; const m = shoePay(S); pay(S, m, 'Kilovaglás'); let g = 0; if (!r.all && r.got.every(Boolean)) { r.all = 1; g = 4; addGems(S, g); } return { m, g }; }
export const rideProblem = (S, h) => h.mh ? 'Még erősödik, türelem kell hozzá.' : h.bel ? 'Még nincs belovagolva.' : h.age < 4 ? 'Négyéves kor alatt még nem lovagolható.' : h.sick || h.hp < 40 ? 'Beteg, most pihennie kell.' : !h.own ? 'Csak a saját lovaiddal mehetsz ki.' : h.preg && h.preg.due - S.day < 5 ? 'Hamarosan ellik, most kíméljük.' : h.busy ? 'Most éppen dolgozik.' : h.tour ? 'Ma már volt kint.' : h.en < 25 ? 'Túl fáradt hozzá.' : '';
// hazaérkezés: a táv fáraszt, a szabadság jókedvre derít, az ugrások a terepképességet fejlesztik
export function rideHome(S, h, r, km, jumps, perf) { h.tour = 1; h.en = clamp(h.en - Math.min(30, 8 + km * 6)); h.mood = clamp(h.mood + 8 + Math.min(8, km * 3)); h.clean = clamp(h.clean - 14); N.moved(S, h, 34 + km * 10); S.st.tours++; NE.kotod(S, h, 4 + Math.min(4, km * 2)); NE.em(S, h, 'ut', km > (S.ride.best || 0) && km > .5 ? 'Új rekord: ' + km.toFixed(2).replace('.', ',') + ' km együtt a határban.' : 'Kilovagoltunk a határba.'); S.ride.best = Math.max(S.ride.best || 0, km); const g = jumps ? gain(S, h, 2, Math.min(1.8, .15 + jumps * .1 + perf * .08), r) : 0; if (r && !jumps) h.bond[r.id] = clamp((h.bond[r.id] || 0) + 1.5 * KA.kaX(S, 'barat')); goals(S); return g; }

/* ---------- távolléti bevétel ---------- */
export const offCap = (S, vip) => 4 + (S.staff.boss ? 2 : 0) + S.b.inn * 1.5 + S.b.hotel * .5 + (vip ? 4 : 0);
export const offRate = S => Math.round(Math.max(6000, S.ema * .22) * (1 + S.b.inn * .1) * KA.kaX(S, 'offline'));
export function offline(S, ms, vip) { const h = ms / 36e5, c = offCap(S, vip); if (!(h >= .25) || S.st.closed < 1) return null; return { h, cap: c, full: h >= c, m: Math.round(offRate(S) * Math.min(h, c) / 500) * 500 }; }

/* ---------- régi (1-es verziójú) mentések átvétele ---------- */
export function importV1(o) {
  const S = newGame(o.stableName); const C = { pej: ['EE', 'AA'], fekete: ['EE', 'nn'], 'szürke': ['EE', 'AA', 'G'], 'almásszürke': ['EE', 'nn', 'G'], 'fakó': ['EE', 'AA', 'C'], aranyderes: ['nn', 'AA', 'C'], tarka: ['EE', 'AA', 'T'], deres: ['EE', 'AA', 'R'], 'vörösderes': ['nn', 'AA', 'R'] };
  const BK = Object.fromEntries(Object.entries(D.BREEDS).map(([k, b]) => [b.n.toLowerCase(), k])); BK['arab telivér'] = 'shagya'; BK['andalúz'] = 'andaluz'; BK['akhal-teke'] = 'akhal'; BK['kvarter ló'] = 'quarter';
  const cap20 = (o.horses || []).slice(0, 20); S.b.stable = D.BOXES.findIndex(n => n >= Math.max(3, cap20.length)) + 1; S.horses = [];
  for (const x of cap20) {
    const bk = BK[(x.breed || '').toLowerCase()] || 'sport', c = C[x.color] || C.pej, g = { E: c[0], A: c[1], C: 'nn', G: 'nn', T: 'nn', R: 'nn' }; if (c[2]) g[c[2]] = c[2] + 'n';
    const q = ((x.quality || 3) - 3) * 6, h = makeHorse(S, { n: String(x.name || 'Ló').slice(0, 24), b: bk, sex: x.gender === 'kanca' ? 'k' : 'm', age: clamp(x.age || 0, 0, 24), g: fitGenes(g, bk), q }); h.v = h.p.map(p => Math.round(clamp(p * clamp(x.training || 0) / 100 * .7, 3, p)));
    if (x.type === 'boarded') { h.own = false; h.owner = person(); h.want = 2; h.fee = 18e3; h.sat = 75; } S.horses.push(h);
  }
  if (!S.horses.length) S.horses = newGame().horses;
  S.b.club = (o.riders || []).length > 1 ? Math.min(3, Math.ceil(((o.riders || []).length - 1) / 3)) : 0;
  for (const x of (o.riders || []).slice(0, 10)) { const r = makeRider(S); r.n = String(x.name || r.n).slice(0, 24); r.v = r.v.map(v => clamp(Math.round((x.skill || 10) * .7 + v * .3))); S.riders.push(r); }
  const f = o.facility || {}; S.b.paddock = clamp(Math.ceil((f.paddock || 1) / 3), 1, 4); S.b.sand = (f.arena || 0) > 1 ? 1 : 0; S.b.club = Math.max(S.b.club, f.guest ? 1 : 0);
  S.staff.groom = clamp(o.staff?.grooms || 0, 0, 2); S.staff.instr = clamp(o.staff?.instructors || 0, 0, 1);
  S.money = clamp(450e3 + (o.money || 0) * 2, 200e3, 2.5e6); S.rep = clamp((o.reputation || 0) * 2.2, 30, 220); S.hay = hayCap(S); S.guests = makeGuests(S);
  note(S, 'Az előző lovardád lovai és lovasai átköltöztek az új tanyára.', 'good'); goals(S); return S;
}
export const valid = s => s && s.v === 2 && Array.isArray(s.horses) && s.b && s.league && typeof s.day === 'number';
