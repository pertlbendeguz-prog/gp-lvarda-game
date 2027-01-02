// Közös alap az új lovas jelenetekhez: ég, talaj, fény, fák, nézők, lovak mozgatása, gombok, feliratok, kamera és a takarítás.
// Aki ebből indul, annak csak a saját pályáját és szabályait kell megírnia.
import * as A from './art.js';
import * as M from './sim.js';
import { makeLand, makeSky, makeSun, bakeEnv, Splat, Grass, TM, QL, Weather, WET, SNOW, dispose } from './world.js';
import { Dust } from './rodeo.js';
import { chunk } from './latoter.js';
import { ic } from './icons.js';
import { sfx, buzz } from './audio.js';
const { T, C, Kit, seed } = A, { sin, cos, atan2, hypot, PI, abs, max, min, floor, round, random } = Math, P2 = PI * 2;
export const clamp = M.clamp, lerp = (a, b, t) => a + (b - a) * t, ss = T.MathUtils.smoothstep, wrap = d => atan2(sin(d), cos(d)), dec = (v, n = 1) => v.toFixed(n).replace('.', ',');
export const SHIRT = [0xd8433b, 0x2d6fb7, 0xf0b52e, 0xf4f1ea, 0x2f8f6b, 0x7c4bb0, 0xe26a94, 0x3a3f58, 0x8fb7d8, 0xa8632a];
const V = (x, y, z) => new T.Vector3(x, y, z);

// hüvelykujjas irányítás és a járásváltó gombok a képernyőn
export const JOY = '<div class="joy"><i></i></div>', GBT = '<div class="rd-g"><button data-b="up" aria-label="Gyorsabb">+</button><b></b><button data-b="dn" aria-label="Lassabb">−</button></div>';
export const GAIT = [['Állj', 0], ['Lépés', 1.75], ['Ügetés', 3.7], ['Vágta', 6.4], ['Galopp', 9.6]];

