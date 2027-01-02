// A nagy beruházások szabályai: galopp-pálya és futamok, hajtópálya, lovas szálló, kocsikázás, nagy nyergesház.
// Tiszta szabály, nem nyúl a képernyőhöz. A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, pick = a => a[Math.floor(R() * a.length)], rnd = (a, b) => a + R() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1)), clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), gauss = () => R() + R() + R() + R() - 2;
const ST7 = ['drives', 'owndr', 'dfive', 'sights', 'gruns', 'gwins', 'gpod', 'hruns', 'hwins', 'hpod'];

/* ---------- régi mentések ---------- */
// az új telkekre és utakra eső pontok: ide nem kerülhet dísz
export const onNew = (x, z, r) => { const [a, b, w, d] = D.SITES7.tackh; return Math.abs(x - a) < w / 2 + r && Math.abs(z - b) < d / 2 + r || Math.abs(x - 75.5) < 1.5 + r && z > 16 && z < 48 || Math.abs(x + 32) < 1.7 + r && z < -52 || x > 60 && Math.abs(z + 46.4) < 1.8 + r; };
export function upgrade7(S) {
  S.carr ??= {}; S.hot ??= { g: [], sat: 60 }; S.gtop ??= 0; S.htop ??= 0; S.lent ??= 0; for (const k of ST7) S.st[k] ??= 0; if (S.b.hotel) S.carr.homok = 1; if ((S.rev || 2) >= 7) return;
  const was = D.GOALS.filter(g => !(g[6] > 2)), at = was[S.goal]; if (!S.rev5) S.goal = at ? D.GOALS.indexOf(at) : D.GOALS.indexOf(was[was.length - 1]) + 1; S.rev5 = 1;
  let back = 0; S.deco = S.deco.filter(o => { const e = D.DECO[o.k], hit = onNew(o.x, o.z, e.r); if (hit) { if (e.g) S.free[o.k] = (S.free[o.k] || 0) + 1; else back += e.c; } return !hit; }); if (back) { S.money += back; S.log.unshift({ d: S.day, x: 'Kimérték az új telkeket, ezért néhány díszed árát visszakaptad: ' + M.ft(back) + '.', k: '' }); M.calcBeauty(S); }
  S.rev = 7; if (S.news !== 5) S.news = 7;
}

/* ---------- vágta és hám: két külön képesség, a plafonjuk a fajtából és a ló adottságaiból jön ---------- */
const own = (h, k) => h.id * k % 11 - 5;
export const galP = h => clamp(Math.round(h.p[2] * .42 + h.p[0] * .3 + (D.GALW[h.b] || 0) + (60 - h.calm) * .06 + own(h, 7) * .6), 15, 99);
export const fogP = h => clamp(Math.round(h.p[2] * .34 + h.calm * .32 + h.p[1] * .22 + (D.FOGW[h.b] || 0) + own(h, 5) * .6), 15, 99);
export const galV = h => Math.min(galP(h), Math.max(h.gal || 0, galP(h) * (.22 + .38 * h.v[2] / Math.max(1, h.p[2]))));
export const fogV = h => Math.min(fogP(h), Math.max(h.fog || 0, fogP(h) * (.26 + .2 * h.v[1] / Math.max(1, h.p[1]))));
const grow = (h, k, P, V, lv, m, S) => { const g = M.kaX(S, 'edzes') * (1 + lv * .42) * Math.sqrt(Math.max(0, 1 - V / P)) * (.6 + h.mood / 250) * (h.age > 16 ? .5 : 1) * m; h[k] = Math.min(P, V + g); return h[k] - V; };
export const galGain = (S, h, m = 1) => grow(h, 'gal', galP(h), galV(h), S.b.galopp, m, S);
export const fogGain = (S, h, m = 1) => grow(h, 'fog', fogP(h), fogV(h), Math.max(.5, S.b.fogat), m, S);
const fit = h => M.adult(h) && h.own && !h.bel && !h.mh && !M.retired(h) && !h.sick;
// t: 'g' vágtaedzés, 'h' hámos edzés, 'w' western edzés, 'u' ügetőedzés
const FL = { g: 'gt', h: 'ht', w: 'wt', u: 'ut' }, CAP = { g: S => D.GTRAIN[S.b.galopp || 0], u: S => D.UTRAIN[S.b.galopp || 0], h: S => D.HTRAIN[S.b.fogat || 0], w: S => D.WTRAIN[S.b.western || 0] }, AT = { g: 'galopp', h: 'fogat', w: 'western', u: 'galopp' }, GAIN = { g: (S, h, m) => galGain(S, h, m), u: (S, h, m) => M.ugGain(S, h, m), h: (S, h, m) => fogGain(S, h, m), w: (S, h, m) => M.wesGain(S, h, m) };
export const trainCap = (S, t) => CAP[t](S), inTrain = (S, t) => S.horses.filter(h => h[FL[t]]);
export function setTrain(S, h, t) { const f = FL[t]; if (h[f]) { delete h[f]; return true; } if (!fit(h) || inTrain(S, t).length >= trainCap(S, t)) return false; delete h.gt; delete h.ht; delete h.wt; delete h.ut; h[f] = 1; return true; }
// hajnali munka: a hatás az elején jár, a kinti idő csak látvány
function morning(S) { let n = 0; for (const t of ['g', 'u', 'h', 'w']) { if (!S.b[AT[t]]) continue; for (const h of inTrain(S, t)) { if (!fit(h) || h.busy || h.en < 40 || h.preg && h.preg.due - S.day < 5) continue; const g = GAIN[t](S, h, 1.15); (S.gains ||= {})[h.id] = (S.gains[h.id] || 0) + g; h.en = clamp(h.en - 13); h.clean = clamp(h.clean - 7); M.moved(S, h, 22); h.busy = { at: AT[t], till: 474, out: 1, ...(t === 'w' ? { sad: 'western', rent: 1 } : t === 'u' ? { sz: 1 } : {}) }; n++; } } if (n) M.emit('morning', n); }

