// Ládák: a 3D-s alakjuk, és a nyitás jelenete: a láda lezuhan, megremeg, kinyílik, a lapok pedig egyenként fordulnak fel.
// Mi van benne, azt a kartya.js sorsolja ki; a lapok rajzát a kartyaui.js adja át.
import * as A from './art.js';
import * as D from './data.js';
import * as M from './sim.js';
import { makeSun, QL, TM, WET, SNOW, dispose } from './world.js';
import { roomEnv } from './barn.js';
import { ic } from './icons.js';
import { sfx, buzz } from './audio.js';
const { T, C, Kit } = A, { sin, cos, PI, abs, max, min, random } = Math, lerp = (a, b, t) => a + (b - a) * t, P2 = PI * 2, W = 1.5, R = .48, H = .6, mul = (c, k) => C(c).multiplyScalar(k);

/* ---------- a láda ---------- */
const star5 = (r, d) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? r * .45 : r; s[i ? 'lineTo' : 'moveTo'](sin(a) * q, cos(a) * q); } return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };
const arc = (r, w, inner) => { let g = new T.CylinderGeometry(r, r, w, 30, 1, inner, 0, PI).rotateZ(PI / 2); g.scale(1, .84, 1); g = g.toNonIndexed(); if (inner) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let j = 0; j < 3; j++) { const q = p[i + 3 + j]; p[i + 3 + j] = p[i + 6 + j]; p[i + 6 + j] = q; } g.computeVertexNormals(); } g.userData.b = 1; return g; };
// visszaadja az egész ládát; userData.lid a nyíló tető (a hátsó élén fordul)
export function chestMesh(k) {
  const [wood, met] = D.CHEST[k].h, lac = k === 'fa' || k === 'western' ? 8 : 14, b = new Kit(), l = new Kit(), G = new T.Group(), dark = mul(wood, .5), vel = { fa: 0x5a3a24, ezust: 0x2f4a78, western: 0x8f2f22, arany: 0x8f1f33, bajnok: 0xb8862a }[k], rich = k === 'arany' || k === 'bajnok';
  for (const e of [-1, 1]) { b.box(W, H, .06, wood, 0, .05, e * (R - .03), 0, 0, 0, lac); b.box(.06, H, R * 2, wood, e * (W / 2 - .03), .05, 0, 0, 0, 0, lac); b.box(W - .12, H - .04, .01, vel, 0, .09, e * (R - .066), 0, 0, 0, 0); b.box(.01, H - .04, R * 2 - .12, vel, e * (W / 2 - .066), .09, 0, 0, 0, 0, 0); } b.box(W, .05, R * 2, dark, 0, .05, 0, 0, 0, 0, 1); b.box(W - .1, .02, R * 2 - .1, vel, 0, .22, 0, 0, 0, 0, 0);
  // pántok, sarokvasak, zár, fülek
  for (const x of [-.47, .47]) { b.box(.13, H + .012, .03, met, x, .045, R + .006, 0, 0, 0, 9); b.box(.13, H, .03, met, x, .045, -R - .006, 0, 0, 0, 9); l.add(arc(R + .028, .13), met, x, 0, R, 0, 0, 0, false, 9); for (const y of [.14, .34, .54]) b.add(new T.SphereGeometry(.022, 9, 6), mul(met, 1.25), x, y, R + .022, 0, 0, 0, false, 9); }
  for (const e of [-1, 1]) for (const z of [-1, 1]) { b.box(.11, H + .02, .11, mul(met, .92), e * (W / 2 - .045), .04, z * (R - .045), 0, 0, 0, 9); b.cyl(.06, .075, .06, mul(met, .8), e * (W / 2 - .09), 0, z * (R - .09), 12, 0, 0, 0, 9); }
  b.box(W + .03, .055, .035, met, 0, H, R + .008, 0, 0, 0, 9); b.box(W + .03, .055, .035, met, 0, .05, R + .008, 0, 0, 0, 9); for (const e of [-1, 1]) { b.box(.035, .055, R * 2, met, e * (W / 2 + .004), H, 0, 0, 0, 0, 9); b.add(new T.TorusGeometry(.1, .019, 8, 18, PI).rotateZ(PI), mul(met, .85), e * (W / 2 + .045), .42, 0, PI / 2, 0, e * -.16, false, 9); for (const z of [-.1, .1]) b.add(new T.SphereGeometry(.03, 9, 7), met, e * (W / 2 + .014), .43, z, 0, 0, 0, false, 9); }
  b.box(.3, .28, .03, mul(met, 1.06), 0, .36, R + .018, 0, 0, 0, 9); b.add(new T.CylinderGeometry(.034, .034, .02, 14).rotateX(PI / 2), 0x17120f, 0, .53, R + .026, 0, 0, 0, false, 0); b.box(.024, .09, .02, 0x17120f, 0, .43, R + .026, 0, 0, 0, 0);
  // tető: kívül deszka vagy lakk, belül bársony
  l.add(arc(R, W), wood, 0, 0, R, 0, 0, 0, false, lac); l.add(arc(R - .05, W - .06, true), vel, 0, .005, R, 0, 0, 0, false, 0); for (const e of [-1, 1]) { l.add(arc(R + .014, .075), mul(met, .92), e * (W / 2 - .02), 0, R, 0, 0, 0, false, 9); } l.box(W + .03, .055, .035, met, 0, -.002, R * 2 + .008, 0, 0, 0, 9); l.box(.17, .2, .035, met, 0, -.1, R * 2 + .038, 0, 0, 0, 9); l.add(new T.SphereGeometry(.034, 10, 8), mul(met, 1.2), 0, -.05, R * 2 + .06, 0, 0, 0, false, 9);
  // jelvény a tetőn: patkó, csillag vagy korona
  const ey = .26, ez = R * 2 - .03, em = k === 'fa' ? 0x9aa0a8 : k === 'ezust' ? 0xf4f7fa : 0xffcf4a, tl = -.72; if (k === 'western') l.add(star5(.15, .03), em, 0, ey, ez, 0, tl, 0, false, 9); else l.add(new T.TorusGeometry(.1, .029, 9, 24, PI * 1.5).rotateZ(-PI / 4), em, 0, ey, ez, 0, tl, 0, false, 9);
  if (rich) { for (const x of [-.47, .47]) for (const [a, c] of [[.5, 0xd8243a], [1.05, 0x2f9be0], [1.6, 0x35b56a]]) l.add(new T.OctahedronGeometry(.045, 1), c, x, sin(a) * (R + .035) * .84, R + cos(a) * (R + .035), 0, 0, 0, false, 14); for (const e of [-1, 1]) b.add(new T.OctahedronGeometry(.06, 1), k === 'bajnok' ? 0x38c8e8 : 0xd8243a, e * .25, .3, R + .012, 0, 0, 0, false, 14); }
  if (k === 'bajnok') { l.cyl(.15, .13, .07, 0xffd257, 0, R * .84 + .005, R, 20, 0, 0, 0, 9); for (let i = 0; i < 6; i++) { const a = i / 6 * P2; l.add(new T.ConeGeometry(.036, .13, 7), 0xffd257, sin(a) * .125, R * .84 + .13, R + cos(a) * .125, 0, 0, 0, false, 9); l.add(new T.SphereGeometry(.02, 8, 6), 0xfff2c0, sin(a) * .125, R * .84 + .2, R + cos(a) * .125, 0, 0, 0, false, 9); } }
  if (k === 'western') for (const y of [.16, .5]) b.add(new T.CylinderGeometry(.024, .024, W + .02, 8).rotateZ(PI / 2), 0xd9b77a, 0, y, R + .03, 0, 0, 0, false, 11);
  const lm = l.mesh(); const lid = new T.Group(); lid.add(lm); lid.position.set(0, H + .05, -R); G.add(b.mesh(), lid); G.userData.lid = lid; return G;
}

