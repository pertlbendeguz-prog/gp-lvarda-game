// A tanya új élete: téli bunda és nyírás, kutya, macska, tyúkok, vihar, kert és gyümölcsös, ménesi sétány, tereprendezés, erdei kunyhó.
// Tiszta szabály, nem nyúl a képernyőhöz. A sim.js-szel kölcsönösen hivatkoznak egymásra, ezért itt a modul szintjén semmi nem fut le.
import * as D from './data.js';
import * as M from './sim.js';
const R = Math.random, { max, min, round, floor, hypot, abs } = Math, pick = a => a[floor(R() * a.length)], irnd = (a, b) => floor(a + R() * (b - a + 1)), clamp = (v, a = 0, b = 100) => max(a, min(b, v));

/* ---------- régi mentések: az új telkekre eső díszek ára visszajár ---------- */
export const onNew15 = (x, z, r) => ['kert', 'setany', 'ugyes'].some(k => { const [a, b, w, d] = D.SITES12[k]; return abs(x - a) < w / 2 + r && abs(z - b) < d / 2 + r; });
export function upgradeUdvar(S) {
  const uj = !S.all; S.all ??= { k: null, m: null, o: 0, t: 0, toj: 0 }; S.takn ??= 0; S.kert ??= { b: [], f: [], al: 0, re: 0 }; S.sety ??= []; S.ter ??= { u: [], f: [] }; S.vih ??= null; S.vihd ??= 0; S.kar ??= []; S.kunyl ??= 0;
  for (const k of ['nyirt', 'vihar', 'terelt', 'javitott', 'szedett', 'piacozott', 'toj', 'szobor', 'kunyho', 'utak']) S.st[k] ??= 0;
  if (uj && S.deco?.length) { let back = 0, n = 0; S.deco = S.deco.filter(o => { const e = D.DECO[o.k], hit = onNew15(o.x, o.z, e.r); if (hit) { n++; if (e.g) S.free[o.k] = (S.free[o.k] || 0) + 1; else back += e.c; } return !hit; }); if (back) { S.money += back; S.log.unshift({ d: S.day, x: 'Új telkeket mértek ki, ezért néhány díszed árát visszakaptad: ' + M.ft(back) + '.', k: '' }); } if (n) M.calcBeauty(S); }
}