/* ---------- versenynaptár: 1. 5. 9. ügető (ugeto.js), 2. 6. 10. galopp, 3. 7. 11. hajtás; a 4. 8. 12. a lovasversenyeké ---------- */
export const isGal = (S, d = S.day) => S.b.galopp > 0 && M.dayOf({ day: d }) % 4 === 2;
export const isHaj = (S, d = S.day) => S.b.fogat > 0 && M.dayOf({ day: d }) % 4 === 3;
export const nextOf = (S, k) => { let d = S.day; if (k === 'u') return M.nextUg(S); const r = k === 'g' ? 2 : 3; while (M.dayOf({ day: d }) % 4 !== r) d++; return d; };
export const galD = S => D.GAL[Math.max(1, S.b.galopp) - 1], hajD = S => D.HAJT[Math.max(1, S.b.fogat) - 1];
export const galDist = d => D.GDIST[Math.floor((d - 1) / 4) % 3];
const dayD = (S, k) => k === 'g' ? galD(S) : k === 'w' ? M.wesD(S) : k === 'u' ? M.ugD(S) : hajD(S);
export const entLeft = (S, k) => dayD(S, k).ent - (S[k + 'ent']?.d === S.day ? S[k + 'ent'].n : 0);
export const enterBig = (S, k, fee) => { M.pay(S, -fee, 'Nevezés'); const q = k + 'ent'; S[q] = { d: S.day, n: (S[q]?.d === S.day ? S[q].n : 0) + 1 }; };
export const galStr = S => galD(S).str + Math.min(18, S.gtop * 1.1), hajStr = S => hajD(S).str + Math.min(18, S.htop * 1.1);
export const freeH = (S, h) => S.guests.forEach(g => { if (g.h === h.id && g.s === 'wait') g.h = null; });
const base = (S, h) => !h.own ? 'Bérló' : !M.adult(h) ? 'Csikó' : h.mh ? 'Még erősödik' : h.bel ? 'Még nincs belovagolva' : M.retired(h) ? 'Nyugdíjas' : h.sick ? 'Beteg' : h.preg && h.preg.due - S.day < 5 ? 'Hamarosan ellik' : h.shown ? 'Ma már versenyzett' : h.busy && !h.busy.out ? 'Épp dolgozik' : '';
export const galProblem = (S, h) => base(S, h) || (h.en < 45 ? 'Fáradt' : '');
export const galPow = (S, h, r, dist) => galV(h) * .72 + h.v[2] * .1 + (r ? (r.v[0] + r.v[2]) * .08 : 5) + (h.bond[r?.id] || 0) * .04 + ((h.en + h.mood + h.hp) / 3 - 75) * .12 + S.b.smith * .7 + (dist?.k || 0) * (h.p[2] - h.p[0]) * .07 + M.kaV(S, 'pont');
export const jockeys = (S, h) => [...S.riders].sort((a, b) => galPow(S, h, b) - galPow(S, h, a));
// ellenfelek: e az erejük, st a versenyzési stílusuk (0 élről megy, 1 a végén jön)
export function galField(S, n = galD(S).field) { const s = galStr(S), off = S.day * 7 % D.RIVALS.length; return Array.from({ length: n }, (_, i) => { const [r, h] = D.RIVALS[(i + off) % D.RIVALS.length]; return { r, h, e: s + 5 - i * (13 / n) + gauss() * 3.4, st: R() }; }); }
export function enterGal(S, h) { const T = galD(S); if (!isGal(S) || entLeft(S, 'g') < 1 || S.money < T.fee || galProblem(S, h)) return false; enterBig(S, 'g', T.fee); freeH(S, h); return true; }
const PRZ = [1, .5, .28, .14], REPP = [18, 12, 8, 4, 2, 1, 1, 0, 0];
// k: 'g', 'h', 'w' vagy 'u'; pl: helyezés; hs: a résztvevő saját lovak
export function bigReward(S, k, hs, r, pl, tm) {
  const g = k === 'g' || k === 'u', T = dayD(S, k), l = S.b[AT[k]], prize = Math.round((PRZ[pl - 1] || 0) * T.purse * tm * M.kaX(S, 'dij') / 1e4) * 1e4, w = k, di = { g: 3, h: 4, w: 5, u: 6 }[k]; if (prize) M.pay(S, prize, 'Versenydíj'); M.addRep(S, (REPP[pl - 1] || 0) * (.8 + l * .4)); S.st[w + 'runs']++;
  let gain = 0; for (const h of hs) { h.shown = 1; h.en = clamp(h.en - (g ? 42 : 32)); h.clean = clamp(h.clean - 18); h.mood = clamp(h.mood + (pl < 4 ? 10 : -1)); gain += GAIN[k](S, h, 2.2); M.moved(S, h, 32); if (pl < 4) { h.ros++; M.K.podium(S, h, pl, D.DISC[di].n); M.em(S, h, 'cup', D.DISC[di].n + ', ' + pl + '. hely.'); } M.kotod(S, h, r ? 1 : 4); } if (r) { r.idle = 0; r.mood = clamp(r.mood + 5); if (pl < 4) r.ros++; }
  if (pl < 4) { S.st[w + 'pod']++; S.ros.unshift({ pl, d: S.day, tier: l, disc: di, h: hs.map(h => h.n).join(' és '), r: r ? r.n : '' }); } if (pl === 1) { S.st[w + 'wins']++; S[w + 'top']++; M.addGems(S, 2 + l); } const ap = M.assocPts(S, M.showPts(S, pl, false) * .5);
  M.note(S, hs.map(h => h.n).join(' és ') + ': ' + pl + '. hely, ' + T.n + '.', pl < 4 ? 'good' : ''); if (M.on(S, 'boss') && S.phase === 'day') M.autoAssign(S); const chest = M.podChest('', pl); if (chest) M.addChest(S, chest); M.goals(S); return { pl, prize, ap, gain: gain / hs.length, chest };
}
export const finishGal = (S, h, r, pl) => bigReward(S, 'g', [h], r, pl, 1);
// lovaglás nélkül: a saját zsoké viszi
export function watchGal(S, h, r, field, dist) { const e = galPow(S, h, r, dist) + 1; const L = [...field.map(f => f.e + gauss() * 6), e + gauss() * 6], v = L[L.length - 1]; return 1 + L.filter(x => x > v).length; }

