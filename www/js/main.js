// Indítás, játékhurok, érintések és a gombok műveletei.
import * as D from './data.js';
import * as M from './sim.js';
import * as SV from './save.js';
import { World, PLOT, LOCAT } from './world.js';
import { T } from './art.js';
import { Show } from './show.js';
import { ic } from './icons.js';
import { sfx, wake, setSound, ambient, buzz } from './audio.js';
import { G, open, close, drawSheet, modal, unmodal, hud, bubbles, evening, eventBox, result, toast, pop, esc, btn, $ } from './ui.js';

const PACE = 7; // játékperc / másodperc az 1-es sebességen: egy nap kb. két perc
let gl, world, show = null, title = true, last = 0, saveT = 0, slow = 0, pr = 1;
try { Object.assign(G.set, JSON.parse(localStorage.getItem('lovarda2_set') || '{}')); } catch {} setSound(G.set.snd); const keepSet = () => { try { localStorage.setItem('lovarda2_set', JSON.stringify(G.set)); } catch {} };
const save = (cloud) => { if (G.S && !title) SV.save(G.S, 'auto', cloud); };

function start() {
  const cv = $('#gl'); try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { $('#load').innerHTML = 'Lovarda Tycoon<p>Ehhez a játékhoz 3D grafika (WebGL) kell, és ez a böngésző most nem adja. Próbáld meg Safariban vagy Chrome-ban.</p>'; return; }
  pr = Math.min(devicePixelRatio || 1, 2); gl.setPixelRatio(pr); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; world = G.world = new World(gl); window.__lt = { G, M, SV, get show() { return show; }, world }; size(); addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 200)); input(cv);
  const go = d => { const s = d?.save && M.valid(d.save) ? d.save : null; if (s) { begin(s, true); } else demo(); $('#load').remove(); requestAnimationFrame(loop); SV.boot((slot, p) => { if (slot !== 'auto') return; if (title) titleBox(); else if (p.day > G.S.day || p.day === G.S.day && p.at > sess) modal(`<h2>Frissebb mentés</h2><p>A fiókodban van egy újabb állás: <b>${esc(p.name)}, ${p.day}. nap</b>.</p><div class="btns">${btn('cont', 'Azt folytatom')}${btn('unm', 'Maradok ennél', 'sec')}</div>`); }).then(() => { if (title) titleBox(); }); };
  document.fonts?.load?.('900 40px Sansita').finally?.(() => world.S && world.sign()); const h = window.claude?.hot; if (h?.snapshot) h.snapshot(() => ({ save: title ? null : G.S })); if (h?.ready) h.ready(go); else go(h?.data);
}
let sess = Date.now();
function demo() { title = true; world.low = true; const p = SV.load('auto'); G.S = p || M.newGame('GP Lovarda'); if (!p) { G.S.t = 560; } world.setState(G.S); world.focus(-4, 0, 46); $('#hud').hidden = true; titleBox(); }
function titleBox(f) {
  const p = SV.info('auto'), o = !p && SV.old(), L = $('#title'); L.innerHTML = `<div class="title"><div><h1>Lovarda <span>Tycoon</span></h1><p class="p">${f ? '' : 'Egy öreg ló, három box és egy üres rét. A többi rajtad múlik.'}</p></div>${f === 'new' ? `<form class="menu" id="nf"><label>Mi legyen a lovarda neve?<input type="text" id="nm" maxlength="22" value="GP Lovarda" autocomplete="off"></label><button class="btn big">Kapunyitás</button>${btn('tback', 'Vissza', 'sec')}${p ? '<p class="sml" style="color:#fff">Az automatikus mentés helyére kerül. A mentési helyeid megmaradnak.</p>' : ''}</form>` : `<div class="menu">${p ? btn('cont', `Folytatom<span class="sml" style="font:500 15px Asap">${esc(p.name)}, ${p.day}. nap</span>`, 'big') : ''}${o ? btn('conv', 'Régi lovardám átköltöztetése', 'big') : ''}${btn('new', 'Új lovarda', p || o ? 'sec' : 'big')}<label class="btn sec">Mentés betöltése fájlból<input type="file" id="imp" accept=".json,application/json,text/plain" hidden></label></div>`}</div>`;
  const nf = $('#nf'); if (nf) nf.onsubmit = e => { e.preventDefault(); wake(); begin(M.newGame($('#nm').value.trim())); };
}
function begin(S, quiet) {
  G.S = S; title = false; world.low = false; sess = Date.now(); $('#title').innerHTML = ''; $('#hud').hidden = false; close(); unmodal(); world.setState(S); G.paused = false; G.speed = 1; world.yaw = .42; world.t.x = 0; world.t.z = 10; world.dist = 90; const h = S.horses[0]; world.focus(S.day === 1 ? 0 : -4, S.day === 1 ? -3 : 2, S.day === 1 ? 40 : 52); if (!quiet) save(true); if (S.phase === 'eve') evening(); else if (S.ev?.on) eventBox(); hud(); if (S.day === 1 && S.t < 370) S.t = 372;
}

