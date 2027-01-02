// Napszakok: az évszakhoz igazodó napkelte és napnyugta, hajnali pára, esti fények a lámpák és az ablakok körül, szentjánosbogarak.
import * as T from '../vendor/three.module.min.js';
import { M, TM, noiseTex, seed } from './look.js';
const { sin, cos, PI, abs, max, min, hypot, round, exp } = Math, C = h => new T.Color(h), V = (x, y, z) => new T.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
// napkelte és napnyugta percben: tavasz, nyár, ősz, tél
export const SUN = [[352, 1140], [306, 1232], [398, 1088], [446, 1000]];
const RISE = 370, NOON = 755, SET = 1140;
// a játékidőből „napóra”: a napkelte mindig 370, a napnyugta 1140
export const solar = (t, s) => { const [r, q] = SUN[s]; return t < NOON ? RISE + (t - r) * (NOON - RISE) / (NOON - r) : NOON + (t - NOON) * (SET - NOON) / (q - NOON); };
// napóra, ég fent, ég lent, a fény színe, ereje, szórt fény
export const SKY = [
  [200, 0x0b1434, 0x202c58, 0x9db4ff, 1.15, 1.08], [305, 0x16224e, 0x46467e, 0x9fb0f0, .55, 1.0], [338, 0x3a529a, 0xc58ca0, 0xe8a0a0, .5, .98], [372, 0x5f86c8, 0xffb890, 0xff9d62, 1.6, 1.14], [430, 0x6fb0e2, 0xffe2bc, 0xffd29a, 2.4, 1.42], [530, 0x55aeea, 0xd9f0fb, 0xfff0d2, 2.6, 1.5],
  [950, 0x4fa8e6, 0xdcf1fa, 0xfff0d2, 2.6, 1.5], [1050, 0x64a0dc, 0xffdca4, 0xffc676, 2.6, 1.4], [1112, 0x5a78c4, 0xffa46c, 0xff9048, 2.3, 1.22], [1146, 0x4a56a4, 0xf07c6c, 0xf2705a, 1.3, 1.06], [1180, 0x2b3676, 0x9a5f8c, 0xb98ab4, .5, .94], [1225, 0x131d48, 0x37406f, 0x9db4ff, .8, 1.0], [1300, 0x0b1434, 0x202c58, 0x9db4ff, 1.15, 1.08], [2400, 0x0b1434, 0x202c58, 0x9db4ff, 1.15, 1.08],
];
export const night = q => clamp(q < 700 ? ss(q, 352, 300) : ss(q, 1168, 1228)); // csillagok és holdfény
export const lampOn = q => q < 700 ? ss(q, 412, 366) : ss(q, 1078, 1142);
export const mistOn = (q, s, wx) => (q < 700 ? ss(q, 296, 345) * ss(q, 470, 385) : ss(q, 1175, 1240) * .35) * [1, .8, 1.25, .7][s] * (wx === 'rain' || wx === 'heat' ? .25 : wx === 'cloud' ? .8 : 1);
export const MOON = V(-.52, .62, .58).normalize();
// a fény iránya: nappal a Nap íve, éjjel a Hold; váltáskor egy pillanatra elhalványul
export function sunDir(q, out) { const n = q < 322 || q > 1186; if (n) { out.copy(MOON); return clamp(min(abs(q - 322), abs(q - 1186)) / 20); } const a = clamp((q - RISE) / (SET - RISE), .012, .988) * PI; out.set(cos(a) * .92, max(.23, sin(a)), .62).normalize(); return clamp(min(abs(q - 322), abs(q - 1186)) / 20); }

const soft = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, v = (j + .5) / n * 2 - 1, k = (j * n + i) * 4, a = f(u, v); im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * clamp(a); } x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
let TX = null; export const fenyTex = () => tex(); const tex = () => TX ||= { pool: soft(64, (u, v) => { const r = hypot(u, v); return (1 - ss(r, 0, 1)) ** 1.6; }), halo: soft(64, (u, v) => { const r = hypot(u, v); return .55 * exp(-r * r * 9) + .35 * (1 - ss(r, 0, 1)) ** 2.2; }) };

