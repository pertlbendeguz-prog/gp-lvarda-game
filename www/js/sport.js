// Az új versenyszámok szabályai: ügyességi verseny, távlovaglás, lovasíjászat, lovaspóló, éjszakai díjugratás, és a téli szánút.
// Mind ugyanazt a díjazást kapja: pénz, hírnév, kokárda, és a dobogósoknak a közös ládák. Tiszta szabály, nem nyúl a képernyőhöz.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, { max, min, round, floor } = Math, clamp = (v, a = 0, b = 100) => max(a, min(b, v)), gauss = () => R() + R() + R() + R() - 2;
export const SPK = Object.keys(D.SPORT);

export function upgradeSport(S) { S.sp ??= {}; for (const k of SPK) S.sp[k] ??= { top: 0, n: 0, pod: 0, best: null, e: 0, ed: 0 }; for (const k of ['sport', 'spwin', 'szanut']) S.st[k] ??= 0; }

/* ---------- a ló tudása: a négy alapképességből nő ki, gyakorlással és versennyel fejlődik ---------- */
const sum = (w, x) => w[0] * x[0] + w[1] * x[1] + w[2] * x[2], W = k => D.SPORT[k];
const FAJTA = { tav: { shagya: 7, akhal: 6, hucul: 3, noniusz: 1, shire: -8, shetl: -8 }, ijasz: { hucul: 4, akhal: 4, quarter: 3, shagya: 3, shire: -6 }, polo: { criollo: 7, quarter: 5, teliver: 4, shire: -9, shetl: -6 }, ugyes: { lipicai: 4, quarter: 4, hucul: 4, hafling: 3, criollo: 3, teliver: -4 } };
export const spP = (h, k) => clamp(round(sum(W(k).w, h.p) + W(k).c * h.calm + (FAJTA[k]?.[h.b] || 0) + (h.id * 3 % 11 - 5) * .5 + 4), 15, 99);
export const spV = (h, k) => min(spP(h, k), max(h.sk?.[k] || 0, spP(h, k) * (.3 + .5 * sum(W(k).w, h.v) / max(1, sum(W(k).w, h.p)))));
export function spGain(S, h, k, m = 1) { const P = spP(h, k), V = spV(h, k), g = (1.3 + (S.b[W(k).b] || 0) * .3) * Math.sqrt(max(0, 1 - V / P)) * (.6 + h.mood / 250) * (h.age > 16 ? .5 : 1) * M.termG(h) * M.kaX(S, 'edzes') * m; (h.sk ||= {})[k] = min(P, V + g); return h.sk[k] - V; }

