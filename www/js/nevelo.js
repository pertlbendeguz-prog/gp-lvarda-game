// Bizalom: a csikók kézben nevelése, belovaglás, a kedvenc ló és az emlékkönyve, mentett lovak, visszatérő tanítványok.
// Tiszta szabály, nem nyúl a képernyőhöz. A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, { max, min, round, floor } = Math, pick = a => a[floor(R() * a.length)], irnd = (a, b) => floor(a + R() * (b - a + 1)), clamp = (v, a = 0, b = 100) => max(a, min(b, v));

/* ---------- régi mentések ---------- */
export function upgradeNev(S) {
  S.kedv ??= null; S.ment ??= null; S.mentd ??= S.day + irnd(4, 7); S.tan ??= []; S.tanj ??= null; S.nevauto ??= 0; S.lev15 ??= [];
  for (const k of ['szel', 'termek', 'belov', 'hivas', 'mentve', 'gazdas', 'tanora', 'tanlo']) S.st[k] ??= 0;
  // a már meglévő csikók az életkoruknak megfelelő alapot kapnak, hogy a hátralévő napokban is jó ló lehessen belőlük
  for (const h of S.horses) { if (h.age < 3 && !h.nev) { const t = h.age / 3 * 260, n = nevOf(h); D.NEV.forEach((e, i) => { n[e.k] = round(clamp(t - i * 100)); if (n[e.k]) { n.q[i] = .55; n.c[i] = 1; } }); } if (h.kd == null && h.own) h.kd = min(30, (h.ros || 0) * 3 + (h.home ? 8 : 0)); }
}

/* ---------- kötődés: minden saját lóé hozzád; a kedvencé gyorsabban nő ---------- */
export const kotodes = h => h.kd || 0;
export const isKedv = (S, h) => !!h && S.kedv === h.id;
export function kotod(S, h, n) { if (!h || !h.own) return; const a = h.kd || 0; h.kd = clamp(a + n * (isKedv(S, h) ? 1.8 : 1) * (1 - a / 135)); if ((h.term === 'felenk' || h.term === 'onfeju') && h.kd >= 60) { h.term = 'kiegy'; h.calm = clamp(h.calm + 8, 5, 99); M.note(S, h.n + ' megbízik benned, és kiegyensúlyozott ló lett belőle.', 'good'); em(S, h, 'sziv', 'Megbékélt a világgal, mostantól kiegyensúlyozott.'); } }
export const KDN = ['Még idegen vagy neki', 'Ismeri a hangodat', 'Örül neked', 'Megbízik benned', 'Elválaszthatatlanok vagytok'];
export const kdLv = h => min(4, floor(kotodes(h) / 21));

