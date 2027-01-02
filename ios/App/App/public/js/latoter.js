// Látótér: ami úgysem kerül a képre, és az árnyéka sem, azt ne számolja és ne rajzolja a gép. A kép ettől képpontra ugyanaz marad, csak kevesebb munka van vele.
import * as T from '../vendor/three.module.min.js';
const { min, max, floor, ceil, hypot, sqrt } = Math, PV = new T.Matrix4(), SM = new T.Matrix4(), FR = new T.Frustum(), A = new T.Vector3(), S = new T.Sphere(), setF = T.Frustum.prototype.setFromProjectionMatrix;
const planes = (P, F) => { for (let i = 0; i < 6; i++) { const q = F.planes[i]; P[i * 4] = q.normal.x; P[i * 4 + 1] = q.normal.y; P[i * 4 + 2] = q.normal.z; P[i * 4 + 3] = q.constant; } };
// ha egy teli lap takarja a kép alját, csak a felső k-ad része látszik: a gúla is csak akkora
const strip = (k, m) => k < 1 ? SM.set(1, 0, 0, 0, 0, 1 / k, 0, 1 - 1 / k, 0, 0, 1, 0, 0, 0, 0, 1).multiply(m) : m;

export class View {
  constructor() { this.P = new Float64Array(24); this.Q = new Float64Array(24); this.PV = new T.Matrix4(); this.p = new T.Vector3(); this.L = [0, -1, 0]; this.fl = -12; this.lit = false; this.ok = false; this.m = .6; }
  // a kamera gúlája (k: a kép látszó felső része)
  cam(c, k = 1) { planes(this.P, setF.call(FR, strip(k, this.PV.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)))); this.PV.copy(k < 1 ? SM : this.PV); this.p.setFromMatrixPosition(c.matrixWorld); this.lit = false; this.ok = true; return this; }
  // a nap: merre dőlnek az árnyékok, hol van árnyéktérkép, és milyen mélyen van alatta a talaj
  sun(s, low) {
    if (!s || !s.castShadow || !s.visible || !(s.intensity > 0)) return this; s.updateMatrixWorld(); s.target.updateMatrixWorld(); const h = s.shadow, L = this.L; h.updateMatrices(s); planes(this.Q, h._frustum); A.setFromMatrixPosition(s.target.matrixWorld); const tx = A.x, tz = A.z; A.sub(S.center.setFromMatrixPosition(s.matrixWorld)).normalize(); L[0] = A.x; L[1] = A.y; L[2] = A.z; this.lit = true;
    this.fl = low && A.y < -.2 ? low(tx, tz, max(h.camera.right, h.camera.top) * 1.42 / -A.y + 4) - .3 : -12; return this;
  }
  // v mása, de a c kamera teljes képével (a lap takarta résszel együtt)
  copy(v, c) { this.cam(c); this.Q.set(v.Q); this.L = [...v.L]; this.fl = v.fl; this.m = v.m; this.lit = v.lit; this.ok = true; }
  // látszik-e a gömb
  sees(x, y, z, r) { const P = this.P; for (let i = 0; i < 24; i += 4) if (P[i] * x + P[i + 1] * y + P[i + 2] * z + P[i + 3] < -r) return false; return true; }
  // látszik-e a doboz
  box(x0, y0, z0, x1, y1, z1) { const P = this.P; for (let i = 0; i < 24; i += 4) { const a = P[i], b = P[i + 1], c = P[i + 2]; if (a * (a > 0 ? x1 : x0) + b * (b > 0 ? y1 : y0) + c * (c > 0 ? z1 : z0) + P[i + 3] < 0) return false; } return true; }
  // eshet-e az árnyéka olyan helyre, ami látszik: a gömb a fény irányában a talajig húzva érinti-e a gúlát
  casts(x, y, z, r) {
    if (!this.lit) return false; const P = this.P, Q = this.Q, L = this.L; r += this.m; for (let i = 0; i < 24; i += 4) if (Q[i] * x + Q[i + 1] * y + Q[i + 2] * z + Q[i + 3] < -r) return false;
    const l = L[1] < -.02 ? min(300, max(0, (y + r - this.fl) / -L[1])) : 300; for (let i = 0; i < 24; i += 4) { const d = P[i] * x + P[i + 1] * y + P[i + 2] * z + P[i + 3], e = (P[i] * L[0] + P[i + 1] * L[1] + P[i + 2] * L[2]) * l; if (d + max(0, e) < -r) return false; } return true;
  }
  any(x, y, z, r) { return this.sees(x, y, z, r) || this.casts(x, y, z, r); }
}