/* ---------- a szimuláció eseményei ---------- */
const at = g => LOCAT[world.loc(D.LESSON[g.k].at)] || [0, 0]; let sync = false;
M.onEvent((k, d) => {
  if (title && k !== 'eve') return; if (!world?.S) return;
  if (k === 'done') { const [x, z] = at(d.g); pop(x, z, `<span class="st5">${ic('star', 'on').repeat(d.st)}</span><br>+${M.ftk(d.p)}`); sfx('coin'); world.visitor(d.g, true); } else if (k === 'miss') toast(d.n + ' ló nélkül maradt', 'bad'); else if (k === 'goal') { toast('Cél teljesítve: ' + d[1] + ' (+' + M.ft(d[4]) + ')', 'good'); sfx('win'); } else if (k === 'eve') { sync = true; if (!skipping && !title) evening(); save(true); } else if (k === 'event') eventBox(); else if (k === 'build') { sfx('build'); sync = true; } else if (k === 'horse' || k === 'deco') sync = true; else if (k === 'groomed') toast('A lovászok végeztek az ápolással'); else if (k === 'trained' && G.speed < 3) { const a = world.act.get(d.id); if (a?.o.visible) pop(a.o.position.x, a.o.position.z, 'Edzés kész'); }
});
let skipping = false, lead = new Set();
const H = id => G.S.horses.find(h => h.id === +id), re = () => { drawSheet(); hk0(); }, hk0 = () => hud(), no = x => { toast(x, 'bad'); sfx('no'); };
const ACT = {
  open: (k, a) => { sfx('tap'); open(k, a); if (k === 'horse') world.sel = +a; }, close: () => { close(); }, unm: () => unmodal(),
  cont: () => { const s = SV.load('auto'); if (s) begin(s); }, new: () => titleBox('new'), tback: () => titleBox(), conv: () => { const o = SV.old(); if (o) try { begin(M.importV1(o)); toast('A régi lovaid megérkeztek', 'good'); } catch { no('A régi mentés nem olvasható'); } }, title: () => { save(true); close(); demo(); },
  pick: id => open('pick', id), give: (g, h) => { const S = G.S, x = S.guests.find(q => q.id === +g); if (M.assign(S, x, +h ? H(h) : null)) { sfx('ok'); const nx = S.guests.find(q => q.s === 'wait' && !q.h); open('plan'); if (!nx && S.goal === 1) M.goals(S); } M.goals(S); hud(); }, auto: () => { M.autoAssign(G.S); sfx('ok'); re(); }, price: v => { G.S.price = +v; sfx('tap'); re(); },
  care: id => { const h = H(id); if (M.care(G.S, h)) { sfx('brush'); buzz(); const a = world.act.get(h.id); if (a?.o.visible && !G.sheet) pop(a.o.position.x, a.o.position.z, 'Ragyog!', 2.4); M.goals(G.S); re(); } }, treat: id => { if (M.treat(G.S, H(id))) { sfx('ok'); toast(H(id).n + ' boldogan ropogtat'); re(); } }, heal: id => { if (M.heal(G.S, H(id))) { sfx('ok'); re(); } },
  look: id => { const a = world.act.get(+id); close(); world.sel = +id; if (a) { if (!a.o.visible) { world.focus(0, -8, 30); toast(a.h.n + ' az istállóban pihen'); } else world.focus(a.o.position.x, a.o.position.z, 20); } setTimeout(() => { if (!G.sheet) world.sel = null; }, 6000); },
  hay: n => { if (M.buyHay(G.S, +n)) { sfx('coin'); re(); } }, buy: id => { const h = G.S.market.find(x => x.id === +id); if (h && M.buyHorse(G.S, h)) { sfx('neigh'); world.sync(); open('horse', h.id); toast(h.n + ' megérkezett', 'good'); save(true); } }, board: id => { const h = G.S.board.find(x => x.id === +id); if (h && M.takeBoarder(G.S, h)) { sfx('neigh'); world.sync(); re(); } }, dropb: id => { const h = H(id); M.dropBoarder(G.S, h); world.sync(); open('horses', 'own'); },
  sell: id => { const h = H(id); modal(`<h2>Eladod ${esc(h.n)} lovat?</h2><p>${M.ft(M.sellPrice(h))} jár érte. Nem lehet visszacsinálni.</p><div class="btns">${btn('sell2|' + id, 'Eladom', 'red')}${btn('unm', 'Marad', 'sec')}</div>`); }, sell2: id => { unmodal(); if (M.sellHorse(G.S, H(id))) { sfx('coin'); world.sync(); open('horses', 'own'); } }, rename: id => { const v = $('#hname').value.trim(); if (v) { H(id).n = v.slice(0, 18); sfx('ok'); re(); } },
  train: (id, a) => { const h = H(id); h.plan = +a < 0 ? null : { a: +a, r: h.plan?.r ?? null }; sfx('tap'); re(); }, breed: (m, s) => { const S = G.S, own = S.horses.find(h => h.id === +s), st = own || S.studs.find(h => h.id === +s); if (M.breed(S, H(m), st, own ? 0 : st.fee)) { sfx('ok'); toast(H(m).n + ' vemhes', 'good'); open('horse', m); } },
  taker: id => { const r = G.S.appl.find(x => x.id === +id); if (M.takeRider(G.S, r)) { sfx('ok'); re(); } }, dropr: id => { const r = G.S.riders.find(x => x.id === +id); modal(`<h2>Elköszönsz tőle?</h2><p>${esc(r.n)} kilép a klubból, és az összeszokottsága a lovakkal elvész.</p><div class="btns">${btn('dropr2|' + id, 'Elköszönök', 'red')}${btn('unm', 'Marad', 'sec')}</div>`); }, dropr2: id => { unmodal(); M.dropRider(G.S, G.S.riders.find(x => x.id === +id)); re(); }, hire: (k, d) => { if (M.hire(G.S, k, +d)) { sfx('ok'); world.syncStaff(); re(); } },
  build: k => { if (M.build(G.S, k)) { close(); world.sync(); const [x, z, , , , d] = PLOT[k]; world.focus(x, z, d); buzz('HEAVY'); toast(D.BUILD[k].n + ' elkészült', 'good'); save(true); } },
  place: k => { close(); G.place = { k, x: world.t.x, z: world.t.z, r: 0 }; world.setGhost(k); world.focus(world.t.x, world.t.z, Math.min(world.dist, 42)); placer(); }, prot: () => { G.place.r += Math.PI / 4; moveG(); }, pno: () => endPlace(), pok: () => { const p = G.place; if (!p.ok) return no('Ide nem fér el'); if (M.placeDeco(G.S, p.k, p.x, p.z, p.r)) { sfx('build'); world.sync(); if (G.S.money < D.DECO[p.k].c) endPlace(); else { p.x += 3; moveG(); } } else no('Nincs rá elég pénz'); }, ddel: i => { unmodal(); M.removeDeco(G.S, +i); world.sync(); sfx('coin'); },
  er: (r, h) => { G.er = +r; open('enter', h); }, ride: (id, watch) => compete(H(id), !!watch), prac: (id, a) => practice(H(id), +a), home: () => { unmodal(); leaveShow(); },
  ans: i => { const S = G.S; M.answerEvent(S, +i); unmodal(); sfx('tap'); world.sync(); hud(); }, next: () => { unmodal(); M.startDay(G.S); lead.clear(); world.sync(); G.paused = false; const b = G.S.born; if (b) { G.S.born = 0; if (H(b)) open('horse', b); } else if (G.S.guests.length && !G.S.staff.boss) open('plan'); save(true); hud(); },
  spd: s => { sfx('tap'); if (s === 'skip') return skip(); if (s === '0') G.paused = !G.paused; else { G.paused = false; G.speed = +s; } hud(); }, map: () => { sfx('tap'); const on = !world.planOn; close(); world.planOn = on; if (on) { ACT.d0 = world.dist; world.focus(2, 5, innerWidth < innerHeight ? 250 : 116); } else world.focus(0, 2, ACT.d0 || 54); hud(); },
  goals: () => open('goals'), snd: v => { G.set.snd = v === '1'; setSound(G.set.snd); keepSet(); re(); }, sname: () => { const v = $('#sname').value.trim(); if (v) { G.S.name = v.slice(0, 22); world.sync(); world.name = G.S.name; world.sign(); toast('Új név a kapun: ' + G.S.name, 'good'); } },
  ssave: s => { SV.save(G.S, s); sfx('ok'); toast('Elmentve', 'good'); re(); }, sload: s => { const x = SV.load(s); if (x) { begin(x); toast('Betöltve', 'good'); } }, file: async () => { const r = await SV.toFile(G.S); if (r === 'ok') toast('Mentés fájlban', 'good'); else if (r === 'err') no('A fájl itt nem menthető, használd a kódot'); }, code: async () => { const c = SV.encode(G.S), t = $('#codeb'); try { await navigator.clipboard.writeText(c); toast('Kód a vágólapon', 'good'); } catch { t.value = c; t.focus(); t.select(); toast('Jelöld ki és másold a kódot'); } }, uncode: () => load($('#codeb').value),
};
function load(text) { try { const s = SV.parse(text); begin(s); toast('Mentés betöltve', 'good'); } catch { no('Ez nem lovarda-mentés, vagy hiányos'); } }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; wake(); const [f, ...a] = b.dataset.a.split('|'); ACT[f]?.(...a); });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'imp' && t.files[0]) { const r = new FileReader(); r.onload = () => load(r.result); r.onerror = () => no('A fájl nem olvasható'); r.readAsText(t.files[0]); t.value = ''; } else if (t.dataset.c) { const [, id] = t.dataset.c.split('|'); H(id).plan.r = t.value ? +t.value : null; } });
document.addEventListener('keydown', e => { if (show || title || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'Escape') { if (G.place) endPlace(); else close(); } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); ACT.spd('0'); } });
addEventListener('pointerdown', wake, { passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); last = 0; }); addEventListener('pagehide', () => save(true)); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());

