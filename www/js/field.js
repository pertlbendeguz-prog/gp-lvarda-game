// Kaszálók a tanya déli oldalán: növő fű, lekaszált rend, bálák, és az „Eladó” táblák.
import * as D from './data.js';
import { T, C, Kit, seed } from './art.js';
import { Leaves, leafMesh, fieldMat, CUT } from './look.js';
import { sign, roll, wrapped } from './telep.js';
import { dry } from './sim.js';
const { floor, ceil, max, min, abs, round, random, hypot, PI } = Math, V = (x, y, z) => new T.Vector3(x, y, z), up = V(0, 1, 0), CELL = .8;
const CROP = [[0xd8b840, 0x93a552, 0xcfa94e, 0x86a54a, 0xd2b84a, 0x9fae52], [0xd9b254, 0xcaa24a, 0x9f8fc0, 0xd6b45a, 0x8fa653, 0xddbb48], [0x8d6d50, 0xb5955a, 0x836249, 0xa89352, 0x7d604a, 0xb99a5e], [0xdfe6ec, 0xe4ebf0, 0xdfe6ec, 0xe4ebf0, 0xdfe6ec, 0xe4ebf0]];
const TINT = [[0x9fe05a, 0x86cc4c], [0x93cb4c, 0xaccc58], [0xb0b558, 0x9ca64e], [0xd8caa0, 0xc4b68c]];
// egy tő kaszálni való fű három lapból; a virágos változatban szárak is vannak
let TG = null; const tufts = () => TG ||= [0, 1].map(fl => { const L = new Leaves(), r = seed(41 + fl), c = C(0xffffff); for (let i = 0; i < 4; i++) { const a = i * .785 + r() * .4, s = V(Math.cos(a), 0, Math.sin(a)), e = (i % 2 ? 1 : -1) * (.16 + r() * .3), u = V(-Math.sin(a) * e, 1, Math.cos(a) * e).normalize(); L.card(V((r() - .5) * .3, -.03, (r() - .5) * .3), s, u, 1.05, .86 + r() * .16, fl && i === 1 ? 6 : 5, c.clone().multiplyScalar(.82 + r() * .3), up, 1); } const g = L.geo(); g.userData.sh = 1; return g; });
// lucerna: sötétebb zöld, lila virágokkal; itt a szín a lapokban van
let LG = null; const lucern = () => LG ||= [0, 1].map(fl => { const L = new Leaves(), r = seed(57 + fl); for (let i = 0; i < 5; i++) { const a = i * .63 + r() * .4, s = V(Math.cos(a), 0, Math.sin(a)), e = (i % 2 ? 1 : -1) * (.12 + r() * .26), u = V(-Math.sin(a) * e, 1, Math.cos(a) * e).normalize(), f = fl && i > 2; L.card(V((r() - .5) * .3, -.03, (r() - .5) * .3), s, u, f ? .9 : 1.08, f ? 1 : .74 + r() * .16, f ? 6 : 5, C(f ? 0x9a78d6 : 0x5f9a44).multiplyScalar(.85 + r() * .3), up, 1); } const g = L.geo(); g.userData.sh = 1; return g; });

// egy méternyi rend: sötétebb mag, és a két oldaláról ráborult szénaszálak
export function swath(k, L, c, x, z, r) { const e = .27 + r() * .12, g = new T.CylinderGeometry(e, e * 1.1, 1.3, 7, 1, true, -PI / 2, PI).rotateZ(PI / 2).scale(1, .62, 1.05); g.userData.b = 1; k.add(g, c.clone().multiplyScalar(.7), x, 0, z, (r() - .5) * .3, 0, 0, false, 6); for (let j = 0; j < 7; j++) { const s = j % 2 ? 1 : -1, a = (r() - .5) * 1.7, uu = V(Math.sin(a), .62 + r() * .4, -s * (.5 + r() * .5)).normalize(), sd = V(Math.cos(a), (r() - .5) * .25, s * Math.sin(a) * .5).normalize(); L.card(V(x + (r() - .5) * 1.1, -.06, z + s * (j > 4 ? .16 : .3 + r() * .2)), sd, uu, .8 + r() * .5, .46 + r() * .16, 5, c.clone().multiplyScalar(1.15 + r() * .55), V(0, .8, s * .55).normalize(), 1); } }