/* ---------- minden jelenet rajzolása előtt ---------- */
const V = new View(); let cur = null, top = 1, arm = false; const wait = [];
// o: a tárgy, f(nézet): ez válogatja meg, mi kell belőle. A jelenet első rajzolásakor kerül a jeleneté mellé, így vele együtt tűnik el
export const watch = (o, f, k) => { wait.push({ o, f, k, n: 0 }); return o; };
const root = o => { while (o.parent) o = o.parent; return o; }, seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
// k: a kép felső része, ami látszik (1: az egész), r: a fő rajzoló. A lapok kis képeit (arcképek, tárgyak) külön rajzoló készíti, azokra a sáv nem vonatkozik
let fo = null; export const showTop = (k, r) => { top = k; fo = r; };
T.Scene.prototype.onBeforeRender = function (r, s, c, to) {
  cur = null; for (let i = wait.length; i--;) { const q = wait[i]; if (root(q.o) === s) { wait.splice(i, 1); (s.userData.lat ||= []).push(q); } else if (++q.n > 5000) wait.splice(i, 1); } const k0 = to || r !== fo || !c.isPerspectiveCamera ? 1 : top; arm = false; // textúrába mindig a teljes kép készül
  const W = s.userData.lat; if (!W) { arm = k0 < 1; return; } for (let i = W.length; i--;) if (root(W[i].o) !== s) W.splice(i, 1); const q = k => W.find(e => e.k === k), sun = q('nap')?.o; if (sun) sun.shadow.autoUpdate = sun.intensity > 0; // napnyugta után nincs mit árnyékolni
  V.m = r.shadowMap.autoUpdate ? .6 : 8; V.cam(c, k0).sun(sun, q('fold')?.f); cur = s; for (const e of W) if (!e.k && seen(e.o)) e.f(V); arm = k0 < 1; // a sáv csak a kamerára vonatkozik, a napra nem
};
T.Scene.prototype.onAfterRender = function () { cur = null; arm = false; };
T.Frustum.prototype.setFromProjectionMatrix = function (m, c) { if (arm) { arm = false; m = strip(top, m); } return setF.call(this, m, c); };
// árnyékot csak az vet, aminek az árnyéka a képre eshet
export function shade(s) { const F = s.shadow.getFrustum(), K = { intersectsObject(o) { if (!F.intersectsObject(o)) return false; if (!cur || !V.lit) return true; S.copy(o.boundingSphere || o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); return V.casts(S.center.x, S.center.y, S.center.z, S.radius); } }; s.shadow.getFrustum = () => K; return watch(s, null, 'nap'); }
// a talaj legmélyebb pontja egy helynél, sugár r: a hálóból, durva rácson
export function lows(m, c = 20) {
  const p = m.geometry.attributes.position, a = p.array, M = new Map(), k = (x, z) => x * 4096 + z; let all = 0; for (let i = 0; i < a.length; i += 3) { const q = k(floor(a[i] / c), floor(a[i + 2] / c)), y = a[i + 1]; if (!(M.get(q) <= y)) M.set(q, y); if (y < all) all = y; }
  return watch(m, (x, z, r) => { if (r > 260) return all; const i0 = floor((x - r) / c) - 1, i1 = floor((x + r) / c) + 1, j0 = floor((z - r) / c) - 1, j1 = floor((z + r) / c) + 1; let y = 0; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const v = M.get(k(i, j)); if (v < y) y = v; } return y; }, 'fold');
}

