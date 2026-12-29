// Lovarda Tycoon – szabályok és szimuláció. Nem nyúl a képernyőhöz, így Node-ban is tesztelhető.
import * as D from './data.js';
export const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const R = Math.random, pick = a => a[Math.floor(R() * a.length)], rnd = (a, b) => a + R() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1));
const gauss = () => (R() + R() + R() + R() - 2) * 1.0;
export const ft = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0Ft';
export const ftk = n => { const a = Math.abs(n), s = n < 0 ? '−' : ''; return a >= 1e6 ? s + (a / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace('.', ',').replace(/,?0+$/, '') + '\u00a0M' : s + Math.round(a).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0'); };
export const clock = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
let listener = () => {};
export const onEvent = f => { listener = f; };
const emit = (k, d) => listener(k, d);

/* ---------- genetika ---------- */
const DOM = { E: 'E', A: 'A', C: 'C', G: 'G', T: 'T', R: 'R' };
const al = (k, dom) => dom ? k : 'n';
export function rollGenes(bk) { const p = D.BREEDS[bk].g, g = {}; for (const k in DOM) { const q = p[k] ?? 0; g[k] = al(k, R() < q) + al(k, R() < q); } return g; }
export const has = (g, k) => g[k][0] === k || g[k][1] === k;
export const dbl = (g, k) => g[k][0] === k && g[k][1] === k;
export function coatName(g, age = 8) {
  const e = has(g, 'E'), a = has(g, 'A'), c = has(g, 'C'), cc = dbl(g, 'C');
  let n = cc ? 'krém' : !e ? (c ? 'izabella' : 'sárga') : a ? (c ? 'fakó' : 'pej') : (c ? 'füstös fekete' : 'fekete');
  if (has(g, 'R')) n = n === 'sárga' ? 'vörösderes' : n === 'pej' ? 'pejderes' : 'deres';
  if (has(g, 'G')) n = age < 4 ? 'sötétszürke' : age < 9 ? 'almásszürke' : 'fehérszürke';
  if (has(g, 'T')) n = n + ' tarka';
  return n;
}
const cross = (a, b) => { const g = {}; for (const k in DOM) g[k] = a[k][irnd(0, 1)] + b[k][irnd(0, 1)]; return g; };
export function foalColors(a, b) { const m = {}; const N = 400; for (let i = 0; i < N; i++) { const n = coatName(cross(a, b)).replace(/almásszürke|fehérszürke|sötétszürke/, 'szürke'); m[n] = (m[n] || 0) + 1 / N; } return Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 5); }

/* ---------- lovak és emberek ---------- */
export function makeHorse(S, o = {}) {
  const bk = o.b || pick(Object.keys(D.BREEDS)), B = D.BREEDS[bk], age = o.age ?? irnd(3, 14), sex = o.sex || pick(['k', 'k', 'm', 'h']);
  const q = o.q ?? 0; // minőségi eltolás
  const p = o.p || B.p.map(x => clamp(Math.round(x + q + gauss() * 9), 20, 97));
  const exp = clamp((age - 2.5) / 8, 0, 1);
  const v = o.v || p.map(x => Math.round(clamp(x * (.18 + .38 * exp + R() * .12), 5, x)));
  return { id: S.nid++, n: o.n || pick(sex === 'k' ? D.NAMES_K : D.NAMES_M), b: bk, sex, age, g: o.g || rollGenes(bk), sock: irnd(0, 15), blaze: irnd(0, 3), p, v,
    calm: o.calm ?? Math.round(clamp(B.calm + gauss() * 12 + (age > 10 ? 6 : 0), 5, 99)), en: o.en ?? irnd(75, 95), mood: 75, hp: 90, clean: o.clean ?? 80, bond: {}, plan: null, own: true, busy: null, sick: 0, care: 0, treat: 0, prac: 0, trained: 0, ros: 0, ...o.x };
}
export const adult = h => h.age >= 3;
export const retired = h => h.age >= 26;
export const size = h => { const s = D.BREEDS[h.b].s; return h.age >= 3 ? s : s * (.52 + .16 * h.age); };
export const avgP = h => (h.p[0] + h.p[1] + h.p[2]) / 3;
export function value(h) {
  const best = Math.max(...h.v), pot = Math.max(...h.p), ageF = h.age < 3 ? .55 : h.age < 12 ? 1 : Math.max(.15, 1 - (h.age - 11) * .09);
  return Math.round((90e3 + Math.pow(best / 50, 3) * 420e3 + Math.pow(pot / 60, 5) * 160e3 + h.calm * 900) * D.BREEDS[h.b].x * ageF * (.6 + .4 * h.hp / 100) / 1e3) * 1e3;
}
const person = () => pick(D.LAST) + ' ' + pick(D.FIRST);
export function makeRider(S, lv = 0) { const tr = pick(Object.keys(D.TRAITS)); return { id: S.nid++, n: person(), tr, v: [0, 1, 2].map(i => Math.round(clamp(8 + lv * 10 + gauss() * 8 + D.TRAITS[tr].a[i], 3, 90))), tal: +rnd(.75, 1.45).toFixed(2), mood: 80, idle: 0, fee: 4000 + Math.round(rnd(0, 5)) * 500, look: irnd(0, 9999), ros: 0 }; }
function makeStud(S) { const h = makeHorse(S, { sex: 'm', age: irnd(6, 14), q: rnd(2, 10 + S.league.tier * 5) }); h.fee = Math.round((40e3 + Math.pow(avgP(h) / 60, 6) * 160e3) / 5e3) * 5e3; return h; }
function makeBoarder(S) {
  const want = clamp(1 + Math.floor(S.rep / 220 + R()), 1, 5);
  const h = makeHorse(S, { q: rnd(-4, 6) }); h.own = false; h.owner = person(); h.want = want; h.fee = Math.round((11e3 + want * 5e3 + R() * 4e3) / 500) * 500; h.sat = 75; return h;
}
export function newGame(name) {
  const S = { v: 2, name: name || 'GP Lovarda', day: 1, t: D.DAY_START, phase: 'day', money: 450e3, rep: 30, nid: 1, horses: [], riders: [], guests: [], market: [], studs: [], board: [], appl: [],
    staff: { groom: 0, instr: 0, boss: 0 }, b: { stable: 1, hay: 1, round: 1, paddock: 1, sand: 0, club: 0, jump: 0, trail: 0, tack: 0, foal: 0, vet: 0, truck: 0, hall: 0 }, deco: [], beauty: 0,
    hay: 24, hayPrice: 2400, price: 1, league: { tier: 0, pts: 0 }, gpw: 0, shows: [], ros: [], goal: 0, st: { care: 0, assigned: 0, lessons: 0, five: 0, shows: 0, boarded: 0, podium: 0, wins: 0, foals: 0, grown: 0, homewin: 0, gp: 0, days: 0 },
    log: [], led: [], hist: [], wx: 'sun', ev: null, seen: [], boost: 0, cats: 0, tut: 0, sum: null };
  S.horses.push(makeHorse(S, { n: 'Öreg Harcos', b: 'osztrak', sex: 'm', age: 20, g: { E: 'En', A: 'AA', C: 'nn', G: 'nn', T: 'nn', R: 'nn' }, p: [78, 70, 60], v: [40, 34, 30], calm: 86, clean: 38, en: 90, x: { sock: 5, blaze: 2 } }));
  refresh(S, true); startDay(S); return S;
}

/* ---------- segédek ---------- */
export const seasonOf = S => Math.floor((S.day - 1) / D.SEASON_DAYS) % 4;
export const yearOf = S => Math.floor((S.day - 1) / (D.SEASON_DAYS * 4)) + 1;
export const dayOf = S => (S.day - 1) % D.SEASON_DAYS + 1;
export const boxes = S => D.BOXES[S.b.stable - 1];
export const hayCap = S => D.HAYCAP[S.b.hay - 1];
export const riderCap = S => 1 + S.b.club * 3;
export function note(S, x, k = '') { S.log.unshift({ d: S.day, x, k }); if (S.log.length > 60) S.log.length = 60; emit('note', { x, k }); }
export function pay(S, n, why) { n = Math.round(n); S.money += n; const l = S.led.find(e => e[0] === why); if (l) l[1] += n; else S.led.push([why, n]); emit('money', n); }
export function addRep(S, n) { S.rep = clamp(S.rep + (n > 0 ? n * Math.max(.12, 1 - S.rep / 1050) : n), 0, 1000); }
export const upkeep = S => Object.entries(S.b).reduce((a, [k, l]) => a + (l ? l * l * 900 : 0), 0);
export const wages = S => Object.entries(S.staff).reduce((a, [k, n]) => a + D.STAFF[k].wage * n, 0);
export const dailyCost = S => upkeep(S) + wages(S);
export function facade(S) {
  const f = { pay: (n, w) => pay(S, n, w), addRep: n => addRep(S, n), note: x => note(S, x), hayCap: hayCap(S) };
  f.pick = S.horses.find(h => h.id === S.ev?.h) || S.horses[0];
  return new Proxy(S, { get: (t, k) => k in f ? f[k] : t[k], set: (t, k, v) => { t[k] = v; return true; } });
}
const fix = S => { for (const h of S.horses) { h.en = clamp(h.en); h.mood = clamp(h.mood); h.hp = clamp(h.hp); h.clean = clamp(h.clean); } for (const r of S.riders) r.mood = clamp(r.mood); };

/* ---------- nap eleje ---------- */
function refresh(S, all) {
  const t = S.league.tier;
  if (all) { S.market = []; S.studs = []; S.board = []; S.appl = []; }
  if (!all && S.market.length > 3) S.market.splice(0, irnd(1, 2));
  while (S.market.length < 5) { const cheap = S.market.length < 2; const h = makeHorse(S, { q: cheap ? rnd(-14, 0) : rnd(-6, 5 + t * 3), b: cheap && S.day < 6 ? pick(['hucul', 'hafling', 'conne', 'noniusz']) : undefined, age: cheap ? irnd(9, 16) : undefined }); h.ask = Math.round(value(h) * rnd(.85, 1.2) / 5e3) * 5e3; S.market.push(h); }
  if (all || S.studs.length < 4 || S.day % 4 === 0) { if (S.studs.length >= 4) S.studs.shift(); while (S.studs.length < 4) S.studs.push(makeStud(S)); }
  if (S.day > 3 && S.board.length < 3 && (S.day % 2 === 0)) S.board.push(makeBoarder(S)); if (S.board.length > 2 && R() < .3) S.board.shift();
  if (S.day > 2 && S.appl.length < 3 && (S.day % 2 === 1)) S.appl.push(makeRider(S, clamp(S.rep / 200 + rnd(-1, 1), 0, 5))); if (S.appl.length > 2 && R() < .3) S.appl.shift();
}
export function nextShow(S) { // minden évszak 4., 8. és 12. napján
  let d = S.day; while (![4, 8, 0].includes((d - 1) % D.SEASON_DAYS + 1 === 12 ? 0 : (d - 1) % D.SEASON_DAYS + 1)) d++; return d;
}
export function showOn(S, d) { const i = Math.floor((d - 1) / 4); return { d, disc: S.league.tier === 0 ? [0, 1, 0][i % 3] : [0, 1, 2][i % 3] }; }
export const canShowTier = S => S.league.tier === 0 || S.b.truck > 0;
export const entries = S => Math.max(1, S.b.truck);
function weather(S) {
  const s = seasonOf(S), r = R(); if (S.day < 3) return 'sun';
  return [r < .6 ? 'sun' : r < .8 ? 'cloud' : 'rain', r < .66 ? 'sun' : r < .8 ? 'cloud' : r < .9 ? 'rain' : 'heat', r < .42 ? 'sun' : r < .7 ? 'cloud' : 'rain', r < .35 ? 'sun' : r < .65 ? 'cloud' : 'snow'][s];
}
export const WX = { sun: 'Napos', cloud: 'Felhős', rain: 'Esős', heat: 'Kánikula', snow: 'Havazik' };
export const conc = S => 1 + S.staff.instr;
function makeGuests(S) {
  const kinds = Object.entries(D.LESSON).filter(([k, l]) => S.b[l.b] >= (l.lv || 1) && S.rep >= l.rep).map(e => e[0]);
  const wk = S.day % 7 >= 5 || S.day % 7 === 0 ? 1.25 : 1, bad = (S.wx === 'rain' || S.wx === 'snow') && !S.b.hall ? .62 : 1;
  const dem = [1.2, 1, .78][[.8, 1, 1.25].indexOf(S.price)] ?? 1;
  let n = Math.round((3 + S.rep / 85 + S.beauty / 45 + S.b.club * .8 + (S.b.round - 1)) * wk * bad * dem + S.boost + rnd(-.4, .6)); S.boost = 0;
  if (S.day === 1) n = 2; n = Math.min(n, conc(S) * 9);
  const c = conc(S), at = {}, out = [];
  const free = (t, d) => { for (let x = t; x < t + d; x += D.SLOT) if ((at[x] || 0) >= c) return false; return true; };
  for (let i = 0; i < n; i++) {
    const adv = S.rep / 1000, w = kinds.map(k => ({ futo: 1.5 - adv, ovi: 1.1 - adv * .7, okt: 1.6, dij: .4 + adv, ugro: .5 + adv, terep: .7 + adv * .5 }[k]));
    let r = R() * w.reduce((a, b) => a + b, 0), ki = 0; while ((r -= w[ki]) > 0) ki++;
    const k = kinds[ki], L = D.LESSON[k], tries = []; for (let t = 450; t + L.d <= 1110; t += D.SLOT) if (free(t, L.d)) tries.push(t);
    if (!tries.length) continue; const t = S.day === 1 ? [540, 660][i] : pick(tries); for (let x = t; x < t + L.d; x += D.SLOT) at[x] = (at[x] || 0) + 1;
    const lv = k === 'futo' || k === 'ovi' ? 0 : clamp(Math.floor(rnd(0, 1.6) + adv * 4), k === 'okt' ? 0 : 1, 5);
    let wish = null; if (S.day > 2 && R() < .3) wish = k === 'ovi' ? pick(['poni', 'nyugodt']) : pick(['szurke', 'sotet', 'nagy', 'nyugodt', 'csinos', 'poni']);
    out.push({ id: S.nid++, n: k === 'ovi' ? pick(D.FIRST) + ' (' + irnd(3, 6) + ' éves)' : person(), k, t, lv, wish, h: null, s: 'wait', stars: 0, look: irnd(0, 9999), pay: Math.round(L.pay * (1 + lv * .16) * (.94 + R() * .14) * S.price / 500) * 500 });
  }
  return out.sort((a, b) => a.t - b.t);
}
export function startDay(S) {
  S.t = D.DAY_START; S.phase = 'day'; S.led = []; S.sum = null; S.wx = weather(S); S.ev = null; S.st.days = S.day; S.gains = {};
  const s = seasonOf(S); S.hayPrice = Math.round([2600, 1700, 2300, 3900][s] * rnd(.88, 1.14) / 50) * 50;
  for (const h of S.horses) { h.care = 0; h.treat = 0; h.prac = 0; h.busy = null; h.td = 0; h.shown = 0; }
  S.guests = makeGuests(S);
  if (S.staff.boss) { autoAssign(S); const n = S.horses.length; if (S.hay < n * 4) buyHay(S, Math.min(hayCap(S) - S.hay, n * 8), true); }
  if (S.day > 2 && R() < .3) { const pool = D.EVENTS.map((e, i) => i).filter(i => !S.seen.includes(i) && D.EVENTS[i][2](facade(S))); if (pool.length) { const i = pick(pool), ok = S.horses.filter(h => adult(h) && !h.sick); S.ev = { i, h: (pick(ok.length ? ok : S.horses) || {}).id, t: irnd(400, 620) }; S.seen.push(i); if (S.seen.length > 7) S.seen.shift(); } }
}
export function answerEvent(S, c) { const e = D.EVENTS[S.ev.i]; e[3][c][2](facade(S)); fix(S); S.ev = null; }

/* ---------- vendég és ló párosítása ---------- */
export function suits(S, g, h) {
  const L = D.LESSON[g.k], why = []; let q = 58; const add = (n, x) => { q += n; if (Math.abs(n) >= 5) why.push([n, x]); };
  if (g.k === 'futo' || g.k === 'ovi') add((h.calm - 60) * (g.k === 'ovi' ? .8 : .6), h.calm >= 60 ? 'Nyugodt' : 'Ideges a kezdőknek');
  else { const need = 14 + g.lv * 13, d = h.v[L.a] - need; add(clamp(d * .9, -45, 26), d >= 0 ? D.ATTR[L.a] + ' megvan' : D.ATTR[L.a] + ' kevés'); if (g.lv < 2) add((h.calm - 55) * .4, h.calm >= 55 ? 'Nyugodt' : 'Ideges'); }
  if (g.k === 'ovi') add(size(h) < .9 ? 14 : -10, size(h) < .9 ? 'Pont jó méret' : 'Nagy a kicsiknek');
  if (h.clean < 55) add((h.clean - 55) * .5, 'Koszos'); else if (h.clean > 85) add(5, 'Ragyog');
  if (h.mood < 50) add((h.mood - 50) * .5, 'Rosszkedvű'); if (h.mood > 85) add(6, 'Jókedvű');
  if (h.hp < 60) add((h.hp - 60) * .5, 'Gyenge kondíció');
  if (enLeft(S, h, g) < 15) add(-22, 'Fáradt lesz'); 
  if (S.b.tack) add(S.b.tack * 5, 'Jó nyereg'); const f = S.b[L.b]; if (f > (L.lv || 1)) add(4 * (f - (L.lv || 1)), 'Szép pálya');
  if (S.wx === 'rain' || S.wx === 'snow') { if (S.b.hall) add(5, 'Fedél alatt'); else add(-14, S.wx === 'rain' ? 'Bőrig áznak' : 'Hideg van'); }
  if (g.wish) { const ok = wishOk(g.wish, h); add(ok ? 16 : -10, ok ? 'Ilyet kért' : 'Nem ilyet kért'); }
  if (S.price > 1) add(-6, 'Drága'); if (S.price < 1) add(6, 'Kedvező ár');
  if (S.beauty > 20) add(Math.min(10, S.beauty / 20), 'Szép tanya');
  return { q: clamp(q), stars: clamp(Math.floor(q / 19) + 1, 1, 5), why: why.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])) };
}
export const wishOk = (w, h) => w === 'szurke' ? has(h.g, 'G') : w === 'sotet' ? /fekete/.test(coatName(h.g, h.age)) : w === 'poni' ? size(h) < .9 : w === 'nagy' ? size(h) >= 1.01 : w === 'nyugodt' ? h.calm >= 75 : h.clean >= 80;
export const enUse = (S, h) => S.guests.filter(g => g.h === h.id && g.s === 'wait').reduce((a, g) => a + D.LESSON[g.k].en, 0);
export const enLeft = (S, h, g) => h.en - S.guests.filter(x => x !== g && x.h === h.id && x.s === 'wait').reduce((a, x) => a + D.LESSON[x.k].en, 0) - (g ? D.LESSON[g.k].en : 0);
export function canWork(S, h) { return adult(h) && h.own && !h.sick && !(h.preg && h.preg.due - S.day < 5) && !retired(h); }
export function clash(S, h, g) { const L = D.LESSON[g.k]; return S.guests.some(x => x !== g && x.h === h.id && x.s !== 'done' && x.t < g.t + L.d && g.t < x.t + D.LESSON[x.k].d); }
export function why(S, h, g) { return !adult(h) ? 'Csikó' : !h.own ? 'Bérló' : retired(h) ? 'Nyugdíjas' : h.sick ? 'Beteg' : h.preg && h.preg.due - S.day < 5 ? 'Hamarosan ellik' : h.shown ? 'Versenyen volt' : clash(S, h, g) ? 'Ütközik' : enLeft(S, h, g) < 0 ? 'Túl fáradt' : ''; }
export function assign(S, g, h) { if (g.s !== 'wait') return false; if (!h) { g.h = null; return true; } if (why(S, h, g)) return false; if (!g.h) S.st.assigned++; g.h = h.id; return true; }
export function autoAssign(S) {
  const open = S.guests.filter(g => g.s === 'wait' && !g.h).sort((a, b) => b.pay - a.pay);
  for (const g of open) { let best = null, bs = 19; for (const h of S.horses) if (canWork(S, h) && !why(S, h, g)) { const q = suits(S, g, h).q + enLeft(S, h, g) * .12; if (q > bs) { bs = q; best = h; } } if (best) assign(S, g, best); }
}

