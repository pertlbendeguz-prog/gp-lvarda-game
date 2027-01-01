// Etetési terv: zab, lucerna és répa lovanként. Aki azt kapja, amire szüksége van, pár nap alatt jól táplált lesz.
// Csak szénán is ellesz mindenki, a terv ráadás. Tiszta szabály, nem nyúl a képernyőhöz; a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), KS = ['z', 'l', 'r'], sum = q => q[0] + q[1] + q[2], ZERO = [0, 0, 0];
export const FEEDK = KS;

export function upgradeFeed(S) {
  S.fdk ??= { z: 0, l: 0, r: 0 }; S.fdp ??= { z: 900, l: 1100, r: 500 }; S.fdo ??= 1; S.fda ??= 0; for (const k of ['fed', 'fcsik']) S.st[k] ??= 0;
}
/* ---------- kinek mi kell ---------- */
const worker = (S, h) => !!(h.job || h.plan || S.guests.some(g => g.h === h.id) || h.gt || h.ht || h.wt || h.ut);
export function feedNeed(S, h) {
  if (h.sick) return 'kimelo'; if (h.age < 3) return 'csiko'; if (h.preg) return 'kanca'; if (M.retired(h) || h.age >= 19) return 'kimelo'; if (!h.own && !h.job) return 'konnyu'; if (h.plan?.r != null || h.gt || h.ut) return 'verseny'; return worker(S, h) || h.trained ? 'munka' : 'konnyu';
}
export const feedOf = h => h.fd || ZERO;
export const hasFeed = h => !!h.fd && sum(h.fd) > 0;
export const feedKey = q => Object.keys(D.FPLAN).find(k => D.FPLAN[k].q.every((v, i) => v === q[i])) || '';
// 0–1: mennyire azt kapja, ami kell neki
export function feedFit(S, h, q = feedOf(h)) { const n = D.FPLAN[feedNeed(S, h)].q; if (!sum(q)) return 0; return clamp(1 - q.reduce((a, v, i) => a + Math.abs(v - n[i]), 0) / sum(n), 0, 1); }
export const oats = (S, h) => Math.max(0, feedOf(h)[0] - D.FPLAN[feedNeed(S, h)].q[0]); // fölös zab: aki nem dolgozik le, azt szúrja
export const fedN = S => S.horses.filter(h => (h.fs || 0) > 69).length;
export const feedTag = (S, h) => { if (!hasFeed(h)) return ['', 'Csak szénát kap']; if (oats(S, h) > 0) return ['r', 'Sok neki a zab']; const f = feedFit(S, h); return f > .95 ? (h.fs || 0) > 69 ? ['g', 'Jól táplált'] : ['g', 'Pont ez kell neki'] : f > .6 ? ['y', 'Majdnem jó'] : ['y', 'Nem ez kell neki']; };
// mi hiányzik vagy sok: rövid tanács a ló lapjára
export function feedTip(S, h) { const q = feedOf(h), n = D.FPLAN[feedNeed(S, h)].q, L = KS.map((k, i) => [n[i] - q[i], D.FEED[k].n.toLowerCase()]).filter(x => x[0]).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0]; return !L ? '' : L[0] > 0 ? 'Több ' + L[1] + ' kellene neki.' : 'Kevesebb ' + L[1] + ' is elég neki.'; }

/* ---------- tervezés ---------- */
export function setFeed(S, h, i, d) { const q = [...feedOf(h)]; q[i] = clamp(q[i] + d, 0, 4); if (sum(q)) h.fd = q; else delete h.fd; M.goals(S); }
export function giveFeed(S, h, k) { if (k === 'szena') delete h.fd; else h.fd = [...D.FPLAN[k].q]; M.goals(S); }
export const suggest = (S, h) => { h.fd = [...D.FPLAN[feedNeed(S, h)].q]; };
export function suggestAll(S) { for (const h of S.horses) suggest(S, h); M.goals(S); }
export const autoOk = S => S.staff.groom > 0;