function skip() { const S = G.S; if (S.phase !== 'day' || G.modal) return; const w = S.guests.filter(g => g.s === 'wait' && !g.h).length; if (w && !ACT.sk) { ACT.sk = 1; setTimeout(() => ACT.sk = 0, 3000); toast(w + ' vendégnek még nincs lova. Koppints újra, ha így is ugorjunk estére.'); return; } skipping = true; let n = 0; while (S.phase === 'day' && n++ < 400) { if (S.ev?.on) break; M.tick(S, 5); } skipping = false; if (S.phase === 'eve') evening(); }

/* ---------- dísz lerakása ---------- */
function moveG() { const p = G.place; p.ok = world.moveGhost(p.x, p.z, p.r); const b = $('.placer [data-a=pok]'); if (b) b.disabled = !p.ok; }
function placer() { const d = D.DECO[G.place.k]; $('#hud').hidden = true; $('#place').innerHTML = `<div class="placer"><b>${d.n}, ${M.ft(d.c)}. Koppints oda, ahová kerüljön.</b><div class="row"><button class="btn sec" data-a="pno">Kész</button><button class="btn sec" data-a="prot" aria-label="Forgatás">${ic('rot')}</button><button class="btn" data-a="pok">Lerakom</button></div></div>`; moveG(); }
function endPlace() { G.place = null; world.setGhost(null); $('#place').innerHTML = ''; $('#hud').hidden = false; hud(); save(true); }