/* ---------- ápolás, edzés ---------- */
export function care(S, h, by) { if (h.care && !by) return false; h.care = 1; h.clean = clamp(h.clean + (by ? 55 : 60)); h.mood = clamp(h.mood + (by ? 6 : 12)); h.hp = clamp(h.hp + 3); if (!by) { S.st.care++; emit('care', h); } return true; }
export function treat(S, h) { if (h.treat) return false; h.treat = 1; h.mood = clamp(h.mood + 9); emit('treat', h); return true; }
export function heal(S, h) { const c = S.b.vet ? 35e3 : 70e3; if (S.money < c) return false; pay(S, -c, 'Állatorvos'); h.sick = S.b.vet > 1 ? 0 : 1; h.hp = clamp(h.hp + 30); if (!h.sick) note(S, h.n + ' meggyógyult.'); return true; }
export function gain(S, h, a, mult = 1, r = null) {
  const lv = [S.b.jump, S.b.sand, S.b.trail][a], room = Math.max(0, 1 - h.v[a] / h.p[a]);
  let g = (1.1 + lv * .45 + S.staff.instr * .12 + (S.b.hall ? .25 : 0)) * Math.pow(room, .55) * (.6 + h.mood / 250) * (h.age > 17 ? .5 : h.age < 6 ? 1.2 : 1) * mult; if (!Number.isFinite(g)) g = 0;
  if (r) { g *= .85 + r.v[a] / 220; const b = h.bond[r.id] || 0; h.bond[r.id] = clamp(b + (r.tr === 'turelmes' ? 4.2 : 2.8) * mult * (1 - b / 130)); r.v[a] = Math.min(100, r.v[a] + .75 * r.tal * (r.tr === 'szorgos' ? 1.35 : 1) * (1 - r.v[a] / 112) * mult); r.idle = 0; r.mood = clamp(r.mood + 4); }
  h.v[a] = Math.min(h.p[a], h.v[a] + g); h.trained = 1; (S.gains ||= {})[h.id] = ((S.gains || {})[h.id] || 0) + g; return g;
}
export const canTrain = (S, a) => [S.b.jump, S.b.sand, S.b.trail][a] > 0;
export const PLACE = ['jump', 'sand', 'trail'];