/* ---------- fogatok ---------- */
export const driveProblem = (S, h) => base(S, h) || (h.age < 4 ? 'Még fiatal hozzá' : (h.dr || 0) > 1 ? 'Ma már kétszer volt befogva' : h.en < 28 ? 'Fáradt' : '');
const coat = h => M.coatName(h.g, 10).replace(/ .*/, '');
// mennyire illenek össze: méret, szín, vérmérséklet
export const pairFit = (a, b) => clamp(1 - Math.min(.55, Math.abs(M.size(a) - M.size(b)) * 4.2) - (coat(a) === coat(b) ? 0 : .22) - Math.min(.2, Math.abs(a.calm - b.calm) / 220), 0, 1);
export const teamFit = L => { let s = 0, n = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { s += pairFit(L[i], L[j]); n++; } return n ? s / n : 1; };
export const fitTag = f => f > .82 ? ['g', 'Összeillő fogat'] : f > .55 ? ['y', 'Elmennek egymás mellett'] : ['r', 'Felemás fogat'];
export const teamPow = (S, L) => L.reduce((a, h) => a + fogV(h), 0) / L.length * .86 + teamFit(L) * 9 + (L.reduce((a, h) => a + (h.en + h.mood + h.hp) / 3, 0) / L.length - 75) * .12 + (S.b.tackh || 0) * .9 + S.b.smith * .4 + M.kaV(S, 'pont');
// a legjobb szabad fogat; idle: akinek ma nincs beosztása
export function bestTeam(S, n = 2, idle) {
  const L = S.horses.filter(h => !driveProblem(S, h) && !(idle && (h.plan && !h.td || S.guests.some(g => g.h === h.id && g.s === 'wait')))).sort((a, b) => fogV(b) - fogV(a)).slice(0, 26); let best = null, bs = -1; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const s = fogV(L[i]) + fogV(L[j]) + pairFit(L[i], L[j]) * 46; if (s > bs) { bs = s; best = [L[i], L[j]]; } }
  if (best && n > 2) { const rest = L.filter(h => !best.includes(h)).sort((a, b) => fogV(b) + teamFit([...best, b]) * 60 - fogV(a) - teamFit([...best, a]) * 60); if (rest.length < 2) return null; best.push(rest[0], rest[1]); } return best;
}
export const hajField = S => { const s = hajStr(S), off = S.day * 5 % D.RIVALS.length; return [0, 1, 2, 3, 4, 5, 6].map(i => { const [r, h] = D.RIVALS[(i + off) % D.RIVALS.length], e = s + 6 - i * 2.2 + gauss() * 4; return { r, h: h + ' fogata', ...hajSim(e, s, hajD(S).gates) }; }); };
// büntetőpont: 3 bójánként, és fél pont minden túllépett másodpercért
export function hajSim(e, s, gates) { const p = clamp(.17 - (e - s) / 150, .02, .5); let c = 0; for (let i = 0; i < gates; i++) if (R() < p) c++; return { c, over: Math.max(0, Math.round((gauss() * 5 + 2.5 - (e - s) * .22) * 10) / 10) }; }
export const hajPts = q => q.out ? 999 : Math.round((q.c * 3 + q.over * .5) * 10) / 10;
export const hajProblem = (S, L) => { for (const h of L) { const p = driveProblem(S, h); if (p) return h.n + ': ' + p.toLowerCase(); } return ''; };
export function enterHaj(S, L) { const T = hajD(S); if (!isHaj(S) || entLeft(S, 'h') < 1 || S.money < T.fee || L.length < 2 || hajProblem(S, L)) return false; enterBig(S, 'h', T.fee); L.forEach(h => freeH(S, h)); return true; }
export function finishHaj(S, L, q, field) { const me = { me: 1, r: 'Te', h: L.map(h => h.n).join(', '), ...q }, all = [...field, me].map(x => ({ ...x, pts: hajPts(x) })).sort((a, b) => a.pts - b.pts || a.over - b.over), pl = all.findIndex(x => x.me) + 1; return { ...bigReward(S, 'h', L, null, pl, L.length > 2 ? 1.5 : 1), all }; }

