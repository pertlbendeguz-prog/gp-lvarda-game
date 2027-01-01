// Ládák és munkatárskártyák: nyitás, esélyek, gyűjtemény, szintek, csapat, pecsétek. Tiszta szabály, nem nyúl a képernyőhöz.
// A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
// Ládát arany patkóért is lehet venni: előbb a játékban szerzett patkó fogy (S.gem), utána a boltban vásárolt (tárca), lásd M.spend.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random;

/* ---------- mentés ---------- */
export function upgradeKa(S, old) {
  const nw = !S.ka, K = S.ka ||= { c: {}, on: [], ch: {}, pe: 0, p: [0, 0], free: '', fd: 0, x: {} }; for (const k in D.CHEST) K.ch[k] ??= 0; if ('western' in K.ch) { K.ch.arany += K.ch.western; delete K.ch.western; } // a próbaváltozat Westernládájából Aranyláda lett
  for (const k of ['ladak', 'kupc']) S.st[k] ??= 0;
  for (const k in K.c) if (!D.CARD[k]) delete K.c[k]; K.on = K.on.filter(k => K.c[k]);
  if (nw && old) { K.ch.fa += 1; K.ch.ezust += 1; if (S.goal > 30) K.ch.arany += 1; if (S.goal > 75) K.ch.bajnok += 1; } // a régi lovardák köszöntő ajándéka
  // 3.8.6: a patkolókovács zöld lapból legendás lett; aki már megkapta, első szintű legendásként viszi tovább, a képzés ára visszajár, a többi lapjáért pecsét
  if (!K.pk) { K.pk = 1; const c = K.c.zoli; if (c) { let m = 0, n = c.n; for (let i = 0; i < c.l - 1; i++) { m += D.KAFT[1] * D.KAMUL[i]; n += D.KAN[1][i]; } S.money += m; K.pe += n * D.KAPE[1]; K.c.zoli = { l: 1, n: 0, w: 1 }; S.log.unshift({ d: S.day, x: 'Peti, a patkolókovács legendás lett.' + (m ? ' A képzése ára visszajárt: ' + M.ft(m) + '.' : ''), k: 'good' }); } }
  calcKa(S);
}

/* ---------- hatások ---------- */
export const kaMul = l => 1 + .25 * (l - 1);
export const kaBase = (k, i, l = 1) => { const c = D.CARD[k], E = D.KAEFF[c.e[i]], v = Math.min(E.m ?? 1e9, E.v[c.r] * (i ? .5 : 1) * kaMul(l)); return E.int ? Math.max(1, Math.round(v)) : Math.round(v * 10) / 10; };
export const kaTeam = S => { const n = {}; for (const k of S.ka.on) n[D.CARD[k].t] = (n[D.CARD[k].t] || 0) + 1; return n; };
export const osszMul = n => D.OSSZ.reduce((a, [q, m]) => n >= q ? m : a, 1);
// csapatvezetők ('tars' hatás): ennyi százalékkal erősítik a t csapat dolgozóit; k: akire számoljuk, mert magát senki sem erősíti
export const kaVez = (S, t, k) => { const o = osszMul(kaTeam(S)[t]); return S.ka.on.reduce((a, q) => { const c = D.CARD[q]; return q === k || c.t !== t ? a : c.e.reduce((b, e, i) => e === 'tars' ? b + Math.min(D.KAEFF.tars.m, kaBase(q, i, S.ka.c[q].l) * o) : b, a); }, 0); };
// egy dolgozó kártya i. hatásának szorzója: összhang és csapatvezető együtt (a vezetők egymás vezetését nem erősítik)
export const kaMulAt = (S, k, i = 0) => { if (!S.ka.on.includes(k)) return 1; const c = D.CARD[k], o = osszMul(kaTeam(S)[c.t]); return c.e[i] === 'tars' ? o : o * (1 + kaVez(S, c.t, k) / 100); };
export function calcKa(S) {
  const x = {}; for (const k of S.ka.on) D.CARD[k].e.forEach((e, i) => { if (e !== 'tars') x[e] = (x[e] || 0) + kaBase(k, i, S.ka.c[k].l) * kaMulAt(S, k, i); });
  for (const e in x) { const E = D.KAEFF[e]; x[e] = Math.min(E.m ?? 1e9, E.int ? Math.round(x[e]) : Math.round(x[e] * 10) / 10); } S.ka.x = x; return x;
}
// kaV: a dolgozó kártyák összesített hatása; kaX: szorzóként (+%), kaM: csökkentésként (−%)
export const kaV = (S, e) => S.ka?.x[e] || 0;
export const kaX = (S, e) => 1 + kaV(S, e) / 100;
export const kaM = (S, e) => 1 - kaV(S, e) / 100;