/* ---------- az idő múlása ---------- */
export function tick(S, dt) {
  if (S.phase !== 'day') return;
  const t0 = S.t; S.t = Math.min(D.DAY_END, S.t + dt); const T = S.t;
  if (t0 < 420 && T >= 420) { let n = S.staff.groom * 5; for (const h of [...S.horses].sort((a, b) => a.clean - b.clean)) if (n-- > 0) care(S, h, true); if (S.staff.groom) emit('groomed'); }
  if (S.ev && !S.ev.on && T >= S.ev.t) { S.ev.on = 1; emit('event', S.ev); }
  for (const g of S.guests) {
    const L = D.LESSON[g.k], h = S.horses.find(x => x.id === g.h);
    if (g.s === 'wait' && T >= g.t) {
      if (!h || h.shown || h.sick || h.en < L.en * .6) { g.s = 'miss'; g.stars = 0; addRep(S, -3); note(S, g.n + ' ló nélkül maradt, csalódottan ment haza.', 'bad'); emit('miss', g); }
      else { g.s = 'run'; h.busy = { at: L.at, till: g.t + L.d, g: g.id }; emit('start', g); }
    } else if (g.s === 'run' && T >= g.t + L.d) {
      const r = suits(S, g, h); let st = r.stars; if (R() < .12) st = clamp(st + (R() < .5 ? -1 : 1), 1, 5);
      g.s = 'done'; g.stars = st; h.busy = null; h.en = clamp(h.en - L.en); h.clean = clamp(h.clean - 11); h.mood = clamp(h.mood - 2); const p = Math.round(g.pay * (.55 + st * .11) / 500) * 500; g.got = p;
      pay(S, p, 'Vendégek'); addRep(S, [0, -4, -2, .8, 1.8, 3.2][st]); S.st.lessons++; if (st === 5) S.st.five++; if (h.v[L.a] < h.p[L.a]) h.v[L.a] = Math.min(h.p[L.a], h.v[L.a] + .18); emit('done', { g, h, p, st });
    }
  }
  if (T >= 480 && T < 1110 && Math.floor(T / 15) !== Math.floor(t0 / 15)) {
    let run = S.horses.filter(h => h.busy?.tr).length; const max = 1 + S.staff.instr + (S.b.hall ? 1 : 0);
    for (const h of S.horses) if (run < max && h.plan && !h.td && !h.busy && canTrain(S, h.plan.a) && canWork(S, h) && !h.shown) {
      const soon = S.guests.some(g => g.h === h.id && g.s === 'wait' && g.t < T + 60), r = S.riders.find(x => x.id === h.plan.r) || null;
      if (soon || enLeft(S, h) < 28 || (r && S.horses.some(o => o.busy?.r === r.id))) continue; h.busy = { at: PLACE[h.plan.a], till: T + 60, tr: 1, r: r?.id }; h.td = 1; run++; emit('train', h);
    }
  }
  for (const h of S.horses) if (h.busy?.tr && T >= h.busy.till) { const r = S.riders.find(x => x.id === h.plan?.r); const a = h.plan ? h.plan.a : 0; gain(S, h, a, 1, r); h.busy = null; h.en = clamp(h.en - 26); h.clean = clamp(h.clean - 10); emit('trained', h); }
  goals(S);
  if (T >= D.DAY_END) endDay(S);
}
export function goalInfo(S) { const g = D.GOALS[S.goal]; if (!g) return null; return { ch: g[0], x: g[1], cur: Math.min(g[3], Math.floor(g[2](S))), max: g[3], rew: g[4], tip: g[5] }; }
export function goals(S) { let g; while ((g = D.GOALS[S.goal]) && g[2](S) >= g[3]) { S.goal++; pay(S, g[4], 'Célok'); addRep(S, 5); note(S, 'Cél teljesítve: ' + g[1], 'good'); emit('goal', g); } }

