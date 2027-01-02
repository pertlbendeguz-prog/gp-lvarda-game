// Esti hangulat a világban: tűz, pára és hószemcsék, szikrák, lámpások fénye és fényfüzérek.
// A téli szánút és a kunyhós éjszaka közös kellékei.
import * as A from './art.js';
import { noiseTex, TM } from './look.js';
import { fenyTex } from './fenyek.js';
const { T, C, Kit } = A, { sin, cos, PI, max, min, hypot, atan2, random } = Math, P2 = PI * 2, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/* ---------- puha szemcsék: pára a szájuk előtt, felvert hó, gőz, szikra ---------- */
export class Pih {
  // add: világító (szikra); egyébként puha, fehér
  constructor(parent, n = 200, add = false) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-999); this.q = new Float32Array(n * 2); this.c = new Float32Array(n * 3).fill(1); this.v = new Float32Array(n * 3); this.l = new Float32Array(n); this.o = new Array(n); const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('q', new T.BufferAttribute(this.q, 2)); g.setAttribute('c', new T.BufferAttribute(this.c, 3));
    this.m = new T.ShaderMaterial({ uniforms: { h: { value: 800 } }, vertexShader: 'attribute vec2 q;attribute vec3 c;uniform float h;varying float a;varying vec3 k;void main(){a=q.y;k=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(220.,q.x*h*projectionMatrix[1][1]/max(1.,-p.z));}', fragmentShader: `varying float a;varying vec3 k;void main(){float r=length(gl_PointCoord-.5)*2.;float s=(1.-smoothstep(${add ? '.0' : '.05'},1.,r))*a;if(s<.004)discard;gl_FragColor=vec4(k,s);\n#include <colorspace_fragment>\n}`, transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending });
    this.P = new T.Points(g, this.m); this.P.frustumCulled = false; this.P.renderOrder = 4; parent.add(this.P);
  }
  // o: { v: [vx, vy, vz], sz: szórás, r: méret, no: növekedés, l: élet (mp), a: erősség, g: súly, f: fékezés, c: szín }
  ki(x, y, z, o = {}, n = 1) { const { v = [0, .2, 0], sz = .1, r = .1, l = 1, a = .5, c = 0xffffff } = o, k = C(c); for (let j = 0; j < n; j++) { const i = this.i = (this.i + 1) % this.n, e = () => (random() - .5) * 2 * sz; this.p.set([x + e() * .3, y + e() * .3, z + e() * .3], i * 3); this.v.set([v[0] + e(), v[1] + e(), v[2] + e()], i * 3); this.q[i * 2] = r * (.7 + random() * .6); this.l[i] = 1; this.o[i] = { l: l * (.75 + random() * .5), a, no: o.no ?? .3, g: o.g || 0, f: o.f ?? 1, y0: o.y0 ?? -99 }; this.c.set([k.r, k.g, k.b], i * 3); } this.uj = true; }
  run(dt, H) { if (H) this.m.uniforms.h.value = H; const { p, v, l, q } = this; for (let i = 0; i < this.n; i++) if (l[i] > 0) { const o = this.o[i], k = i * 3, f = max(0, 1 - dt * o.f); l[i] -= dt / o.l; v[k] *= f; v[k + 1] = v[k + 1] * f - o.g * dt; v[k + 2] *= f; p[k] += v[k] * dt; p[k + 1] = max(o.y0, p[k + 1] + v[k + 1] * dt); p[k + 2] += v[k + 2] * dt; q[i * 2] += o.no * dt; q[i * 2 + 1] = o.a * max(0, l[i]) ** 1.2 * min(1, (1 - l[i]) * 9 + .25); if (l[i] <= 0) { p[k + 1] = -999; q[i * 2 + 1] = 0; } } const a = this.g.attributes; a.position.needsUpdate = a.q.needsUpdate = true; if (this.uj) { a.c.needsUpdate = true; this.uj = false; } }
  free() { this.P.removeFromParent(); this.g.dispose(); this.m.dispose(); }
}