/* ---------- naptár, nevezés ---------- */
export const spOpen = (S, k) => S.b[W(k).b] >= W(k).lv;
export const spNeed = k => D.BUILD[W(k).b].n + (W(k).lv > 1 ? ' ' + W(k).lv + '. szint' : '');
export const isSp = (S, k, d = S.day) => spOpen(S, k) && d > 1 && W(k).day.includes(M.dayOf({ day: d }));
export const nextSp = (S, k) => { let d = S.day; while (d < 2 || !W(k).day.includes(M.dayOf({ day: d }))) d++; return d; };
export const spTi = (S, k) => { let i = min(D.SPT.length - 1, floor((S.sp?.[k]?.top || 0) / 2)); while (i && S.rep < D.SPT[i].rep) i--; return i; };
export const spT = (S, k) => D.SPT[spTi(S, k)];
export const spN = (S, k) => W(k).n + ', ' + spT(S, k).n.toLowerCase();
export const spFee = (S, k) => spT(S, k).fee * (k === 'polo' ? 2 : 1), spPurse = (S, k) => spT(S, k).purse * (k === 'polo' ? 2 : 1);
export const spStr = (S, k) => spT(S, k).str + min(14, max(0, (S.sp[k].top - 9) * .9));
export const spLeft = (S, k) => (k === 'polo' ? 1 : 1 + (S.b.truck > 2 ? 1 : 0)) - (S.sp[k].ed === S.day ? S.sp[k].e : 0);
export const spToday = S => SPK.filter(k => isSp(S, k) && S.phase === 'day' && spLeft(S, k) > 0);
export const spProblem = (S, h, k) => !h.own ? 'Bérló' : !M.adult(h) ? 'Csikó' : h.bel ? 'Még nincs belovagolva' : h.mh ? 'Még erősödik' : M.retired(h) ? 'Nyugdíjas' : h.sick ? 'Beteg' : h.preg && h.preg.due - S.day < 5 ? 'Hamarosan ellik' : h.shown ? 'Ma már versenyzett' : h.busy && !h.busy.out ? 'Épp dolgozik' : k !== 'ugyes' && h.age < 4 ? 'Négyéves kortól indulhat' : h.en < W(k).en + 6 ? 'Fáradt' : '';
export const spPrac = (S, h, k) => spProblem(S, h, k) || (h.prac ? 'Ma már gyakorolt' : S.phase !== 'day' ? 'Mára vége' : '');
export const spPow = (S, h, r, k) => spV(h, k) * .74 + (r ? (r.v[0] + r.v[1] + r.v[2]) * .05 : 5) + (h.bond[r?.id] || 0) * .05 + ((h.en + h.mood + h.hp) / 3 - 75) * .12 + M.termP(h) + M.kedvP(S, h) + M.kaV(S, 'pont') + (M.padE(h) === 'all' ? 1 : 0);
export const spRiders = (S, h, k) => [...S.riders].sort((a, b) => spPow(S, h, b, k) - spPow(S, h, a, k));
export function spEnter(S, k, hs) { const f = spFee(S, k); if (!isSp(S, k) || spLeft(S, k) < 1 || S.money < f || !hs.length || hs.some(h => spProblem(S, h, k))) return false; M.pay(S, -f, 'Nevezés'); const q = S.sp[k]; if (q.ed !== S.day) { q.ed = S.day; q.e = 0; } q.e++; hs.forEach(h => M.freeH(S, h)); return true; }
export function spBack(S, k) { S.sp[k].e--; M.pay(S, spFee(S, k), 'Nevezés'); } // ha a rajt előtt kiszáll
export const spRiv = (S, k, n = D.SPF[k]) => { const s = spStr(S, k), off = (S.day * 7 + SPK.indexOf(k) * 5) % D.RIVALS.length; return Array.from({ length: n }, (_, i) => { const [r, h] = D.RIVALS[(i + off) % D.RIVALS.length]; return { r, h, e: s + 6 - i * (13 / n) + gauss() * 3.2 }; }); };

