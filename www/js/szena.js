// Széna: a tároló és a bálatelep, háromféle bála, évszakos árak, aszály, kemény tél és szénaszerződések.
// Tiszta szabály, nem nyúl a képernyőhöz; a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, pick = a => a[Math.floor(R() * a.length)], rnd = (a, b) => a + R() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1)), lerp = (a, b, k) => a + (b - a) * k, r10 = v => Math.round(v / 10) * 10, sum = a => a.reduce((x, y) => x + y, 0);

/* ---------- a 3.8.0-ban a bálatelep a szénatároló 7–16. szintje volt, azóta megint külön sora van ---------- */
const V38 = [[15e6, '2100 adag, letakart bálasor'], [16e6, '2900 adag, két bálasor'], [18e6, '3900 adag, három bálasor'], [20e6, '5200 adag, négy bálasor'], [22e6, '6700 adag, bálacsarnok'], [24e6, '8500 adag, magasabb csarnok és traktor'], [27e6, '10 700 adag, két csarnok'], [30e6, '13 300 adag, három csarnok'], [34e6, '16 400 adag, magas csarnokok cseréptetővel'], [39e6, '20 000 adag, nagy középső csarnok']];
// a férőhely pontosan ugyanannyi marad; amelyik szintet a 3.8.0-ban drágábban építették, annak a különbözete visszajár
export function splitHay(S) {
  if (S.rev !== 13 || S.b.bala != null) return; const l = S.b.hay, E = S.epit || {}, paid = V38.map(([, x]) => S.log.some(n => n.x === 'Szénatároló: ' + x)); S.b.bala = Math.max(0, l - 6); S.b.hay = Math.min(6, l); if (l > 5 && E.hay) { E.bala = E.hay; delete E.hay; paid[l - 6] = true; }
  const back = V38.reduce((q, [c], i) => q + (paid[i] ? c - D.BUILD.bala.cost[i] : 0), 0); if (back > 0) { S.money += back; S.log.unshift({ d: S.day, x: 'A bálatelep újra külön épül, olcsóbban. A különbözet visszajárt: ' + M.ft(back) + '.', k: 'good' }); }
}
export function upgradeSzena(S) {
  S.szn ??= 0; S.szv ??= 1; S.klim ??= { a: 0, t: 0, r: M.seasonOf(S) === 0 && M.dayOf(S) < 9 ? M.yearOf(S) - 1 : M.yearOf(S), f: 0, p: '', nw: '' }; S.szer ??= { l: [], a: [], nx: S.day + 1, w: 0, id: 1 };
  for (const k of ['ownluc', 'ownszn', 'szer', 'szerk', 'aszaly']) S.st[k] ??= 0; for (const l of S.land) if (l) { l.c ??= 0; l.m ??= 0; }
}