/* ---------- fényfoltok a lámpák és az ablakok alatt ---------- */
export class Lights {
  constructor(scene) {
    this.G = new T.Group(); this.G.visible = false; scene.add(this.G); this.dirty = true; const t = tex();
    this.pg = new T.PlaneGeometry(2, 2).rotateX(-PI / 2); this.pm = new T.MeshBasicMaterial({ map: t.pool, color: 0xff9f45, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); this.hm = new T.PointsMaterial({ map: t.halo, color: 0xffc27a, size: 3.4, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  }
  // a világító részek összegyűjtése az épületekből és a díszekből
  scan(groups) {
    this.dirty = false; const L = []; for (const g of groups) { g.updateMatrixWorld(true); g.traverse(o => { if (o.material !== M.glow) return; const p = o.geometry.attributes.position, by = new Map(), v = V(); for (let i = 0; i < p.count; i += 3) { v.set(0, 0, 0); for (let j = 0; j < 3; j++) { v.x += p.getX(i + j) / 3; v.y += p.getY(i + j) / 3; v.z += p.getZ(i + j) / 3; } v.applyMatrix4(o.matrixWorld); const k = round(v.x / 1.15) + ',' + round(v.y / 1.5) + ',' + round(v.z / 1.15); let b = by.get(k); if (!b) by.set(k, b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9, o }); b.x0 = min(b.x0, v.x); b.x1 = max(b.x1, v.x); b.y0 = min(b.y0, v.y); b.y1 = max(b.y1, v.y); b.z0 = min(b.z0, v.z); b.z1 = max(b.z1, v.z); } for (const b of by.values()) L.push(b); }); }
    const P = [], H = []; const ctr = new Map(); for (const b of L) { let r = b.o, lk = 1; while (r.parent && r.parent !== groups[0] && r.parent !== groups[1]) { lk = r.userData.lampK ?? lk; r = r.parent; } if (!ctr.has(r)) { const q = new T.Box3().setFromObject(r).getCenter(V()); ctr.set(r, q); } const c = ctr.get(r), x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2, z = (b.z0 + b.z1) / 2, dx = b.x1 - b.x0, dz = b.z1 - b.z0, dy = b.y1 - b.y0, flat = dy < .12 && max(dx, dz) > .5; // vízszintes lámpatest
      if (flat) { P.push([x, z, 2.6, 2.4, 1]); continue; } const wz = dz < .07 && dz <= dx, wx = dx < .07 && dx < dz; if (wz || wx) { if (y < 3.1 && max(dx, dz) > .25) { const e = wz ? z > c.z ? 1 : -1 : x > c.x ? 1 : -1; P.push(wz ? [x, z + e * 1.6, 1.7, 2.1, .26] : [x + e * 1.6, z, 2.1, 1.7, .26]); } } else if (y > 1.2 && y < 6 && max(dx, dz) < 1.1) { P.push([x, z, 1.9 + y * .75, 1.9 + y * .75, .8 * lk]); H.push(x, y, z); } }
    this.free(); const n = min(P.length, 900); if (n) { const m = this.pool = new T.InstancedMesh(this.pg, this.pm, n), o = new T.Object3D(), c = C(0xffffff); for (let i = 0; i < n; i++) { const [x, z, a, b, k] = P[i]; o.position.set(x, .055 + (i % 5) * .004, z); o.scale.set(a, 1, b); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setScalar(k)); } m.frustumCulled = false; m.renderOrder = 1; this.G.add(m); } if (H.length) { const g = this.hg = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(H, 3)); this.halo = new T.Points(g, this.hm); this.halo.frustumCulled = false; this.halo.renderOrder = 3; this.G.add(this.halo); }
  }
  free() { if (this.pool) { this.G.remove(this.pool); this.pool.dispose(); this.pool = null; } if (this.halo) { this.G.remove(this.halo); this.hg.dispose(); this.halo = null; } }
  run(k, groups, snow) { this.G.visible = k > .02; if (!this.G.visible) return; if (this.dirty) this.scan(groups); this.pm.opacity = k * (snow ? .26 : .46); this.hm.opacity = k * .85; }
}
/* ---------- pára: lassan úszó, puha foszlányok a rét és a patak fölött ---------- */
export class Mist {
  constructor(scene, n = 46) {
    this.n = n; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const r = seed(812), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('aO', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.U = { uC: { value: V(0, 0, 0) }, uR: { value: 70 }, uTm: TM, uA: { value: 0 }, uCol: { value: C(0xffe8dc) }, tN: { value: noiseTex() }, uYaw: { value: 0 }, uY: { value: 0 } };
    this.m = new T.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec4 aO;uniform vec3 uC;uniform float uR,uTm,uYaw,uY;varying vec2 vU;varying float vA,vS,vF;void main(){vec2 w=aO.xy*uR*2.+vec2(uTm*.35,uTm*.12);w=uC.xz+mod(w-uC.xz+uR,2.*uR)-uR;float d=length(w-uC.xz)/uR;vA=(1.-smoothstep(.6,1.,d))*smoothstep(.06,.24,d)*(.45+.55*aO.z);vS=aO.w*9.;vU=uv;float s=11.+13.*aO.z,h=2.4+3.*aO.w;vF=step(aO.w,.6);vec3 p=vec3(w.x+position.x*s*cos(uYaw),uY-.1+position.y*h,w.y-position.x*s*sin(uYaw));vec2 r=vec2(position.x*s,(position.y-.5)*s*1.25);float q=aO.x*6.283+uTm*.01;vec3 g=vec3(w.x+r.x*cos(q)-r.y*sin(q),uY+.35+aO.w*1.6,w.y+r.x*sin(q)+r.y*cos(q));p=mix(p,g,vF);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 uCol;uniform float uA,uTm;uniform sampler2D tN;varying vec2 vU;varying float vA,vS,vF;void main(){float x=abs(vU.x*2.-1.),y=vU.y;float n=texture2D(tN,vec2(vU.x*.55+vS+uTm*.006,y*.22+vS)).g;float rd=length(vU*2.-1.);float sh=mix((1.-smoothstep(.25,1.,x))*smoothstep(.02,.5,y)*(1.-smoothstep(.45,1.,y)),pow(1.-smoothstep(.1,1.,rd),1.3)*1.15,vF);float a=sh*smoothstep(.22,.72,n)*vA*uA;gl_FragColor=vec4(uCol,a);\n#include <colorspace_fragment>\n}' }); this.o = new T.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 4; this.o.visible = false; scene.add(this.o);
  }
  run(a, x, z, yaw, col, y = 0) { this.o.visible = a > .02; if (!this.o.visible) return; this.U.uA.value = min(1, a) * .62; this.U.uC.value.set(x, 0, z); this.U.uYaw.value = yaw; this.U.uY.value = y; this.U.uCol.value.copy(col); }
}
/* ---------- szentjánosbogarak nyári estén ---------- */
export class Flies {
  constructor(scene, n = 70) { this.n = n; const r = seed(97), a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = r(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); this.U = { uC: { value: V(0, 0, 0) }, uTm: TM, uA: { value: 0 }, uP: { value: 600 }, tM: { value: tex().halo } }; this.m = new T.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'uniform vec3 uC;uniform float uTm,uP;varying float vB;void main(){vec3 o=position;float R=34.;vec2 w=o.xy*R*2.+vec2(sin(uTm*.4+o.z*40.),cos(uTm*.33+o.x*40.))*2.2;w=uC.xz+mod(w-uC.xz+R,2.*R)-R;float y=.5+o.z*1.7+.35*sin(uTm*.9+o.y*30.);vB=pow(max(0.,sin(uTm*(1.1+o.x)+o.z*60.)),3.);vec4 v=viewMatrix*vec4(w.x,y,w.y,1.);gl_PointSize=uP*.62/-v.z;gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform sampler2D tM;uniform float uA;varying float vB;void main(){gl_FragColor=vec4(.78,1.,.36,texture2D(tM,gl_PointCoord).a*vB*uA*1.4);\n#include <colorspace_fragment>\n}' }); this.o = new T.Points(g, this.m); this.o.frustumCulled = false; this.o.visible = false; this.o.renderOrder = 5; scene.add(this.o); }
  run(a, x, z, h) { this.o.visible = a > .02; if (!this.o.visible) return; this.U.uA.value = a; this.U.uC.value.set(x, 0, z); this.U.uP.value = h; }
}