export class Jelenet {
  // o: { S, box, done(q), … }; fov: a kamera látószöge
  constructor(gl, o, fov = 50) {
    Object.assign(this, o); this.gl = gl; this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(fov, 1, .25, 1100); this.t = 0; this.state = 'intro'; this.season = M.seasonOf(this.S); this.rng = seed(this.S.day * 17 + 5); this.keys = {}; this.P = new Map(); this.L = []; this.Ps = []; this.tkT = 0; this.glow0 = A.M.glow.emissiveIntensity;
  }
  // R: eddig sík a talaj; paint(p): utak, homok a talajon; nap: 'day' | 'eve' | 'night'
  // terep: saját domborzat (Taj); ilyenkor annak a térképe adja a talajt, a füvet és a festést
  sky({ R = 60, paint, nap = 'day', grass = .6, size = 260, sh = 24, terep = null } = {}) {
    const S = this.scene, s = this.season, wx = this.S.wx, wet = nap !== 'night' && ['rain', 'snow', 'cloud'].includes(wx), eve = nap === 'eve', nt = nap === 'night', sky = this.sky0 = makeSky(), u = sky.material.uniforms; u.cv.value = wet ? .95 : nt ? .25 : .4; u.dk.value = wet ? .8 : 0;
    if (nt) { u.a.value.set(0x0c1a3c); u.b.value.set(0x24365f); u.c.value.set(0x2a3a66); u.nt.value = 1; } else if (wet) { u.a.value.set(0x8fa3b4); u.b.value.set(0xd5dee4); u.c.value.set(0x555555); } else if (eve) { u.a.value.set(0x40589e); u.b.value.set(0xffbf90); u.c.value.set(0xffa35c); } S.add(sky);
    S.fog = new T.Fog(nt ? 0x22315a : wet ? 0xd5dee4 : eve ? 0xf0bfa0 : 0xdfe9ec, 110, 430); this.hemi = new T.HemisphereLight(nt ? 0x8fa4e0 : eve ? 0xd8d0f0 : 0xeaf2ff, nt ? 0x2c3448 : 0x9a8f58, nt ? .95 : wet ? 1.7 : 1.05); S.add(this.hemi); const sun = this.sun = makeSun(QL.sh, sh); sun.color.set(nt ? 0xaebfff : eve ? 0xffcf9c : 0xfff0d2); sun.intensity = nt ? .8 : wet ? 1.1 : 3.3; S.add(sun, sun.target); this.sd = V(-.55, eve ? .5 : .85, .5).normalize(); u.s.value.copy(this.sd); bakeEnv(this.gl, sky, S, s === 3 ? 0xc4ccd4 : 0x6f7f45, nt ? .3 : .5);
    SNOW.value = s === 3 ? 1 : 0; WET.value = wx === 'rain' && !nt ? 1 : 0; A.setSeason(s); if (!nt && (wx === 'rain' || wx === 'snow')) { this.wf = new Weather(); S.add(this.wf.o); this.wxk = wx; }
    if (terep) { const g = terep.glsl(), p = this.splat = new Splat(terep.W, terep.W > 300 ? 1536 : 1024), L = new T.Group(); this.H = (x, z) => terep.H(x, z); terep.fest(p); paint?.(p); p.bake(); L.add(makeLand(s, { H: this.H, splat: p, size: terep.W, seg: terep.seg })); S.add(L); chunk(L, 70, 1000); this.land = L; this.grass = new Grass(s, p, g.src, { R: 34, n: QL.grass * grass | 0 }); Object.assign(this.grass.U, g.U); S.add(this.grass.mesh); return; }
    const H = this.H = (x, z) => ss(hypot(x, z), R, R + 130) * (13 + 8 * sin(x * .026 + 1) * cos(z * .022)), HG = `float H(vec2 p){return smoothstep(${R.toFixed(1)},${(R + 130).toFixed(1)},length(p))*(13.+8.*sin(p.x*.026+1.)*cos(p.y*.022));}`, p = this.splat = new Splat(size, 1024); paint?.(p); p.bake(); S.add(makeLand(s, { H, splat: p, size: 640, seg: 120 })); this.grass = new Grass(s, p, HG, { R: 34, n: QL.grass * grass | 0 }); S.add(this.grass.mesh);
  }
  // free(x, z): ide nőhet fa
  trees(free, n = 240, W = 300) { const sp = [], r = this.rng; for (let i = 0; i < n; i++) { const x = (r() - .5) * W, z = (r() - .5) * W; if (!free(x, z)) continue; sp.push([['lomb:1', 'lomb:2', 'fenyo', 'nyir', 'jegenye', 'lomb:5'][floor(r() * 6)], x, this.H(x, z) - .1, z, 1 + r() * .8, r() * 6]); } this.scene.add(A.forest(this.season, sp, 0)); }
  // seats, stand: [x, y, z, forgás]; fill: mennyire teltek a sorok
  crowd(seats, stand = [], fill = 1) {
    const r = this.rng, cm = this.cm ||= A.crowdMat(), put = (L, sit) => { if (!L.length) return; const B = new T.InstancedMesh(A.crowdGeo(sit), cm, L.length), o = new T.Object3D(); L.forEach((c, i) => { o.position.set(c[0], c[1], c[2]); o.rotation.y = c[3] + (r() - .5) * .5; o.scale.setScalar(.92 + r() * .14); o.updateMatrix(); B.setMatrixAt(i, o.matrix); B.setColorAt(i, C(SHIRT[floor(r() * SHIRT.length)])); }); B.frustumCulled = false; this.scene.add(B); }; put(seats.filter(() => r() < fill), true); put(stand, false);
  }
  cheer(v, dt) { const u = this.cm?.userData.sh?.uniforms; if (u) { u.uTm.value = this.t; u.uUp.value += (v - u.uUp.value) * min(1, dt * 4); } }
  dust(n = 90) { return this.du ||= new Dust(this.scene, this.season === 3 ? 0xe6ecf0 : WET.value ? 0x8a7358 : 0xcdb088, n); }
  /* ---------- lovak és emberek ---------- */
  horse(h, { tack = null, pad = null, rider = null, x = 0, z = 0, a = 0 } = {}) {
    const G = A.makeHorse3D({ ...h, col: pad ?? M.colHex(this.S) }); G.rotation.order = 'YXZ'; G.userData.setTack(tack || h.sad || 'uni', pad ?? M.colHex(this.S)); G.userData.detail(true); G.userData.clean?.((h.clean ?? 90) / 100); G.userData.coat?.(h.nyr ? 2 : M.bunda?.(this.S, h) || 0); this.scene.add(G); const q = { G, h, x, z, a, v: 0, ph: random(), lead: 1, tu: 0, ln: 0, p: null }; if (rider) { q.p = A.makePerson(rider); q.p.userData.detail(true); this.Ps.push(q.p); q.g = A.mount(G, q.p); } G.position.set(x, 0, z); G.rotation.y = a; this.L.push(q); return q;
  }
  person(o, x = 0, z = 0, a = 0) { const p = A.makePerson(o); p.userData.detail(true); p.position.set(x, 0, z); p.rotation.y = a; this.scene.add(p); this.Ps.push(p); return p; }
  // a sebességhez illő járás; f: { mode, riding, arms, … } a lovas tartása
  gait(q, dt, f = {}) {
    const G = q.G, s = G.userData.s, v = abs(q.v), m = f.mode || (v < .3 ? 'idle' : v < 2.1 ? 'walk' : v < 4.4 ? 'trot' : v < 9.6 ? 'canter' : 'gallop'), L = A.STRIDE[m], am = m === 'canter' ? clamp(v / 6.8, .72, 1.14) : m === 'gallop' ? clamp(v / 13.5, .74, 1.1) : m === 'trot' ? clamp(v / 3.4, .7, 1.1) : 1, p0 = q.ph; if (L && !f.hold) q.ph += v * dt / L / s / am; if (q.tu > .25) q.lead = 1; else if (q.tu < -.25) q.lead = -1;
    G.position.set(q.x, q.y || 0, q.z); G.rotation.y = q.a; q.ln = lerp(q.ln, v > 3 ? clamp(q.tu * v * .016, -.24, .24) : 0, min(1, dt * 7)); G.rotation.z = -q.ln; A.poseHorse(G, m, q.ph, this.t, { amp: am, lead: q.lead, bend: clamp(q.tu * .5, -.42, .42), ...f.horse });
    if (q.p) { const e = f.riding || (m === 'trot' ? 'rise' : m === 'gallop' ? 'half' : 'sit'); A.posePerson(q.p, e, q.ph, { t: this.t, give: .5 + .5 * sin(q.ph * P2), bob: e === 'rise' ? max(0, sin(q.ph * P2)) * .09 : 0, ...f.rider }); if (f.reins !== 0) A.setReins(G, q.p.userData.hands); }
    q.m = m; if (L && floor(p0 * 2) !== floor(q.ph * 2) && v > 1) { if (f.sound) sfx('hoof'); if (this.du && v > 4) { const b = -1 + random() * .8; this.du.puff(q.x + sin(q.a) * b, q.z + cos(q.a) * b, v > 9 ? 2 : 1, .5 + v * .03); } return 1; } return 0;
  }
  // egy pont a világban, a figura vállához mérve: a kinyújtott karnak ez a célja
  reachTo(p, w, s = 0) { const q = p.worldToLocal(w.clone()); return [q.x - (s ? -1 : 1) * .17, q.y - 1.36, q.z]; }
  /* ---------- feliratok, gombok ---------- */
  frame(html, cls = '') {
    this.box.innerHTML = `<div class="show rc uj ${cls}"><div class="sh-top"><div class="sh-who"><b></b><span></span></div>${html.nums || ''}<button class="sh-x" data-q aria-label="Feladom">${ic('x')}</button></div>${html.top || ''}<div class="sh-say" aria-live="polite"></div><div class="sh-mv rc-t"></div>${html.ctl || ''}<div class="sh-intro">${html.intro}<button class="btn big">${html.go || 'Kezdjük'}</button></div></div>`;
    const e = this.el = this.box.firstChild, $ = this.$ = s => e.querySelector(s); this.sayEl = $('.sh-say'); this.tk = $('.sh-mv'); this.jy = $('.joy'); this.jk = $('.joy i'); this.gb = $('.rd-g b'); const it = $('.sh-intro'); this.go = () => { if (this.state !== 'intro') return; it.remove(); this.state = 'run'; sfx('ok'); this.begin?.(); }; it.querySelector('button').onclick = this.go;
    const dn = ev => { const b = ev.target.closest('button'); if (b?.matches('[data-q]')) return this.quit(); if (ev.target.closest('.sh-intro')) return; ev.preventDefault(); const k = b?.dataset.b || 'm', p = { k, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, dx: 0, dy: 0, t: this.t, d: 0 }; this.P.set(ev.pointerId, p); if (this.jy && k === 'm') { if (ev.clientX > innerWidth * .66 || [...this.P.values()].some(q => q !== p && q.k === 'm')) { this.P.delete(ev.pointerId); return; } const s = this.jy.style; s.left = ev.clientX + 'px'; s.top = ev.clientY + 'px'; s.bottom = 'auto'; this.jy.classList.add('on'); if (this.g === 0 && this.state === 'run') this.gear(1); } if (k === 'up' || k === 'dn') this.gear?.(this.g + (k === 'up' ? 1 : -1)); b?.classList.add('on'); p.el = b; this.down?.(k, p); }, mv = ev => { const p = this.P.get(ev.pointerId); if (!p) return; p.d += hypot(ev.clientX - p.x, ev.clientY - p.y); p.x = ev.clientX; p.y = ev.clientY; p.dx = p.x - p.x0; p.dy = p.y - p.y0; if (this.jy && p.k === 'm') { const k = min(1, 52 / (hypot(p.dx, p.dy) || 1)); this.jk.style.transform = `translate(${p.dx * k}px,${p.dy * k}px)`; } this.drag?.(p); }, up = ev => { const p = this.P.get(ev.pointerId); if (!p) return; this.P.delete(ev.pointerId); if (p.el && ![...this.P.values()].some(q => q.el === p.el)) p.el.classList.remove('on'); if (this.jy && p.k === 'm') { this.jk.style.transform = ''; this.jy.classList.remove('on'); } this.lift?.(p.k, p, ev.type === 'pointercancel'); };
    e.addEventListener('pointerdown', dn); e.addEventListener('contextmenu', ev => ev.preventDefault()); const kd = ev => { const k = ev.code; if (k === 'Enter' && this.state === 'intro') return this.go(); if (k === 'Escape') return this.quit(); if (/Space|Arrow/.test(k)) ev.preventDefault(); if (ev.repeat || this.keys[k]) return; this.keys[k] = 1; if (this.gb && this.state === 'run') { if (k === 'KeyW' || k === 'ArrowUp') this.gear(this.g + 1); if (k === 'KeyS' || k === 'ArrowDown') this.gear(this.g - 1); } this.key?.(k, 1); }, ku = ev => { delete this.keys[ev.code]; this.key?.(ev.code, 0); };
    this.ls = [['pointermove', mv], ['pointerup', up], ['pointercancel', up], ['keydown', kd], ['keyup', ku]]; for (const [n, f] of this.ls) addEventListener(n, f);
  }
  held(k) { for (const p of this.P.values()) if (p.k === k) return p; return null; }
  who(a, b) { this.$('.sh-who b').textContent = a; this.$('.sh-who span').textContent = b; }
  say(x, c = '') { const s = this.sayEl; s.textContent = x; s.className = 'sh-say ' + c; void s.offsetWidth; s.classList.add('go2'); }
  talk(x, t = 2.6) { if (this.tk.textContent !== x) this.tk.textContent = x; this.tk.classList.add('on'); this.tkT = t; }
  /* ---------- lovaglás ---------- */
  gear(g) { this.g = clamp(g, 0, this.gmax || 3); sfx('tap'); if (this.gb) this.gb.textContent = GAIT[this.g][0]; }
  // a kar iránya: x jobbra, y lefelé, l a hossza (0–1); billentyűn a nyilak
  stick() { const p = this.held('m'), K = this.keys; if (p) { const l = hypot(p.dx, p.dy), k = min(1, 52 / (l || 1)) / 52; return { x: p.dx * k, y: p.dy * k, l: min(1, l / 52), kar: 1 }; } const x = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0), y = (K.ArrowDown || K.KeyS ? 1 : 0) - (K.ArrowUp || K.KeyW ? 1 : 0); return { x, y, l: min(1, hypot(x, y)) }; }
  // merre forduljon a ló, ha a kar a kamerához képest mutat egy irányt
  wish(q) { const s = this.stick(); return s.kar ? s.l > .2 ? clamp(wrap(this.ca + atan2(-s.x, -s.y) - q.a) * 2.6, -1, 1) : 0 : -s.x; }
  ride(q, dt, tv, tu, m = 1.7) { q.tu += (tu - q.tu) * min(1, dt * 7); q.v += (tv - q.v) * min(1, dt * (tv > q.v ? 1.7 : 3)); if (!tv && q.v < .25) q.v = 0; q.a += q.tu * min(m, 1.1 + 5 / (q.v + 1.5)) * dt * (q.v > .2 ? 1 : .55); const s = q.v * dt; return [q.x + sin(q.a) * s, q.z + cos(q.a) * s]; }
  // mögötte járó kamera; ca: merre néz
  chase(q, dt, { D = 7.6, h = 2.9, ly = 1.3, f = 3, fov = 48, B } = {}) { const por = this.por, k = min(1, dt * 4); this.ca = this.ca == null ? q.a : this.ca + wrap(q.a - this.ca) * min(1, k * .7); const d = por ? D + 1 : D; let x = q.x - sin(this.ca) * d, z = q.z - cos(this.ca) * d; if (B) { x = clamp(x, -B[0], B[0]); z = clamp(z, -B[1], B[1]); } this.look([x, por ? h + .5 : h, z], [q.x + sin(this.ca) * f, ly, q.z + cos(this.ca) * f], por ? fov + 10 : fov, min(1, k * 2.4)); this.focus(q.x + sin(this.ca) * 6, q.z + cos(this.ca) * 6); }
  /* ---------- hurok ---------- */
  update(dt) { dt = min(dt, .05); this.t += dt; TM.value = this.t; if (this.tkT > 0 && (this.tkT -= dt) <= 0) this.tk?.classList.remove('on'); this.step(dt); this.du?.run(dt); if (this.du) this.du.m.uniforms.h.value = this.ph2 || 800; const c = this.cam.position; this.sky0?.position.copy(c); if (this.wf) this.wf.run(dt, this.wxk, c.x, c.y - 4, c.z); }
  // kamera: lágyan követi a kért helyet; cut: azonnal ott terem
  look(p, l, fov, k = 1, cut) { const c = this.cam; if (!this.cp || cut) { this.cp = V(...p); this.cl = V(...l); this.cf = fov; } else { this.cp.lerp(V(...p), k); this.cl.lerp(V(...l), min(1, k * 1.3)); this.cf += (fov - this.cf) * min(1, k); } c.position.copy(this.cp); if (abs(c.fov - this.cf) > .01) { c.fov = this.cf; c.updateProjectionMatrix(); } c.lookAt(this.cl); }
  focus(x, z) { this.grass?.at(x, z); this.sun.target.position.set(x, 0, z); this.sun.position.copy(this.sun.target.position).addScaledVector(this.sd, 70); }
  get por() { return this.cam.aspect < 1; }
  end(q) { if (this.gone) return; this.gone = 1; this.done(q); }
  // az indulás előtt következmény nélkül, utána kétszeri koppintásra lehet kilépni
  quit() { if (this.state === 'intro') return this.end(null); if (this.state === 'out') return this.finish?.(); if (this.t - (this.qa ?? -9) < 3) return this.end(this.out?.() ?? { out: 1 }); this.qa = this.t; this.talk('Koppints újra, ha abbahagyod'); }
  resize(w, h) { this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.ph2 = h * min(2, devicePixelRatio || 1) * .5; }
  render() { this.gl.render(this.scene, this.cam); }
  close() {
    for (const [n, f] of this.ls || []) removeEventListener(n, f); this.free?.(); A.M.glow.emissiveIntensity = this.glow0; for (const q of this.L) { this.scene.remove(q.G); A.freeHorse(q.G); } for (const p of this.Ps) { p.parent?.remove(p); A.freePerson(p); } this.du?.free(); dispose(this.scene); this.cm?.dispose(); this.scene.userData.env?.dispose(); this.sun?.dispose(); this.splat?.tex?.dispose(); this.box.innerHTML = '';
  }
}
export { A, M, T, C, Kit, seed, V, P2, sfx, buzz, ic, dispose, QL };

