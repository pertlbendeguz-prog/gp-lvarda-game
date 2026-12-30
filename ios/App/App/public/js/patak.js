// A patak és a lóúsztató az északi erdő szélén: a meder alakja (JS-ben és a shaderekben ugyanaz), víz, part, fröcskölés, kacsák.
import * as T from '../vendor/three.module.min.js';
import { noiseTex, TM, Leaves, seed, SNOW } from './look.js';
const { sin, cos, abs, max, min, hypot, PI, sqrt, floor } = Math, P2 = PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t, C = h => new T.Color(h), V = (x, y, z) => new T.Vector3(x, y, z);
export const WL = -1.05, Z0 = -209; // vízszint és a völgy közepe
export const midZ = x => Z0 + 6 * sin(x * .034 + .6) + 2.4 * sin(x * .083 + 1.1);
const slope = x => .204 * cos(x * .034 + .6) + .1992 * cos(x * .083 + 1.1);
export const POND = { x: -44, z: -211, rx: 22, rz: 12.5 }, FORD = [-88, 36]; // úsztató, gázlók
const ell = (x, z) => (hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) - 1) * POND.rz, str = (x, z) => abs(z - midZ(x)) / sqrt(1 + slope(x) ** 2) - (2.7 + .5 * sin(x * .13));
// a parttól mért távolság: a vízben negatív
export function shore(x, z) { const a = str(x, z), b = ell(x, z), k = 3.2, h = clamp(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
const shal = x => { let q = 1; for (const f of FORD) q = min(q, 1 - .72 * Math.exp(-(((x - f) / 4.6) ** 2))); return q; };
// a dombos táj magasságába belevágja a völgyet
export function carve(x, z, h) {
  if (z > -183 || z < -300) return h; const d = shore(x, z); h *= lerp(.28, 1, ss(d, 8, 58)); if (d > 15) return h;
  if (d > 0) { const t = d / 15; return lerp(WL, h, t * t * (3 - 2 * t) * .7 + t * .3); }
  const e = -ell(x, z); return WL - max(.9 * shal(x) * ss(-d, 0, 2.1), 2.5 * ss(e, -.5, 6.5)) - .08 * min(1, -d * 2);
}
export const depth = (x, z, h) => max(0, WL - h);
export const GLSL = `float elP(vec2 p){return (length(vec2((p.x+44.)/22.,(p.y+211.)/12.5))-1.)*12.5;}
float shore(vec2 p){float m=-209.+6.*sin(p.x*.034+.6)+2.4*sin(p.x*.083+1.1),s=.204*cos(p.x*.034+.6)+.1992*cos(p.x*.083+1.1);float a=abs(p.y-m)/sqrt(1.+s*s)-(2.7+.5*sin(p.x*.13)),b=elP(p),h=clamp(.5+.5*(b-a)/3.2,0.,1.);return mix(b,a,h)-3.2*h*(1.-h);}
float shalF(float x){return min(1.-.72*exp(-pow((x+88.)/4.6,2.)),1.-.72*exp(-pow((x-36.)/4.6,2.)));}
float carve(vec2 p,float h){if(p.y>-183.||p.y<-300.)return h;float d=shore(p);h*=mix(.28,1.,smoothstep(8.,58.,d));if(d>15.)return h;if(d>0.){float t=d/15.;return mix(-1.05,h,t*t*(3.-2.*t)*.7+t*.3);}float e=-elP(p);return -1.05-max(.9*shalF(p.x)*smoothstep(0.,2.1,-d),2.5*smoothstep(-.5,6.5,e))-.08*min(1.,-d*2.);}`;
// a part színe a talaj shaderében: kavicsos, nedves szegély, a mederben iszap és kő
export const BANK = { glsl: GLSL, call: ` if(p.y<-190.&&p.y>-232.){float sh=shore(p);float bk=smoothstep(2.3+e*4.,.2+e*2.,sh);vec3 gr=mix(vec3(.4,.35,.27),vec3(.54,.49,.4),n2.b)*(.55+.5*n2.g+.25*n.g);gr*=mix(1.,.55,smoothstep(.9,-.1,sh));gr=mix(gr,vec3(.2,.21,.15)*(.6+.6*n2.g),smoothstep(-.3,-3.,sh)*.8);c=mix(c,mix(gr,vec3(.8,.85,.9),uSn*.55*step(0.,sh)),bk);kHt=mix(kHt,(n2.b*.007+n2.g*.022)*near,bk);lRo=mix(lRo,.6,bk*smoothstep(.8,0.,sh));}` };
// sorok a talajhálóhoz: a pataknál sűrűbbek, és követik a kanyarokat
export function landRows(size, seg, oz) { const a = oz - size / 2, b = oz + size / 2, R = [], st = size / seg; let z = a; while (z < b - .01) { R.push(z); z += z > Z0 - 19 && z < Z0 + 19 ? .85 : st; } R.push(b); return R; }
export const rowShift = (x, z) => (midZ(x) - Z0) * (1 - ss(abs(z - Z0), 13, 42));

/* ---------- víz ---------- */
let WM = null; export function waterMat() {
  if (WM) return WM; const m = WM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .07, envMapIntensity: 1.35, transparent: true, depthWrite: false }), U = m.userData.U = { uIce: { value: 0 }, uCd: { value: C(0x12393d) }, uCs: { value: C(0x6f7a52) } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { tN: { value: noiseTex() }, uTm: TM }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;uniform sampler2D tN;uniform float uTm,uIce;uniform vec3 uCd,uCs;float kHt;\n${GLSL}`)
      .replace('#include <color_fragment>', `vec2 q=vO.xz;float dp=-1.05-carve(q,3.);float pd=smoothstep(1.5,-2.,elP(q)),fl=mix(.55,.05,pd);float sf=smoothstep(.6,.2,shalF(q.x))*(1.-pd);vec2 fv=vec2(uTm*fl,0.);float nA=texture2D(tN,q*vec2(.16,.34)-fv*.16).g,nB=texture2D(tN,q*vec2(.41,.62)-fv*.41+vec2(0.,uTm*.012)).g,nC=texture2D(tN,q*1.7-fv*1.2).g;
 vec3 wc=mix(uCs,uCd,smoothstep(.05,1.15,dp));float al=smoothstep(0.,.16,dp)*mix(.5,.93,smoothstep(.1,1.3,dp));float ed=smoothstep(.17,.02,dp+(nB-.5)*.12)*smoothstep(-.02,.03,dp);float fo=max(ed*smoothstep(.42,.62,nC)*.65,sf*smoothstep(.55,.72,nB*.6+nC*.45)*.8*smoothstep(0.,.1,dp));
 vec3 ice=mix(vec3(.72,.82,.88),vec3(.93,.96,.98),smoothstep(.35,.7,nA*.6+texture2D(tN,q*.13).g*.5));ice-=.12*smoothstep(.04,.0,abs(texture2D(tN,q*.07).b-.12));diffuseColor.rgb=mix(mix(wc,vec3(.86,.93,.95),fo),ice,uIce);diffuseColor.a=mix(max(al,fo),smoothstep(-.06,.04,dp),uIce);`)
      .replace('#include <normal_fragment_maps>', `kHt=(nA*.05+nB*.035+nC*.008*(1.+2.*sf))*smoothstep(95.,10.,length(vViewPosition))*(1.-uIce*.93)*mix(1.,.6,pd);{vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition);vec3 R1=cross(sY,normal),R2=cross(normal,sX);float fD=dot(sX,R1)*faceDirection;vec2 dH=vec2(dFdx(kHt),dFdy(kHt));vec3 vG=sign(fD)*(dH.x*R1+dH.y*R2);normal=normalize(abs(fD)*normal-vG);}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.34,uIce);'); }; m.customProgramCacheKey = () => 'patak1'; return m;
}
function waterGeo() { const P = [], I = []; const n = 150; for (let i = 0; i <= n; i++) { const x = -190 + i * 380 / n, w = 6 + 11 * ss(1 - abs(x - POND.x) / 40, 0, .5), m = midZ(x); P.push(x, WL, m - w, x, WL, m + w); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I); return g; }