/* ================= téli bunda, nyírás, takaró ================= */
const hard = h => D.HARD[h.b] || 0;
// 0–1: milyen vastag most a bundája; nyírva csak a lábán és a hátán marad meg
export function bundaT(S, h) { const s = M.seasonOf(S), d = M.dayOf(S) / D.SEASON_DAYS; return clamp((s === 2 ? d * .7 : s === 3 ? .75 + d * .25 : s === 0 ? .9 - d * 1.8 : 0) * (1 + hard(h) * .08 + (h.age > 18 ? .1 : 0)), 0, 1); }
export const bunda = (S, h) => bundaT(S, h) * (h.nyr ? .22 : 1);
export const teli = S => M.seasonOf(S) === 3 || M.seasonOf(S) === 2 && M.dayOf(S) > 5; // ilyenkor van mit dönteni
export const nyirProblem = (S, h) => h.nyr ? 'Már meg van nyírva' : !h.own && !h.job ? 'Bérló' : bundaT(S, h) < .3 ? 'Még nincs téli bundája' : h.age < 3 ? 'Csikót nem nyírunk' : h.out ? 'Kint él, kell neki a bunda' : h.sick ? 'Beteg' : S.money < D.NYIRC ? 'Nincs rá elég pénz' : '';
export function nyir(S, h) { if (nyirProblem(S, h)) return false; M.pay(S, -D.NYIRC, 'Lóápolás'); h.nyr = 1; h.clean = clamp(h.clean + 20); S.st.nyirt++; M.emit('nyir', h); M.goals(S); return true; }
export const takU = S => S.horses.reduce((a, h) => a + (h.tak ? 1 : 0), 0), takF = S => S.takn - takU(S);
export function takBuy(S, n = 1) { const c = D.TAKC * n; if (S.money < c) return false; M.pay(S, -c, 'Felszerelés'); S.takn += n; return true; }
export function takar(S, h) { if (h.tak) { delete h.tak; return true; } if (takF(S) < 1 && !takBuy(S)) return false; h.tak = 1; M.emit('takar', h); return true; }
const dolg = (S, h) => h.own && M.adult(h) && !M.retired(h) && !h.bel && !h.mh && (h.plan || h.trained || h.gt || h.ht || h.wt || h.ut || S.guests.some(g => g.h === h.id)); // akinek télen is dolga van
// mi a helyzete: [szín, szöveg]
export function buTip(S, h) {
  if (h.out) return h.nyr && !h.tak ? ['r', 'Kint él, nyírva megfázik'] : ['g', 'A bundája melegen tartja']; if (h.nyr) return h.tak ? ['g', 'Hamar szárad, és melegben van'] : ['r', 'Fázik, kell rá takaró'];
  if (h.age > 18 || h.sick || h.hp < 45) return h.tak ? ['g', 'Jól jön neki a takaró'] : ['y', 'Öreg vagy gyenge, takaró kéne rá']; if (dolg(S, h)) return h.tak ? ['r', 'Bundában és takaróban kimelegszik'] : ['y', 'Munkában megizzad a hosszú szőrben']; return h.tak ? ['y', 'Melege van a takaró alatt'] : ['g', 'Pihen, elég neki a bundája'];
}
export const buJo = (S, h) => h.out ? [0, 0] : h.age > 18 || h.sick || h.hp < 45 ? [0, 1] : dolg(S, h) ? [1, 1] : [0, 0]; // mi volna a jó: nyírás, takaró
export function buAuto(S) { let n = 0; for (const h of S.horses) { const [a, b] = buJo(S, h); if (a && !h.nyr && !nyirProblem(S, h)) { nyir(S, h); n++; } if (!!h.tak !== !!(b && (!a || h.nyr)) && !(h.tak && h.nyr)) { if (takar(S, h)) n++; } } return n; }
export const buBaj = S => teli(S) ? S.horses.filter(h => (h.own || h.job) && buTip(S, h)[0] === 'r').length : 0;
export function bundaNight(S, h) {
  const s = M.seasonOf(S), b = bundaT(S, h); if (s < 2 && b < .2) { if (s === 0 && M.dayOf(S) > 6 || s === 1) { delete h.nyr; delete h.tak; } return; } if (s !== 3 && !(s === 2 && M.dayOf(S) > 6)) return; const w = h.mv || h.trained, old = h.age > 18;
  if (h.nyr && !h.tak) { h.hp = clamp(h.hp - (h.out ? 9 : 5)); h.mood = clamp(h.mood - 5); h.en = clamp(h.en - 5); } else if (h.nyr) { if (w) h.en = clamp(h.en + 6); h.clean = clamp(h.clean + 6); } else if (h.tak) { if (old) { h.hp = clamp(h.hp + 3); h.en = clamp(h.en + 4); } else h.mood = clamp(h.mood - 3); } else if (w && !h.out) { h.en = clamp(h.en - 6 * b); h.clean = clamp(h.clean - 6 * b); }
}
export const bundaIll = (S, h) => M.seasonOf(S) === 3 && h.nyr && !h.tak ? .035 : 0;
export const bundaG = (S, h) => M.seasonOf(S) !== 3 || h.out ? 1 : h.nyr && h.tak ? 1.08 : h.nyr ? .94 : .95; // edzés télen