/* ---------- tűz: lobogó lángnyelvek zajtérképből, a talajon remegő fénnyel ---------- */
export class Tuz {
  constructor(parent, x, y, z, s = 1, pool = true) {
    this.G = new T.Group(); this.G.position.set(x, y, z); parent.add(this.G); this.s = s; this.k = 1; this.L = []; const g = this.g = new T.PlaneGeometry(1, 1, 1, 6).translate(0, .5, 0);
    for (const [w, h, o, e, dx] of [[1.05, 1.35, 0, .9, 0], [.7, 1.05, .37, 1, .13], [.62, .9, .71, 1, -.15]]) { const m = new T.ShaderMaterial({ uniforms: { tN: { value: noiseTex() }, uTm: TM, o: { value: o }, e: { value: e }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D tN;uniform float uTm,o,e,k;varying vec2 u;void main(){float y=u.y/max(.05,k);float n=texture2D(tN,vec2(u.x*.28+o,y*.26-uTm*.34-o)).r,n2=texture2D(tN,vec2(u.x*.6-o,y*.55-uTm*.62)).r;float x=(u.x-.5)*2.+(n-.5)*1.1*y+(n2-.5)*.45*y;float w=mix(.62,.05,pow(clamp(y,0.,1.),.8))*(.75+n*.6);float d=abs(x)/max(.02,w);float a=(1.-smoothstep(.45,1.,d))*smoothstep(0.,.1,y)*(1.-smoothstep(.62,1.,y+(n2-.5)*.5));float h=clamp(1.-d*.75-y*.55+n2*.2,0.,1.);vec3 c=mix(vec3(.85,.13,.02),vec3(1.,.48,.06),smoothstep(.0,.45,h));c=mix(c,vec3(1.,.86,.42),smoothstep(.42,.85,h));gl_FragColor=vec4(c*1.12,a*e);\n#include <colorspace_fragment>\n}', transparent: true, depthWrite: false, side: T.DoubleSide }); const q = new T.Mesh(g, m); q.scale.set(w * s, h * s, 1); q.position.x = dx * s; q.renderOrder = 3; this.G.add(q); this.L.push(q); }
    const t = fenyTex(); this.hm = new T.SpriteMaterial({ map: t.halo, color: 0xff9a45, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .6 }); this.h = new T.Sprite(this.hm); this.h.position.y = .55 * s; this.h.scale.setScalar(3.4 * s); this.h.renderOrder = 3; this.G.add(this.h); if (pool) { this.pm = new T.MeshBasicMaterial({ map: t.pool, color: 0xff8a30, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); this.pg = new T.PlaneGeometry(2, 2).rotateX(-PI / 2); this.p = new T.Mesh(this.pg, this.pm); this.p.position.y = .07; this.p.scale.setScalar(4.6 * s); this.p.renderOrder = 1; this.G.add(this.p); }
  }
  // cam: a lángok mindig a néző felé fordulnak; a szülő forgatását is kivonja
  run(t, cam) { const w = this.G.getWorldPosition(V()), r = this.G.parent ? new T.Euler().setFromQuaternion(this.G.parent.getWorldQuaternion(new T.Quaternion()), 'YXZ').y : 0, a = atan2(cam.position.x - w.x, cam.position.z - w.z) - r, f = .86 + .09 * sin(t * 11.3) + .05 * sin(t * 23.7 + 1); this.f = f * this.k; for (const q of this.L) { q.rotation.y = a; q.material.uniforms.k.value = max(.1, this.k); } this.G.visible = this.k > .03; this.hm.opacity = .55 * this.f; if (this.p) { this.pm.opacity = .5 * this.f; } }
  free() { this.G.removeFromParent(); this.g.dispose(); for (const q of this.L) q.material.dispose(); this.hm.dispose(); this.pm?.dispose(); this.pg?.dispose(); }
}

/* ---------- lámpafények a talajon és fényudvarok; P: [x, z, sugár, erő, fénymagasság] ---------- */
export class Fenyek {
  constructor(parent, H, P, hal = 2.6, col = 0xffa24a) {
    const t = fenyTex(), n = P.length; this.G = new T.Group(); parent.add(this.G); this.pg = new T.PlaneGeometry(2, 2).rotateX(-PI / 2); this.pm = new T.MeshBasicMaterial({ map: t.pool, color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); const m = this.m = new T.InstancedMesh(this.pg, this.pm, max(1, n)), o = new T.Object3D(), N = V(), up = V(0, 1, 0), c = C(0xffffff), h = [];
    P.forEach(([x, z, r, e, y], i) => { N.set(H(x - 1, z) - H(x + 1, z), 2, H(x, z - 1) - H(x, z + 1)).normalize(); o.position.set(x, H(x, z) + .06, z); o.quaternion.setFromUnitVectors(up, N); o.scale.set(r, 1, r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setScalar(e)); if (y) h.push(x, H(x, z) + y, z); }); m.count = n; m.frustumCulled = false; m.renderOrder = 1; this.G.add(m);
    this.hg = new T.BufferGeometry(); this.hg.setAttribute('position', new T.Float32BufferAttribute(h, 3)); this.hm = new T.PointsMaterial({ map: t.halo, color: 0xffc27a, size: hal, transparent: true, depthWrite: false, blending: T.AdditiveBlending }); const q = new T.Points(this.hg, this.hm); q.frustumCulled = false; q.renderOrder = 3; this.G.add(q);
  }
  run(k, t = 0) { this.G.visible = k > .02; this.pm.opacity = k * (.36 + .015 * sin(t * 7)); this.hm.opacity = k * .8; }
  free() { this.G.removeFromParent(); this.m.dispose(); this.pg.dispose(); this.pm.dispose(); this.hg.dispose(); this.hm.dispose(); }
}

// fényfüzér két pont között: lelógó zsinór, világító égők
export function fuzer(k, a, b, n = 9, sag = .35, cols) { const Q = i => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sin(t * PI) * sag, a[2] + (b[2] - a[2]) * t]; }; for (let i = 0; i < n; i++) { k.beam(Q(i), Q(i + 1), .009, 0x24222a, 4); const q = Q(i + .5); if (cols) k.add(new T.SphereGeometry(.055, 8, 6), cols[i % cols.length], q[0], q[1] - .05, q[2], 0, 0, 0, false, 0); else k.add(new T.SphereGeometry(.055, 8, 6), 0, q[0], q[1] - .05, q[2], 0, 0, 0, true); } }

// kétoldalt futó nyom a hóban: talpak és paták csíkja
export class Nyom {
  constructor(parent, H, L = [[-.56, .07, .42], [.56, .07, .42], [0, .8, .13]], n = 150, col = 0x59617f) {
    this.H = H; this.L = L; this.n = n; this.i = 0; this.q = null; const N = n * L.length * 4, g = this.g = new T.BufferGeometry(), ix = [], a = new Float32Array(N); for (let j = 0; j < n * L.length; j++) { const b = j * 4; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); for (let e = 0; e < 4; e++) a[b + e] = L[floor4(j, n)][2]; } this.p = new Float32Array(N * 3); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('a', new T.BufferAttribute(a, 1)); g.setIndex(ix);
    this.m = new T.ShaderMaterial({ uniforms: { c: { value: C(col) }, k: { value: 1 } }, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float k;varying float v;void main(){gl_FragColor=vec4(c*k,v);\n#include <colorspace_fragment>\n}', transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); this.o = new T.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 1; parent.add(this.o);
  }
  // a szán talpának helye és iránya
  ad(x, z, a) { const q = this.q; if (q && hypot(x - q[0], z - q[1]) < .35) return; const w = this.L.map(([u, s]) => [u - s, u + s].flatMap(e => { const X = x + cos(a) * e, Z = z - sin(a) * e; return [X, this.H(X, Z) + .035, Z]; })); if (q && hypot(x - q[0], z - q[1]) < 3) { this.L.forEach((_, j) => this.p.set([...q[2][j], ...w[j]], (j * this.n + this.i) * 12)); this.i = (this.i + 1) % this.n; this.g.attributes.position.needsUpdate = true; } this.q = [x, z, w]; }
  free() { this.o.removeFromParent(); this.g.dispose(); this.m.dispose(); }
}
const floor4 = (j, n) => Math.floor(j / n);