/* ---------- a part díszei: nád, kövek, stég, tavirózsa, tábla ---------- */
export const BUOY = [[-54, -206.5], [-32, -214.5], [-35, -205]]; // a három bója körbe
export const PIER = [-24, -201];
export function stream(s, H, A) {
  const G = new T.Group(), k = new A.Kit(), L = k.L = new Leaves(), r = seed(4243), up = V(0, 1, 0), wn = s === 3; waterMat().userData.U.uIce.value = wn ? 1 : 0; waterMat().userData.U.uCs.value.set(s === 2 ? 0x77704a : 0x6f7a52);
  const w = new T.Mesh(waterGeo(), waterMat()); w.receiveShadow = true; w.renderOrder = 1; w.frustumCulled = false; G.add(w); G.userData.water = w;
  // nádas és sás foltokban, a gázlók és a stég környéke szabadon marad
  const col = [0x93b04e, 0x7fa045, 0xc09a4c, 0xd8c79a][s], free = x => FORD.every(f => abs(x - f) > 9) && abs(x - PIER[0]) > 7; for (let i = 0; i < 60; i++) { const x = -150 + r() * 300, e = r() < .5 ? -1 : 1; if (!free(x)) continue; let z = midZ(x) + e * (abs(x - POND.x) < 20 ? 14 : 3.4); for (let j = 0; j < 12; j++) z -= e * (shore(x, z) - .1) * .8; if (abs(shore(x, z)) > .8 || x < -30 && x > -60 && e > 0 && r() < .7) continue; const n = 5 + floor(r() * 8); for (let q = 0; q < n; q++) { const a = r() * P2, d = r() * 1.7, px = x + cos(a) * d * 1.6, pz = z + sin(a) * d * .6, y = H(px, pz); if (shore(px, pz) < -1.2) continue; const h = 1.05 + r() * .95, yw = r() * PI, c = C(col).multiplyScalar(1.05 + r() * .5); for (const o of [0, PI / 2]) L.card(V(px, max(y, WL - .1), pz), V(cos(yw + o), 0, sin(yw + o)), V((r() - .5) * .2, 1, (r() - .5) * .2).normalize(), h * .72, h, 5, c, up, 1); if (q % 3 === 0 && !wn) { const cx = px + (r() - .5) * .4, cz = pz + (r() - .5) * .3, b = WL + h * .95; k.beam([cx, WL - .1, cz], [cx, b, cz], .012, 0x8c9a50, 4); k.cyl(.035, .035, .26, 0x6b4428, cx, b, cz, 7, 0, 0, 0, 0); } } }
  // kövek a parton és a gázlókban
  const stone = (x, z, q, yy) => { const g = new T.IcosahedronGeometry(q, 1), p = g.attributes.position, a = r() * 9; for (let i = 0; i < p.count; i++) { const f = .82 + .24 * sin(p.getX(i) * 7 / q + a) * cos(p.getZ(i) * 5 / q + a); p.setXYZ(i, p.getX(i) * f * 1.25, p.getY(i) * f * .68, p.getZ(i) * f); } g.computeVertexNormals(); k.add(g, C([0x8d8a84, 0x9c978d, 0x77756f][floor(r() * 3)]).multiplyScalar(wn ? 1.25 : 1), x, yy, z, r() * 6, 0, 0, false, 0); };
  for (let i = 0; i < 120; i++) { const x = -150 + r() * 300, e = r() < .5 ? -1 : 1, z = midZ(x) + e * (2.4 + r() * 1.7); if (FORD.some(f => abs(x - f) < 3.6) || ell(x, z) < 1.5) continue; const q = .14 + r() * r() * .5; stone(x, z, q, max(H(x, z), WL - .5) + q * .12); }
  for (const f of FORD) { for (let i = 0; i < 14; i++) { const e = i % 2 ? 1 : -1, x = f + e * (3.4 + r() * 1.5), z = midZ(x) - 3.4 + i * .5; stone(x, z, .28 + r() * .3, H(x, z) + .1); } for (let i = 0; i < 16; i++) { const x = f + (r() - .5) * 6, z = midZ(x) + (r() - .5) * 5.5; stone(x, z, .1 + r() * .1, H(x, z)); } for (const e of [-1, 1]) for (const d of [-1, 1]) { const x = f + e * 3, z = midZ(x) + d * 5.2; k.box(.16, 1.5, .16, 0xf4f1ea, x, H(x, z) - .1, z); k.box(.18, .26, .18, 0xd8433b, x, H(x, z) + 1.0, z); } }
  { // stég a déli parton, létrával és paddal
    const [x, z] = PIER, W = 0xa8733f, y = WL + .42; for (let i = 0; i < 16; i++) k.box(2.2, .07, .36, W, x, y, z - 1.6 - i * .42 + 1.2); for (const e of [-1, 1]) for (const d of [.2, -2.6, -5.4]) { const pz = z + d; k.cyl(.09, .1, 2.6, 0x6b4a32, x + e * 1.05, y - 1.7, pz, 8, 0, 0, 0, 12); } for (const e of [-1, 1]) k.beam([x + e * .95, y - .05, z + .2], [x + e * .95, y - .05, z - 6], .06, 0x6b4a32, 5); for (const d of [-2.6, -5.4]) for (const e of [-1, 1]) k.cyl(.07, .07, .5, 0x6b4a32, x + e * 1.05, y + .06, z + d, 8, 0, 0, 0, 12);
    const bz = z + 5.4, by = H(x + 5, bz); k.box(1.8, .09, .44, W, x + 5, by + .46, bz); for (const e of [-.65, .65]) k.box(.1, .46, .38, 0x7a4a2a, x + 5 + e, by, bz); k.box(1.8, .4, .07, W, x + 5, by + .72, bz + .22); const sx = x + 9, sz = z + 6.5, sy = H(sx, sz); for (const e of [-1.35, 1.35]) k.box(.16, 2.3, .16, 0x7a4a2a, sx + e, sy, sz); k.roof(3.5, .5, .9, 0xb5482c, sx, sy + 2.25, sz, 0, 3); const lb = A.label('Lóúsztató', 2.6, .72, '#47214f', '#ffd76a'); lb.position.set(sx, sy + 1.85, sz + .09); G.add(lb); const lc = lb.clone(); lc.rotation.y = PI; lc.position.z = sz - .09; G.add(lc); k.box(2.7, .8, .12, 0x7a4a2a, sx, sy + 1.45, sz);
  }
  if (!wn) { // tavirózsák
    const pad = (x, z, q) => { const g = new T.CircleGeometry(q, 14, .3, 5.7).rotateX(-PI / 2); k.add(g, C(0x4f7f3a).multiplyScalar(.8 + r() * .5), x, WL + .03 + r() * .01, z, r() * 6, 0, 0, false, 0); }; for (let i = 0; i < 34; i++) { const a = PI * .9 + r() * 1.5, d = .72 + r() * .2, x = POND.x + cos(a) * POND.rx * d, z = POND.z + sin(a) * POND.rz * d; if (shore(x, z) > -.9) continue; pad(x, z, .24 + r() * .2); if (s < 2 && i % 5 === 0) { L.card(V(x, WL + .14, z), V(1, 0, 0), V(0, .5, .86), .34, .34, 4, C(0xfff0f6), up); L.card(V(x, WL + .16, z), V(0, 0, 1), V(-.8, .6, 0), .3, .3, 4, C(0xffd6e6), up); } }
    if (s < 3) for (let i = 0; i < 46; i++) { const x = -150 + r() * 300, e = r() < .5 ? -1 : 1, z = midZ(x) + e * (5 + r() * 9); if (shore(x, z) < 1.4) continue; const y = H(x, z), h = .4 + r() * .3; if (y < WL) continue; L.card(V(x, y, z), V(cos(i), 0, sin(i)), up, h * 1.2, h, 6, C([0xffffff, 0xffe39a, 0xd7b2f2][i % 3]), up, 1); }
  }
  G.add(k.mesh()); return G;
}
export class Ducks {
  constructor(scene, Kit) {
    this.G = new T.Group(); this.L = []; const mk = (male, s) => { const k = new Kit(), b = male ? 0xb9b2a6 : 0x9a7650, g = new T.SphereGeometry(.17, 14, 10); g.scale(.85, .62, 1.5); k.add(g, b, 0, .05, 0, 0, 0, 0, false, 0); const t = new T.ConeGeometry(.08, .2, 8).rotateX(-PI / 2 - .5); k.add(t, male ? 0x2a2a2c : b, 0, .13, -.27, 0, 0, 0, false, 0); k.cyl(.045, .06, .2, male ? 0x1f5a3a : b, 0, .1, .2, 8, 0, .25, 0, 0); const h = new T.SphereGeometry(.075, 12, 9); h.scale(1, 1, 1.15); k.add(h, male ? 0x1d5c3a : 0x8a6844, 0, .33, .25, 0, 0, 0, false, 0); k.box(.06, .025, .1, 0xe0a02c, 0, .3, .36, 0, 0, 0, 0); if (male) k.cyl(.063, .066, .025, 0xf4f1ea, 0, .2, .215, 9, 0, .25, 0, 0); const o = k.mesh(false); o.scale.setScalar(s); this.G.add(o); return o; };
    for (const [i, c] of [[0, [-50, -213]], [1, [-37, -209]]]) for (let j = 0; j < (i ? 3 : 5); j++) this.L.push({ o: mk(j === 0, j > 1 && !i ? .55 : 1), c, j, i }); scene.add(this.G);
  }
  // away: [x, z], ahonnan épp ló jön: elúsznak előle
  run(t, on, away) { this.G.visible = on; if (!on) return; for (const d of this.L) { const a = t * (.11 + d.i * .03) + d.i * 2 - d.j * .16, R = 4.6 + d.i * 1.6; let x = d.c[0] + cos(a) * R * 1.4, z = d.c[1] + sin(a) * R * .62, y = Math.atan2(-sin(a) * 1.4, cos(a) * .62); if (away) { const dx = x - away[0], dz = z - away[1], l = hypot(dx, dz) || 1; d.k = lerp(d.k || 0, l < 7 ? 1 : 0, .03); x += dx / l * d.k * 5; z += dz / l * d.k * 5; if (shore(x, z) > -.7) { x = d.x ?? x; z = d.z ?? z; } } d.x = x; d.z = z; d.o.position.set(x, WL + .015 * sin(t * 2 + d.j), z); d.o.rotation.y = y; } }
}