/* ---------- válogatás ---------- */
// n tárgyból azok listája, amik kellenek. test(i, ráhagyás) dönt; put(lista) csak akkor fut, ha a mostani lista már nem jó, mert új kell bele, vagy túl sok a fölösleg
export function picker(n, pad, test, put) {
  const on = new Uint8Array(n).fill(1); let c = n, sl = 0; return again => { let need = 0, miss = !!again; for (let i = 0; i < n && !miss; i++) if (test(i, 0)) { need++; if (!on[i]) miss = true; } if (!miss && c - need <= sl) return; const L = []; need = 0; for (let i = 0; i < n; i++) if (on[i] = test(i, pad) ? 1 : 0) { L.push(i); if (test(i, 0)) need++; } c = L.length; sl = (c - need) * 1.5 + 6; put(L); };
}
// példányosított hálók közös helyekkel (törzs és lomb): a képen kívüli példányok kimaradnak
export function thin(ms) {
  const n = ms[0].count, M = ms[0].instanceMatrix.array.slice(), K = ms.map(m => m.instanceColor?.array.slice()), sh = ms.some(m => m.castShadow), q = new Float32Array(n * 4), m4 = new T.Matrix4(); for (const m of ms) { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor?.setUsage(T.DynamicDrawUsage); m.userData.full = M; }
  const B = ms[0].geometry.boundingSphere.clone(); for (const m of ms) B.union(m.geometry.boundingSphere); for (let i = 0; i < n; i++) { S.copy(B).applyMatrix4(m4.fromArray(M, i * 16)); S.center.toArray(q, i * 4); q[i * 4 + 3] = S.radius + .3; }
  let v; const pick = picker(n, 5, (i, e) => { const k = i * 4; return v.sees(q[k], q[k + 1], q[k + 2], q[k + 3] + e) || sh && v.casts(q[k], q[k + 1], q[k + 2], q[k + 3] + e); }, L => ms.forEach((m, j) => { const a = m.instanceMatrix.array, c = m.instanceColor?.array, C = K[j]; L.forEach((i, k) => { a.set(M.subarray(i * 16, i * 16 + 16), k * 16); if (c) { c[k * 3] = C[i * 3]; c[k * 3 + 1] = C[i * 3 + 1]; c[k * 3 + 2] = C[i * 3 + 2]; } }); m.count = L.length; m.visible = L.length > 0; for (const [t, w] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) if (t) { t.clearUpdateRanges(); t.addUpdateRange(0, L.length * w); t.needsUpdate = true; } }));
  return w => { v = w; pick(); };
}
// nagy, egybeolvasztott háló felosztása c méteres darabokra: a háromszögek ugyanazok, de ami kívül esik, azt a gép egyben kihagyja
export function chunk(G, c = 60, least = 2400) {
  const L = []; G.traverse(m => { const g = m.geometry; if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || !m.frustumCulled || g.isInstancedBufferGeometry || Array.isArray(m.material) || m.material.transparent || m.children.length || g.userData.sh || (g.index || g.attributes.position).count / 3 < least) return; g.computeBoundingBox(); const b = g.boundingBox; if (max(b.max.x - b.min.x, b.max.z - b.min.z) > c * 1.3) L.push(m); });
  for (const m of L) {
    const g = m.geometry, P = g.attributes.position.array, ix = g.index?.array, n = ix ? ix.length : P.length / 3, by = new Map(), at = i => ix ? ix[i] : i, { min: a, max: b } = g.boundingBox, nx = max(1, Math.round((b.x - a.x) / c)), nz = max(1, Math.round((b.z - a.z) / c)), sx = (b.x - a.x) / nx || 1, sz = (b.z - a.z) / nz || 1, cell = (v, o, s, q) => min(q - 1, floor((v - o) / s));
    // az egymáshoz érő, egymás után épített darabok együtt maradnak, hogy az egy síkba eső lapjaik sorrendje se változzon
    let k = 0, x0 = 1e9, x1 = -1e9, y0 = 0, y1 = 0, z0 = 0, z1 = 0; for (let i = 0; i < n; i += 3) {
      const u = at(i) * 3, v = at(i + 1) * 3, w = at(i + 2) * 3, X0 = min(P[u], P[v], P[w]), X1 = max(P[u], P[v], P[w]), Y0 = min(P[u + 1], P[v + 1], P[w + 1]), Y1 = max(P[u + 1], P[v + 1], P[w + 1]), Z0 = min(P[u + 2], P[v + 2], P[w + 2]), Z1 = max(P[u + 2], P[v + 2], P[w + 2]), e = .05;
      if (!ix && X0 < x1 + e && X1 > x0 - e && Y0 < y1 + e && Y1 > y0 - e && Z0 < z1 + e && Z1 > z0 - e && max(x1, X1) - min(x0, X0) < c && max(z1, Z1) - min(z0, Z0) < c) { x0 = min(x0, X0); x1 = max(x1, X1); y0 = min(y0, Y0); y1 = max(y1, Y1); z0 = min(z0, Z0); z1 = max(z1, Z1); } else { k = cell((P[u] + P[v] + P[w]) / 3, a.x, sx, nx) * 1000 + cell((P[u + 2] + P[v + 2] + P[w + 2]) / 3, a.z, sz, nz); x0 = X0; x1 = X1; y0 = Y0; y1 = Y1; z0 = Z0; z1 = Z1; }
      let t = by.get(k); if (!t) by.set(k, t = []); t.push(at(i), at(i + 1), at(i + 2));
    }
    if (by.size < 2) continue; const R = []; for (const t of by.values()) {
      const h = new T.BufferGeometry(), to = new Map(), id = [], I = []; for (const i of t) { let j = ix ? to.get(i) : undefined; if (j === undefined) { j = id.length; id.push(i); to.set(i, j); } I.push(j); } for (const k in g.attributes) { const q = g.attributes[k], s = q.itemSize, o = new q.array.constructor(id.length * s); id.forEach((i, j) => { for (let e = 0; e < s; e++) o[j * s + e] = q.array[i * s + e]; }); h.setAttribute(k, new q.constructor(o, s, q.normalized)); } if (ix) h.setIndex(I);
      const d = new T.Mesh(h, m.material); d.position.copy(m.position); d.quaternion.copy(m.quaternion); d.scale.copy(m.scale); d.castShadow = m.castShadow; d.receiveShadow = m.receiveShadow; d.renderOrder = m.renderOrder; if (m.customDepthMaterial) d.customDepthMaterial = m.customDepthMaterial; R.push(d);
    }
    for (const q of wait) if (q.o === m) q.o = R[0]; const p = m.parent, i = p.children.indexOf(m); m.parent = null; p.children.splice(i, 1, ...R); for (const d of R) d.parent = p; g.dispose();
  } return G;
}
// ami rejtve van, annak a belső helyzeteit sem kell számolni; amikor előkerül, a rajzolás előtt úgyis minden a helyére kerül. Csak a jelenet saját körében marad ki, a külön kérést mindig teljesíti
let round = false; const up = T.Object3D.prototype.updateMatrixWorld; T.Scene.prototype.updateMatrixWorld = function (e) { round = true; try { up.call(this, e); } finally { round = false; } };
export const doze = o => { const f = o.updateMatrixWorld; o.updateMatrixWorld = function (e) { if (this.visible || !round) f.call(this, e); }; return o; };
// ami sosem mozdul, annak a helyét elég egyszer kiszámolni
export const fix = (...L) => { for (const q of L) q.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; }); };

