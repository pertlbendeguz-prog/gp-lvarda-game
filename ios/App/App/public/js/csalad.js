// Törzskönyv: családfa, vérvonalak, színkönyv és tenyésztési napló. Tiszta szabály, nem nyúl a képernyőhöz.
import * as D from './data.js';
import * as M from './sim.js';
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) || 1; }, seeded = s => { let v = hash(s) % 2147483647 || 7; return () => { v = v * 48271 % 2147483647; return v / 2147483647; }; };

export function upgradeTree(S) {
  S.reg ??= {}; S.lines ??= []; S.tn ??= []; S.lnn ??= 1; if (typeof S.szk === 'number') { S.szv = S.szk; S.szk = coatBook(S); } S.szk ??= {};
  if (S.regok) return; S.regok = 1; for (const h of S.horses) if (h.own) put(S, h); for (const h of S.horses) if (h.home) S.szk[coatKey(h.g)] ??= S.day;
  // a régi csikók születése visszamenőleg bekerül a naplóba, az életkorukból számolva
  if (!S.tn.length) S.tn = S.horses.filter(h => h.home && h.par).map(h => ({ d: Math.max(1, Math.round(S.day - Math.min(3, h.age) * 6 - Math.max(0, h.age - 3) * 12)), k: 'szul', id: h.id, x: h.n + ' megszületett: ' + h.par[0] + ' és ' + h.par[1] + ' csikója' })).sort((a, b) => b.d - a.d).slice(0, 60);
}
// a 3.8.0-ban a „Ki kapjon szenázst?” gomb egy számmal írta felül a színkönyvet; a naplóból és a törzskönyvből újra összeáll
function coatBook(S) {
  const o = {}, add = (c, d) => { if (COATS.includes(c)) o[c] = Math.min(o[c] ?? d, d); }; for (const e of S.tn) { const m = e.k === 'szin' && /: ([^:]+)$/.exec(e.x); if (m) add(m[1], e.d); }
  const L = Object.values(S.reg), d0 = Math.min(S.day, ...L.map(r => r.d || S.day)); for (const r of L) if (r.home && r.g) add(coatKey(r.g), r.d || d0); return o; // akinek nincs napja, a könyv megnyitása előtt született
}
/* ---------- törzskönyvi lap: ami akkor is megmarad, ha a ló már nincs a tanyán ---------- */
const best = h => h.p.indexOf(Math.max(...h.p));
export function put(S, h) {
  const o = S.reg[h.id] || {}; return S.reg[h.id] = { ...o, id: h.id, n: h.n, b: h.b, sex: h.sex, g: h.g, sock: h.sock ?? o.sock ?? 0, blaze: h.blaze ?? o.blaze ?? 0, p: [...h.p], calm: h.calm, ...(h.home ? { home: 1 } : {}), ...(h.pid ? { q: h.pid } : {}), ...(h.par ? { pn: h.par } : {}), ...(h.gen ? { gen: h.gen } : {}), ...(h.ln ? { ln: h.ln } : {}), ...(h.ros ? { ros: h.ros } : {}), ...(h.jegy?.length ? { j: h.jegy.length } : {}), ...(o.d ? { d: o.d } : {}) };
}
export const live = (S, id) => S.horses.find(h => h.id === id);
export const recOf = (S, id) => { const h = typeof id === 'number' ? live(S, id) : null; return h ? put(S, h) : S.reg[id] || ghostOf(S, id); };
// akinek nem ismerjük a szüleit, annak a tenyésztője lapjáról írjuk be őket: a színük és a képességük illik a csikójukéhoz
function ghost(c, w) {
  const r = seeded(c.id + w), B = D.BREEDS[c.b].g, N = w === 'k' ? D.NAMES_K : D.NAMES_M, g = {}; for (const k in c.g) { const a = c.g[k][w === 'k' ? 0 : 1], q = B[k] ?? 0, o = r() < q ? k : 'n'; g[k] = r() < .5 ? a + o : o + a; }
  const nm = c.pn?.[w === 'k' ? 0 : 1] || N[Math.floor(r() * N.length)], s = w === 'k' ? 1 : -1; return { id: c.id + w, n: nm, b: c.b, sex: w === 'k' ? 'k' : 'm', g, sock: Math.floor(r() * 16), blaze: Math.floor(r() * 4), p: c.p.map((x, i) => clamp(Math.round(x + s * ((hash(c.id + 'p' + i) % 15) - 7) - 2), 15, 97)), calm: clamp(Math.round(c.calm + s * ((hash(c.id + 'c') % 19) - 9)), 5, 99), out: 1 };
}
const ghostOf = (S, id) => { const m = /^(.*)([km])$/.exec(id); if (!m) return null; const c = /^\d+$/.test(m[1]) ? recOf(S, +m[1]) : ghostOf(S, m[1]); return c ? ghost(c, m[2]) : null; };
export function parents(S, c) { const q = c.q || []; return ['k', 'm'].map((w, i) => (q[i] != null && (live(S, q[i]) || S.reg[q[i]]) ? recOf(S, q[i]) : ghost(c, w))); }
export const kids = (S, id) => Object.values(S.reg).filter(r => r.q?.includes(id)).map(r => recOf(S, r.id));
export const sibs = (S, c) => c.q ? Object.values(S.reg).filter(r => r.id !== c.id && r.q && (r.q[0] === c.q[0] && c.q[0] != null || r.q[1] === c.q[1] && c.q[1] != null)).map(r => recOf(S, r.id)) : [];
export const face = r => ({ ...r, id: typeof r.id === 'number' ? r.id : 1e9 + hash(r.id) % 1e6, age: 9, clean: 100 }); // felnőtt arcképhez
export const bestOf = r => { const i = best(r); return [i, r.p[i]]; };