export function endDay(S) {
  S.phase = 'eve'; const n = S.horses.length, notes = [];
  for (const g of S.guests) if (g.s === 'wait') { g.s = 'miss'; addRep(S, -3); }
  // széna
  const eat = Math.min(S.hay, n), hungry = n - eat; S.hay -= eat; if (hungry) notes.push(['bad', hungry + ' lónak nem jutott széna. Rendelj a Lovak lapon.']);
  // bértartás
  let bi = 0; for (const h of S.horses) if (!h.own) { bi += h.fee; h.sat = clamp(h.sat + (h.clean > 50 ? 3 : -8) + (h.mood > 55 ? 3 : -7) + (S.b.stable + S.b.paddock >= h.want + 1 ? 2 : -5) + (h.sick ? -6 : 0)); }
  if (bi) pay(S, bi, 'Bértartás');
  for (const h of S.horses.filter(h => !h.own && h.sat < 15)) { S.horses.splice(S.horses.indexOf(h), 1); addRep(S, -15); notes.push(['bad', h.owner + ' elvitte ' + h.n + ' nevű lovát, mert elégedetlen volt.']); }
  if (S.riders.length) pay(S, S.riders.reduce((a, r) => a + r.fee, 0), 'Tagdíj');
  if (S.b.club) pay(S, S.b.club * (6000 + S.rep * 22 + S.guests.filter(g => g.s === 'done').length * 1200), 'Büfé');
  if (S.staff.groom + S.staff.instr + S.staff.boss) pay(S, -wages(S), 'Bérek'); pay(S, -upkeep(S), 'Fenntartás');
  // lovasok
  for (const r of S.riders) { r.idle++; if (r.idle > 4) r.mood = clamp(r.mood - 7); }
  for (const r of S.riders.filter(r => r.mood < 12)) { S.riders.splice(S.riders.indexOf(r), 1); notes.push(['bad', r.n + ' kilépett, mert alig lovagolhatott.']); }
  // éjszaka
  const winter = seasonOf(S) === 3; S.day++; S.rep = Math.max(20, S.rep * .992);
  for (const h of [...S.horses]) {
    const fed = S.horses.indexOf(h) >= hungry; h.en = clamp(h.en + (fed ? 34 : 10) + S.b.paddock * 6 + S.b.stable * 3 + (h.age > 18 ? -6 : 0)); h.clean = clamp(h.clean - 14 - (S.wx === 'rain' ? 10 : 0) + S.b.tack * 2);
    h.mood = clamp(h.mood + (fed ? 0 : -18) + (h.mood < 60 + S.b.paddock * 8 ? 6 : -2) - (h.clean < 30 ? 6 : 0)); h.hp = clamp(h.hp + (h.en > 45 && fed ? 4 : -5) + (h.clean < 25 ? -6 : 0));
    const baby = h.age < 3, a0 = h.age; h.age = +(h.age + (baby ? 1 / 6 : 1 / 12)).toFixed(3); if (baby && S.b.foal > 1) h.v = h.v.map((x, i) => Math.min(h.p[i], x + .8));
    if (baby && h.age >= 2.99) { h.age = 3; if (h.home) { S.st.grown++; notes.push(['good', h.n + ' hároméves lett, mostantól munkába állhat.']); } }
    if (a0 < 26 && h.age >= 26) notes.push(['', h.n + ' nyugdíjba ment. A karámban boldogan éldegél tovább.']);
    if (h.sick) { h.sick--; if (!h.sick) notes.push(['good', h.n + ' meggyógyult.']); }
    else if (R() < .006 + (h.hp < 45 ? .05 : 0) + (winter ? .006 : 0) - S.b.vet * .003) { h.sick = 4; h.hp = clamp(h.hp - 15); notes.push(['bad', h.n + ' köhög. Hívj hozzá állatorvost.']); }
    if (h.preg && S.day >= h.preg.due) {
      const f = birth(S, h); if (S.horses.length < boxes(S)) { S.horses.push(f); S.st.foals++; notes.push(['good', 'Megszületett ' + f.n + '! ' + cap(coatName(f.g, 5)) + ' ' + (f.sex === 'k' ? 'kancacsikó' : 'méncsikó') + '.']); S.born = f.id; } else { const p = Math.round(value(f) * .8 / 1e3) * 1e3; pay(S, p, 'Csikó'); S.st.foals++; notes.push(['', 'Csikó született, de nem volt szabad box, ezért jó helyre eladtad: ' + ft(p) + '.']); } h.preg = null;
    }
  }
  if (S.money < 0) { S.debt = (S.debt || 0) + 1; if (S.debt >= 5) { S.debt = 0; const c = 300e3; S.money += c; addRep(S, -40); notes.push(['bad', 'A falu összefogott, és ' + ft(c) + ' gyorssegélyt adott. A hírneved megsínylette.']); } else notes.push(['bad', 'Mínuszban vagy. Adj el egy lovat, vagy bocsáss el valakit.']); } else S.debt = 0;
  const net = S.led.reduce((a, e) => a + (e[0] === 'Építkezés' || e[0] === 'Lóvásár' || e[0] === 'Díszek' ? 0 : e[1]), 0); S.hist.push(Math.round(net)); if (S.hist.length > 24) S.hist.shift();
  S.sum = { day: S.day - 1, led: S.led.map(e => [...e]), notes, g: S.guests.map(g => ({ n: g.n, k: g.k, st: g.stars, s: g.s })), gains: S.horses.filter(h => S.gains?.[h.id] > .3).map(h => [h.n, +S.gains[h.id].toFixed(1)]) };
  for (const x of notes) S.log.unshift({ d: S.day - 1, x: x[1], k: x[0] }); fix(S); refresh(S); goals(S); emit('eve', S.sum);
}
export const cap = s => s[0].toUpperCase() + s.slice(1);
function birth(S, m) {
  const f = m.preg.sire, b = R() < .5 ? m.b : f.b, bonus = (S.b.foal > 1 ? 3 : 0) + (S.b.vet ? 1 : 0);
  const h = makeHorse(S, { b, age: 0, sex: R() < .5 ? 'k' : 'm', g: cross(m.g, f.g), p: m.p.map((x, i) => Math.round(clamp((x + f.p[i]) / 2 + 2.5 + bonus + gauss() * 9, 20, 99))), v: [3, 3, 3], calm: Math.round(clamp((m.calm + f.calm) / 2 + gauss() * 12, 5, 99)), clean: 90 });
  h.home = 1; h.par = [m.n, f.n]; h.gen = 1 + Math.max(m.gen || 0, f.gen || 0); return h;
}
export function breed(S, m, sire, fee = 0) { if (m.sex !== 'k' || !adult(m) || m.preg || !S.b.foal || m.age > 20) return false; if (S.money < fee) return false; if (fee) pay(S, -fee, 'Fedeztetés'); m.preg = { due: S.day + 8, sire: { n: sire.n, b: sire.b, g: sire.g, p: sire.p, calm: sire.calm, gen: sire.gen || 0 } }; m.plan = null; note(S, m.n + ' vemhes, a csikó a(z) ' + (S.day + 8) + '. napon várható.', 'good'); return true; }

