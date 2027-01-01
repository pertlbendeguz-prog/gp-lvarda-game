// Szín és jegyek: gének, színnevek, árnyalat, fej- és lábjegyek, és hogy melyik fajtához mi illik. Tiszta szabály, nem nyúl a képernyőhöz.
// Fajtánként a data.js-ben: g (gének esélye; 0 vagy hiányzik: soha, 1: mindig), mj (fejjegy és lábjegy esélye, legnagyobb fejjegy), sh (árnyalat közepe és szórása).
import * as D from './data.js';
const clamp = (v, a = 0, b = 99) => Math.max(a, Math.min(b, v)), int = Math.round;
/* ---------- gének ---------- */
// E fekete, A agouti, C krém, G szürkülő, T tarka, R deres, L párducfolt, D vadas (hátszíj); a régi lovakból a későbbi gének hiányoznak, ott üresnek számítanak
const DOM = ['E', 'A', 'C', 'G', 'T', 'R', 'L', 'D'];
export const has = (g, k) => !!g[k] && (g[k][0] === k || g[k][1] === k);
export const dbl = (g, k) => !!g[k] && g[k][0] === k && g[k][1] === k;
export function rollGenes(bk, r = Math.random) { const p = D.BREEDS[bk].g, g = {}; for (const k of DOM) { const q = p[k] ?? 0, al = () => r() < q ? k : 'n'; g[k] = al() + al(); } return g; }
// illik-e a szín a fajtához, és ha nem, a legközelebbi, ami igen (foltos fríz nincs)
export const fits = (g, bk) => { const p = D.BREEDS[bk].g; return DOM.every(k => (p[k] ?? 0) > 0 ? p[k] < 1 || has(g, k) : !has(g, k)); };
export function fitGenes(g, bk) { const p = D.BREEDS[bk].g, o = { ...g }; for (const k of DOM) { const q = p[k] ?? 0; if (!q && has(g, k)) o[k] = 'nn'; else if (q >= 1 && !has(g, k)) o[k] = k + k; } return o; }
const cross = (a, b) => { const g = {}, c = () => Math.random() < .5 ? 0 : 1; for (const k of DOM) g[k] = (a[k] || 'nn')[c()] + (b[k] || 'nn')[c()]; return g; };
// keresztezésnél a csikó annak a szülőnek a fajtájához tartozik, amelyikhez a színe illik
export function foalGenes(m, f) { const g = cross(m.g, f.g), L = Math.random() < .5 ? [m.b, f.b] : [f.b, m.b], b = L.find(x => fits(g, x)) || L[0]; return { b, g: fitGenes(g, b) }; }
export function foalColors(m, f) { const q = {}, N = 400; for (let i = 0; i < N; i++) { const n = coatName(foalGenes(m, f).g).replace(/almásszürke|fehérszürke|sötétszürke/, 'szürke'); q[n] = (q[n] || 0) + 1 / N; } return Object.entries(q).sort((x, y) => y[1] - x[1]).slice(0, 5); }

