// A falu, ami veled nő: felújítások, bizalom, kérések. Tiszta szabály, nem nyúl a képernyőhöz.
// A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(R() * a.length)], r5 = (v, k = 1e3) => Math.round(v / k) * k;

export function upgradeFalu(S) {
  S.falu ??= { b: {}, w: null, t: 0, k: [], nx: S.day > 4 ? S.day : 5, last: '', dis: 0 }; for (const k in D.FALU) S.falu.b[k] ??= 0; for (const k of ['kerok', 'faluz', 'osztaly']) S.st[k] ??= 0;
}
export const faluB = (S, k) => S.falu?.b[k] || 0;
export const faluSum = S => Object.values(S.falu.b).reduce((a, b) => a + b, 0);
export const faluMax = () => Object.keys(D.FALU).length * 3;
export const faluRank = S => { let i = 0; while (i < D.FRANG.length - 1 && S.falu.t >= D.FRANG[i + 1][0]) i++; return i; };
export function trust(S, n) {
  const F = S.falu, a = faluRank(S); F.t = Math.max(0, F.t + n); const b = faluRank(S); if (b > a) { M.note(S, 'A faluban mostantól így emlegetnek: ' + D.FRANG[b][1].toLowerCase() + '.', 'good'); M.addRep(S, 8 + b * 4); M.addGems(S, b * 2); M.emit('rang', D.FRANG[b][1]); } if (b === D.FRANG.length - 1 && !F.dis) { F.dis = 1; M.addGems(S, 20); }
}
/* ---------- hatások ---------- */
export const faluGuests = S => D.FALUG.ter[faluB(S, 'ter')] + D.FALUG.all[faluB(S, 'all')];
export const faluPay = S => 1 + D.FALUP[faluB(S, 'all')]; // a városi vendégek többet fizetnek
export const faluEv = S => 1 + D.FALUE[faluB(S, 'haz')]; // rendezvények szorzója
export const faluHay = S => D.FSZENA[faluB(S, 'piac')];
export const millInc = S => faluB(S, 'malom') ? r5([0, 9e3, 26e3, 70e3][faluB(S, 'malom')] + S.ema * .004 * faluB(S, 'malom'), 500) : 0;
export const isClass = (S, d = S.day) => faluB(S, 'isk') > 0 && d % 6 === 0 && M.seasonOf({ day: d }) !== 1;
export const nextClass = S => { let d = S.day; for (let i = 0; i < 40; i++, d++) if (isClass(S, d)) return d; return null; };
export const classNeed = S => 1 + faluB(S, 'isk');
export const classH = S => S.horses.filter(h => M.canWork(S, h) && !h.shown && M.calmE(h) >= 58 && h.en >= 20);
export const classPay = S => r5(faluB(S, 'isk') * (70e3 + S.ema * .03), 1e3);
// mit ad a következő szint, egy mondatban
export function faluFx(S, k, l) {
  const pc = v => Math.round(v * 100) + ' százalék'; if (!l) return '';
  return k === 'ter' ? 'Naponta ' + D.FALUG.ter[l] + ' vendéggel több.' : k === 'isk' ? 'Hatnaponta egy osztály, ' + (1 + l) + ' nyugodt ló kell hozzá.' : k === 'malom' ? 'A zab ' + pc(D.FZAB[l]) + 'kal olcsóbb, és naponta jut a haszonból.' : k === 'piac' ? 'A répa és a lucerna ' + pc(D.FPIAC[l]) + 'kal olcsóbb, a széna ' + pc(D.FSZENA[l]) + 'kal drágábban megy el.' : k === 'all' ? 'Naponta ' + D.FALUG.all[l] + ' városi vendég, és mindenki ' + pc(D.FALUP[l]) + 'kal többet fizet.' : 'A rendezvények ' + pc(D.FALUE[l]) + 'kal többet hoznak.';
}
/* ---------- felújítás: egyszerre egy helyen dolgoznak ---------- */
export const faluProblem = (S, k) => { const F = S.falu, l = F.b[k], P = D.FALU[k]; return l > 2 ? 'Teljesen felújítva' : F.w ? F.w.k === k ? 'Dolgoznak rajta' : 'A kőművesek még máshol dolgoznak' : F.t < P.t[l] ? P.t[l] + ' bizalom kell hozzá' : S.money < P.cost[l] ? 'Nincs rá elég pénz' : ''; };
export function faluFix(S, k) { if (faluProblem(S, k)) return false; const P = D.FALU[k], l = S.falu.b[k]; M.pay(S, -P.cost[l], 'Falufejlesztés'); S.falu.w = { k, d: S.day + P.day[l], n: P.day[l] }; M.note(S, P.n + ': elkezdődött a felújítás, ' + P.day[l] + ' nap múlva kész.', 'good'); M.emit('falu', k); return true; }
export const faluLeft = S => S.falu.w ? Math.max(1, S.falu.w.d - S.day) : 0;
function worksDone(S) { const F = S.falu, w = F.w; if (!w || S.day < w.d) return; F.w = null; F.b[w.k]++; const l = F.b[w.k]; trust(S, 3 + l * 2); M.addRep(S, 5 + l * 4); M.note(S, D.FALU[w.k].n + ' elkészült: ' + D.FALU[w.k].d[l - 1].toLowerCase() + '.', 'good'); F.news = { k: w.k, l }; M.emit('faluk', { k: w.k, l }); M.goals(S); }