/* ---------- fröcskölés: cseppek és gyűrűk ---------- */
export class Splash {
  constructor(scene, n = 220) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-99); this.v = new Float32Array(n * 3); this.l = new Float32Array(n); const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(.55, '#ffffffdd'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); this.tx = new T.CanvasTexture(c); this.m = new T.PointsMaterial({ map: this.tx, color: 0xeaf5f8, size: .15, transparent: true, opacity: .85, depthWrite: false }); this.o = new T.Points(g, this.m); this.o.frustumCulled = false;
    const rg = this.rg = new T.RingGeometry(.945, 1, 44).rotateX(-PI / 2); this.R = Array.from({ length: 14 }, () => { const m = new T.Mesh(rg, new T.MeshBasicMaterial({ color: 0xe8f6fa, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.renderOrder = 2; return { m, t: 1 }; }); this.G = new T.Group(); this.G.add(this.o, ...this.R.map(r => r.m)); scene.add(this.G); this.ri = 0;
  }
  burst(x, z, n, pw = 1, dx = 0, dz = 0, y = WL) { for (let j = 0; j < n; j++) { const i = this.i = (this.i + 1) % this.n, a = Math.random() * P2, s = (.35 + Math.random() * .9) * pw; this.p.set([x + cos(a) * .25, y + .03, z + sin(a) * .25], i * 3); this.v.set([cos(a) * s + dx * .45, 1.3 + Math.random() * 2.1 * pw, sin(a) * s + dz * .45], i * 3); this.l[i] = 1; } }
  ring(x, z, s = 1, y = WL) { const r = this.R[this.ri = (this.ri + 1) % this.R.length]; r.t = 0; r.s = s; r.m.position.set(x, y + .02, z); r.m.visible = true; }
  run(dt, y = WL) { const { p, v, l } = this; for (let i = 0; i < this.n; i++) if (l[i] > 0) { const k = i * 3; v[k + 1] -= 9.5 * dt; p[k] += v[k] * dt; p[k + 1] += v[k + 1] * dt; p[k + 2] += v[k + 2] * dt; if (p[k + 1] < y) { l[i] = 0; p[k + 1] = -99; } } this.g.attributes.position.needsUpdate = true; for (const r of this.R) if (r.t < 1) { r.t += dt * .75; r.m.scale.setScalar(r.s * (.35 + r.t * 1.9)); r.m.material.opacity = max(0, .34 * (1 - r.t) ** 1.5); if (r.t >= 1) r.m.visible = false; } }
  free() { this.G.removeFromParent(); this.g.dispose(); this.m.dispose(); this.tx.dispose(); this.rg.dispose(); for (const r of this.R) r.m.material.dispose(); }
}