/* ---------- jegyek ---------- */
// h.mk: [fejjegy, mérete, lábjegy bal első, jobb első, bal hátsó, jobb hátsó, árnyalat 0 világos 99 sötét, minta magja, apróságok bitjei]
export const FEJ = ['', 'virágos homlok', 'csillag', 'csillag és csík', 'keskeny hóka', 'hóka', 'lámpás'];
export const ORR = 1, CSB = 2, CSJ = 4, HERM = 8; // orrfolt, csókaszem bal és jobb, hermelin a pártán
const shadeOf = (bk, r) => { const [c, s] = D.BREEDS[bk].sh || [45, 30]; return int(clamp(c + (r() + r() + r() - 1.5) * s * 1.35)); };
// csókaszem: nem a fehér fej okozza, hanem a splash minta. A legtöbb lámpás sabino eredetű és sötét szemű, ezért csak ott gyakoribb, ahol a splash megvan a fajtában
const SPLASH = { paint: .34, quarter: .16, shetl: .15, musztang: .1, criollo: .1, appa: .1, morgan: .1 };
const szem = (bk, r, face, szulo = 0) => { const p = (szulo ? .5 : SPLASH[bk] || .025) * (face === 6 ? 1 : face === 5 ? .15 : .012); if (r() >= p) return 0; const v = r(); return v < .5 ? CSB | CSJ : v < .75 ? CSB : CSJ; };
export function rollMarks(bk, r = Math.random) {
  const [f, l, top = 6] = D.BREEDS[bk].mj || [.5, .42], w = (r() + r()) / 2; let face = 0, bits = 0; // w: mennyi fehérre hajlamos, közös a fejre és a lábra
  if (r() < f * (.6 + .8 * w)) { const v = r() * .62 + w * .5 + (f - .5) * .2; face = v < .13 ? 1 : v < .37 ? 2 : v < .5 ? 3 : v < .6 ? 4 : v < .84 ? 5 : 6; }
  const leg = i => { if (r() > l * (i < 2 ? .76 : 1.2) * (.45 + 1.1 * w)) return 0; const v = r() * .8 + w * .4 + (l > .9 ? .45 : 0); return v < .26 ? 1 : v < .56 ? 2 : v < .9 ? 3 : 4; }, L = [0, 1, 2, 3].map(leg);
  if (r() < f * .24) bits |= ORR; if (r() < .3) bits |= HERM; face = Math.min(face, top); bits |= szem(bk, r, face);
  return fitMarks(bk, [face, int(r() * 99), ...L, shadeOf(bk, r), int(r() * 999), bits]);
}
export function fitMarks(bk, mk) { const [, l, top = 6] = D.BREEDS[bk].mj || [0, 1], o = [...mk]; if (o[0] > top) o[0] = top; if (!l) o[2] = o[3] = o[4] = o[5] = 0; if (top < 3) o[8] = 0; if (bk === 'friz') { o[1] = Math.min(o[1], 30); o[6] = Math.max(o[6], 60); } return o; }
// a csikó jegyei: hol az anyjáé, hol az apjáé, hol egyiké sem
export function foalMarks(bk, m, f) {
  const a = marks(m), b = marks(f), n = rollMarks(bk), t = (a[6] + b[6]) / 2 + (Math.random() + Math.random() - 1) * 26;
  const o = n.map((x, i) => { if (i > 5) return x; const u = Math.random(); return u < .36 ? a[i] : u < .72 ? b[i] : x; }); o[6] = int(clamp(t * .7 + n[6] * .3)); o[8] = o[8] & ~6 | szem(bk, Math.random, o[0], (a[8] | b[8]) & 6); return fitMarks(bk, o);
}
// 3.11 előtti ló: a régi hóka és zokni megmarad, csak kap hozzá formát, méretet és árnyalatot; az azonosítóból számoljuk, ezért mindig ugyanaz
const seeded = s => { let v = (Math.floor(Math.abs(s)) * 2654435761 % 2147483646) + 1; const r = () => { v = v * 48271 % 2147483647; return v / 2147483647; }; r(); r(); return r; };
function oldMarks(h) {
  const r = seeded(h.id || 1), o = rollMarks(h.b, r), z = h.sock || 0, [, l] = D.BREEDS[h.b].mj || [.5, .42]; o[0] = [r() < .2 ? 1 : 0, r() < .5 ? 3 : 4, r() < .18 ? 6 : 5, 2][h.blaze || 0];
  for (let i = 0; i < 4; i++) { const v = r(), keep = l > .2 || r() < l * 2; o[2 + i] = z >> i & 1 && keep ? v < .18 ? 1 : v < .5 ? 2 : v < .86 ? 3 : 4 : 0; } o[8] = o[8] & ~6 | szem(h.b, r, o[0]); return fitMarks(h.b, o);
}
const jo = m => Array.isArray(m) && m.length === 9 && m.every(Number.isFinite); // sérült adatból fekete ló lenne
export const marks = h => jo(h.mk) ? h.mk : oldMarks(h);
// betöltéskor: a régi lovak jegyei rögzülnek, és ami a fajtában nem létezik, az a fajta színére vált
export function upgradeSzin(S) {
  const all = [...S.horses, ...S.market, ...S.studs, ...S.board, ...(S.auc?.lots || []).map(l => l.h).filter(Boolean)]; for (const h of all) { if (!S.szf && !h.sun && !h.star && D.BREEDS[h.b]) h.g = fitGenes(h.g, h.b); h.mk = marks(h); const s = h.preg?.sire; if (s && !jo(s.mk) && D.BREEDS[s.b]) { s.g = fitGenes(s.g, s.b); s.mk = oldMarks(s); } }
  for (const r of Object.values(S.reg || {})) if (!jo(r.mk) && D.BREEDS[r.b]) { const h = all.find(x => x.id === r.id); r.g = h ? h.g : fitGenes(r.g, r.b); r.mk = h ? h.mk : oldMarks(r); } S.szf = 1;
}