/* ---------- vásárlás, építés ---------- */
export function build(S, k) { const l = S.b[k], c = D.BUILD[k].cost[l]; if (c == null || S.money < c || S.rep < D.BUILD[k].rep[l]) return false; pay(S, -c, 'Építkezés'); S.b[k]++; note(S, D.BUILD[k].n + ': ' + D.BUILD[k].d[l], 'good'); emit('build', k); goals(S); return true; }
export function buyHorse(S, h) { if (S.money < h.ask || S.horses.length >= boxes(S)) return false; pay(S, -h.ask, 'Lóvásár'); S.market.splice(S.market.indexOf(h), 1); delete h.ask; S.horses.push(h); note(S, h.n + ' megérkezett a tanyára.', 'good'); emit('horse', h); goals(S); return true; }
export const sellPrice = h => Math.round(value(h) * .82 / 1e3) * 1e3;
export function sellHorse(S, h) { if (!h.own || h.busy || S.horses.length < 2) return false; pay(S, sellPrice(h), 'Lóvásár'); S.horses.splice(S.horses.indexOf(h), 1); S.guests.forEach(g => { if (g.h === h.id) g.h = null; }); note(S, h.n + ' új gazdához került.'); return true; }
export function takeBoarder(S, h) { if (S.horses.length >= boxes(S)) return false; S.board.splice(S.board.indexOf(h), 1); S.horses.push(h); S.st.boarded++; note(S, h.owner + ' nálad tartja a lovát: ' + h.n + '.', 'good'); goals(S); return true; }
export function dropBoarder(S, h) { S.horses.splice(S.horses.indexOf(h), 1); addRep(S, -6); }
export function takeRider(S, r) { if (S.riders.length >= riderCap(S)) return false; S.appl.splice(S.appl.indexOf(r), 1); S.riders.push(r); note(S, r.n + ' belépett a klubba.', 'good'); goals(S); return true; }
export function dropRider(S, r) { S.riders.splice(S.riders.indexOf(r), 1); S.horses.forEach(h => { if (h.plan?.r === r.id) h.plan.r = null; delete h.bond[r.id]; }); }
export function hire(S, k, d) { const n = S.staff[k] + d; if (n < 0 || n > D.STAFF[k].max) return false; S.staff[k] = n; goals(S); return true; }
export function buyHay(S, n, quiet) { n = Math.min(n, hayCap(S) - S.hay); if (n <= 0 || S.money < n * S.hayPrice) return false; pay(S, -n * S.hayPrice, 'Széna'); S.hay += n; if (!quiet) emit('hay', n); return true; }
export function placeDeco(S, k, x, z, r = 0) { const d = D.DECO[k]; if (S.money < d.c) return false; pay(S, -d.c, 'Díszek'); S.deco.push({ k, x, z, r }); calcBeauty(S); goals(S); emit('deco', k); return true; }
export function removeDeco(S, i) { const d = S.deco[i]; S.deco.splice(i, 1); pay(S, D.DECO[d.k].c * .5, 'Díszek'); calcBeauty(S); }
export function calcBeauty(S) { const c = {}; S.beauty = Math.round(S.deco.reduce((a, d) => { c[d.k] = (c[d.k] || 0) + 1; return a + D.DECO[d.k].b * Math.pow(.88, c[d.k] - 1); }, 0)); }