/* ================= tanyasi állatok ================= */
export const kutya = S => S.all.k, macska = S => S.all.m;
export function allatVesz(S, k, f, n) { const c = k === 'k' ? D.KUTYA[f].c : D.MACSKAC; if (S.all[k] || S.money < c) return false; M.pay(S, -c, 'Tanyasi állatok'); S.all[k] = { n: String(n || '').trim().slice(0, 14) || (k === 'k' ? ['Bodri', 'Zsömle', 'Medve'][f] : ['Cirmi', 'Foltos', 'Szürke'][f]), f, d0: S.day, b: 10, p: 0 }; M.note(S, S.all[k].n + ' mostantól nálad lakik.', 'good'); M.emit('allat', k); M.goals(S); return true; }
export function olVesz(S) { if (S.all.o || S.money < D.OLC) return false; M.pay(S, -D.OLC, 'Tanyasi állatok'); S.all.o = 1; S.all.t = 3; M.emit('allat', 't'); M.goals(S); return true; }
export function tyukVesz(S, n = 1) { n = min(n, D.TYUKMAX - S.all.t); if (!S.all.o || n < 1 || S.money < n * D.TYUKC) return false; M.pay(S, -n * D.TYUKC, 'Tanyasi állatok'); S.all.t += n; M.emit('allat', 't'); return true; }
export function simi(S, k) { const a = S.all[k]; if (!a || a.p === S.day) return false; a.p = S.day; a.b = clamp(a.b + 8); return true; }
export const tojAr = S => round((90 + S.rep * .25) * (1 + (S.b.club || 0) * .1) / 10) * 10;
export function tojSzed(S) { const n = S.all.toj; if (!n) return 0; S.all.toj = 0; S.st.toj += n; M.pay(S, n * tojAr(S), 'Tojás'); M.goals(S); return n; }
function allatNight(S) { const a = S.all; if (a.t) a.toj = min(60, a.toj + round(a.t * (M.seasonOf(S) === 3 ? .4 : .8))); if (a.m) for (const h of S.horses) if (!h.out) h.mood = clamp(h.mood + 1 + a.m.b / 80); if (a.k?.f === 2) for (const h of S.horses) h.en = clamp(h.en + 1 + a.k.b / 60); for (const k of ['k', 'm']) if (a[k] && a[k].p < S.day - 3) a[k].b = max(5, a[k].b - 2); }