/* ================= csikónevelés kézben ================= */
export const nevOf = h => h.nev ||= { k: 0, f: 0, v: 0, d: 0, q: [0, 0, 0], c: [0, 0, 0] };
export const nevStep = h => { const n = nevOf(h); return n.k < 100 ? 0 : n.f < 100 ? 1 : n.v < 100 ? 2 : 3; };
export const nevAll = h => { const n = nevOf(h); return (n.k + n.f + n.v) / 300; };
export const nevProblem = (S, h) => h.age >= 3 ? 'Már felnőtt' : !h.own ? 'Bérló' : h.sick ? 'Beteg, hagyd pihenni' : nevOf(h).d === S.day ? 'Ma már foglalkoztatok vele' : S.phase !== 'day' ? 'Mára vége' : '';
export const nevBy = S => S.staff.groom > 0 || S.staff.instr > 0; // van kire bízni
// i: melyik lépés; a harmadik után bármelyik tovább erősíthető, abból lesz a természete
export function nevel(S, h, q, i = nevStep(h), by = false) {
  if (nevProblem(S, h)) return null; const n = nevOf(h), s = nevStep(h); i = s > 2 ? clamp(i, 0, 2) : s; const k = D.NEV[i].k, a0 = n[k]; q = clamp(q, 0, 1);
  const g = (by ? 15 : 17 + 27 * q) * (1 + S.b.foal * .05 + S.b.academy * .05); n.d = S.day; n.q[i] = (n.q[i] * n.c[i] + q) / (n.c[i] + 1); n.c[i]++;
  if (s < 3) { const v = a0 + g; n[k] = min(100, v); if (v > 100 && i < 2) n[D.NEV[i + 1].k] = min(40, n[D.NEV[i + 1].k] + (v - 100) * .6); }
  h.mood = clamp(h.mood + (by ? 2 : 4 + 8 * q)); h.ten = max(0, (h.ten || 0) - 15); if (!by) { kotod(S, h, 2 + 4 * q); S.st.szel++; } const done = s < 3 && n[k] >= 100 && a0 < 100;
  if (done) { M.note(S, h.n + ': ' + ['már odajön a kézhez', 'nyugodtan viseli a kötőféket', 'szépen vezethető'][i] + '.', 'good'); em(S, h, 'csiko', ['Először jött oda magától a kezemhez.', 'Felkerült rá az első kötőfék.', 'Laza száron végig mellettem sétált.'][i]); M.emit('nevel', { h, i }); }
  M.goals(S); return { i, g, v: n[k], done, all: nevStep(h) > 2, term: termOf(h) };
}
// milyen ló lesz belőle, ha most töltené be a hármat
export function termOf(h) { const n = nevOf(h), t = nevAll(h); if (t > .97) { const w = [0, 1, 2].map(i => n.c[i] * .5 + n.q[i] * 3 + (h.id * (i + 3) % 5) * .02); return ['ragaszkodo', 'figyelmes', 'bator'][w.indexOf(max(...w))]; } return t >= .5 ? 'kiegy' : h.calm < 58 ? 'felenk' : 'onfeju'; }
export const termT = h => D.TERM[h.term] || null;
export const termS = h => termT(h)?.s || 0, termG = h => termT(h)?.g || 1, termP = h => termT(h)?.p || 0;
// harmadik születésnap: kialakul a természete, és jöhet a belovaglás
export function felno(S, h, notes) {
  if (!h.own || h.term) return; h.term = termOf(h); const T = D.TERM[h.term]; h.calm = clamp(h.calm + T.c, 5, 99); S.st.termek++; delete h.nev; h.bel = belNew(); notes?.push([T.t === 'y' ? '' : 'good', h.n + ' hároméves lett. Természete: ' + T.n.toLowerCase() + '. Most jöhet a belovaglás.']); em(S, h, 'csiko', 'Betöltötte a hármat. Természete: ' + T.n.toLowerCase() + '.');
}