/* ---------- lovas szálló ---------- */
export const occ = S => S.b.hotel ? clamp(.32 + S.rep / 1000 * .26 + Math.min(.12, S.beauty / 2600) + S.hot.sat / 100 * .22 + [.03, .12, .02, -.08][M.seasonOf(S)], .15, 1) : 0;
export const hotelInc = S => Math.round(D.ROOMS[S.b.hotel] * occ(S) * D.ROOMP[S.b.hotel] * M.kaX(S, 'szallo') / 1e3) * 1e3;
export const waiting = S => S.hot.g.filter(p => p.s === 'wait').length;
export const tourSights = (S, k) => D.TOUR[k].s.filter(x => { const b = D.SIGHT[x].b; return !b || S.b[b]; }).slice(0, 3);
function party(S) {
  const l = S.b.hotel, k = pick(l > 1 ? ['par', 'csalad', 'csalad', 'barat', 'nagyi', 'ceg'] : ['par', 'csalad', 'barat', 'nagyi']), sz = { par: 2, nagyi: 2, csalad: irnd(3, 4), barat: irnd(3, 4), ceg: irnd(6, 8) }[k], L = pick(D.LAST);
  return { id: S.nid++, k, sz, n: { par: L + ' házaspár', nagyi: L + ' nagyszülők', csalad: L + ' család', barat: pick(D.FIRST) + ' és a barátai', ceg: L + ' Kft. csapata' }[k], d: irnd(2, 3), t: pick(Object.keys(D.TOUR)), look: irnd(0, 9999), s: 'wait' };
}
export function hotelMorning(S) { const H = S.hot; if (!S.b.hotel) return; H.g = H.g.filter(p => p.s === 'wait' && --p.d > 0); const m = D.PARTY[S.b.hotel]; while (H.g.length < m && (H.g.length < 1 || R() < .7)) H.g.push(party(S)); }
// kocsik
export const winterOk = S => M.seasonOf(S) === 3 || S.wx === 'snow';
export const carrOf = (S, p) => Object.keys(D.CARR).filter(k => S.carr[k] && D.CARR[k].seats >= p.sz && (!D.CARR[k].w || winterOk(S))).sort((a, b) => D.CARR[b].pay - D.CARR[a].pay);
export function buyCarr(S, k) { const c = D.CARR[k]; if (S.carr[k] || !(S.b.hotel || S.b.fogat) || S.money < c.c) return false; M.pay(S, -c.c, 'Felszerelés'); S.carr[k] = 1; M.note(S, 'Új kocsi a színben: ' + c.n + '.', 'good'); M.emit('build', 'hotel'); M.goals(S); return true; }
export const partyPay = (S, p, c, st = 5) => Math.round(26e3 * p.sz * (p.k === 'ceg' ? 1.25 : 1) * D.CARR[c].pay * (1 + .3 * (S.b.hotel - 1)) * M.kaX(S, 'szallo') * (.45 + .11 * st) / 1e3) * 1e3;
// q: 0–1, mennyire volt szép a hajtás; self: te hajtottál
export function driveStars(S, L, c, q) { return clamp(Math.ceil((q * .7 + teamFit(L) * .09 + D.CARR[c].st * .1 + Math.min(.05, (S.b.tackh || 0) * .0125) + L.reduce((a, h) => a + fogV(h), 0) / L.length / 100 * .07 + (L.every(h => h.clean > 70) ? .03 : L.some(h => h.clean < 40) ? -.05 : 0)) * 5 - .05), 1, 5); }
export function finishDrive(S, p, L, c, q, self) {
  const st = driveStars(S, L, c, q), m = partyPay(S, p, c, st); M.pay(S, m, 'Kocsikázás'); M.addRep(S, [0, -3, -1, .8, 2, 3.6][st]); S.hot.sat = clamp(S.hot.sat + [0, -8, -4, 1, 5, 8][st]); S.st.drives++; if (self) S.st.owndr++; if (st === 5) S.st.dfive++;
  for (const h of L) { h.dr = (h.dr || 0) + 1; h.en = clamp(h.en - (20 - fogV(h) * .07)); h.clean = clamp(h.clean - 8); h.mood = clamp(h.mood + 3); M.moved(S, h, 22); fogGain(S, h, self ? 1.3 : .7); } p.s = 'done'; p.st = st; p.m = m; M.goals(S); return { st, m };
}
function coachman(S) { let n = S.staff.kocsis * 2; const out = []; for (const p of S.hot.g) { if (n < 1) break; if (p.s !== 'wait') continue; const c = carrOf(S, p)[0]; if (!c) continue; const L = bestTeam(S, 2, 1); if (!L) break; const r = finishDrive(S, p, L, c, clamp(.52 + M.skill(S, 'kocsis') * .08 + rnd(-.08, .1), 0, 1), false); n--; out.push([p.n, r.st]); if (!S.cout) S.cout = { h: L.map(h => h.id), c, till: Math.min(1100, S.t + 170), sz: p.sz, look: p.look }; for (const h of L) h.busy ||= { at: 'kocsi', till: Math.min(1100, S.t + 170), out: 1 }; } if (out.length) M.emit('drives', out); return out; }