/* ---------- időjárás: aszályos nyár, kemény tél ---------- */
// a: aszályos év, t: kemény tél éve, r: eddig az évig dőlt el. Az első aszály a harmadik év előtt nem jön, utána legalább négyévente egyszer.
export function rollKlim(S) { const K = S.klim, y = M.yearOf(S); if (K.r >= y) return; K.r = y; const g = y - K.a, p = !K.a ? (y > 2 ? 1 : 0) : g < 2 ? 0 : g === 2 ? .3 : g === 3 ? .55 : 1; if (R() < p) K.a = y; else if (y > 1 && K.t !== y - 1 && R() < .32) K.t = y; }
// '' rendes idő, jel: száraz tavasz, asz: aszály nyáron és ősszel, tel: az aszály utáni tél, ut: a rá következő tavasz, tjel: kemény tél jön, ktel: kemény tél
export function klim(S, day = S.day) {
  const K = S.klim; if (!K) return ''; const y = Math.floor((day - 1) / (D.SEASON_DAYS * 4)) + 1, s = Math.floor((day - 1) / D.SEASON_DAYS) % 4, d = (day - 1) % D.SEASON_DAYS + 1;
  if (K.a && y === K.a) return s === 0 ? d > 4 ? 'jel' : '' : s === 3 ? 'tel' : 'asz'; if (K.a && y === K.a + 1 && s === 0) return 'ut'; if (K.t && y === K.t) return s === 3 ? 'ktel' : s === 2 && d > 6 ? 'tjel' : ''; return '';
}
export const dry = S => klim(S) === 'asz';
export const KLIMN = { jel: 'Száraz tavasz', asz: 'Aszály', tel: 'Tél aszály után', ut: 'Aszály utáni tavasz', tjel: 'Kemény tél jön', ktel: 'Kemény tél' };
// aszályban alig esik, kemény télen sokat havazik; '' esetén a rendes időjárás jön
export function klimWx(S, day) { const k = klim(S, day), s = Math.floor((day - 1) / D.SEASON_DAYS) % 4, r = R(); return k === 'asz' ? s === 1 ? r < .4 ? 'sun' : r < .88 ? 'heat' : r < .97 ? 'cloud' : 'rain' : r < .62 ? 'sun' : r < .9 ? 'cloud' : 'rain' : k === 'jel' ? r < .72 ? 'sun' : r < .94 ? 'cloud' : 'rain' : k === 'ktel' ? r < .2 ? 'sun' : r < .42 ? 'cloud' : 'snow' : ''; }
const GR = { jel: [.8, .95], asz: [.42, .85] }; export const growMul = (S, l) => GR[klim(S)]?.[l.c ? 1 : 0] ?? 1; // a lucernának mély a gyökere, jobban bírja
export const eatMul = S => klim(S) === 'ktel' ? 1.12 : 1;
export const grazeN = S => dry(S) ? [.4, .6, .8, 1.2][M.seasonOf(S)] : 0; // kiégett legelőn a kinti lovaknak is több széna kell

/* ---------- árak ---------- */
function mul(S, day) { const d = (day - 1) % D.SEASON_DAYS + 1, s = Math.floor((day - 1) / D.SEASON_DAYS) % 4; return { jel: 1.18, asz: s === 1 ? 3.2 : 3, tel: 3, ut: 1.7 - .7 * (d - 1) / (D.SEASON_DAYS - 1), tjel: 1.12, ktel: 1.4 }[klim(S, day)] || 1; }
// az évszakok között négy nap alatt megy át az ár
export function hayBase(S, day = S.day) { const d = (day - 1) % D.SEASON_DAYS + 1, s = Math.floor((day - 1) / D.SEASON_DAYS) % 4, now = D.HAYP[s] * mul(S, day); if (d > 3 || day <= d) return now; return lerp(D.HAYP[(s + 3) % 4] * mul(S, day - d), now, d / 4); }
export function hayMorning(S) { S.hayPrice0 = Math.round(hayBase(S) * rnd(.94, 1.07) / 50) * 50; S.hayPrice = S.coop?.lv > 2 ? Math.round(S.hayPrice0 * .75 / 50) * 50 : S.hayPrice0; }
// a mostani és a következő három évszak várható ára; az aszályt csak akkor tudja, ha már látszik
export function hayYear(S) { const s = M.seasonOf(S), d0 = S.day - M.dayOf(S), K = S.klim, k = klim(S), q = { klim: { ...K, a: k === 'jel' || k === 'asz' || k === 'tel' || k === 'ut' ? K.a : 0, t: k === 'tjel' || k === 'ktel' ? K.t : 0 } }, L = S.coop?.lv > 2 ? .75 : 1; return [0, 1, 2, 3].map(i => { const day = d0 + i * D.SEASON_DAYS + (i ? 7 : Math.max(4, M.dayOf(S))), p = Math.round(hayBase(q, day) * L / 100) * 100; return { s: (s + i) % 4, p, k: klim(q, day) }; }); }
export const feedMul = (S, k) => 1 + (mul(S, S.day) - 1) * { z: .25, l: .45, r: .15 }[k];
// reggel: ha fordul az idő, szól
export function klimMorning(S) { const k = klim(S), K = S.klim; K.nw = ''; if (k === K.p) return; K.p = K.nw = k; if (k) M.note(S, KLIMT[k], k === 'ut' ? 'good' : 'bad'); if (k === 'asz') S.st.aszaly++; }
export const KLIMT = { jel: 'Alig esett a tavasszal. Aszályos nyár jön, és a széna ára az egekbe megy.', asz: 'Aszály van. Alig nő a fű, és nagyon drága a széna.', tel: 'Aszály után jött a tél. Ilyen drága még nem volt a széna.', ut: 'Vége az aszálynak. A széna ára napról napra csökken.', tjel: 'A gólyák korán elmentek. Hosszú, kemény tél jön, drágább lesz a széna.', ktel: 'Beállt a kemény tél. Több széna fogy, és drágább is.' };