/* ---------- kérések ---------- */
const fit1 = { nyugi: (S, h) => M.calmE(h) >= 62 && h.clean >= 55, eros: (S, h) => h.en >= 50 && h.hp > 55 && M.size(h) >= .93, poni: (S, h) => M.size(h) < .9, szurke: (S, h) => M.has(h.g, 'G') && h.age >= 4, fogat: (S, h) => h.age >= 4 && h.en >= 35 };
const rank1 = { nyugi: h => M.calmE(h) + h.clean * .4, eros: h => h.en + h.hp * .5, poni: h => h.calm + h.clean * .5, szurke: h => h.clean + h.mood * .5 + h.age, fogat: h => M.fogV(h) + h.clean * .3 };
const NO = { nyugi: 'Nyugodt, tiszta ló kell hozzá', eros: 'Kipihent, erős ló kell hozzá', poni: 'Póni kell hozzá', szurke: 'Szürke ló kell hozzá', fogat: 'Két kipihent, legalább négyéves ló kell hozzá' };
export const kerN = q => q.n;
export const kerPay = (S, q) => Math.round(q.pay * M.kaX(S, 'falu') / 500) * 500; // ennyit fizetnek most érte, a munkatárskártyákkal együtt
const KEN = { nyugi: 12, eros: 32, poni: 12, szurke: 12, fogat: 22 }; // ennyire fárad el benne a ló
const booked = (S, h) => S.guests.some(g => g.h === h.id && g.s === 'wait');
// 0 szabad; 1 van még mára vendége, de bírja utána is; 2 a vendégének másik ló kell
export const kerLoad = (S, q, h) => !booked(S, h) ? 0 : M.enLeft(S, h) >= KEN[D.KER[q.k].by] ? 1 : 2;
export function kerCast(S, q) { const by = D.KER[q.k].by; return S.horses.filter(h => M.canWork(S, h) && !h.busy && !h.shown && h.en >= 30 && fit1[by](S, h)).sort((a, b) => kerLoad(S, q, a) - kerLoad(S, q, b) || rank1[by](b) - rank1[by](a)).slice(0, q.n); }
// van-e ilyen ló egyáltalán, a mai állapotától függetlenül; ha igen, megmondjuk, mi hiányzik még
const kind = { nyugi: h => h.calm >= 62, eros: h => M.size(h) >= .93, poni: h => M.size(h) < .9, szurke: h => M.has(h.g, 'G') && h.age >= 4, fogat: h => h.age >= 4 };
const lack = (S, by, h) => h.sick ? [7, 'beteg'] : h.preg && h.preg.due - S.day < 5 ? [8, 'hamarosan ellik'] : h.shown ? [5, 'ma már versenyzett'] : h.busy ? [1, 'most dolgozik, utána mehet'] : by === 'nyugi' && h.clean < 55 ? [0, 'koszos, előbb ápold le'] : h.en < ({ eros: 50, fogat: 35 }[by] || 30) ? [4, 'ma már fáradt hozzá'] : by === 'eros' && h.hp <= 55 ? [6, 'nincs elég jó erőben'] : by === 'nyugi' ? [3, 'most feszült, mozgasd meg'] : [9, ''];
function kerLack(S, q) { const by = D.KER[q.k].by, L = S.horses.filter(h => h.own && M.adult(h) && !M.retired(h) && kind[by](h)); if (L.length < q.n) return NO[by]; const ok = kerCast(S, q), b = L.filter(h => !ok.includes(h)).map(h => [h, ...lack(S, by, h)]).sort((a, b) => a[1] - b[1])[0]; return b?.[2] ? b[0].n + ' ' + b[2] : NO[by]; }
export const kerAt = (S, q) => { const K = D.KER[q.k]; return K.k === 'ido' ? clamp(K.kd(S) - q.b, 0, q.n) : 0; };
// miért nem megy még; üres, ha teljesíthető
export function kerProblem(S, q) {
  const K = D.KER[q.k]; if (K.hay) return S.hay < q.n ? 'Nincs ennyi szénád, most ' + S.hay + ' adag van' : ''; if (K.feed) return S.fdk[K.feed] < q.n ? 'Nincs ennyi zabod, most ' + S.fdk[K.feed] + ' adag van' : ''; if (K.k === 'ido') return kerAt(S, q) < q.n ? 'Még ' + (q.n - kerAt(S, q)) + ' hiányzik' : ''; if (S.phase !== 'day') return 'Holnap reggel'; return kerCast(S, q).length < q.n ? kerLack(S, q) : '';
}
const EASY = ['szena', 'szant', 'oszt', 'kilov', 'patko', 'gyerek']; // amíg nem ismernek, egyszerű dolgokat kérnek
export const kerMax = S => 1 + (faluRank(S) > 0 ? 1 : 0) + (faluRank(S) > 2 ? 1 : 0);
export function makeKer(S, only) {
  const F = S.falu, l = faluRank(S), L = Object.keys(D.KER).filter(k => k !== F.last && !F.k.some(q => q.k === k) && (!D.KER[k].f || D.KER[k].f(S)) && (only ? k === only : F.t > 7 || EASY.includes(k))); if (!L.length) return null; const k = pick(L), K = D.KER[k], n = K.c || K.q[l];
  return { k, n, d: S.day + (K.day || 6), b: K.kd ? K.kd(S) || 0 : 0, pay: r5(Math.max(45e3, S.ema * .16) * K.m * (.9 + R() * .3)) + (K.hay ? n * S.hayPrice : K.feed ? n * 900 : 0), t: K.t + (l > 2 ? 1 : 0) };
}
export function kerMorning(S) {
  const F = S.falu; worksDone(S); for (const q of F.k.filter(q => S.day > q.d)) { F.k.splice(F.k.indexOf(q), 1); M.note(S, 'Lejárt egy kérés a faluban: ' + D.KER[q.k].n.toLowerCase() + '. Megoldották máshogy.', ''); if (F.t > 9) trust(S, -1); }
  if (S.day >= F.nx && F.k.length < kerMax(S)) { const q = makeKer(S); if (q) { F.k.push(q); F.last = q.k; F.nx = S.day + 2; F.nw = 1; } }
}
export function kerDo(S, i) {
  const q = S.falu.k[i]; if (!q || kerProblem(S, q)) return null; const K = D.KER[q.k]; let L = [], wait = []; if (K.hay) S.hay -= q.n; else if (K.feed) S.fdk[K.feed] -= q.n; else if (K.k === 'most') { L = kerCast(S, q); for (const h of L) { h.en = clamp(h.en - KEN[K.by]); for (const g of S.guests.filter(g => g.h === h.id && g.s === 'wait').sort((a, b) => b.t - a.t)) if (M.enLeft(S, h) < 0) { g.h = null; wait.push(g); } h.clean = clamp(h.clean - 6); h.mood = clamp(h.mood + 4); M.moved(S, h, 22); if (K.by === 'fogat') { h.dr = (h.dr || 0) + 1; M.fogGain(S, h, .8); } } }
  S.falu.k.splice(i, 1); S.st.kerok++; const m = kerPay(S, q); M.pay(S, m, 'Szívesség'); M.addRep(S, 3 + q.t); trust(S, q.t); S.falu.nx = Math.max(S.falu.nx, S.day + 1); M.note(S, D.KER[q.k].n + ': ' + D.FNEP[K.who].n + ' nagyon hálás.', 'good'); M.autoAssign(S, wait); if (M.on(S, 'boss') && S.phase === 'day' && L.length) M.autoAssign(S); M.goals(S); return { q, m, L, who: K.who, left: wait.filter(g => !g.h).length };
}
export const kerReady = S => S.falu.k.filter(q => !kerProblem(S, q)).length;