export class Fields {
  constructor(scene) { this.G = new T.Group(); scene.add(this.G); this.f = D.LAND.map(() => null); }
  // kulcs szerint csak az a parcella épül újra, amelyik változott
  sync(S, season) { D.LAND.forEach((L, i) => { const l = S.land[i], g = l ? round(l.g / 7) : -1, key = [season, dry(S) ? 1 : 0, l ? l.st + '/' + (l.c || 0) + (l.m || 0) : 'x', g, l?.st ? round(l.dry * 2) + '/' + (l.wet || 0) : 0, l?.bal === S.day ? 1 : 0].join(); if (this.f[i]?.key === key || this.lock === i) return; this.drop(i); this.f[i] = this.make(i, l, season, key, S); this.G.add(this.f[i].o); }); }
  drop(i) { const f = this.f[i]; if (!f) return; this.G.remove(f.o); f.mat.dispose(); f.patch.geometry.dispose(); for (const t of f.tuft) t.dispose(); for (const m of f.own) m.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material?.userData.own) { q.material.map?.dispose(); q.material.dispose(); } }); this.f[i] = null; }
  make(i, l, season, key, S) {
    const [x, z, w, d] = D.LAND[i].at, o = new T.Group(), r = seed(i * 91 + 5), mat = fieldMat(season, w, d), U = mat.userData.U, patch = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), mat); o.position.set(x, 0, z); patch.position.y = .035; patch.receiveShadow = true; patch.renderOrder = 1; o.add(patch); const f = { key, o, mat, U, patch, tuft: [], own: [], w, d, x, z };
    U.uCr.value = C(CROP[season][i]); if (!l) { U.uK.value = 0; const s = sign('Eladó'); s.position.set(-w * .22, 0, -d / 2 + .6); s.rotation.y = PI + .16; o.add(s); f.own.push(s); return f; }
    U.uGr.value = l.g / 100; if (l.st) U.tK.value = CUT.all; if (!l.st && l.g > 16) this.grow(f, l.g / 100, season, r, l.c, dry(S) && !l.c);
    if (l.st || l.bal === S.day) { const k = new Kit(), n = floor(d / 3.4), dry = l.st ? min(1, l.dry / 2) : 1, L = new Leaves(), c0 = C(l.wet ? 0x8c8452 : 0x93a552).lerp(C(l.wet ? 0xa8935a : 0xd2ae4e), .25 + dry * .75);
      if (l.st) for (let q = 0; q < n; q++) { const zz = -d / 2 + (q + .5) * d / n; for (let u = -w / 2 + 1; u < w / 2 - 1; u += 1.05) swath(k, L, c0.clone().multiplyScalar(.82 + r() * .3), u + (r() - .5) * .2, zz + Math.sin(u * .5 + q * 2) * .16 + (r() - .5) * .12, r); }
      else { const m = min(16, max(4, round(D.LAND[i].ha * 1.6))); for (let q = 0; q < m; q++) (l.bk === 'n' ? wrapped : roll)(k, -w / 2 + (q % ceil(m / 2) + .5) * w / ceil(m / 2) + (r() - .5) * 2, 0, (q < m / 2 ? -1 : 1) * d * .22 + (r() - .5) * 3, r() * 3, .62, 1.2, l.bk === 'l' ? 0x9a9c4a : undefined); U.tK.value = CUT.all; }
      const M = k.mesh(); o.add(M); f.own.push(M); if (l.st) { const q = L.mesh(); o.add(q); f.own.push(q); } }
    return f;
  }
  // a lábon álló fű: tövek négyzethálóban, hogy kaszáláskor gyorsan megtaláljuk őket
  grow(f, g, season, r, luc, sere) {
    const nx = floor((f.w - .6) / CELL), nz = floor((f.d - .6) / CELL), n = nx * nz, geo = luc ? lucern() : tufts(), cnt = [0, 0], m4 = new T.Matrix4(), q = new T.Quaternion(), c = C(0), T0 = luc ? [C(0xffffff), C(season === 2 ? 0xe2d6a8 : season === 3 ? 0xe6dcc4 : 0xdcf0c8)] : TINT[season].map(x => sere ? C(x).lerp(C(0xe0c468), .62) : C(x)), h = (.2 + .92 * min(1.25, g)) * (season === 3 ? .6 : 1), it = []; f.nx = nx; f.nz = nz; f.it = it; f.left = n; f.n = n; f.h = h;
    for (let i = 0; i < n; i++) { const fl = season < 3 && g > .5 && (i * 7919 % 100) < (luc ? 46 : 26) ? 1 : 0; it.push([fl, cnt[fl]++, 0, 0]); } const I = geo.map((ge, k) => { const m = leafMesh(ge, max(1, cnt[k])); m.count = cnt[k]; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; f.tuft.push(m); f.o.add(m); return m; });
    it.forEach((t, i) => { const X = -f.w / 2 + .5 + (i % nx + .5) * CELL + (r() - .5) * .6, Z = -f.d / 2 + .5 + (floor(i / nx) + .5) * CELL + (r() - .5) * .6, e = min(1, .45 + min(f.w / 2 - abs(X), f.d / 2 - abs(Z)) * .5), s = (.78 + r() * .5); t[2] = X; t[3] = Z; m4.compose(V(X, 0, Z), q.setFromAxisAngle(up, r() * 6.28), V(s, h * e * (.8 + r() * .42), s)); I[t[0]].setMatrixAt(t[1], m4); c.copy(T0[0]).lerp(T0[1], r()).multiplyScalar(.86 + r() * .3); I[t[0]].setColorAt(t[1], c); });
  }
  /* ---- kézi kaszálás: a maszk a talajon, a tövek a fűben ---- */
  begin(i) { const f = this.f[i], n = 160, m = round(n * f.d / f.w); this.lock = i; f.mk = new T.DataTexture(new Uint8Array(n * m * 4), n, m); f.mk.magFilter = f.mk.minFilter = T.LinearFilter; f.mk.needsUpdate = true; f.mn = n; f.mm = m; f.U.tK.value = f.mk; f.cut = 0; return f; }
  // a kasza sávja a világ koordinátáiban: középpont, irány, félszélesség
  cut(i, x, z, a, hw) {
    const f = this.f[i], lx = x - f.x, lz = z - f.z, c = Math.cos(a), s = Math.sin(a), R = hypot(hw, .7), O = new T.Matrix4().makeScale(0, 0, 0); let k = 0; const inside = (X, Z) => { const dx = X - lx, dz = Z - lz; return abs(dx * c - dz * s) < hw && abs(dx * s + dz * c) < .7; };
    const i0 = max(0, floor((lx - R + f.w / 2 - .5) / CELL) - 1), i1 = min(f.nx - 1, ceil((lx + R + f.w / 2 - .5) / CELL)), j0 = max(0, floor((lz - R + f.d / 2 - .5) / CELL) - 1), j1 = min(f.nz - 1, ceil((lz + R + f.d / 2 - .5) / CELL)); for (let j = j0; j <= j1; j++) for (let q = i0; q <= i1; q++) { const t = f.it[j * f.nx + q]; if (!t || t[4] || !inside(t[2], t[3])) continue; t[4] = 1; f.tuft[t[0]].setMatrixAt(t[1], O); f.tuft[t[0]].instanceMatrix.needsUpdate = true; f.left--; k++; }
    const px = f.mn / f.w, D4 = f.mk.image.data; let ch = 0; for (let v = max(0, floor((lz - R + f.d / 2) * px)); v <= min(f.mm - 1, ceil((lz + R + f.d / 2) * px)); v++) for (let u = max(0, floor((lx - R + f.w / 2) * px)); u <= min(f.mn - 1, ceil((lx + R + f.w / 2) * px)); u++) { const q = (v * f.mn + u) * 4; if (D4[q] < 255 && inside((u + .5) / px - f.w / 2, (v + .5) / px - f.d / 2)) { D4[q] = D4[q + 1] = D4[q + 2] = 255; ch = 1; } } if (ch) f.mk.needsUpdate = true; return k;
  }
  end(i) { const f = this.f[i]; this.lock = null; if (f) { f.U.tK.value = CUT.no; f.mk?.dispose(); f.key = ''; } }
  at(x, z) { return D.LAND.findIndex(({ at: [a, b, w, d] }) => abs(x - a) < w / 2 + 1 && abs(z - b) < d / 2 + 1); }
}