/* ---------- háromféle bála ---------- */
// h: réti széna, n: szenázs, l: lucerna. A széna és a szenázs a tárolóban osztozik, a lucerna a takarmányok között áll.
export const kindOf = l => l.c ? 'l' : l.m ? 'n' : 'h';
export const stock = (S, k) => k === 'l' ? S.fdk.l : k === 'n' ? Math.floor(S.szn) : S.hay;
export const hayFree = S => Math.max(0, M.hayCap(S) - S.hay - Math.ceil(S.szn || 0));
const room = (S, k) => k === 'l' ? Math.max(0, M.feedCap(S) - S.fdk.l) : hayFree(S);
export const haPer = l => l.c ? D.HALUC : D.HAHAY;
export const dryOf = (S, l) => l.m && !l.c ? 0 : M.dryNeed(S); // a szenázst félig szárazon csomagolják, eső sem árt neki
export const foil = (S, i) => kindOf(S.land[i]) === 'n' ? D.LAND[i].ha * D.FOLIA : 0;
export const sowCost = (S, i, k) => { const l = S.land[i]; return !l || !!l.c === (k === 'l') ? 0 : D.LAND[i].ha * D.VETES[k === 'l' ? 1 : 0]; };
export const cropProblem = (S, i, k) => { const l = S.land[i]; return !l ? 'Nem a tiéd' : kindOf(l) === k ? 'Most is ez van' : l.st ? 'Előbb száradjon meg a rend' : sowCost(S, i, k) && M.seasonOf(S) === 3 ? 'Télen nem lehet vetni' : S.money < sowCost(S, i, k) ? 'Nincs rá elég pénz' : ''; };
export function setCrop(S, i, k) { if (cropProblem(S, i, k)) return false; const l = S.land[i], c = sowCost(S, i, k); if (c) { M.pay(S, -c, 'Földek'); l.g = 0; } l.c = k === 'l' ? 1 : 0; l.m = k === 'n' ? 1 : 0; M.emit('land', i); return true; }
// egy adag ára eladáskor
export const worth = (S, k) => k === 'l' ? r10(M.feedPrice(S, 'l') * .85) : k === 'n' ? r10(S.hayPrice0 * M.haySell(S) * 1.05) : M.hayWorth(S);
export function sellBale(S, k, n) { if (k === 'h') return M.sellHay(S, n); n = Math.min(n, stock(S, k)); if (n <= 0) return false; M.pay(S, n * worth(S, k), 'Szénaeladás'); take(S, k, n); return true; }
function take(S, k, n) { if (k === 'l') S.fdk.l -= n; else if (k === 'n') S.szn = Math.max(0, S.szn - n); else { S.hown = Math.max(0, M.hayOwn(S) - n); S.hay -= n; } }
// a száraz rend behordása; ami nem fér be, azt eladják
export function bring(S, i, notes) {
  const l = S.land[i], k = kindOf(l), put = Math.min(l.y, room(S, k)), rest = l.y - put; if (k === 'h') { S.hq = ((S.hq ?? .6) * S.hay + l.q * put) / Math.max(1, S.hay + put); S.hown = M.hayOwn(S) + put; S.hay += put; S.st.ownhay += l.y; } else if (k === 'n') { S.szn += put; S.st.ownszn += l.y; S.st.ownhay += l.y; } else { S.fdk.l += put; S.st.ownluc += l.y; }
  let x = D.LAND[i].n + ': ' + l.y + ' adag ' + (k === 'h' ? M.hayTag(l.q) + ' széna.' : k === 'n' ? 'szenázs.' : 'lucerna.'); if (rest) { const m = Math.round(rest * (k === 'h' ? S.hayPrice0 * M.haySell(S) * (.6 + .4 * l.q) : worth(S, k)) / 500) * 500; M.pay(S, m, 'Szénaeladás'); x += put ? ' ' + rest + ' adag nem fért be, azt eladtuk: ' + M.ft(m) + '.' : ' Tele a tároló, ezért eladtuk: ' + M.ft(m) + '.'; }
  notes.push(['good', x]); l.bk = k; l.st = 0; l.g = 0; l.y = 0; l.dry = 0; l.bal = S.day + 1;
}