/* ---------- készlet ---------- */
export const feedCap = S => Math.max(40, Math.round(M.hayCap(S) * 1.4 / 10) * 10); // takarmányonként
export const feedDay = (S, k) => S.horses.reduce((a, h) => a + feedOf(h)[KS.indexOf(k)], 0); // napi fogyás
export const feedLeft = (S, k) => { const n = feedDay(S, k); return n ? Math.floor(S.fdk[k] / n) : 99; };
export const feedCut = (S, k) => k === 'z' ? D.FZAB[M.faluB(S, 'malom')] : D.FPIAC[M.faluB(S, 'piac')]; // a malom és a piac kedvezménye
export const feedPrice = (S, k) => Math.max(50, Math.round(S.fdp[k] * (1 - feedCut(S, k)) / 10) * 10);
export const feedCost = S => KS.reduce((a, k) => a + feedDay(S, k) * feedPrice(S, k), 0);
export function buyFeed(S, k, n, quiet) { n = Math.min(Math.floor(n), feedCap(S) - S.fdk[k]); const c = n * feedPrice(S, k); if (n <= 0 || S.money < c) return 0; M.pay(S, -c, 'Takarmány'); S.fdk[k] += n; if (!quiet) M.emit('hay', n); return n; }
export function feedMorning(S) {
  const s = M.seasonOf(S), R = () => .92 + Math.random() * .18; S.fdp = { z: Math.round(900 * [1.05, 1, .85, 1.15][s] * R() * M.feedMul(S, 'z') / 10) * 10, l: Math.round(1100 * [1, .85, 1, 1.25][s] * R() * M.feedMul(S, 'l') / 10) * 10, r: Math.round(500 * [1.15, 1, .8, 1.1][s] * R() * M.feedMul(S, 'r') / 10) * 10 };
  if (S.fdo) for (const k of KS) { const n = feedDay(S, k); if (n && S.fdk[k] < n * 2) buyFeed(S, k, Math.min(n * 5 - S.fdk[k], Math.max(0, S.money * .3) / feedPrice(S, k)), true); }
}
/* ---------- este: a sim.js endDay hívja ---------- */
export function feedNight(S, notes) {
  if (S.fda && autoOk(S)) for (const h of S.horses) suggest(S, h); const out = [];
  for (const k of KS) { const n = feedDay(S, k); if (S.fdo && n > S.fdk[k]) buyFeed(S, k, n - S.fdk[k], true); }
  for (const h of S.horses) {
    const q = feedOf(h); h.fn = 0; if (!sum(q)) { if (h.fs) h.fs = h.fs < 4 ? 0 : h.fs * .75; continue; } let got = 0; const g = [0, 0, 0]; KS.forEach((k, i) => { g[i] = Math.min(q[i], S.fdk[k]); S.fdk[k] -= g[i]; got += g[i]; if (g[i] < q[i] && !out.includes(k)) out.push(k); });
    const f = feedFit(S, h, g); h.fn = f; if (f > .8) S.st.fed++; h.fs = clamp((h.fs || 0) + (f * 100 - (h.fs || 0)) * .32); if (got && g[0] > D.FPLAN[feedNeed(S, h)].q[0] && !h.mv && !h.out && h.age >= 3) h.ten = clamp((h.ten || 0) + 5 * (g[0] - D.FPLAN[feedNeed(S, h)].q[0]));
    if (h.preg) h.preg.ff = Math.min(1, (h.preg.ff || 0) + h.fs / 100 / 6);
  }
  if (out.length) notes.push(['bad', 'Elfogyott: ' + out.map(k => D.FEED[k].n.toLowerCase()).join(', ') + '. Rendelj a Gazdaság, Etetés lapon.']);
}
// a jól táplált ló éjszakája: több erő, jobb kedv, egészség; a csikó plafonja nő
export function feedHorse(S, h) {
  const f = (h.fs || 0) / 100; if (!f) return; h.en = clamp(h.en + 8 * f + (h.age > 18 ? 4 * f : 0)); h.mood = clamp(h.mood + 2 * f + Math.min(2, feedOf(h)[2]) * 1.2 * f); h.hp = clamp(h.hp + 3 * f); if (!h.own && !h.job && h.sat != null) h.sat = clamp(h.sat + 2 * f);
  if (h.age < 3) { h.fg = (h.fg || 0) + f; if (h.fg >= 5 && (h.fgn || 0) < 3) { h.fg = 0; h.fgn = (h.fgn || 0) + 1; const i = Math.floor(Math.random() * 3); h.p[i] = Math.min(99, h.p[i] + 1); if (h.fgn === 3) { S.st.fcsik++; M.note(S, h.n + ' szépen megerősödött a jó takarmánytól.', 'good'); } } }
}
export const feedGain = h => 1 + .12 * (h.fs || 0) / 100; // az edzés szorzója
export const feedPow = h => 2.5 * (h.fs || 0) / 100; // a verseny ereje
export const feedFoal = m => Math.round(3 * Math.min(1, m.preg?.ff || 0) * 10) / 10; // a csikó plafonja
export const feedTodo = S => S.fdo ? 0 : KS.filter(k => feedDay(S, k) && S.fdk[k] < feedDay(S, k)).length;