/* ---------- verseny ---------- */
function launch(o) { $('#toast').innerHTML = $('#pops').innerHTML = ''; close(); world.sel = null; $('#hud').hidden = true; $('#needs').hidden = true; show = new Show(gl, { S: G.S, box: $('#show'), ...o }); show.resize(innerWidth, innerHeight); }
function leaveShow() { if (show) { show.close(); show = null; } $('#hud').hidden = false; $('#needs').hidden = false; world.sync(); world.resize(innerWidth, innerHeight); hud(); save(true); }
function compete(h, watch) {
  const S = G.S, o = M.showOn(S, S.day), T0 = D.TIERS[S.league.tier], r = S.riders.find(x => x.id === G.er) || null; if (S.money < T0.fee || M.showProblem(S, h) || M.nextShow(S) !== S.day) return no('Most nem indulhat'); M.payFee(S); S.ent = { d: S.day, n: (S.ent?.d === S.day ? S.ent.n : 0) + 1 }; S.guests.forEach(g => { if (g.h === h.id && g.s === 'wait') g.h = null; });
  launch({ h, r, disc: o.disc, tier: S.league.tier, watch, done: res => { const base = o.disc === 1 ? 0 : show.L / show.pace, field = M.makeField(S, o.disc, base * .985, show.f?.length), out = res || (o.disc === 1 ? { pct: 0 } : { f: 99, t: 999 }); const R = M.finishShow(S, o.disc, h, r, out, field); result(R, o.disc, T0.n + ', ' + D.DISC[o.disc].n); save(true); } });
}
function practice(h, a) { const S = G.S; if (h.prac || h.en < 25 || h.busy) return; const r = S.riders.find(x => x.id === h.plan?.r) || null; launch({ h, r, disc: a, tier: Math.min(2, S.league.tier), train: true, done: res => { if (!res) { leaveShow(); return; } h.prac = 1; h.en = M.clamp(h.en - 18); h.clean = M.clamp(h.clean - 6); const g = M.gain(S, h, a, .5 + res.q * 1.7, r); sfx('ok'); modal(`<h2>${res.q > .8 ? 'Remek edzés' : res.q > .5 ? 'Jó munka' : 'Döcögős kezdet'}</h2><p><b>${esc(h.n)}</b> ${D.ATTR[a].toLowerCase()} képessége <b class="good">+${g.toFixed(1).replace('.', ',')}</b>, most ${Math.floor(h.v[a])}.</p>${g < .15 ? '<p class="sml mut">Ebben már elérte a plafonját.</p>' : ''}<div class="btns">${btn('home', 'Vissza a tanyára', 'big')}</div>`); } }); }