// vezetőszár, futószár: apró hengerekből álló, lazán lógó kötél két pont között
export class Kotel {
  constructor(scene, col = 0xd8433b, n = 16, r = .013) { this.n = n; this.m = new T.InstancedMesh(new T.CylinderGeometry(r, r, 1, 6), new T.MeshStandardMaterial({ color: col, roughness: .8 }), n); this.m.material.userData.own = 1; this.m.frustumCulled = false; this.m.castShadow = true; scene.add(this.m); this.o = new T.Object3D(); this.up = V(0, 1, 0); }
  set(a, b, sag = .3) { const P = i => { const t = i / this.n; return V(lerp(a.x, b.x, t), max(.03, lerp(a.y, b.y, t) - sag * 4 * t * (1 - t)), lerp(a.z, b.z, t)); }, d = V(0, 0, 0); let p = P(0); for (let i = 0; i < this.n; i++) { const q = P(i + 1); d.subVectors(q, p); const l = d.length() || .001; this.o.position.copy(p).addScaledVector(d, .5); this.o.quaternion.setFromUnitVectors(this.up, d.multiplyScalar(1 / l)); this.o.scale.set(1, l * 1.04, 1); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); p = q; } this.m.instanceMatrix.needsUpdate = true; }
}
// kötőfék: a kantár szíjazata színes hevederből, zabla nélkül
const NYLON = new Map(); export function halter(G, on = true, col = 0xc8342c) { const R = G.userData, B = R.bridle; B.visible = on; if (!NYLON.has(col)) NYLON.set(col, new T.MeshStandardMaterial({ color: col, roughness: .75, side: T.DoubleSide })); B.children.slice(1).forEach(b => { b.visible = !on; }); if (on) R.brd.material = [NYLON.get(col), R.brd.material[1]]; }