/* ---------- csapat ---------- */
export const kaN = S => Object.keys(S.ka.c).length;
export const kaSlots = S => { const n = kaN(S); return D.KAHELY.reduce((a, [q, m]) => n >= q ? m : a, 3); };
export const kaNext = S => D.KAHELY.find(([q]) => q > kaN(S)) || null;
export function setKa(S, k) { const L = S.ka.on, i = L.indexOf(k); if (!S.ka.c[k]) return false; if (i >= 0) L.splice(i, 1); else if (L.length >= kaSlots(S)) return false; else L.push(k); calcKa(S); M.goals(S); return true; }
export function swapKa(S, was, k) { const i = S.ka.on.indexOf(was); if (i < 0 || !S.ka.c[k] || S.ka.on.includes(k)) return false; S.ka.on[i] = k; calcKa(S); return true; }

/* ---------- szintek, pecsétek ---------- */
export const kaNeed = (S, k) => { const c = S.ka.c[k]; return !c || c.l >= D.KAMAX ? null : { n: D.KAN[D.CARD[k].r][c.l - 1], ft: D.KAFT[D.CARD[k].r] * D.KAMUL[c.l - 1] }; };
const rest = (r, l) => { let s = 0; for (let i = l - 1; i < D.KAMAX - 1; i++) s += D.KAN[r][i]; return s; }; // ennyi lap hiányzik még a legfelső szintig
export const kaUpOk = (S, k) => { const q = kaNeed(S, k); return !!q && S.ka.c[k].n >= q.n; };
export function upKa(S, k) { const q = kaNeed(S, k), c = S.ka.c[k]; if (!q || c.n < q.n || S.money < q.ft) return false; M.pay(S, -q.ft, 'Képzés'); c.n -= q.n; c.l++; calcKa(S); M.note(S, D.CARD[k].n + ' ' + c.l + '. szintre lépett.', 'good'); M.goals(S); return true; }
// egy lap átvétele; visszaadja, új-e, és ha már nincs rá szükség, hány pecsétet ért
export function takeCard(S, k) { const r = D.CARD[k].r, c = S.ka.c[k]; if (!c) { S.ka.c[k] = { l: 1, n: 0, w: 1 }; return { k, nw: 1 }; } if (c.n >= rest(r, c.l)) { S.ka.pe += D.KAPE[r]; return { k, pe: D.KAPE[r] }; } c.n++; return { k, up: kaUpOk(S, k) ? 1 : 0 }; }
export const hivCost = k => D.KAHIV[D.CARD[k].r];
export const hivOk = (S, k) => { const c = S.ka.c[k]; return S.ka.pe >= hivCost(k) && (!c || c.n < rest(D.CARD[k].r, c.l)); };
export function hivKa(S, k) { if (!hivOk(S, k)) return null; S.ka.pe -= hivCost(k); const q = takeCard(S, k); if (q.nw) M.note(S, 'Leszerződtetted: ' + D.CARD[k].n + ', ' + D.CARD[k].j.toLowerCase() + '.', 'good'); M.goals(S); return q; }

