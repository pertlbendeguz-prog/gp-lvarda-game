// Bevezető: rövid nyitófilm, aztán Pista bácsi végigkíséri az új játékost az első napokon. Nem állít meg semmit, bármikor kikapcsolható.
import * as A from './art.js';
import * as D from './data.js';
import * as M from './sim.js';
import { facePic } from './world.js';
import { ic } from './icons.js';
import { sfx } from './audio.js';
const { T, Kit } = A, $ = s => document.querySelector(s), vis = e => { if (!e || !e.isConnected) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 12 && r.left < innerWidth - 12 && getComputedStyle(e).visibility !== 'hidden'; },
  // jól látszik-e: nem a kép szélén van, és a buborék sem takarja
  mid = e => { if (!vis(e)) return false; const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return x > 40 && x < innerWidth - 40 && y > ($('.goal')?.getBoundingClientRect().bottom || 120) + 34 && y < innerHeight - Math.min(320, innerHeight * .46); };
export const pistaFig = () => { const p = A.makePerson({ look: 57, helmet: false, top: 0x5b4030, jacket: true, pants: 0x3a2f28, hair: 0xc9c6c0, long: false }), k = new Kit(), g = new T.CylinderGeometry(.175, .185, .014, 28); p.userData.detail(true); k.add(g, 0x5a4632, 0, .121, -.01, 0, -.06, 0, false, 0); k.cyl(.098, .118, .1, 0x5a4632, 0, .121, -.012, 22, 0, -.06, 0, 0); k.cyl(.12, .121, .022, 0x2f4a36, 0, .129, -.012, 22, 0, -.06, 0, 0); for (const e of [-1, 1]) { const m = new T.SphereGeometry(1, 12, 8); m.scale(.027, .0095, .013); k.add(m, 0xdedad2, e * .021, .0285, .104, e * .25, 0, e * -.3, false, 0); } p.userData.b.head.add(k.mesh(false)); return p; };
export const face = () => facePic('pista', pistaFig);

/* ---------- nyitófilm ---------- */
const FILM = [
  { x: 6, z: 2, d: 96, yaw: -.5, to: { d: 74, yaw: .1 }, s: 6.4, t: 'Ez a tanya valaha tele volt lovakkal. Aztán évekig üresen állt.' },
  { x: 0, z: 8, d: 36, yaw: .9, to: { d: 25, yaw: .55 }, s: 6, t: 'Három box maradt belőle, egy kis karám és egy öreg kapu.' },
  { h: 1, d: 9.4, yaw: -.1, to: { d: 7.2, yaw: .45 }, s: 6.4, t: 'És Öreg Harcos. Húszéves, sáros a bundája, de a szeme még csillog.' },
  { x: 2, z: 26, d: 60, yaw: .42, to: { d: 50, yaw: .42 }, s: 5.6, t: 'Mostantól a tiéd. Csinálj belőle valami szépet!' },
];
export class Film {
  constructor(W, S, done) { Object.assign(this, { W, S, done }); this.i = -1; const e = this.el = document.createElement('div'); e.className = 'film'; e.innerHTML = '<i></i><p></p><button class="fskip">Kihagyom</button><i></i>'; $('#app').append(e); $('#hud').hidden = true; $('#needs').hidden = true; e.addEventListener('pointerdown', ev => { if (!ev.target.closest('.fskip')) this.next(); }); e.addEventListener('click', ev => { if (ev.target.closest('.fskip')) this.end(); }); this.next(); }
  next() { const f = this.f = FILM[++this.i]; if (!f) return this.end(); if (f.h) { this.W.star(this.S.horses[0]); this.W.hero?.userData.clean(.36); } this.t = 0; const p = this.el.querySelector('p'); p.classList.remove('on'); clearTimeout(this.tt); this.tt = setTimeout(() => { p.textContent = f.t; p.classList.add('on'); }, this.i ? 260 : 700); }
  run(dt) { const W = this.W, f = this.f; if (!f) return; dt = Math.min(dt, .1); this.t += dt; const k = Math.min(1, this.t / f.s), e = k * k * (3 - 2 * k); let x = f.x, z = f.z; if (f.h) { x = 1; z = 6; } W.goal = null; W.t.x = x; W.t.z = z; W.dist = f.d + (f.to.d - f.d) * e; W.yaw = f.yaw + (f.to.yaw - f.yaw) * e; if (this.t > f.s) this.next(); }
  end() { if (this.over) return; this.over = 1; clearTimeout(this.tt); this.el.remove(); $('#hud').hidden = false; $('#needs').hidden = false; const W = this.W; W.star(null); W.t.x = 0; W.t.z = 2; W.dist = 40; W.yaw = .42; if (this.S.t < 386) this.S.t = 386; { const a = W.act.get(this.S.horses[0]?.id); if (a) { a.o.position.set(1, 0, 6); a.o.rotation.y = -.9; a.o.visible = true; a.path = [[1, 6], [-6, 5.9], [-20, 6.5], [-20, 8], [-24, 8]]; a.i = 1; a.dest = 'p0'; } } this.done(); } // Harcos onnan indul a karámba, ahol a filmben állt
}