/* ---------- álló kép ---------- */
// igaz, ha a jelenetben semmi sem változott az előző kérdés óta: minden látszó tárgy helye, hálója, anyaga és minden fény ugyanaz (ex: egyéb számok, amiktől a kép függ)
const was = []; export function still(sc, cam, ex) {
  let n = 0, same = true; const put = v => { if (was[n] !== v) { was[n] = v; same = false; } n++; }, all = a => { for (let i = 0; i < a.length; i++) put(a[i]); }, val = v => { if (typeof v === 'number' || typeof v === 'boolean') put(v); else if (v?.isColor) { put(v.r); put(v.g); put(v.b); } else if (v?.isTexture) { put(v.id); put(v.version); } else if (v?.toArray) all(v.toArray()); };
  const mat = m => { put(m.id); put(m.version); put(m.opacity); if (m.color) val(m.color); if (m.emissive) { val(m.emissive); put(m.emissiveIntensity); } if (m.map) val(m.map); for (const k in m.uniforms) val(m.uniforms[k].value); };
  const go = o => { if (!o.visible) return; put(o.id); all(o.matrixWorld.elements); if (o.isLight) { put(o.intensity); val(o.color); if (o.groundColor) val(o.groundColor); if (o.shadow) all(o.shadow.camera.projectionMatrix.elements); } const g = o.geometry; if (g) { put(g.id); put(g.drawRange.count); for (const k in g.attributes) put(g.attributes[k].version ?? g.attributes[k].data?.version); if (o.isInstancedMesh) { put(o.count); put(o.instanceMatrix.version); } if (Array.isArray(o.material)) o.material.forEach(mat); else mat(o.material); } for (const c of o.children) go(c); };
  sc.updateMatrixWorld(); cam.updateMatrixWorld(); all(ex); all(cam.matrixWorld.elements); all(cam.projectionMatrix.elements); if (sc.fog) { val(sc.fog.color); put(sc.fog.near); put(sc.fog.far); } val(sc.environment); put(sc.environmentIntensity); go(sc); if (was.length !== n) { was.length = n; same = false; } return same;
}

/* ---------- árnyalás ---------- */
// ami a fénynek háttal van, azt a nap nem éri: ott az árnyéktérképből sem kell olvasni
T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace('( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap', '( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 && directLight.color.r + directLight.color.g + directLight.color.b > 0.0 ) ? getShadow( directionalShadowMap');
// külön anyag az árnyéktérképhez a csontvázas és a példányosított hálóknak: közös anyaggal a gép minden váltásnál újra kikeresné a programot
const DEP = () => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), plain = m => !Array.isArray(m) && !m.map && !m.alphaMap && !m.displacementMap;
for (const C of [T.SkinnedMesh, T.InstancedMesh]) { const D = [DEP(), DEP()]; Object.defineProperty(C.prototype, 'customDepthMaterial', { configurable: true, get() { const m = this.material; return this._dm || (plain(m) ? D[m.alphaTest > 0 ? 1 : 0] : undefined); }, set(v) { this._dm = v; } }); }
