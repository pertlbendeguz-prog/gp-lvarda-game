// Hogy a kamera ne kerüljön tető alá: az épületek magassági térképe, és a belőle számolt szabad nézőpont.
import { T } from './art.js';
const { abs, max, min, ceil, round, hypot, sin, cos } = Math, G = .5, LOW = 2, LEAN = 1.1, ONE = new T.Vector3(1, 1, 1); // rácsköz; ennél alacsonyabb dolog nem számít; a burok lejtése az épületek körül

// egy tárgy legmagasabb pontjai rácscellánként, a felugró méretezéstől függetlenül
function scan(o) {
  const R = new Map(), B = new T.Matrix4().compose(o.position, o.quaternion, ONE), v = [0, 1, 2].map(() => new T.Vector3()), put = (x, y, z) => { if (y < LOW) return; const k = round(x / G) * 4096 + round(z / G); if (!(R.get(k) >= y)) R.set(k, y); };
  o.traverse(m => {
    if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || !m.visible || !m.geometry.attributes.position?.array) return; const M = new T.Matrix4(); for (let q = m; q !== o; q = q.parent) { q.updateMatrix(); M.premultiply(q.matrix); } M.premultiply(B); const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count;
    for (let i = 0; i < n; i += 3) { for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(M); const [a, b, c] = v; if (a.y < LOW && b.y < LOW && c.y < LOW) continue; const q = min(160, ceil(max(hypot(a.x - b.x, a.z - b.z), hypot(a.x - c.x, a.z - c.z), hypot(b.x - c.x, b.z - c.z)) / G / .9)) || 1; for (let s = 0; s <= q; s++) for (let t = 0; t <= q - s; t++) { const e = s / q, f = t / q, g = 1 - e - f; put(a.x * g + b.x * e + c.x * f, a.y * g + b.y * e + c.y * f, a.z * g + b.z * e + c.z * f); } }
  }); return R;
}

export class Tops {
  // a térkép széle: x0, z0, szélesség, mélység méterben
  constructor(x0, z0, w, d) { Object.assign(this, { x0, z0, nx: ceil(w / G), nz: ceil(d / G), m: new WeakMap(), id: '' }); this.h = new Float32Array(this.nx * this.nz); this.e = new Float32Array(this.nx * this.nz); }
  // képkockánként legfeljebb egy új tárgyat mér fel; ha megvan mind, új térképet rak össze
  sync(L) {
    const Z = this.sg ||= []; let n = 0, same = this.ok; const put = v => { if (Z[n] !== v) { Z[n] = v; same = false; } n++; }; for (const o of L) { put(o.id); put(o.position.x); put(o.position.z); put(o.rotation.y); } if (Z.length !== n) { Z.length = n; same = false; } if (same) return; this.ok = false; // semmi sem mozdult
    let id = ''; for (const o of L) { const k = o.id + ':' + o.position.x.toFixed(1) + ',' + o.position.z.toFixed(1) + ',' + o.rotation.y.toFixed(2); id += k + ' '; if (this.m.get(o)?.k !== k) { this.m.set(o, { k, R: scan(o) }); return; } } this.ok = true; if (id === this.id) return; this.id = id;
    const { h, e, nx, nz } = this; h.fill(0); for (const o of L) for (const [k, y] of this.m.get(o).R) { const x = round(k / 4096), z = k - x * 4096, i = round(x - this.x0 / G), j = round(z - this.z0 / G); if (i >= 0 && j >= 0 && i < nx && j < nz && h[j * nx + i] < y) h[j * nx + i] = y; }
    e.set(h); const s = LEAN * G, t = s * 1.414, f = (q, p, l) => { if (e[p] - l > e[q]) e[q] = e[p] - l; }; for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = j * nx + i; f(q, q - 1, s); f(q, q - nx, s); f(q, q - nx - 1, t); f(q, q - nx + 1, t); } for (let j = nz - 2; j > 0; j--) for (let i = nx - 2; i > 0; i--) { const q = j * nx + i; f(q, q + 1, s); f(q, q + nx, s); f(q, q + nx + 1, t); f(q, q + nx - 1, t); }
  }
  at(a, x, z) { const i = round((x - this.x0) / G), j = round((z - this.z0) / G); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? 0 : a[j * this.nx + i]; }
  // szabad-e a p nézőpont: a tetők fölött van-e, és a nézővonal kamera felőli fele nem megy-e tetőn át
  clear(px, py, pz, x, y, z) { if (py < this.at(this.e, px, pz) + .7) return false; const l = hypot(px - x, pz - z), n = ceil(l * .5 / G); for (let i = 1; i <= n; i++) { const u = i * G / l; if (py + (y - py) * u < this.at(this.h, px + (x - px) * u, pz + (z - pz) * u) + .25) return false; } return true; }
  // felülnézeti kamera: mennyivel kell meredekebbről (0–1), azon túl messzebbről (1–2) nézni, hogy ne legyen útban tető
  lift(x, y, z, yaw, pitch, d, up = 0) { for (let q = 0; q < 2; q += .04) { const a = pitch + (1.35 - pitch) * min(1, q), D = d * max(1, q), h = cos(a) * D; if (this.clear(x + sin(yaw) * h, sin(a) * D + up, z + cos(yaw) * h, x, y, z)) return q; } return 2; }
  // követő kamera: milyen messze mehet hátra az (x, z) ponttól a (ux, uz) irányba, ha y0-ról y1-re emelkedik
  back(x, z, ux, uz, d, y0, y1) { for (let s = 1; s <= d + .6; s += G) { const y = y0 + (y1 - y0) * min(1, s / d), X = x + ux * s, Z = z + uz * s; if (max(this.at(this.h, X, Z), this.at(this.h, X + uz * .5, Z - ux * .5), this.at(this.h, X - uz * .5, Z + ux * .5)) > y - .25) return max(0, s - 1); } return d; }
}
// lovas és kocsi mögötti kamera: falnál közelebb és följebb húzódik; visszaadja a távolságot és a magasságot
export function behind(T0, x, z, ux, uz, D, gy, y) { const D1 = D; for (; D > 1.5; D -= .35) { const h = y + (1 - D / D1) * 2.6; if (T0.back(x, z, ux, uz, D, gy + 1.5, h) >= D) return [D, h]; } return [1.5, y + 2.6 * (1 - 1.5 / D1)]; }
// ha háttal a falnak áll: merre forduljon el a kamera, hogy legyen helye mögötte
export function swing(T0, x, z, a, gy, y, s) { for (const e of [0, .5, 1, 1.5, 2]) for (const q of e ? [s, -s] : [1]) if (T0.back(x, z, sin(a + e * q), cos(a + e * q), 4, gy + 1.5, y) >= 4) return e * q; return 0; }
// a simított kamera útközben se vágjon át tetőn: ha alá kerülne, a kiszámolt szabad hely felé ugrik
export function freeCam(T0, p, x, y, z) { for (let i = 0; i < 5 && p.y < T0.at(T0.h, p.x, p.z) + .3; i++) { p.x += (x - p.x) * .35; p.y += (y - p.y) * .35; p.z += (z - p.z) * .35; } }