/* ---------- ládák ---------- */
export function addChest(S, k, n = 1) { if (!S.ka) return; S.ka.ch[k] += n; M.emit('ladakap', { k, n }); }
export const freeChest = (S, now) => S.ka.free !== M.dayKey(now) && !(S.ka.free > M.dayKey(now)); // naponta egy faláda ingyen, valódi naptári nap szerint
export const chestN = (S, now) => Object.values(S.ka.ch).reduce((a, b) => a + b, 0) + (freeChest(S, now) ? 1 : 0);
export const faCost = S => Math.round(Math.max(60e3, S.ema * .4) / 1e4) * 1e4; // forintért játéknaponta egy faláda
export const faOk = S => S.ka.fd !== S.day;
export function buyFa(S) { const c = faCost(S); if (!faOk(S) || S.money < c) return false; M.pay(S, -c, 'Ládák'); S.ka.fd = S.day; S.ka.ch.fa++; return true; }
export function buyChest(S, k) { const g = D.CHEST[k]?.g; if (!g || !M.spend(S, g)) return false; S.ka.ch[k]++; return true; }
// ritkaság kisorsolása: lo alatt nem lehet, a többi esélye arányosan nő
function rar(o, lo) { let s = 0; for (let i = lo; i < 5; i++) s += o[i]; let r = R() * s; for (let i = lo; i < 5; i++) if (o[i] && (r -= o[i]) < 0) return i; for (let i = 4; i >= lo; i--) if (o[i]) return i; return lo; }
// az azonos ritkaságúak közül a még hiányzó lap kétszer akkora eséllyel jön
function who(S, r) { const L = Object.keys(D.CARD).filter(k => D.CARD[k].r === r), w = L.map(k => S.ka.c[k] ? 1 : 2); let q = R() * w.reduce((a, b) => a + b, 0), i = 0; while (i < L.length - 1 && (q -= w[i]) >= 0) i++; return L[i]; }
export function openChest(S, k, now) {
  const C = D.CHEST[k], K = S.ka; if (!C) return null; if (k === 'fa' && freeChest(S, now)) K.free = M.dayKey(now); else if (K.ch[k] > 0) K.ch[k]--; else return null;
  const L = []; for (let i = 0; i < C.c; i++) {
    let lo = i ? 0 : C.min; K.p[0]++; K.p[1]++; if (K.p[1] >= D.PITY[1][1]) lo = 4; else if (K.p[0] >= D.PITY[0][1]) lo = Math.max(lo, 3);
    const r = rar(C.o, lo); if (r > 2) K.p[0] = 0; if (r > 3) K.p[1] = 0; L.push({ r, ...takeCard(S, who(S, r)) });
  }
  const pe = C.p + kaV(S, 'pecset'); K.pe += pe; S.st.ladak++; L.sort((a, b) => a.r - b.r); // a legritkább a végére marad
  if (K.on.length < 3) for (const q of L) if (q.nw && K.on.length < 3) { K.on.push(q.k); q.on = 1; } calcKa(S); // az első három munkatárs magától munkába áll
  M.goals(S); return { k, L, pe };
}
// mennyi jár biztosan: hány lap van még hátra
export const pityLeft = S => D.PITY.map(([r, n], i) => [r, Math.max(1, n - S.ka.p[i])]);
// jutalomládák: fejezet végén, teljesített mesterségért, versenyeken
export const chapChest = c => c < 3 ? 'ezust' : c < 7 ? 'arany' : 'bajnok';
export const podChest = (t, pl) => D.DOBOGO[t][pl - 1] || ''; // dobogós hely ládája
export const showPod = tier => tier < 5 ? '' : 'n';
// tennivaló jelvény: bontatlan láda vagy léptethető kártya, amire van pénz
export const kaTodo = (S, now) => chestN(S, now) + Object.keys(S.ka.c).filter(k => kaUpOk(S, k) && S.money >= kaNeed(S, k).ft).length;

/* ---------- este ---------- */
export function kaNight(S, notes) { const v = kaV(S, 'kincs'); if (v && R() * 100 < v) { M.addGems(S, 1); notes.push(['good', 'Egy arany patkót találtak a munkatársaid a határban.']); } }