/* ---------- nagy nyergesház ---------- */
export const workN = S => S.horses.reduce((a, h) => a + (h.own && M.adult(h) && !M.retired(h) ? 1 : 0), 0);
export const ownSad = S => S.b.tackh > 0 && M.sadN(S) >= Math.max(3, workN(S)); // minden dolgozó lónak jut saját nyereg
export const spareSad = S => Math.max(0, M.sadN(S) - Math.max(workN(S), M.sadMax(S)));
export const lendN = S => Math.min(spareSad(S), D.LENDN[S.b.tackh || 0]);
export const lendInc = S => { const n = lendN(S); if (!n) return 0; let s = 0, a = 0; for (const k in S.sad) { s += S.sad[k]; a += S.sad[k] * D.SADDLE[k].r * [1, 1.6, 2.8][S.sadq[k]]; } return Math.round(n * a / Math.max(1, s) * .5 / 500) * 500; };

/* ---------- a nap menete; a sim.js hívja ---------- */
export function dayTick(S, t0, T) {
  if (t0 < 384 && T >= 384) morning(S); if (t0 < 870 && T >= 870 && M.on(S, 'kocsis')) coachman(S);
  M.toteTick(S, T); for (const h of S.horses) if (h.busy?.out && T >= h.busy.till) h.busy = null; if (S.cout && T >= S.cout.till) S.cout = null;
}
const crowd = S => clamp(.45 + S.rep / 1000 * .25 + Math.min(.15, S.beauty / 2000) + ({ sun: .15, cloud: .08, heat: .05, rain: -.18, snow: -.12 }[S.wx] || 0), .2, 1);
export function nightInc(S, notes) {
  if (S.b.hotel) { M.pay(S, hotelInc(S), 'Szálló'); const w = S.hot.g.filter(p => p.s === 'wait' && p.d < 2); if (w.length) { S.hot.sat = clamp(S.hot.sat - 4 * w.length); if (S.st.closed < 400) notes.push(['', w.map(p => p.n).join(', ') + ': holnap hazautaznak, pedig szívesen kocsikáztak volna.']); } S.hot.sat += (55 - S.hot.sat) * .03; }
  if (S.b.galopp) { const g = D.GAL[S.b.galopp - 1], k = isGal(S), u = M.isUg(S); M.pay(S, g.rent, 'Galopp-pálya'); if (k || u) { const m = Math.round((u ? M.ugD(S) : g).gate * crowd(S) / 1e4) * 1e4; M.pay(S, m, 'Galopp-pálya'); notes.push(['good', (u ? 'Ügetőnap' : 'Galoppnap') + ': jegyekből és büféből ' + M.ft(m) + ' bevétel.']); M.toteNight(S, notes); } }
  if (S.b.fogat && isHaj(S)) { const m = Math.round(D.HAJT[S.b.fogat - 1].gate * crowd(S) / 1e4) * 1e4; M.pay(S, m, 'Hajtópálya'); notes.push(['good', 'Hajtóverseny: a nézőktől ' + M.ft(m) + ' bevétel.']); }
  if (M.isWes(S)) { const m = Math.round(M.wesD(S).gate * crowd(S) * M.kaX(S, 'west') / 1e4) * 1e4; M.pay(S, m, 'Western aréna'); notes.push(['good', 'Hordókerülés: jegyekből és a saloonból ' + M.ft(m) + ' bevétel.']); }
  const l = lendInc(S); if (l) M.pay(S, l, 'Nyeregkölcsönző'); S.cout = null;
}
// mennyi tennivaló vár itt: kocsikázásra váró csapatok, mai futam
export const estateTodo = S => (S.phase === 'day' ? (S.b.hotel ? waiting(S) : 0) + (isGal(S) && entLeft(S, 'g') > 0 ? 1 : 0) + (M.isUg(S) && entLeft(S, 'u') > 0 ? 1 : 0) + (isHaj(S) && entLeft(S, 'h') > 0 ? 1 : 0) + (M.isWes(S) && entLeft(S, 'w') > 0 ? 1 : 0) : 0);