/* ---------- fény és szikra ---------- */
const RAYV = 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', RAYF = 'varying vec2 u;uniform vec3 c;uniform float t,a;void main(){float r=length(u),w=atan(u.y,u.x);float s=pow(.5+.5*sin(w*9.+t),3.)*.55+pow(.5+.5*sin(w*14.-t*1.6+1.),4.)*.45;float f=smoothstep(1.,.05,r);float k=(s*f*.75+pow(f,3.)*.85)*a;gl_FragColor=vec4(mix(c,vec3(1.),pow(f,5.)*.6)*k,k);\n#include <colorspace_fragment>\n}';
class Sparks {
  constructor(scene, n = 130) { this.n = n; this.p = new Float32Array(n * 3).fill(-99); this.v = new Float32Array(n * 3); this.q = new Float32Array(n * 2); this.i = 0; const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('q', new T.BufferAttribute(this.q, 2)); this.m = new T.ShaderMaterial({ uniforms: { c: { value: C(0xffe08a) }, h: { value: 800 } }, vertexShader: 'attribute vec2 q;uniform float h;varying float a;void main(){a=q.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=q.x*h*projectionMatrix[1][1]/max(.2,-p.z);}', fragmentShader: 'uniform vec3 c;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float k=(1.-smoothstep(0.,1.,r));k=(k*k+.6*step(r,.28))*a;if(k<.01)discard;gl_FragColor=vec4(mix(c,vec3(1.),.45*step(r,.3))*k,k);\n#include <colorspace_fragment>\n}', transparent: true, depthWrite: false, blending: T.AdditiveBlending }); this.o = new T.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 5; scene.add(this.o); }
  burst(n, k, y = .6) { for (let j = 0; j < n; j++) { const i = this.i = (this.i + 1) % this.n, a = random() * P2, s = (.3 + random() * 1.3) * k; this.p.set([cos(a) * .4 * random(), y, sin(a) * .25 * random()], i * 3); this.v.set([cos(a) * s, (1.6 + random() * 2.6) * k, sin(a) * s * .7], i * 3); this.q[i * 2] = .018 + random() * .03; this.q[i * 2 + 1] = 1; } }
  run(dt) { const { p, v, q } = this; for (let i = 0; i < this.n; i++) if (q[i * 2 + 1] > 0) { const k = i * 3; v[k + 1] -= dt * 3.4; p[k] += v[k] * dt; p[k + 1] = max(.02, p[k + 1] + v[k + 1] * dt); p[k + 2] += v[k + 2] * dt; if ((q[i * 2 + 1] -= dt * .62) <= 0) p[k + 1] = -99; } this.g.attributes.position.needsUpdate = this.g.attributes.q.needsUpdate = true; }
  free() { this.g.dispose(); this.m.dispose(); }
}

/* ---------- a nyitás ---------- */
export class Lada {
  // o: { S, k, box, save(), done(), ui: { big(S, lap), sum(S, eredmény) } }; k: melyik láda
  constructor(gl, o) {
    Object.assign(this, o); this.gl = gl; this.scene = new T.Scene(); this.scene.background = C(0x150d16); this.scene.fog = new T.Fog(0x150d16, 7, 15); this.cam = new T.PerspectiveCamera(36, 1, .1, 60); this.t = 0; this.wet0 = [WET.value, SNOW.value]; WET.value = SNOW.value = 0; this.glow0 = A.M.glow.emissiveIntensity; A.M.glow.emissiveIntensity = 1.3; this.env = roomEnv(gl, this.scene); this.scene.environmentIntensity = .55;
    this.room(); this.hud(); this.start(this.k); this.resize(innerWidth, innerHeight);
  }
  room() {
    const S = this.scene, k = new Kit(); S.add(new T.HemisphereLight(0xffe2c0, 0x4a2f4a, .7)); const sun = this.sun = makeSun(QL.sh, 4.2); sun.color.set(0xffdcae); sun.intensity = 3; sun.position.set(-3.2, 6, 4.6); sun.target.position.set(0, .3, 0); sun.shadow.camera.near = 1; sun.shadow.camera.far = 16; sun.shadow.normalBias = .02; S.add(sun, sun.target); const rim = new T.DirectionalLight(0xb48cff, 1.1); rim.position.set(3, 3, -4); S.add(rim); this.pl = new T.PointLight(0xffd070, 0, 7, 1.6); this.pl.position.set(0, .7, 0); S.add(this.pl);
    k.box(14, .1, 16, 0x6a4a32, 0, -.1, 2, 0, 0, 0, 8); k.box(14, 6, .2, 0x5a3c2a, 0, 0, -3.4, 0, 0, 0, 8); for (const x of [-5, -2.5, 2.5, 5]) k.box(.24, 6, .22, 0x3d2718, x, 0, -3.2, 0, 0, 0, 1); k.box(14, .24, .24, 0x3d2718, 0, 3.1, -3.2, 0, 0, 0, 1);
    const bale = (x, y, z, a) => { k.box(1.15, .5, .6, 0xe2b75c, x, y, z, a, 0, 0, 6); for (const e of [-.3, .3]) k.box(.03, .515, .615, 0xa83a2a, x + e * cos(a), y, z - e * sin(a), a, 0, 0, 0); }; bale(-2.1, 0, -1.7, .2); bale(-1.5, .5, -1.9, -.1); bale(-2.7, .5, -1.8, .3); bale(2.2, 0, -1.8, -.25); bale(2.9, 0, -1.1, .9); bale(2.5, .5, -1.8, .15);
    for (const x of [-1.35, 1.35]) { k.cyl(.012, .012, .5, 0x1b1b1f, x, 2.05, -2.9, 6, 0, 0, 0, 9); k.cyl(.1, .13, .06, 0x3b3f46, x, 2.02, -2.9, 14, 0, 0, 0, 9); k.cyl(.12, .1, .04, 0x3b3f46, x, 1.72, -2.9, 14, 0, 0, 0, 9); k.add(new T.CylinderGeometry(.085, .085, .25, 14), 0, x, 1.89, -2.9, 0, 0, 0, true); }
    for (let i = 0; i < 90; i++) { const a = random() * P2, r = .5 + random() * 1.5; k.box(.16 + random() * .2, .008, .014, [0xe2b75c, 0xcf9f45, 0xf0cc78][i % 3], cos(a) * r * 1.25, .002 + random() * .02, sin(a) * r, random() * 3, 0, (random() - .5) * .2, 6); } S.add(k.mesh());
    this.ray = new T.Mesh(new T.PlaneGeometry(7.6, 7.6), new T.ShaderMaterial({ uniforms: { c: { value: C(0xffd070) }, t: { value: 0 }, a: { value: 0 } }, vertexShader: RAYV, fragmentShader: RAYF, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); this.ray.position.set(0, .95, -1.7); this.ray.renderOrder = 3; S.add(this.ray); this.sp = new Sparks(S);
    this.in = new T.Mesh(new T.PlaneGeometry(W - .14, R * 2 - .14).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0xffe9a8, toneMapped: false })); this.in.position.y = .5; this.in.visible = false; S.add(this.in);
  }
  // új láda a padlóra; a tartalmát csak a koppintás sorsolja ki
  start(k) { this.k = k; if (this.ch) { this.scene.remove(this.ch); this.trash(this.ch); } this.ch = chestMesh(k); this.ch.position.y = 3; this.ch.rotation.y = -.2; this.scene.add(this.ch); this.vy = 0; this.bn = 0; this.state = 'drop'; this.s = 0; this.i = -1; this.res = null; this.op = 0; this.in.visible = false; this.ray.material.uniforms.a.value = 0; this.pl.intensity = 0; this.card.innerHTML = ''; this.foot.innerHTML = ''; this.el.classList.remove('sum'); this.ttl.innerHTML = `<b>${D.CHEST[k].n}</b><span></span>`; this.zoom = 0; }
  trash(o) { o.traverse(m => { if (m.geometry && !m.geometry.userData.sh) m.geometry.dispose(); }); }
  hud() {
    this.box.innerHTML = `<div class="show lda"><div class="lda-t"></div><button class="sh-x" data-q aria-label="Kilépés">${ic('x')}</button><div class="lda-c" aria-live="polite"></div><div class="lda-f"></div></div>`; const e = this.el = this.box.firstChild; this.ttl = e.querySelector('.lda-t'); this.card = e.querySelector('.lda-c'); this.foot = e.querySelector('.lda-f');
    e.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b?.matches('[data-q]')) return this.home(); if (b?.matches('[data-all]')) return this.sum(); if (b?.matches('[data-more]')) { sfx('tap'); return this.start(this.k); } if (b?.matches('[data-ok]')) return this.home(); if (!b) this.tap(); }); e.addEventListener('contextmenu', ev => ev.preventDefault());
    this.kd = ev => { if (ev.repeat) return; if (ev.code === 'Enter' || ev.code === 'Space') { ev.preventDefault(); if (this.state === 'sum') this.home(); else this.tap(); } else if (ev.code === 'Escape') this.home(); }; addEventListener('keydown', this.kd);
  }
  say(x) { const q = this.ttl.querySelector('span'); if (q && q.textContent !== x) q.textContent = x; }
  tap() {
    if (this.state === 'wait') { const r = this.res = M.openChest(this.S, this.k, Date.now()); if (!r) return this.home(); this.save(); this.top = r.L.at(-1).r; const c = C(D.RITKAH[this.top]); this.ray.material.uniforms.c.value.copy(c); this.pl.color.copy(c).lerp(C(0xffe0a0), .4); this.sp.m.uniforms.c.value.copy(c).lerp(C(0xffe08a), .35); this.state = 'shake'; this.s = 0; this.say(''); sfx('ladar'); buzz(); }
    else if (this.state === 'cards' && this.s > (this.fl ? .25 : 99)) this.next();
  }
  next() {
    const L = this.res.L; if (++this.i >= L.length) return this.sum(); const q = L[this.i], hot = q.r > 2; this.q = q; this.s = 0; this.fl = false; this.hot = hot ? .95 + (q.r - 3) * .5 : .34; this.ray.material.uniforms.c.value.set(D.RITKAH[q.r]); sfx('lap');
    this.card.innerHTML = `<div class="kf r${q.r} ${hot ? 'hot' : ''}"><div class="kf-b">${ic('patko')}</div>${this.ui.big(this.S, q)}</div>`; this.foot.innerHTML = `<p>${this.i + 1}/${L.length}<span></span></p>${L.length - this.i > 1 ? '<button class="btn sm sec" data-all>Mindet felfedem</button>' : ''}`; this.say('');
  }
  flip() { this.fl = true; this.s = 0; const r = this.q.r; this.card.firstChild.classList.add('fl'); sfx(['lap0', 'lap0', 'lap2', 'lap3', 'lap4'][r]); if (r > 2) { buzz('HEAVY'); this.sp.burst(r > 3 ? 110 : 60, r > 3 ? 1.25 : 1, .9); } this.foot.querySelector('p span').textContent = 'Koppints a folytatáshoz'; }
  sum() { this.state = 'sum'; this.s = 0; this.say(''); this.el.classList.add('sum'); this.ray.material.uniforms.c.value.set(D.RITKAH[this.top]); this.card.innerHTML = this.ui.sum(this.S, this.res); const n = this.S.ka.ch[this.k]; this.foot.innerHTML = `${n > 0 ? `<button class="btn big" data-more>Még egy, ${n} maradt</button>` : ''}<button class="btn ${n > 0 ? 'sec' : 'big'}" data-ok>Kész</button>`; sfx('ok'); }
  home() { if (this.state === 'gone') return; this.state = 'gone'; sfx('tap'); this.done(); }
  resize(w, h) { this.w0 = w; this.h0 = h; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.sp.m.uniforms.h.value = h * (this.gl.getPixelRatio?.() || 1); }
  update(dt) {
    dt = min(dt, .05); this.t += dt; this.s += dt; TM.value += dt; const c = this.ch, l = c.userData.lid, u = this.ray.material.uniforms; u.t.value += dt * .55; let a = 0, pl = 0;
    if (this.state === 'drop') { this.vy -= 22 * dt; c.position.y += this.vy * dt; if (c.position.y < 0) { c.position.y = 0; if (this.vy < -1.6) { this.vy *= -.3; if (!this.bn++) { sfx('land'); buzz(); } } else { this.state = 'wait'; this.s = 0; this.say('Koppints a ládára!'); } } }
    if (this.state === 'wait') { const q = this.s % 1.9; c.position.y = q < .34 ? sin(q / .34 * PI) * .09 : 0; c.rotation.z = q < .34 ? sin(q * 42) * .025 : 0; l.rotation.x = q < .34 ? -sin(q / .34 * PI) * .07 : 0; }
    if (this.state === 'shake') { const q = min(1, this.s / .75); c.position.y = 0; c.rotation.z = sin(this.s * 58) * .045 * q; c.position.x = sin(this.s * 71) * .02 * q; l.rotation.x = -q * .12 - abs(sin(this.s * 40)) * .04 * q; this.in.visible = true; a = q * .35; pl = q * 5; if (this.s > .8) { this.state = 'open'; this.s = 0; c.rotation.z = c.position.x = 0; sfx(this.top > 3 ? 'lada4' : this.top > 2 ? 'lada3' : 'lada'); buzz('HEAVY'); this.sp.burst(50 + this.top * 20, .95 + this.top * .08); } }
    if (this.state === 'open') { const q = min(1, this.s / .42), e = 1 - (1 - q) ** 3; this.op = e; l.rotation.x = -.12 - e * 1.85 + sin(min(1, this.s / .9) * PI * 2) * .06 * (1 - q); a = .5 + e * .5; pl = 7; if (this.s > .75) { this.state = 'cards'; this.next(); } }
    if (this.state === 'cards') { l.rotation.x = -1.97; const hot = this.q.r > 2; a = this.fl ? .55 + this.q.r * .12 : hot ? .35 + .3 * abs(sin(this.s * 9)) : .4; pl = 6; if (!this.fl && this.s > this.hot) this.flip(); }
    if (this.state === 'sum') { l.rotation.x = -1.97; a = .32; pl = 5; }
    u.a.value += (a - u.a.value) * min(1, dt * 9); this.pl.intensity += (pl - this.pl.intensity) * min(1, dt * 8); if (this.op && random() < dt * 9 && this.state !== 'sum') this.sp.burst(1, .7); this.sp.run(dt);
    // kamera: a lapoknál a láda lejjebb csúszik a képen
    this.zoom += ((this.state === 'cards' || this.state === 'sum' ? 1 : 0) - this.zoom) * min(1, dt * 4.5); const z = this.zoom, tall = this.cam.aspect < 1, d = (tall ? 5.4 / max(.5, min(1, this.cam.aspect * 1.35)) : 5.6) * (1 + z * .1); this.cam.position.set(sin(this.t * .22) * .16, 1.75 + z * .5, d); this.cam.lookAt(0, .52 + z * (tall ? 1.02 : 1.15), 0); this.ray.quaternion.copy(this.cam.quaternion);
  }
  render() { this.gl.render(this.scene, this.cam); }
  close() { removeEventListener('keydown', this.kd); WET.value = this.wet0[0]; SNOW.value = this.wet0[1]; A.M.glow.emissiveIntensity = this.glow0; this.sp.free(); this.ray.material.dispose(); this.in.material.dispose(); dispose(this.scene); this.env.dispose(); this.sun.shadow.map?.dispose(); this.box.innerHTML = ''; }
}