/* ================= vihar ================= */
// st: 1 közeleg, 2 tombol, 3 elvonult; L: akiket még be kell terelni
export function viharMorning(S) { S.vih = null; const s = M.seasonOf(S), p = [.1, .2, .12, 0][s]; if (S.day < 8 || S.day - S.vihd < 6 || !['sun', 'heat', 'cloud'].includes(S.wx) || M.nextShow(S) === S.day || R() > p + min(.3, (S.day - S.vihd - 6) * .012)) return; S.vih = { t: irnd(790, 880), st: 0, L: [], n: 0, w0: S.wx }; }
export const VIHT = 90; // ennyi játékperc van a terelésre (a főprogram ilyenkor lassítja az időt)
export const viharOn = S => S.phase === 'day' && S.vih && (S.vih.st === 1 || S.vih.st === 2);
export const viharKint = S => S.horses.filter(h => !h.busy && !h.sick && !h.shown && (h.out || h.age < 3 || S.b.paddock)).map(h => h.id);
// L: a felület mondja meg, kik vannak kint; aki túl sok, azt a gondozók és a kutya hozzák be
export function viharJon(S, L = viharKint(S)) { const v = S.vih; if (!v || v.st) return false; v.st = 1; v.hit = S.t + VIHT; v.w0 = S.wx; S.wx = 'cloud'; v.L = [...L].sort(() => R() - .5).slice(0, 9); const seg = min(max(0, v.L.length - 3), S.staff.groom + (S.all.k ? S.all.k.f === 0 ? 2 : 1 : 0)); v.seg = seg; v.L = v.L.slice(seg); v.n = v.L.length; M.emit('vihar', v); return true; }
export function terel(S, id) { const v = S.vih; if (v?.st !== 1 || !v.L.includes(id)) return false; v.L = v.L.filter(x => x !== id); S.st.terelt++; const h = S.horses.find(x => x.id === id); if (h) M.kotod(S, h, 1.5); M.emit('terel', h); if (!v.L.length) v.hit = min(v.hit, S.t + 8); return true; }
// törött ágak és kerítések lehetséges helyei a tanyán: [x, z, forgás]
const AG = [[-4, 10, .4], [6.5, 27, 1.2], [-13, 7.2, 2], [9, -5.6, .2], [-20.5, 14, 1.5], [22, -4.6, .5], [-21, 30, .9], [-2, 38, 2.3], [-27, 15.6, .1], [40, -5, 2.8]], KE = [[-21.9, 4, 1.571], [-21.9, 12, 1.571], [-27, .2, 0], [-36, 16, 0], [-21.9, -8, 1.571], [-30, 15.8, 0]];
export const KARN = { ag: 'Letört ág', ker: 'Kidőlt kerítés' };
export const karC = (S, k) => k === 'ker' ? round(15e3 * (1 + S.b.paddock * .5) / 1e3) * 1e3 : 0;
function csap(S) {
  const v = S.vih; v.st = 2; v.vege = S.t + 75; S.wx = 'rain'; S.st.vihar++; S.vihd = S.day; v.kint = [...v.L]; for (const id of v.L) { const h = S.horses.find(x => x.id === id); if (!h) continue; h.ten = clamp((h.ten || 0) + 40); h.mood = clamp(h.mood - 22); h.clean = clamp(h.clean - 35); h.hp = clamp(h.hp - 9); if (R() < .1 && !h.sick) { h.sick = 3; h.told = 0; } M.em(S, h, 'vihar', 'Kint érte a vihar. Legközelebb előbb érte megyek.'); } if (!v.L.length) for (const h of S.horses) if (M.isKedv(S, h)) M.em(S, h, 'vihar', 'Együtt vártuk ki a vihart az istállóban.');
  const a = [...AG].sort(() => R() - .5), k = [...KE].sort(() => R() - .5), n = irnd(2, 3), m = (S.b.paddock ? 1 : 0) + (v.L.length > 2 ? 1 : 0); S.kar = [...S.kar, ...a.slice(0, n).map(p => ({ k: 'ag', p })), ...k.slice(0, m).map(p => ({ k: 'ker', p }))].filter((c, i, L) => L.findIndex(q => q.p[0] === c.p[0] && q.p[1] === c.p[1]) === i).slice(0, 7); M.emit('csap', v);
}
export function viharTick(S, t0, T) { const v = S.vih; if (!v) return; if (!v.st && T >= v.t) viharJon(S); else if (v.st === 1 && T >= v.hit) csap(S); else if (v.st === 2 && T >= v.vege) { v.st = 3; S.wx = 'cloud'; if (!v.kint.length) { M.addRep(S, 4); } M.emit('elvonult', v); } }
export function javit(S, i) { const c = S.kar[i]; if (!c) return false; const p = karC(S, c.k); if (S.money < p) return false; if (p) M.pay(S, -p, 'Viharkár'); S.kar.splice(i, 1); S.st.javitott++; if (!S.kar.length) { M.addRep(S, 6); M.addGems(S, 1); M.note(S, 'A vihar nyomait eltakarítottad, minden a helyén.', 'good'); } M.emit('javit', c); M.goals(S); return true; }
function viharNight(S, notes) { const n = S.kar.length; if (!n) return; M.addRep(S, -n * .8); for (const h of S.horses) if (!h.out) h.mood = clamp(h.mood - S.kar.filter(c => c.k === 'ker').length * 2); notes.push(['', 'Még ' + n + ' helyen látszik a vihar nyoma a tanyán.']); }