/* ---------- színkönyv ---------- */
export const coatKey = g => M.coatName(g, 8).replace(/almásszürke|fehérszürke|sötétszürke/, 'szürke');
export const COATS = ['pej', 'fekete', 'sárga', 'szürke', 'fakó', 'izabella', 'füstös fekete', 'krém', 'pejderes', 'vörösderes', 'deres'].flatMap(c => [c, c + ' tarka', c + ' párducfoltos']);
export const coatN = S => COATS.filter(c => S.szk[c]).length;

/* ---------- napló ---------- */
export function log(S, k, id, x) { S.tn.unshift({ d: S.day, k, id, x }); if (S.tn.length > 140) S.tn.length = 140; }

/* ---------- vérvonalak ---------- */
export const LINEL = [0, 20, 60, 140, 300], LINEN = ['Új vérvonal', 'Ígéretes', 'Elismert', 'Híres', 'Legendás'], LINEB = [2, 3, 4, 6, 8];
export const lineOf = (S, h) => S.lines.find(l => l.id === h.ln);
export const lineLv = l => { let i = 0; while (i < 4 && l.x >= LINEL[i + 1]) i++; return i; };
export const lineAdd = (S, h, n) => { const l = h.ln && lineOf(S, h); if (!l) return; const a = lineLv(l); l.x += n; if (lineLv(l) > a) { M.note(S, 'A ' + l.n + ' vérvonal: ' + LINEN[lineLv(l)].toLowerCase() + '.', 'good'); log(S, 'vonal', l.f, l.n + ' vérvonal: ' + LINEN[lineLv(l)].toLowerCase() + ' lett'); M.addRep(S, 12); } };
export const lineCost = S => 2e6 * (S.lines.length + 1);
export const LINEMAX = 5;
export const lineProblem = (S, h) => !h.own || !M.adult(h) ? 'Felnőtt, saját ló kell hozzá' : h.sex === 'h' ? 'Herélt nem alapíthat vérvonalat' : h.ln ? 'Már vérvonalhoz tartozik' : S.lines.length >= LINEMAX ? 'Már öt vérvonalad van' : !(h.home || h.ros > 2 || kids(S, h.id).length) ? 'Saját nevelésű ló, legalább 3 kokárda vagy egy csikó kell hozzá' : S.money < lineCost(S) ? 'Nincs rá elég pénz' : '';
export function foundLine(S, h, name, a) { if (lineProblem(S, h)) return false; M.pay(S, -lineCost(S), 'Alapítás'); const l = { id: S.lnn++, n: String(name || h.n).trim().slice(0, 18) || h.n, f: h.id, a: a ?? best(h), x: 0, d: S.day }; S.lines.push(l); h.ln = l.id; for (const k of kids(S, h.id)) { const q = live(S, k.id); if (q && !q.ln) { q.ln = l.id; put(S, q); l.x += 3; } } put(S, h); S.st.lines++; log(S, 'vonal', h.id, h.n + ' vérvonalat alapított: ' + l.n); M.note(S, 'Törzskönyvbe került: ' + l.n + ' vérvonal.', 'good'); M.emit('line', l); M.goals(S); return true; }
export const members = (S, l) => Object.values(S.reg).filter(r => r.ln === l.id).map(r => recOf(S, r.id));
export const lineSell = (S, h) => { const l = h.ln && lineOf(S, h); return l ? 1 + (lineLv(l) + 1) * .05 : 1; };

/* ---------- események, a sim.js hívja ---------- */
// apa felvétele a könyvbe fedeztetéskor (idegen mén is)
export const sireRec = s => ({ sock: s.sock, blaze: s.blaze, ln: s.ln || null });
export function born(S, f, m, s) {
  put(S, m); if (!S.reg[s.id] && s.id != null) S.reg[s.id] = { id: s.id, n: s.n, b: s.b, sex: 'm', g: s.g, sock: s.sock ?? s.id % 16, blaze: s.blaze ?? s.id % 4, p: [...s.p], calm: s.calm, ...(s.pid ? { q: s.pid } : {}), ...(s.gen ? { gen: s.gen } : {}), ext: 1 };
  const l = S.lines.find(x => x.id === (m.ln || s.ln)); if (l) { f.ln = l.id; f.p[l.a] = Math.min(99, f.p[l.a] + LINEB[lineLv(l)]); lineAdd(S, f, 3); }
  put(S, f); S.reg[f.id].d = S.day; const c = coatKey(f.g), nw = !S.szk[c]; log(S, 'szul', f.id, f.n + ' megszületett: ' + m.n + ' és ' + s.n + ' csikója'); if (nw) { S.szk[c] = S.day; M.addGems(S, 2); log(S, 'szin', f.id, 'Új szín a színkönyvben: ' + c); const n = coatN(S); if (n === 11 || n === COATS.length) M.addGems(S, n === 11 ? 20 : 50); }
}
export function left(S, h) { if (!h.own) return; const r = put(S, h); r.sold = S.day; if (h.home) log(S, 'elad', h.id, h.n + ' új gazdához került'); if (!r.home && !r.ln && !Object.values(S.reg).some(x => x.q?.includes(h.id))) delete S.reg[h.id]; }
export function podium(S, h, pl, what) { if (!h.home && !h.ln) return; lineAdd(S, h, pl === 1 ? 8 : 4); if (h.home) log(S, 'gyoz', h.id, h.n + ': ' + pl + '. hely, ' + what); }
export function graded(S, h, j) { lineAdd(S, h, 2); log(S, 'jegy', h.id, h.n + ' új jegye: ' + j); }