/* ---------- verseny ---------- */
export const tierStr = S => D.TIERS[S.league.tier].str + (S.league.tier === 5 ? S.gpw * 1.5 : 0);
export function pairPower(S, h, r, a) { const bond = h.bond[r?.id] || 0, form = (h.en + h.mood + h.hp) / 3; return h.v[a] * .62 + (r ? r.v[a] : 5) * .3 + bond * .12 + (form - 75) * .12 + (r && r.tr === 'bator' && a !== 1 ? 2 : 0) + (r && r.tr === 'preciz' && a === 1 ? 3 : 0); }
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
export const better = disc => disc === 1 ? (a, b) => b.pct - a.pct : (a, b) => a.f - b.f || a.t - b.t;
export function finishShow(S, disc, h, r, res, field) {
  const T = D.TIERS[S.league.tier], tier = S.league.tier, me = { me: 1, r: r ? r.n : 'Te', h: h.n, ...res }, all = [...field, me].sort(better(disc)), pl = all.indexOf(me) + 1;
  const prize = Math.round([1, .6, .4, .25, .15][pl - 1] * T.prize || 0), pts = D.PTS[pl - 1] || 0;
  h.shown = 1; h.en = clamp(h.en - 38); h.clean = clamp(h.clean - 18); h.mood = clamp(h.mood + (pl <= 3 ? 10 : -2)); gain(S, h, disc, 1.6, r);
  S.st.shows++; if (prize) pay(S, prize, 'Versenydíj'); addRep(S, [16, 11, 8, 5, 4, 3, 2, 1, 1, 0][pl - 1] * (1 + tier * .55)); S.league.pts += pts;
  if (pl <= 3) { S.st.podium++; if (h.home) S.st.homewin++; h.ros++; if (r) r.ros++; S.ros.unshift({ pl, d: S.day, tier, disc, h: h.n, r: r ? r.n : '' }); }
  if (pl === 1) { S.st.wins++; if (tier === 5) { S.st.gp++; S.gpw++; } }
  let up = false; if (S.league.pts >= T.need && tier < 5) { S.league = { tier: tier + 1, pts: 0 }; up = true; note(S, 'Feljutottál: ' + D.TIERS[tier + 1].n + '!', 'good'); }
  note(S, h.n + ': ' + pl + '. hely, ' + D.DISC[disc].n + '.', pl <= 3 ? 'good' : ''); goals(S); return { all, pl, prize, pts, up };
}