/* ================= belovaglás ================= */
export const belNew = () => ({ s: 0, p: 0, d: 0, q: 0, n: 0 });
export const raw = h => !!h.bel; // még nincs belovagolva
export const belProblem = (S, h) => !h.bel ? 'Már be van lovagolva' : !h.own ? 'Bérló' : h.sick ? 'Beteg, hagyd pihenni' : h.bel.d === S.day ? 'Mára elég volt neki' : h.en < 25 ? 'Fáradt' : S.phase !== 'day' ? 'Mára vége' : '';
export const belBy = S => S.staff.coach > 0 || S.staff.instr > 0;
export const belAll = h => h.bel ? (h.bel.s + h.bel.p / 100) / 4 : 1;
export function belovagol(S, h, q, by = false) {
  if (belProblem(S, h)) return null; const b = h.bel, s = b.s; q = clamp(q, 0, 1); b.d = S.day; b.q = (b.q * b.n + q) / (b.n + 1); b.n++; b.p += (by ? 52 : 58 + 60 * q) * (1 + S.b.academy * .04 + (h.term === 'figyelmes' ? .1 : 0)); h.en = clamp(h.en - 14); h.clean = clamp(h.clean - 5); M.moved(S, h, 20); if (!by) kotod(S, h, 3 + 4 * q);
  let up = false, fin = false; if (b.p >= 100) { up = true; b.s++; b.p = 0; em(S, h, 'nyereg', ['Magabiztosan jár a futószáron.', 'Először volt rajta nyereg, meg se moccant.', 'Először ültem a hátán!', 'Megvolt az első közös körünk.'][s]); }
  if (b.s > 3) { fin = true; const k = b.q; delete h.bel; h.v = h.v.map((x, i) => min(h.p[i], x + 3 + 5 * k)); h.mood = clamp(h.mood + 12); S.st.belov++; if (k > .74 && (h.term === 'felenk' || h.term === 'onfeju')) { h.term = 'kiegy'; h.calm = clamp(h.calm + 8, 5, 99); } M.note(S, h.n + ' be van lovagolva, munkába állhat.', 'good'); M.emit('belov', h); } M.goals(S); return { s, up, fin, p: fin ? 100 : b.p, q };
}
// akire nem ér rá a gazda: reggelente a gondozók és az edző foglalkozik velük, lassabban, közepes eredménnyel
export function nevMorning(S) { if (!S.nevauto) return 0; let n = 0; for (const h of S.horses) { if (h.own && h.age < 3 && nevBy(S) && !nevProblem(S, h)) { nevel(S, h, .5, nevStep(h), true); n++; } else if (h.bel && belBy(S) && !belProblem(S, h)) { belovagol(S, h, .5, true); n++; } } return n; }
export const nevTodo = S => S.phase !== 'day' ? 0 : S.horses.reduce((a, h) => a + (h.own && (h.age < 3 && nevStep(h) < 3 && !nevProblem(S, h) || h.bel && !belProblem(S, h)) ? 1 : 0), 0);

/* ================= kedvenc ló, emlékkönyv ================= */
// k: a bejegyzés jele (cup, sziv, ut, csiko, nyereg, hold, vihar, toll); csak a kedvencről és a még nevelt lovakról vezetjük
export function em(S, h, k, x) { if (!h?.own || !(isKedv(S, h) || h.nev || h.bel || h.mh || h.ek)) return; const L = h.ek ||= []; if (L[0]?.[2] === x && L[0][0] === S.day) return; L.unshift([S.day, k, x]); if (L.length > 60) L.splice(59, L.length - 60); }
export const kedvOf = S => S.horses.find(h => h.id === S.kedv) || null;
export const kedvProblem = h => !h.own ? 'Csak a saját lovad lehet a kedvenced' : '';
export function setKedv(S, h) {
  if (kedvProblem(h)) return false; if (S.kedv === h.id) { S.kedv = null; return true; } S.kedv = h.id;
  if (!h.ek || !h.ek.length) { h.ek = []; const L = S.tn.filter(e => e.id === h.id).slice(0, 12).map(e => [e.d, e.k === 'gyoz' ? 'cup' : 'csiko', e.x]); h.ek.push(...L); if (h.ros && !L.some(e => e[1] === 'cup')) h.ek.push([S.day, 'cup', 'Eddig ' + h.ros + ' kokárdát nyert.']); }
  em(S, h, 'sziv', 'Mostantól ő a kedvencem.'); kotod(S, h, 6); M.emit('kedv', h); return true;
}
export const emToll = (S, h, x) => { x = String(x || '').trim().slice(0, 120); if (!x) return false; h.ek ||= []; h.ek.unshift([S.day, 'toll', x]); if (h.ek.length > 60) h.ek.length = 60; return true; };
export const emDel = (h, i) => { if (h.ek?.[i]?.[1] === 'toll') h.ek.splice(i, 1); };
// felismer messziről: hívásra odajön; naponta egyszer a hívás is közelebb hoz
export const hivProblem = (S, h) => !h ? 'Még nincs kedvenced' : S.phase !== 'day' ? 'Már alszik' : h.sick ? 'Beteg, pihen' : h.busy ? 'Most dolgozik' : h.age < .3 ? 'Még az anyja mellett van' : '';
export function hiv(S, h) { if (hivProblem(S, h)) return false; if (h.hv !== S.day) { h.hv = S.day; kotod(S, h, 3); h.mood = clamp(h.mood + 4); S.st.hivas++; } M.emit('hiv', h); return true; }
export const kedvP = (S, h) => isKedv(S, h) ? kotodes(h) / 100 * 4 : 0; // versenyen: ismeri a gondolataidat is