/* ================= kert és gyümölcsös ================= */
export const agyN = S => D.AGYAS[S.b.kert || 0], faN = S => D.FAK[S.b.kert || 0];
export const agyK = b => !b ? 0 : b.g >= 4 ? 4 : 1 + floor(b.g / 1.34); // 0 üres, 1 kikelt, 2, 3 nő, 4 kész
export const kertReady = S => S.b.kert ? S.kert.b.filter(b => agyK(b) === 4).length + S.kert.f.filter(a => a >= 8).length : 0;
export const vetProblem = S => !S.b.kert ? 'Előbb kell egy kert' : M.seasonOf(S) === 3 ? 'Télen fagyos a föld' : '';
export function vet(S, i) { if (vetProblem(S) || i >= agyN(S) || S.kert.b[i] || S.money < D.VETC) return false; M.pay(S, -D.VETC, 'Kert'); S.kert.b[i] = { g: 0, w: 0 }; M.emit('kert', i); return true; }
export const locsolni = S => S.wx === 'rain' ? 0 : S.kert.b.filter(b => b && agyK(b) < 4 && b.w !== S.day).length;
export function locsol(S) { if (S.wx === 'rain') return 0; let n = 0; for (const b of S.kert.b) if (b && b.w !== S.day && agyK(b) < 4) { b.w = S.day; n++; } if (n) M.emit('locsol', n); return n; }
export function szed(S) { let r = 0, a = 0; const q = 1 + (S.b.kert > 2 ? .25 : 0); S.kert.b.forEach((b, i) => { if (agyK(b) === 4) { r += round(D.REPA * q); S.kert.b[i] = null; } }); S.kert.f = S.kert.f.map(n => { if (n < 1) return n; a += floor(n); return 0; }); S.kert.re += r; S.kert.al += a; if (r + a) { S.st.szedett += r + a; M.emit('szed', { r, a }); M.goals(S); } return { r, a }; }
export const kertFal = S => S.kert.al + S.kert.re; // jutalomfalat a saját kertből
// a jutalom a kamrából jön, ha van benne: ettől még kedvesebb
export function falat(S, h) { const k = S.kert; if (!k || !kertFal(S)) return ''; const a = k.al >= k.re ? 'al' : 're'; k[a]--; h.mood = clamp(h.mood + 4); M.kotod(S, h, 1.5); return a === 'al' ? 'alma' : 'répa'; }
export const piacNap = S => S.day % 3 === 0;
export const piacAr = (S, k) => { const e = (S.day * (k === 'al' ? 7 : 11)) % 5; return round((k === 'al' ? 420 : 300) * (.85 + e * .1) * (1 + S.rep / 700) * (1 + M.faluB(S, 'piac') * .15) / 10) * 10; };
export const PIACMAX = 80;
export const piacMa = S => S.piac15 === S.day;
export function piacol(S) { const k = S.kert; if (!piacNap(S) || piacMa(S) || !kertFal(S)) return null; let n = PIACMAX, m = 0, d = 0; for (const a of ['al', 're'].sort((x, y) => piacAr(S, y) - piacAr(S, x))) { const q = min(n, k[a]); k[a] -= q; n -= q; d += q; m += q * piacAr(S, a); } S.piac15 = S.day; S.st.piacozott += d; M.pay(S, m, 'Falusi piac'); M.addRep(S, 1 + d * .06); M.trust(S, d > 30 ? 2 : 1); M.goals(S); return { n: d, m }; }
export function repaEtet(S) { const n = min(S.kert.re, M.feedCap(S) - S.fdk.r); if (n < 1) return 0; S.kert.re -= n; S.fdk.r += n; return n; }
function kertNight(S, rain) { if (!S.b.kert) return; const s = M.seasonOf(S), k = S.kert; k.b.length = min(k.b.length, agyN(S)); for (const b of k.b) if (b && agyK(b) < 4) b.g = min(4, b.g + (b.w === S.day - 1 || rain || S.b.kert > 2 ? 1 : .45)); if (s === 3) k.b = k.b.map(b => b && agyK(b) < 4 ? null : b); const d = M.dayOf(S); while (k.f.length < faN(S)) k.f.push(s === 2 ? 4 : 0); if (s === 1 && d > 6 || s === 2 && d < 11) k.f = k.f.map(n => min(D.ALMAMAX, n + irnd(3, 6))); else if (s === 3) k.f = k.f.map(() => 0); }