/* ---------- este ---------- */
export function faluNight(S, notes) {
  const m = millInc(S); if (m) M.pay(S, m, 'Malom'); if (!isClass(S)) return; const n = classNeed(S), L = classH(S).sort((a, b) => M.calmE(b) - M.calmE(a)).slice(0, n), q = L.length / n; if (!L.length) { notes.push(['bad', 'Ma osztály jött lovasórára, de nem volt nyugodt, kipihent lovad.']); return; } const p = r5(classPay(S) * (.3 + .7 * q)); M.pay(S, p, 'Iskola'); for (const h of L) { h.en = clamp(h.en - 10); h.mood = clamp(h.mood + 3); M.moved(S, h, 14); } S.st.kids += Math.round(6 * faluB(S, 'isk') * q); S.st.osztaly++; M.addRep(S, 3 + faluB(S, 'isk') * 2);
  notes.push(['good', 'Az iskolából egy osztály jött lovasórára, ' + (q < 1 ? 'de csak ' + L.length + ' nyugodt ló jutott nekik.' : 'mindenki sorra került.')]); if (R() < .3 && S.appl.length < 4) { const a = M.makeRider(S, clamp(S.rep / 240, 0, 4)); a.tal = +(1.2 + R() * .3).toFixed(2); S.appl.push(a); notes.push(['good', a.n + ' az iskolai lovasórán szeretett bele a lovakba, és jelentkezett a klubba.']); }
}
export const faluTodo = S => S.phase !== 'day' ? 0 : kerReady(S) + (S.falu.news ? 1 : 0);