/* ================= mentett lovak ================= */
export const mentN = S => S.horses.filter(h => h.mh).length;
export function mentMorning(S) {
  S.ment ??= null; if (S.ment && S.day > S.ment.till) { S.ment = null; S.mentd = S.day + irnd(5, 9); } if (S.ment || S.day < S.mentd || S.day < 5 || S.rep < 40 || mentN(S) > 0) return; const h = M.makeHorse(S, { age: irnd(4, 15), q: -2 + R() * 16, clean: 4, en: 35 });
  h.hp = irnd(12, 24); h.mood = 8; h.calm0 = h.calm; h.calm = min(h.calm, irnd(12, 30)); h.mh = { t: 0, d: 0, n: 0, q: 0, x: irnd(0, D.MENT.length - 1), r: 0 }; h.v = h.v.map(x => max(4, x * .6)); S.ment = { h, till: S.day + 3 }; M.emit('ment', h);
}
export function mentTake(S) { const o = S.ment; if (!o || !M.room(S)) return false; const h = o.h; h.mh.d0 = S.day; M.settle(S, h); S.horses.push(h); S.ment = null; S.mentd = S.day + irnd(14, 22); h.bed = 100; h.ek = []; em(S, h, 'sziv', 'Megérkezett hozzánk. ' + D.MENT[h.mh.x]); M.K.put(S, h); M.note(S, h.n + ' biztonságban van nálad.', 'good'); M.addRep(S, 4); M.emit('horse', h); M.goals(S); return true; }
export function mentNo(S) { S.ment = null; S.mentd = S.day + irnd(8, 13); return true; }
export const mentProblem = (S, h) => !h.mh ? 'Már jól van' : h.mh.d === S.day ? 'Mára elég volt neki' : S.phase !== 'day' ? 'Mára vége' : '';
export function mentWork(S, h, q, by = false) {
  if (mentProblem(S, h)) return null; const m = h.mh, t0 = m.t; q = clamp(q, 0, 1); m.d = S.day; m.n++; m.q = (m.q * (m.n - 1) + q) / m.n; m.t = clamp(m.t + (by ? 9 : 12 + 15 * q)); h.calm = round(min(h.calm0 ?? 60, h.calm + 4 + 5 * q)); h.mood = clamp(h.mood + 6 + 10 * q); h.ten = 0; if (!by) kotod(S, h, 4 + 4 * q);
  for (const [a, x] of [[25, 'Ma már nem lépett hátra, amikor kinyújtottam a kezem.'], [50, 'Elfogadta az almát a tenyeremből.'], [75, 'Magától jött oda a kerítéshez.'], [100, 'A vállamra hajtotta a fejét.']]) if (t0 < a && m.t >= a) em(S, h, 'sziv', x);
  mentCheck(S, h); M.goals(S); return { t: m.t, g: m.t - t0, ok: !!m.r };
}
export const mentNeed = h => [['Bízik benned', h.mh.t, 100], ['Megerősödött', round(h.hp), 70], ['Tiszta', round(h.clean), 50]];
export function mentCheck(S, h) { if (h.mh && !h.mh.r && mentNeed(h).every(x => x[1] >= x[2])) { h.mh.r = 1; h.calm = max(h.calm, h.calm0 ?? 0); M.note(S, h.n + ' meggyógyult, és újra bízik az emberekben.', 'good'); em(S, h, 'sziv', 'Újra egészséges. Most dönthetek a jövőjéről.'); M.emit('mentve', h); } return !!h.mh?.r; }
export function mentKeep(S, h) { if (!h.mh?.r) return false; delete h.mh; delete h.calm0; h.term = 'ragaszkodo'; h.hal = 1; kotod(S, h, 25); S.st.mentve++; M.addRep(S, 10); M.addGems(S, 2); em(S, h, 'sziv', 'Nálunk maradt. Itthon van.'); M.note(S, h.n + ' nálad maradt. Hálás, ragaszkodó ló lett belőle.', 'good'); M.goals(S); return true; }
// három jelentkező, naponta ugyanazok; az illik hozzá a legjobban, akinél a legmagasabb a pont
export function gazdak(h) { const n = D.GAZD.length, best = D.GAZD.map((g, i) => [g.f(h), i]).sort((a, b) => b[0] - a[0]), L = [best[0][1], best[2 + h.id % 2][1], best[4][1]]; return L.sort((a, b) => (a * 7 + h.id) % 5 - (b * 7 + h.id) % 5 || a - b).map(i => ({ i, ...D.GAZD[i], ok: i === best[0][1] })).slice(0, n); }
export function mentGive(S, h, i) {
  if (!h.mh?.r || h.busy || M.lastOwn(S, h)) return null; const g = gazdak(h).find(x => x.i === i); if (!g) return null; S.st.mentve++; S.st.gazdas++; S.lev15.push({ d: S.day + 3, n: h.n, g: g.n, ok: g.ok ? 1 : 0, id: h.id }); if (S.kedv === h.id) S.kedv = null; M.addRep(S, g.ok ? 30 : 12); M.addGems(S, g.ok ? 5 : 2); M.trust(S, g.ok ? 4 : 2); M.leave(S, h); M.note(S, h.n + ' új otthonra talált: ' + g.n + '.', 'good'); M.goals(S); return g;
}