/* ---------- régi (1-es verziójú) mentések átvétele ---------- */
export function importV1(o) {
  const S = newGame(o.stableName); const C = { pej: ['EE', 'AA'], fekete: ['EE', 'nn'], 'szürke': ['EE', 'AA', 'G'], 'almásszürke': ['EE', 'nn', 'G'], 'fakó': ['EE', 'AA', 'C'], aranyderes: ['nn', 'AA', 'C'], tarka: ['EE', 'AA', 'T'], deres: ['EE', 'AA', 'R'], 'vörösderes': ['nn', 'AA', 'R'] };
  const BK = Object.fromEntries(Object.entries(D.BREEDS).map(([k, b]) => [b.n.toLowerCase(), k])); BK['arab telivér'] = 'shagya'; BK['andalúz'] = BK['akhal-teke'] = 'lipicai'; BK['kvarter ló'] = 'quarter';
  const cap20 = (o.horses || []).slice(0, 20); S.b.stable = D.BOXES.findIndex(n => n >= Math.max(3, cap20.length)) + 1; S.horses = [];
  for (const x of cap20) {
    const bk = BK[(x.breed || '').toLowerCase()] || 'sport', c = C[x.color] || C.pej, g = { E: c[0], A: c[1], C: 'nn', G: 'nn', T: 'nn', R: 'nn' }; if (c[2]) g[c[2]] = c[2] + 'n';
    const q = ((x.quality || 3) - 3) * 6, h = makeHorse(S, { n: String(x.name || 'Ló').slice(0, 24), b: bk, sex: x.gender === 'kanca' ? 'k' : 'm', age: clamp(x.age || 0, 0, 24), g, q }); h.v = h.p.map(p => Math.round(clamp(p * clamp(x.training || 0) / 100 * .7, 3, p)));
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