/* ---------- eredmények ---------- */
// ügyességi: idő és hiba, hibánként öt másodperc; par: egy jó kör ideje
export const ugyT = q => q.out ? 999 : round((q.t + q.f * 5) * 10) / 10;
export const ugyField = (S, par, n) => { const s = spStr(S, 'ugyes'); return spRiv(S, 'ugyes', n).map(o => { const p = clamp(.3 - (o.e - s) / 90, .06, .6); let f = 0; for (let i = 0; i < 4; i++) if (R() < p * .6) f++; return { ...o, f, t: round(par * (1.16 - s / 420 - (o.e - s) / 260 + gauss() * .035) * 10) / 10 }; }); };
// íjászat: pont; három menet, menetenként három tábla, egy találat legfeljebb 10 pont
export const IJM = 3, ijaszField = (S, n) => { const s = spStr(S, 'ijasz'); return spRiv(S, 'ijasz', n).map(o => ({ ...o, p: clamp(round(20 + s * .55 + (o.e - s) * 1.1 + gauss() * 4), 6, 88) })); };
// távlovaglás: idő és a ló állapota a célban (0–100); aki az állatorvosi kapun fennakad, kiesik
export const tavT = q => q.out ? 9999 : round(q.t - q.c * .25);
export const tavField = (S, par, n) => { const s = spStr(S, 'tav'); return spRiv(S, 'tav', n).map(o => ({ ...o, out: R() < .09 ? 1 : 0, c: round(clamp(70 + (o.e - s) * 1.2 + gauss() * 9, 35, 98)), t: round(par * (1.14 - s / 520 - (o.e - s) / 300 + gauss() * .035)) })); };
// éjszakai díjugratás: a díjugratás szabályai, a saját mezőnyével
export const ejjF = (S) => 8 + min(4, spTi(S, 'ejjel'));
export const ejjField = (S, base) => { const s = spStr(S, 'ejjel'), fn = ejjF(S); return spRiv(S, 'ejjel').map(o => ({ r: o.r, h: o.h, ...M.simRound(0, o.e, s, fn, base) })); };
export function spRank(k, field, me) { const v = { ugyes: (a, b) => ugyT(a) - ugyT(b), tav: (a, b) => tavT(a) - tavT(b), ijasz: (a, b) => b.p - a.p, ejjel: M.better(0) }[k], all = [...field, me].sort(v); return { all, pl: all.indexOf(me) + 1 }; }
// a saját lovasa viszi, a játékos csak nézi a végeredményt
export function spSim(S, k, h, r, par) { const e = spPow(S, h, r, k) + 1, s = spStr(S, k), d = e - s; if (k === 'ugyes') { let f = 0; const p = clamp(.3 - d / 90, .06, .6); for (let i = 0; i < 4; i++) if (R() < p * .6) f++; return { f, t: round(par * (1.16 - s / 420 - d / 260 + gauss() * .035) * 10) / 10 }; } if (k === 'ijasz') return { p: clamp(round(20 + s * .55 + d * 1.1 + gauss() * 4), 6, 88) }; if (k === 'tav') return { out: R() < clamp(.1 - d / 300, .02, .3) ? 1 : 0, c: round(clamp(70 + d * 1.2 + gauss() * 9, 30, 98)), t: round(par * (1.14 - s / 520 - d / 300 + gauss() * .035)) }; if (k === 'ejjel') return M.simRound(0, e, s, ejjF(S)); const a = max(0, round(2.6 + d / 11 + gauss() * 1.5)), b = max(0, round(2.6 - d / 16 + gauss() * 1.5)); return { a, b }; }
export const SPPAR = { ugyes: 62, tav: 210 }; // alapidők, ha a pályát nem járja végig senki
const PRZ = [1, .5, .28, .14], REPP = [16, 10, 7, 4, 2, 1, 1, 0, 0, 0];
// k: versenyszám, hs: a résztvevő lovak, r: lovas vagy semmi, pl: helyezés, x: az eredmény kiírva
export function spFinish(S, k, hs, r, pl, x = '') {
  const T = spT(S, k), i = spTi(S, k), q = S.sp[k], m = hs.length, n = spN(S, k), prize = round((PRZ[pl - 1] || 0) * spPurse(S, k) * M.kaX(S, 'dij') / 1e3) * 1e3; if (prize) M.pay(S, prize, 'Versenydíj'); M.addRep(S, (REPP[pl - 1] || 0) * (.7 + i * .35)); S.st.sport++; q.n++;
  let gain = 0; for (const h of hs) { h.shown = 1; h.en = clamp(h.en - W(k).en); h.clean = clamp(h.clean - 16); h.mood = clamp(h.mood + (pl < 4 ? 10 : -1)); gain += spGain(S, h, k, 2.2); M.moved(S, h, 32); M.kotod(S, h, r ? 1 : 4); if (pl < 4) { h.ros = (h.ros || 0) + 1; M.K.podium(S, h, pl, W(k).n); M.em(S, h, 'cup', pl + '. hely: ' + W(k).n.toLowerCase() + '.'); } } if (r) { r.idle = 0; r.mood = clamp(r.mood + 5); if (pl < 4) r.ros++; for (const h of hs) h.bond[r.id] = clamp((h.bond[r.id] || 0) + 3); }
  if (pl < 4) { q.pod++; S.st.podium++; S.ros.unshift({ pl, d: S.day, tier: i, disc: 0, sp: k, h: hs.map(h => h.n).join(', '), r: r ? r.n : '' }); } if (pl === 1) { S.st.wins++; S.st.spwin++; q.top++; M.addGems(S, 2 + i); } const ap = M.assocPts(S, M.showPts(S, pl, false) * .5), up = spTi(S, k) > i ? spT(S, k).n : '';
  M.note(S, hs.map(h => h.n).join(', ') + ': ' + pl + '. hely, ' + T.n.toLowerCase() + ' (' + W(k).n.toLowerCase() + ')' + (x ? ', ' + x : '') + '.', pl < 4 ? 'good' : ''); if (M.on(S, 'boss') && S.phase === 'day') M.autoAssign(S); const chest = M.podChest('', pl); if (chest) M.addChest(S, chest); M.goals(S); return { pl, prize, ap, gain: gain / m, chest, up };
}
// gyakorlás: naponta egyszer, edzésnek számít. q: 0–1, mennyire sikerült
export function spPracDone(S, h, k, q) { h.prac = 1; M.moved(S, h, 24); h.en = clamp(h.en - round(W(k).en * .7)); h.clean = clamp(h.clean - 8); M.kotod(S, h, 2 + 2 * q); S.st.prac++; const g = spGain(S, h, k, .5 + 1.5 * clamp(q, 0, 1)); M.goals(S); return g; }