/* ================= ménesi sétány ================= */
export const setHely = S => D.SETH[S.b.setany || 0];
export const setProblem = (S, h) => !S.b.setany ? 'Előbb kell egy sétány' : !h.own ? 'Bérló' : !M.retired(h) ? 'Még nem vonult vissza' : (h.ros || 0) < 1 ? 'Kokárda nélkül nem kaphat emléket' : S.sety.some(s => s.id === h.id && s.t === 'szobor') ? 'Már áll a szobra' : !S.sety.some(s => s.id === h.id) && S.sety.length >= setHely(S) ? 'Betelt a sétány' : '';
export const setAr = (S, t) => t === 'szobor' ? D.SZOBORC : D.TABLAC;
export function setAllit(S, h, t) { const c = setAr(S, t), old = S.sety.find(s => s.id === h.id); if (setProblem(S, h) || S.money < c || old?.t === t) return false; M.pay(S, -c, 'Díszek'); const o = { id: h.id, n: h.n, b: h.b, g: h.g, mk: h.mk, sex: h.sex, age: min(16, h.age), t, d: S.day, ros: h.ros || 0 }; if (old) Object.assign(old, o); else S.sety.push(o); S.st.szobor++; M.calcBeauty(S); M.addRep(S, t === 'szobor' ? 12 : 4); M.em(S, h, 'cup', t === 'szobor' ? 'Szobrot kapott a ménesi sétányon.' : 'Emléktáblát kapott a ménesi sétányon.'); M.note(S, h.n + (t === 'szobor' ? ' szobrot' : ' emléktáblát') + ' kapott a sétányon.', 'good'); M.emit('szobor', o); M.goals(S); return true; }
export const setSzep = S => (S.sety || []).reduce((a, s) => a + (s.t === 'szobor' ? 9 : 3) + min(6, s.ros * .4), 0);
export const setBev = S => S.b.setany ? round(S.sety.reduce((a, s) => a + (s.t === 'szobor' ? 9e3 : 3e3) * (1 + min(20, s.ros) * .06), 1500 * S.b.setany) * (.5 + S.rep / 500) / 500) * 500 : 0;
// idősebb bajnok előbb is visszavonulhat
export const visszaProblem = (S, h) => !h.own ? 'Bérló' : M.retired(h) ? 'Már visszavonult' : h.age < 18 ? 'Tizennyolc éves kortól vonulhat vissza' : h.busy ? 'Most dolgozik' : h.preg ? 'Vemhes' : S.horses.filter(x => x.own && !M.retired(x) && M.adult(x)).length < 2 ? 'Nem maradna dolgozó lovad' : '';
export function vissza(S, h) { if (visszaProblem(S, h)) return false; h.nyug = 1; h.plan = null; for (const k of ['gt', 'ht', 'wt', 'ut']) delete h[k]; S.guests.forEach(g => { if (g.h === h.id && g.s === 'wait') g.h = null; }); M.note(S, h.n + ' visszavonult. Megérdemli a pihenést.', 'good'); M.em(S, h, 'cup', 'Visszavonult a versenyzéstől.'); M.goals(S); return true; }

/* ================= tereprendezés ================= */
export const vonalH = p => { let l = 0; for (let i = 1; i < p.length; i++) l += hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
export const terT = k => D.TERU[k] || D.TERK[k];
export const vonalC = (k, p) => round(vonalH(p) * terT(k).c / 1e3) * 1e3;
// a kézzel húzott vonal simítása: ritka, szép ívű pontsor
export function simit(p, e = .5) { const far = (a, b, q) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz, t = l ? clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / l, 0, 1) : 0; return hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t); }, go = L => { if (L.length < 3) return L; let m = 0, k = 0; for (let i = 1; i < L.length - 1; i++) { const d = far(L[0], L[L.length - 1], L[i]); if (d > m) { m = d; k = i; } } return m < e ? [L[0], L[L.length - 1]] : [...go(L.slice(0, k + 1)).slice(0, -1), ...go(L.slice(k))]; }; return go(p).map(q => [round(q[0] * 10) / 10, round(q[1] * 10) / 10]); }
export const terN = S => S.ter.u.length + S.ter.f.length;
export const vonalProblem = (S, k, p) => p.length < 2 || vonalH(p) < 2 ? 'Húzz hosszabb vonalat' : terN(S) >= D.TERMAX ? 'Ennyi vonal fér el, törölj egyet' : S.money < vonalC(k, p) ? 'Nincs rá elég pénz' : '';
export function vonal(S, k, p) { if (vonalProblem(S, k, p)) return false; M.pay(S, -vonalC(k, p), 'Díszek'); (D.TERU[k] ? S.ter.u : S.ter.f).push({ k, p }); S.st.utak++; M.calcBeauty(S); M.emit('ter', k); M.goals(S); return true; }
export function vonalBont(S, w, i) { const o = S.ter[w][i]; if (!o) return false; S.ter[w].splice(i, 1); M.pay(S, vonalC(o.k, o.p) * .5, 'Díszek'); M.calcBeauty(S); M.emit('ter', o.k); return true; }
export const terSzep = S => S.ter ? min(30, [...S.ter.u, ...S.ter.f].reduce((a, o) => a + vonalH(o.p) * terT(o.k).c / 9e4, 0)) : 0;