/* ---------- érintés: húzás, nagyítás, koppintás ---------- */
function input(cv) {
  const P = new Map(); let mv = 0, t0 = 0, d0 = 0, a0 = 0; const nd = e => [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2], two = () => { const [a, b] = [...P.values()]; return [Math.hypot(a.x - b.x, a.y - b.y), Math.atan2(a.y - b.y, a.x - b.x), (a.x + b.x) / 2, (a.y + b.y) / 2]; }; let c0;
  cv.addEventListener('pointerdown', e => { if (show || title) return; cv.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) { mv = 0; t0 = performance.now(); } else { mv = 99;[d0, a0, ...c0] = two(); } });
  cv.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (P.size === 1) { mv += Math.abs(dx) + Math.abs(dy); if (mv > 8) world.pan(dx, dy); } else if (P.size === 2) { const [d, a, cx, cy] = two(); world.goal = null; world.dist *= d0 / d; let k = a - a0; if (k > 3) k -= 6.283; if (k < -3) k += 6.283; world.yaw += k; world.pan(cx - c0[0], cy - c0[1]); d0 = d; a0 = a; c0 = [cx, cy]; } });
  const up = e => { if (!P.delete(e.pointerId)) return; if (P.size) { mv = 99; return; } if (e.type === 'pointerup' && mv < 9 && performance.now() - t0 < 500) tap(...nd(e)); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); if (show || title) return; world.goal = null; if (e.shiftKey) world.yaw += e.deltaY * .002; else world.dist *= Math.exp(e.deltaY * .0011); }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault());
}
function tap(x, y) { if (G.place) { const g = world.ground(x, y); if (g) { G.place.x = g.x; G.place.z = g.z; moveG(); } return; } if (G.sheet) { close(); return; } const p = world.pick(x, y); if (!p) return; sfx('tap'); if (p.horse) { open('horse', p.horse); world.sel = p.horse; } else if (p.plot) open('bld', p.plot); else if (p.deco != null) { const d = G.S.deco[p.deco], q = D.DECO[d.k]; modal(`<h2>${q.n}</h2><p>Szépség: +${q.b}</p><div class="btns">${btn('ddel|' + p.deco, `Elbontom, ${M.ft(q.c * .5)} visszajár`, 'sec')}${btn('unm', 'Marad')}</div>`); } }
function size() { const w = innerWidth, h = innerHeight; gl.setSize(w, h, false); world.resize(w, h); show?.resize(w, h); }

/* ---------- hurok ---------- */
function loop(t) {
  requestAnimationFrame(loop); const dt = Math.min(.1, last ? (t - last) / 1000 : .016); last = t; if (document.hidden) return; const S = G.S;
  if (dt > .034) { if ((slow += dt) > 4 && pr > 1) { pr = Math.max(1, pr - .5); gl.setPixelRatio(pr); size(); slow = 0; } } else slow = Math.max(0, slow - dt * .5);
  if (show) { show.update(dt); if (show) show.render(); return; }
  const stop = title || G.paused || G.sheet || G.modal || G.place || world.planOn; if (!stop && S.phase === 'day') { M.tick(S, dt * PACE * G.speed); for (const g of S.guests) if (g.s === 'wait' && g.h && g.t - S.t < 42 && !lead.has(g.id)) { lead.add(g.id); world.visitor(g, false); } }
  if (sync) { sync = false; world.sync(); } if (title) { world.yaw += dt * .035; } world.update(dt, stop ? 1 : G.speed); if (!title) { hud(); bubbles(); ambient(dt, S.t < 1100 && S.wx !== 'rain'); if ((saveT += dt) > 12 && !stop) { saveT = 0; save(false); } } world.render();
}
start(); if ('serviceWorker' in navigator && !window.claude && !window.Capacitor && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