/* ---------- lovaspóló: a csapat ---------- */
export const poloL = (S, L) => S.horses.filter(h => !spProblem(S, h, 'polo')).sort((a, b) => spV(b, 'polo') - spV(a, 'polo')).slice(0, 4);
export const poloPow = (S, hs) => { const rs = [...S.riders].sort((a, b) => b.v[2] + b.v[0] - a.v[2] - a.v[0]); return hs.reduce((a, h, i) => a + spPow(S, h, i ? rs[i - 1] : null, 'polo'), 0) / max(1, hs.length); };
export const poloEll = S => D.POLOC[(S.day * 5 + S.sp.polo.top) % D.POLOC.length];
export const poloPl = (a, b) => a > b ? 1 : a === b ? 2 : b - a < 2 ? 3 : 5;

/* ================= téli szánút a vendégekkel ================= */
export const szanHaz = S => S.b.hotel > 0 || S.b.inn > 0;
export const szanOk = S => M.seasonOf(S) === 3;
export const SZANMAX = 2;
export const szanLeft = S => SZANMAX - (S.szand === S.day ? S.szann : 0);
export const szanL = S => S.horses.filter(h => !M.driveProblem(S, h)).sort((a, b) => M.fogV(b) + b.calm * .3 - M.fogV(a) - a.calm * .3).slice(0, 2);
export const szanProblem = S => !szanHaz(S) ? 'Vendégház vagy lovas szálló kell hozzá' : !szanOk(S) ? 'Télen, amikor hó borítja az utat' : S.phase !== 'day' ? 'Mára vége' : szanLeft(S) < 1 ? 'Ma már kétszer mentetek' : szanL(S).length < 2 ? 'Két kipihent, legalább négyéves ló kell hozzá' : '';
// q: 0–1 a hangulat, t: megállók száma
export function szanDone(S, L, q, t, n = 4) { if (S.szand !== S.day) { S.szand = S.day; S.szann = 0; } S.szann++; const st = clamp(Math.ceil(q * 5.1), 1, 5), m = round((45e3 + S.rep * 260 + S.ema * .1) * (.45 + q * .8) * (S.carr?.szan ? 1.35 : 1) * (.7 + t * .1) / 1e3) * 1e3; M.pay(S, m, 'Kocsikázás'); M.addRep(S, 1 + st * 1.6); S.st.szanut++; for (const h of L) { h.en = clamp(h.en - 20); h.clean = clamp(h.clean - 8); h.mood = clamp(h.mood + 6); M.moved(S, h, 30); M.kotod(S, h, 3); M.fogGain(S, h, .5); M.em(S, h, 'ut', 'Csengőkkel szeltük a havat, a vendégek végig énekeltek.'); } if (st > 4) M.addGems(S, 1); M.goals(S); return { st, m }; }