/* ================= erdei kunyhó ================= */
export const kunyProblem = (S, h) => !S.b.kunyho ? 'Előbb kell egy erdei kunyhó' : S.phase !== 'day' ? 'Mára vége' : S.horses.some(q => q.kint === S.day) ? 'Ma már aludtál kint' : '';
// egy esti tevékenység hatása; visszaadja, mit írjunk ki róla
export const kunyAlma = S => S.kert.al > 0;
export function kunyTesz(S, h, r, k) {
  if (k === 'alma') { const a = kunyAlma(S); if (a) S.kert.al--; h.mood = clamp(h.mood + (a ? 10 : 6)); M.kotod(S, h, a ? 5 : 3); return [a ? 'Megette az almát' : 'Friss füvet kapott', a ? 5 : 3]; }
  if (k === 'csut') { h.clean = clamp(h.clean + 35); h.mood = clamp(h.mood + 4); M.kotod(S, h, 3); return ['Le van csutakolva', 3]; }
  if (k === 'mese') { h.ten = 0; M.kotod(S, h, 6); return ['Megnyugodott melletted', 6]; }
  if (k === 'szal') { for (const q of S.riders) q.mood = clamp(q.mood + 2); S.kunys = S.day; return ['Jóllaktál, holnap jobb kedvvel kezditek', 0]; }
  if (k === 'csill') { if (S.kunyc !== S.day) { S.kunyc = S.day; M.addGems(S, 1); } M.kotod(S, h, 2); return ['Hullócsillagot láttatok: +1 arany patkó', 2]; }
}
// ott alvás: a nap többi része lemegy, a ló reggelre kipihent; l: a kunyhó szintje
export function kunyAlszik(S, h, r) { if (kunyProblem(S, h)) return null; h.kint = S.day; S.st.kunyho++; const i = (S.kunyl++) % D.KUNYX.length, x = D.KUNYX[i]; kunyBook(S, h, x); if (r) h.bond[r.id] = clamp((h.bond[r.id] || 0) + 6); return { x, i }; }
function kunyBook(S, h, x) { h.ek ||= M.isKedv(S, h) ? [] : undefined; if (!h.ek) delete h.ek; M.em(S, h, 'hold', 'Együtt aludtunk az erdei kunyhónál. ' + x); M.kotod(S, h, 14); }
function kunyHorse(S, h) { if (h.kint !== S.day - 1) return; const l = S.b.kunyho; delete h.kint; h.en = clamp(h.en + 25 + l * 8); h.mood = clamp(h.mood + 16 + l * 3); h.ten = 0; if (l > 2) h.hp = clamp(h.hp + 6); h.v[2] = min(h.p[2], h.v[2] + .6 + l * .3); }

/* ---------- reggel, napközben, éjjel: a sim.js hívja ---------- */
export function udvMorning(S) { viharMorning(S); if (S.b.kert > 2 && M.seasonOf(S) < 3) for (const b of S.kert.b) if (b) b.w = S.day; }
export function udvHorse(S, h) { bundaNight(S, h); kunyHorse(S, h); }
export function udvNight(S, notes, rain) {
  kertNight(S, rain); allatNight(S); viharNight(S, notes); S.vih = null; const n = setBev(S); if (n && S.b.setany) S.setp = n;
  if (teli(S)) { const b = buBaj(S); if (b && M.dayOf(S) % 3 === 1) notes.push(['bad', b + ' ló fázik vagy kimelegszik. Nézd meg a téli bunda lapot.']); }
}
export const udvTodo = S => S.phase !== 'day' ? 0 : S.kar.length + (S.all.toj > 5 ? 1 : 0) + (kertReady(S) ? 1 : 0) + (buBaj(S) ? 1 : 0);
