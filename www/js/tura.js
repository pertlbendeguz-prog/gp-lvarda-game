// A lovastúrák szabályai: ki jöhet, mennyibe kerül erőben, mit fizetnek a vendégek, csillagok és a túrafüzet pecsétjei.
import * as D from './data.js';
import * as M from './sim.js';
const { max, min, round, ceil } = Math, clamp = (v, a = 0, b = 100) => max(a, min(b, v));
export const TUK = Object.keys(D.TURA), TUMAX = 2, TUH = 6;

export function upgradeTura(S) { S.tur ??= { d: 0, n: 0, b: {}, f: {}, k: 0 }; S.st.tura ??= 0; }
export const turaLeft = S => TUMAX - (S.tur.d === S.day ? S.tur.n : 0);
export const turaOpen = (S, k) => S.rep >= D.TURA[k].rep || !!S.tur.b[k];
export const turaVen = S => S.b.hotel > 0 || S.b.inn > 0;
// miért nem jöhet ez a ló
export const turaHp = (S, h, k) => !h.own ? 'Bérló' : !M.adult(h) ? 'Csikó' : h.mh ? 'Még erősödik' : h.bel ? 'Még nincs belovagolva' : M.retired(h) ? 'Nyugdíjas' : h.sick || h.hp < 40 ? 'Beteg' : h.preg && h.preg.due - S.day < 8 ? 'Hamarosan ellik' : h.age < 4 ? 'Még fiatal hozzá' : h.shown ? 'Ma már versenyzett' : h.tud === S.day ? 'Ma már túrázott' : h.busy && !h.busy.out ? 'Épp dolgozik' : h.en < D.TURA[k].en + 10 ? 'Fáradt' : '';
export const turaJo = (S, k) => S.horses.filter(h => !turaHp(S, h, k));
// a javasolt csapat: nyugodt, kipihent lovak, akiknek ma nincs más dolguk; elöl a legnyugodtabb vagy a kedvenc
export function turaTeam(S, k, n = 4) { const sz = h => h.calm * .6 + h.en * .5 + (h.plan && !h.td ? -45 : 0) + (S.guests.some(g => g.h === h.id && g.s === 'wait') ? -60 : 0) + (M.isKedv(S, h) ? 30 : 0); return turaJo(S, k).sort((a, b) => sz(b) - sz(a)).slice(0, n).map(h => h.id); }
export const turaProblem = (S, k, L) => !turaOpen(S, k) ? 'Több hírnév kell hozzá' : S.phase !== 'day' ? 'Mára vége' : M.viharOn(S) ? 'Viharban senki sem indul el' : turaLeft(S) < 1 ? 'Ma már két túrán voltatok' : L.length < D.TURA[k].lo ? `Legalább ${D.TURA[k].lo} ló kell hozzá` : '';
// kik ülnek a többi lóra; w: 'klub' vagy 'vendeg'. Ha kevés a klubtag, barátok ugranak be
export function turaRs(S, w, n) { const F = D.TURAN.map((_, i) => D.TURAN[(i + S.day * 5 + S.tur.n * 3) % D.TURAN.length]).map(([a, l]) => ({ n: a, look: l })); if (w === 'vendeg') return F.slice(0, n); const R = [...S.riders].sort((a, b) => b.idle - a.idle || a.mood - b.mood).slice(0, n).map(r => ({ n: r.n, look: r.look, id: r.id })); return [...R, ...F].slice(0, n); }
export const turaPay = (S, k, n, q = .8) => round(D.TURA[k].pay * n * (1 + S.rep / 450) * (S.b.hotel ? 1.15 : 1) * (.35 + q * .8) / 1e3) * 1e3;
export const turaN = S => Object.keys(D.TURAF).filter(k => S.tur.f[k]).length;

export function turaStart(S, k, L) { if (turaProblem(S, k, L)) return false; if (S.tur.d !== S.day) { S.tur.d = S.day; S.tur.n = 0; } S.tur.n++; for (const h of L) M.freeH(S, h); return true; }
export const turaBack = S => { S.tur.n = max(0, S.tur.n - 1); };
// r: a jelenet eredménye { q, com, seen, all, jo, db, er, fo: [látnivalók], out, r: meddig jutottatok }
export function turaDone(S, k, L, rs, w, r) {
  const T = D.TURA[k], u = r.out ? clamp(r.r || 0, 0, 1) : 1, st = r.out ? 0 : clamp(ceil(r.q * 5.15), 1, 5), B = S.tur.b[k], uj = !r.out && !B, o = { st, m: 0, uj, gem: 0, pec: [], rec: false };
  L.forEach((h, i) => { h.tud = S.day; h.en = clamp(h.en - T.en * (.35 + u * .65) * (1.25 - r.er / 250)); h.clean = clamp(h.clean - 14 * u); if (u < .1) return; h.mood = clamp(h.mood + (r.out ? 2 : 3 + st * 1.6)); M.moved(S, h, 40); M.kotod(S, h, i ? 1.5 : 4); if (!r.out) { M.gain(S, h, 2, .35 + T.en / 50); M.em(S, h, 'ut', T.n + ': ' + (i ? 'a csapattal jártuk végig.' : 'mi vezettük a csapatot.')); } });
  for (const f of r.fo || []) if (!S.tur.f[f]) { S.tur.f[f] = S.day; o.pec.push(f); }
  if (!r.out) {
    S.st.tura++; const n = L.length - 1; if (w === 'vendeg') { o.m = turaPay(S, k, n, r.q); M.pay(S, o.m, 'Lovastúra'); M.addRep(S, [0, -2, 0, 2, 4, 6][st] * (.6 + T.en / 40)); } else { M.addRep(S, st * .5); for (const x of rs) { const m = S.riders.find(y => y.id === x.id); if (!m) continue; m.idle = 0; m.mood = clamp(m.mood + 4 + st * 2); m.v[2] = clamp(m.v[2] + .25 * m.tal + T.en / 90); L.slice(1).forEach((h, i) => { if (rs[i] === x) h.bond[m.id] = clamp((h.bond[m.id] || 0) + 3); }); } }
    if (uj) { o.gem = 1; M.addGems(S, 1); } o.rec = !!B && st > B.st; S.tur.b[k] = { n: (B?.n || 0) + 1, st: max(B?.st || 0, st) };
  }
  if (!S.tur.k && turaN(S) === Object.keys(D.TURAF).length) { S.tur.k = S.day; M.addChest(S, 'arany'); o.chest = 'arany'; M.note(S, 'Betelt a túrafüzet: minden látnivalót lefényképeztél.', 'good'); } M.goals(S); return o;
}