/* ---------- a lépések. x: mit mond; at: mire mutat (az első látható); ok: magától megy tovább, vagy gomb kell hozzá; done: mikor kész; if: mikor jön elő ---------- */
const st = (S, k) => S.st[k] || 0, waits = S => S.guests.some(g => g.s === 'wait' && !g.h);
// a megfizethetők közül a legnyugodtabb ló a Vásárban
const good = S => S.market.filter(h => h.ask < S.money - 3e4).sort((a, b) => b.calm - a.calm)[0];
const STEPS = [
  { id: 'szia', x: 'Isten hozott! Pista bácsi vagyok, én etettem idáig a lovat. Ha akarod, megmutatom, mi hogy megy itt.', b: ['Mutasd meg!', 'Egyedül is boldogulok'], stop: 1 },
  { id: 'kefe', x: 'Először is: nézd ezt a szegény jószágot! Koppints fölötte a kefére, és szedd ki a szőréből a sarat.', x2: 'Itt is lekefélheted. Koppints az Ápolásra!', at: ['.need[data-a^="care|"]', '#sheet .acts [data-a^="care|"]', '#sheet .hr[data-a^="open|horse|"]', '.dock [data-k=horses]'], done: S => st(S, 'care') > 0, stop: 1, cam: 1 },
  { id: 'terv', x: 'Szépen kijött alóla a színe! Kilencre már jön is az első vendéged. A Terv lapon te mondod meg, melyik lovat kapja.', x2: 'Koppints a sárga sorra a vendég mellett, aztán válaszd ki Harcost.', at: ['#sheet [data-a^="give|"]', '#sheet .asg.none', '.dock [data-k=plan]'], done: S => !waits(S) || S.phase !== 'day', stop: 1 },
  { id: 'ido', x: 'Ennyi az egész. Az idő magától megy, itt lent tudod gyorsítani vagy megállítani.', at: ['.speed'], b: ['Értem'], go: 1 },
  { id: 'nez', x: 'Húzd az ujjad, és körbenézhetsz. Két ujjal közelebb mehetsz, és el is fordíthatod a képet.', b: ['Jó'] },
  { id: 'csill', x: 'Megvan az első fizetésed! Minél jobban illik a ló a vendéghez, annál több csillagot kapsz. Egy nyugodt ló a kezdőknek kész áldás.', if: S => st(S, 'lessons') > 0, b: ['Értem'] },
  { id: 'cel', x: 'Itt fent mindig ott a következő cél. Mindegyikért pénz jár, úgyhogy érdemes rá figyelni.', at: ['.goal'], b: ['Figyelek rá'], if: S => st(S, 'lessons') > 1 || S.day > 1 },
  { id: 'lovagol', x: 'Tudod, mi esne jól Harcosnak? Egy kis séta a réten. Koppints rá, és vidd ki te magad!', x2: 'Itt a Kilovaglás, és már indulhattok is. Kint keress elveszett patkókat!', at: ['#sheet [data-a^="tour|"]:not([disabled])', '#sheet .hr[data-a^="open|horse|"]', '.dock [data-k=horses]'], b: [null, 'Majd máskor'], if: S => S.day > 1 && S.horses.some(h => h.own && !M.rideProblem(S, h)), done: S => st(S, 'tours') > 0 },
  { id: 'palya', x: 'Összejött a pénz egy homokos pályára! Ha megépíted, haladó lovasok is jönnek, és ők többet fizetnek.', x2: 'Válaszd a Homokos pályát, és építtesd meg.', at: ['#sheet [data-a="build|sand"]', '#sheet [data-a="open|bld|sand"]', '.dock [data-k=build]'], if: S => !S.b.sand && S.money > D.BUILD.sand.cost[0] + 6e4, skip: S => S.b.sand, done: S => S.b.sand > 0 || S.epit.sand },
  { id: 'masodik', x: 'Harcos egyedül hamar elfárad. Vegyél mellé egy társat! A Vásárban nézd meg, melyik nyugodt és egészséges.', x2: 'A Vásár fülön koppints egy lóra, és nézd meg a nyugalmát meg az árát.', at: ['#sheet [data-a^="buy|"]:not([disabled])', S => { const h = good(S); return h && `#sheet [data-a="open|offer|${h.id}"]`; }, '#sheet .tabs [data-a="open|horses|buy"]:not(.on)', '.dock [data-k=horses]'], if: S => S.horses.length < 2 && S.market.some(h => h.ask < S.money - 3e4), skip: S => S.horses.length > 1, done: S => S.horses.length > 1 },
  { id: 'feladat', x: 'Naponta három apró feladat is vár. Arany patkó jár értük, azzal különleges dolgokat vehetsz.', at: ['#dayb'], b: ['Megnézem később'], if: S => S.day > 2 || S.horses.length > 1 },
  { id: 'verseny', x: 'Ma verseny van a faluban! Nevezz be, és ülj nyeregbe te magad. Nem baj, ha elsőre nem nyersz.', x2: 'Válassz lovat, aztán: Én lovagolom.', at: ['#sheet [data-a^="ride|"]:not([disabled])', '#sheet [data-a^="open|enter|"]', '.dock [data-k=show]'], b: [null, 'Most kihagyom'], if: S => M.nextShow(S) === S.day && S.phase === 'day' && S.horses.some(h => !M.showProblem(S, h)), skip: S => st(S, 'shows') > 0 || S.day > 8, done: S => st(S, 'shows') > 0 },
  { id: 'vege', x: 'Na, innentől megy ez nélkülem is. A Gazdaság lapon találod a kaszálókat, az etetést és az eseményeket, az épületeidre pedig csak koppints rá. Fogadd el ezt az útra!', at: ['.dock [data-k=farm]'], b: ['Köszönöm!'], gift: 10, if: S => st(S, 'shows') > 0 || S.day > 4 },
];
export const introOn = S => S.intro != null && S.intro >= 0 && S.intro < STEPS.length;
export class Guide {
  // G: a felület állapota; o: { act(művelet), toast, save }
  constructor(G, o) { this.G = G; this.o = o; this.t = 0; }
  free() { this.el?.remove(); this.ring?.remove(); this.el = this.ring = null; this.i = -1; }
  mk() { const e = this.el = document.createElement('div'); e.className = 'guide'; $('#app').append(e); const r = this.ring = document.createElement('div'); r.className = 'gring'; $('#app').append(r); e.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if ('g1' in b.dataset) this.yes(); else if ('g2' in b.dataset) this.no(); else if ('gx' in b.dataset) this.off(); }); }
  yes() { const s = STEPS[this.G.S.intro]; sfx('tap'); if (s.gift) { M.addGems(this.G.S, s.gift); this.o.toast('Pista bácsi ajándéka: ' + s.gift + ' arany patkó', 'good'); sfx('win'); } this.fwd(); }
  no() { sfx('tap'); if (this.G.S.intro === 0) return this.off(); this.fwd(); }
  off() { this.G.S.intro = -1; if (this.held) { this.held = 0; this.G.paused = false; } this.free(); this.o.save(); }
  fwd() { const S = this.G.S, s = STEPS[S.intro]; S.intro++; if (this.held) { this.held = 0; this.G.paused = false; } if (s?.go) this.G.paused = false; if (S.intro >= STEPS.length) return this.off(); this.o.save(); this.i = -1; this.wait = .7; this.run(9); }
  // a gyűrű ráül a célra; mozgó lónál minden képkockában követi
  fit(e) { const c = e.getBoundingClientRect(), n = e.classList.contains('need'), p = n ? 9 : 5; Object.assign(this.ring.style, { left: c.left - p + 'px', top: c.top - p + 'px', width: c.width + p * 2 + 'px', height: c.height + p * 2 + 'px', borderRadius: n ? '50%' : Math.min(24, parseFloat(getComputedStyle(e).borderRadius) + p || 16) + 'px' }); }
  run(dt) {
    const G = this.G, S = G.S; if (!introOn(S)) { if (this.el) this.free(); return; } if ((this.t += dt) < .12) { if (this.tg && this.ring?.classList.contains('on')) this.fit(this.tg); return; } const el = this.t; this.t = 0; this.wait = Math.max(0, (this.wait || 0) - Math.min(el, .3)); let s = STEPS[S.intro]; while (s && s.skip?.(S)) { S.intro++; s = STEPS[S.intro]; } if (!s) return this.off(); if (s.done?.(S)) { sfx('ok'); return this.fwd(); }
    const hide = this.wait > 0 || G.modal || G.place || G.stroll || $('#show').innerHTML || $('#hud').hidden || G.world.planOn && !s.at || s.if && !s.if(S); if (hide) { this.el?.classList.remove('on'); this.ring?.classList.remove('on'); return; } if (!this.el) this.mk(); const e = this.el;
    let tg = null; for (let q of s.at || []) { if (typeof q === 'function') q = q(S); if (!q) continue; const L = [...document.querySelectorAll(q)].filter(vis); if (L.length) { tg = L[0]; break; } if (G.sheet && q.startsWith('#sheet') && $(q)) { tg = $(q); break; } }
    // lapon belül odagörgeti, ha nem látszik az egész (gombonként egyszer, hogy ne harcoljon az ujjaddal)
    if (G.sheet && tg?.closest('#sheet .body')) { const c = tg.getBoundingClientRect(), k = S.intro + tg.dataset.a; if (this.scr !== k && (c.bottom > innerHeight - 8 || c.top < 150)) { this.scr = k; tg.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
    // ha egy másik lap takarja el a célt, előbb azt kell bezárni
    const shut = G.sheet && tg && !tg.closest('#sheet'); if (shut) tg = $('#sheet header [data-a=close]'); const deep = shut ? 2 : G.sheet && s.x2 ? 1 : 0; if (this.i !== S.intro || this.dp !== deep) { this.dp = deep; const first = this.i !== S.intro; this.i = S.intro; const b = deep > 1 ? [] : s.b || []; e.innerHTML = `<img src="${face()}" alt=""><div class="gbx"><b>Pista bácsi</b>${S.intro ? `<button class="gx" data-gx aria-label="Bevezető kikapcsolása">${ic('x')}</button>` : ''}<p>${deep > 1 ? 'Ezt a lapot most bezárhatod, és mutatom tovább.' : deep ? s.x2 : s.x}</p>${b.length ? `<div class="gbt">${b[0] ? `<button class="btn sm" data-g1>${b[0]}</button>` : ''}${b[1] ? `<button class="btn sm sec" data-g2>${b[1]}</button>` : ''}</div>` : ''}</div>`; if (S.intro && first) sfx('tap'); if (s.stop && !G.paused) { G.paused = true; this.held = 1; } }
    if (s.cam && !G.sheet && (this.ct = (this.ct || 0) - el) < 0) { const a = G.world.act.get(S.horses[0]?.id); if (a && (a.path || !mid($('.need[data-a^="care|"]')))) { const p = a.o.position; G.world.focus(p.x + 1, p.z + 6, 30); this.ct = a.path ? .3 : 1.4; } }
    this.tg = tg; if (tg) this.fit(tg); this.ring.classList.toggle('on', !!tg);
    // a buborék oda kerül, ahol nem takarja el a célt: nyitott lapnál felülre, egyébként a gombsor fölé
    const c = tg?.getBoundingClientRect(), gh = e.offsetHeight + 24, up = c && (G.sheet ? c.bottom > innerHeight - gh && c.top > gh + 150 : c.top > innerHeight * .5 && c.bottom < innerHeight - 190); e.classList.toggle('up', !!up); e.classList.toggle('sh', !!G.sheet); e.classList.add('on');
  }
}