/* ---------- etetés: ki eszik szenázst ---------- */
export const SZK = ['Senki', 'Versenyző', 'Dolgozó is', 'Mindenki'];
// szv: kié a szenázs (0–3). A 3.8.0 és a 3.9.0 között ez tévedésből a színkönyv mezőjébe (szk) íródott, lásd csalad.js upgradeTree
const wants = (S, h) => S.szv > 2 || S.szv > 0 && { verseny: 1, munka: S.szv > 1 }[M.feedNeed(S, h)];
export const szN = S => S.szv ? S.horses.filter(h => wants(S, h)).length : 0;
// az esti széna: kinek jut szenázs, és mennyi réti széna kell a többieknek
export function ration(S) { const g = grazeN(S) || M.GRAZE[M.seasonOf(S)], k = M.kaM(S, 'szena') * eatMul(S), on = S.szn > 0 && S.szv > 0, ids = new Set(); let z = S.szn || 0, n = 0; for (const h of S.horses) { const q = (h.out ? g : 1) * k; if (on && z >= q && wants(S, h)) { z -= q; ids.add(h.id); } else n += q; } return { ids, left: z, need: n ? Math.max(1, Math.ceil(n - 1e-6)) : 0 }; }
// visszaadja, kik maradtak éhesek
export function eatNight(S, notes) { const r = ration(S), eat = Math.min(S.hay, r.need), L = S.horses.filter(h => !r.ids.has(h.id)), n = r.need ? Math.min(L.length, Math.ceil((r.need - eat) / r.need * L.length)) : 0; S.hay -= eat; S.hown = M.hayOwn(S); S.szn = r.left < .05 ? 0 : Math.round(r.left * 100) / 100; for (const h of S.horses) if (r.ids.has(h.id)) h.sz = 1; else delete h.sz; if (n) notes.push(['bad', n + ' lónak nem jutott széna. Rendelj a Lovak lapon.']); return new Set(L.slice(0, n).map(h => h.id)); }
export const szEn = h => h.sz ? 6 : 0, szPow = h => h.sz ? 1.5 : 0;