/* ---------- nevek ---------- */
export const legyes = (g, age, mk) => has(g, 'G') && age >= 10 && mk[7] % 3 === 0; // apró pöttyökkel teleszórt öreg szürke
// t: az árnyalat, ha számít (a színkönyv és a tenyésztési esélyek nélküle kérik)
export function coatName(g, age = 8, t = null) {
  const e = has(g, 'E'), a = has(g, 'A'), c = has(g, 'C'), cc = dbl(g, 'C'), d = has(g, 'D'), sh = (...L) => { if (t == null) return ''; for (const [m, x] of L) if (t < m) return x; return ''; };
  let n = cc ? 'krém' : d ? (!e ? 'vörösfakó' : a ? 'vadas fakó' : 'egérfakó') : !e ? (c ? 'izabella' : sh([20, 'világos'], [72, ''], [100, 'sötét']) + 'sárga') : a ? (c ? sh([25, 'világos'], [75, ''], [100, 'sötét']) + 'fakó' : sh([20, 'világos'], [48, ''], [66, 'meggy'], [88, 'sötét'], [100, 'fekete']) + 'pej') : (c ? 'füstös fekete' : sh([28, 'nyári '], [78, ''], [100, 'holló']) + 'fekete');
  if (has(g, 'R')) n = !e && !c ? 'vörösderes' : e && a && !c && !d ? 'pejderes' : 'deres';
  if (has(g, 'G')) n = age < 4 ? 'sötétszürke' : age < 9 ? 'almásszürke' : 'fehérszürke';
  if (has(g, 'L')) n = n + ' párducfoltos'; else if (has(g, 'T')) n = n + ' tarka';
  return n;
}
export const coatOf = (h, age = h.age) => { const m = marks(h); return legyes(h.g, age, m) && !has(h.g, 'T') && !has(h.g, 'L') ? 'legyes szürke' : coatName(h.g, age, m[6]); };
// a jegyek egy mondatban; a tarka és a fehér ló lábai maguktól fehérek, ott a lábjegyet nem soroljuk
export function markText(h) {
  const m = marks(h), L = [], p = has(h.g, 'T') && !has(h.g, 'L'), n = m.slice(2, 6), k = n.filter(x => x).length, hi = Math.max(...n); if (dbl(h.g, 'C')) return 'Kék szemű.';
  if (m[0]) L.push(FEJ[m[0]]); if (m[8] & ORR && m[0] !== 6) L.push('orrfolt'); if (m[8] & (CSB | CSJ)) L.push((m[8] & 6) === 6 ? 'két csókaszem' : 'egy csókaszem');
  if (k && !p) L.push(['', 'egy', 'két', 'három', 'négy'][k] + ' ' + (hi === 4 && Math.min(...n.filter(x => x)) === 4 ? 'harisnyás' : 'kesely') + ' láb'); if (!L.length) return 'Jegytelen.';
  return 'Jegyei: ' + L.join(', ') + '.';
}