/* ================= visszatérő tanítványok ================= */
export const tanMax = S => 1 + (S.rep > 180 ? 1 : 0) + (S.b.academy ? 1 : 0), tanAkt = S => S.tan.filter(t => !t.r);
export const tanLeir = t => t.n + ' (' + t.age + ' éves)';
export const tanDay = (S, t) => (S.day - t.d0) % 2 === 1;
const TK = [['futo'], ['futo', 'okt'], ['okt', 'futo'], ['ugro', 'okt', 'futo'], ['ugro', 'terep', 'okt', 'futo']];
export function tanMorning(S) {
  if (M.dayOf(S) === 1 && S.day > 1) for (const t of tanAkt(S)) { t.age++; M.note(S, t.n + ' ' + t.age + ' éves lett.', ''); }
  if (S.tanj && S.day > S.tanj.till) S.tanj = null; if (!S.tanj && S.day > 2 && S.b.round && tanAkt(S).length < tanMax(S) && R() < .4) { const used = S.tan.map(t => t.n), L = D.TANN.filter(n => !used.includes(n)); if (L.length) { S.tanj = { n: pick(L), age: irnd(7, 9), look: irnd(0, 9999), w: irnd(0, D.TANW.length - 1), till: S.day + 4 }; M.emit('tanj', S.tanj); } }
}
export function tanTake(S) { const j = S.tanj; if (!j || tanAkt(S).length >= tanMax(S)) return false; S.tanj = null; S.tan.push({ id: S.nid++, n: j.n, age: j.age, look: j.look, lv: 0, x: 0, st: 0, c: 0, d0: S.day, h: {}, L: [[S.day, 'Először jött el hozzánk.']] }); M.note(S, j.n + ' mostantól hozzád jár lovagolni.', 'good'); M.goals(S); return true; }
export const tanKedv = t => { let b = null, n = 0; for (const k in t.h) if (t.h[k] > n) { n = t.h[k]; b = +k; } return n > 1 ? b : null; }; // akivel a legtöbbet járt
// a mai óráik: a sim.js makeGuests hívja, free: szabad-e az a sáv
export function tanGuests(S, free, busy) {
  const out = []; for (const t of tanAkt(S)) { if (!tanDay(S, t)) continue; const k = TK[min(4, t.lv)].find(k => S.b[D.LESSON[k].b] >= (D.LESSON[k].lv || 1)); if (!k) continue; const L = D.LESSON[k]; for (const at of [900, 930, 870, 960, 840, 990, 810, 780, 720, 660]) if (free(at, L.d)) { busy(at, L.d); const w = tanKedv(t), h = S.horses.find(x => x.id === w), g = { id: S.nid++, n: tanLeir(t), k, t: at, lv: min(3, t.lv), wish: null, h: null, s: 'wait', stars: 0, look: t.look, pay: round(L.pay * .6 / 500) * 500, tan: t.id, kid: t.age < 13 ? 1 : 0 }; if (h && M.canWork(S, h)) g.h = h.id; out.push(g); break; } } return out;
}
export function tanDone(S, g, h, st) {
  const t = S.tan.find(x => x.id === g.tan); if (!t || t.r) return; t.c++; t.st += st; S.st.tanora++; if (h) t.h[h.id] = (t.h[h.id] || 0) + 1; t.x += [0, 6, 12, 20, 28, 38][st] * (h && tanKedv(t) === h.id ? 1.15 : 1) * (1 + S.b.academy * .06);
  if (t.x < 100) return; if (t.lv < 5) { t.lv++; t.x = t.lv < 5 ? t.x - 100 : 100; const x = D.TANX[t.lv]; t.L.unshift([S.day, x[0].toUpperCase() + x.slice(1)]); M.note(S, t.n + ' ' + x, 'good'); M.addRep(S, 3); if (h) em(S, h, 'sziv', t.n + ' ' + x); M.emit('tan', t); } else t.x = 100;
}
export const tanKesz = t => !t.r && t.lv > 4 && t.age > 9; // készen áll a csapatba
export const tanVar = t => !t.r && t.lv > 4 && t.age < 10;
export function tanUp(S, t) {
  if (!tanKesz(t)) return null; const q = t.st / max(1, t.c), r = M.makeRider(S, 3 + q * .35); r.n = pick(D.LAST) + ' ' + t.n; r.tal = +(1.2 + q * .08).toFixed(2); r.look = t.look; r.mood = 100; r.tan = t.id; t.r = r.id; S.riders.push(r); const h = S.horses.find(x => x.id === tanKedv(t)); if (h) { h.bond[r.id] = 55; em(S, h, 'sziv', t.n + ' velem nőtt fel, most már versenylovas.'); } t.L.unshift([S.day, 'Belépett a versenycsapatodba.']); S.st.tanlo++; M.addGems(S, 8); M.addRep(S, 15); M.note(S, r.n + ' a tanítványodból lett a versenylovasod.', 'good'); M.emit('tanlo', r); M.goals(S); return r;
}

/* ---------- reggel, este ---------- */
export function nevReg(S) { mentMorning(S); tanMorning(S); return nevMorning(S); }
// a mentett ló éjszakája: gondos tartás mellett naponta erősödik
export function nevHorse(S, h, fed) { if (h.mh) { h.hp = clamp(h.hp + (fed ? 5 : 0) + (S.b.vet ? 2 : 0) + (h.clean > 50 ? 2 : 0)); mentCheck(S, h); } if (h.kd > 40 && h.kd < 97 && S.day % 4 === 0 && h.hv !== S.day - 1) h.kd -= .5; }
export function nevNight(S, notes) { for (const l of S.lev15.filter(l => l.d <= S.day)) notes.push(['good', 'Levél jött ' + l.n + ' új gazdájától (' + l.g + '): ' + (l.ok ? 'jobb társat el sem tudna képzelni.' : 'lassan szokják egymást, de jól vannak.')]); S.lev15 = S.lev15.filter(l => l.d > S.day); if (S.kedv != null && !kedvOf(S)) S.kedv = null; }