/* ---------- szénaszerződések ---------- */
export const SZMAX = 3;
export const vevo = q => q.v < 0 ? D.VFALU : D.VEVO[q.v];
const kinds = S => { const own = S.land.some(Boolean); return k => k === 'h' || own && (k === 'l' || S.st.mows > 0); };
export function makeSzer(S, only) {
  const cap = M.hayCap(S), ok = D.VEVO.map((v, i) => i).filter(i => D.VEVO[i].cap <= cap && !S.szer.l.concat(S.szer.a).some(q => q.v === i)).slice(-4); if (!ok.length) return null; const v = only ?? pick(ok), V = D.VEVO[v], kk = V.k.filter(kinds(S)), k = R() < .5 && kk.includes('h') ? 'h' : pick(kk), f = { h: 1, l: 1.5, n: .6 }[k], raw = Math.min(cap * .5, rnd(V.q[0], V.q[1])) * f, st = raw > 1000 ? 100 : raw > 200 ? 50 : raw > 50 ? 10 : 5, n = Math.max(5, Math.round(raw / st) * st), dear = klim(S) && klim(S) !== 'ut' || M.seasonOf(S) === 3, u = { h: S.hayPrice0, l: S.fdp.l, n: S.hayPrice0 * 1.15 }[k] * (dear ? rnd(1.2, 1.38) : rnd(1.12, 1.28));
  return { id: S.szer.id++, v, k, n, g: 0, pay: Math.round(n * u / 1e3) * 1e3, days: irnd(5, 9), d: S.day + irnd(3, 5), rep: 4 + v, ch: R() < .38 ? v < 4 ? 'fa' : v < 7 ? 'ezust' : 'arany' : '' };
}
// aszály idején a falu is kér: kevés pénz, sok bizalom
const faluSzer = S => { const n = Math.max(10, Math.min(1500, Math.round(M.hayCap(S) * .12 / 10) * 10)); return { id: S.szer.id++, v: -1, k: 'h', n, g: 0, pay: Math.round(n * D.HAYP[0] / 1e3) * 1e3, days: 8, d: S.day + 6, rep: 14, t: 8, ch: '' }; };
export function szerMorning(S) {
  const Q = S.szer, k = klim(S); Q.l = Q.l.filter(q => q.d >= S.day);
  for (const q of Q.a.filter(q => q.d < S.day)) { const m = Math.round(szerPay(S, q) * q.g / q.n * .5 / 500) * 500; if (m) M.pay(S, m, 'Szerződés'); M.addRep(S, -(4 + Math.max(0, q.v))); M.note(S, vevo(q).n + ': lejárt a szerződés. ' + (m ? 'A leszállított részért ' + M.ft(m) + ' járt.' : 'Nem kaptak semmit.'), 'bad'); } Q.a = Q.a.filter(q => q.d >= S.day);
  if ((k === 'asz' && M.seasonOf(S) === 2 || k === 'tel') && S.klim.f !== M.yearOf(S)) { S.klim.f = M.yearOf(S); Q.l.unshift(faluSzer(S)); Q.w = 1; }
  if (S.day > 3 && S.day >= Q.nx && Q.l.length < 3) { const q = makeSzer(S); if (q) { Q.l.push(q); Q.w = 1; } Q.nx = S.day + (k || M.seasonOf(S) === 3 ? irnd(1, 2) : irnd(2, 3)); }
}
export function takeSzer(S, id) { const Q = S.szer, i = Q.l.findIndex(q => q.id === +id); if (i < 0 || Q.a.length >= SZMAX) return false; const q = Q.l.splice(i, 1)[0]; q.d = S.day + q.days; Q.a.push(q); return true; }
export const szerPay = (S, q) => Math.round(q.pay * M.kaX(S, 'falu') / 500) * 500; // ennyit fizetnek most érte, a munkatárskártyákkal együtt
export const szerCan = (S, q) => Math.min(q.n - q.g, stock(S, q.k));
// részletekben is vihető; a pénz akkor jár, ha minden odaért
export function giveSzer(S, id) {
  const Q = S.szer, q = Q.a.find(x => x.id === +id), n = q ? szerCan(S, q) : 0; if (n <= 0) return null; take(S, q.k, n); q.g += n; if (q.g < q.n) { M.goals(S); return { q, n, done: false }; }
  Q.a.splice(Q.a.indexOf(q), 1); const m = szerPay(S, q); M.pay(S, m, 'Szerződés'); M.addRep(S, q.rep); if (q.t) M.trust(S, q.t); if (q.ch) M.addChest(S, q.ch); S.st.szer++; S.st.szerk += q.n; M.note(S, vevo(q).n + ': megkapták mind a ' + q.n + ' adagot. ' + M.ft(m) + ' járt érte.', 'good'); M.goals(S); return { q, n, m, done: true };
}
export const szerTodo = S => S.szer.a.filter(q => szerCan(S, q) >= q.n - q.g).length + (S.szer.w && S.szer.l.length ? 1 : 0);
export const szBales = S => S.szn > 0 ? Math.min(9, Math.max(1, Math.ceil(S.szn / Math.max(6, M.hayCap(S) * .025)))) : 0; // ennyi fehér bála látszik a tároló mellett
