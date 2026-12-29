// Közös mag a modellek előállításához: távolságmezőkből (SDF) varratmentes hálót készít.
// Csak fejlesztéskor kell, a játék a kész www/js/*-data.js fájlokat használja. Függőség: npm i meshoptimizer
export const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k), sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export function refine(S, m = 4) { const o = [], n = S.length; for (let i = 0; i < n - 1; i++) for (let k = 0; k < m; k++) { const t = k / m, a = S[Math.max(0, i - 1)], b = S[i], c = S[i + 1], d = S[Math.min(n - 1, i + 2)]; o.push(b.map((_, q) => cr(a[q], b[q], c[q], d[q], t))); } o.push(S[n - 1]); return o; }
// cső: állomások [x, y, z, a (mélység a síkban), b (félszélesség), körte]; a középvonal az y-z síkban fut, x-ben is eltolható
export function tube(S, m = 4) {
  const R = refine(S, m), n = R.length - 1, seg = []; let mn = [9, 9, 9], mx = [-9, -9, -9];
  for (let i = 0; i < n; i++) { const a = R[i], b = R[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-9, l = Math.sqrt(l2); seg.push({ a, b, d, l2, l, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R: l / 2 + Math.max(a[3], b[3], a[4], b[4]) * 1.5 }); }
  for (const r of R) { const q = Math.max(r[3], r[4]) * 1.05; for (let j = 0; j < 3; j++) { mn[j] = Math.min(mn[j], r[j] - q); mx[j] = Math.max(mx[j], r[j] + q); } }
  // simított normálisok az állomásokban
  const N = R.map((r, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(n, i + 1)]; let ty = b[1] - a[1], tz = b[2] - a[2]; const l = Math.hypot(ty, tz) || 1; return [ty / l, tz / l]; });
  const m0 = .004, cE = S[S.length - 1][6] ?? 1, cS = S[0][6] ?? 1, f = (x, y, z) => { // cE, cS: a végkupakok lapítása
    let bd = 1e9, sd = 1e9; for (let i = 0; i < n; i++) {
      const s = seg[i], a = s.a, b = s.b; if (Math.hypot(x - s.m[0], y - s.m[1], z - s.m[2]) - s.R > bd + .02) continue; let t = ((x - a[0]) * s.d[0] + (y - a[1]) * s.d[1] + (z - a[2]) * s.d[2]) / s.l2; const over = t < 0 ? -t : t > 1 ? t - 1 : 0; if (t < 0) t = 0; else if (t > 1) t = 1;
      const cx = a[0] + s.d[0] * t, cy = a[1] + s.d[1] * t, cz = a[2] + s.d[2] * t, A = a[3] + (b[3] - a[3]) * t, B0 = a[4] + (b[4] - a[4]) * t, pe = a[5] + (b[5] - a[5]) * t; let ty = N[i][0] + (N[i + 1][0] - N[i][0]) * t, tz = N[i][1] + (N[i + 1][1] - N[i][1]) * t; const l = Math.hypot(ty, tz) || 1; ty /= l; tz /= l;
      const px = x - cx, py = y - cy, pz = z - cz, u = py * tz - pz * ty, w = over * s.l, B = B0 * Math.max(.3, 1 + (pe || 0) * Math.max(-1, Math.min(1, u / A))), m2 = Math.min(A, B), c = m2 * (over && i === n - 1 && t === 1 ? cE : over && i === 0 && t === 0 ? cS : 1);
      const q0 = Math.sqrt((u / A) ** 2 + (px / B) ** 2 + (w / c) ** 2), q1 = Math.sqrt((u / (A * A)) ** 2 + (px / (B * B)) ** 2 + (w / (c * c)) ** 2), d = q1 < 1e-6 ? -m2 : q0 * (q0 - 1) / q1; if (d < bd) bd = d; sd = sd > 1e8 ? d : smin(sd, d, Math.min(.05, m2 * .3));
    } return Math.min(bd, Math.max(sd, bd - m0));
  }; f.mn = mn; f.mx = mx; return f;
}
export const ell = (c, r, ry = 0) => { const s = Math.sin(ry), k = Math.cos(ry); return (x, y, z) => { const px = x - c[0], y0 = y - c[1], z0 = z - c[2], py = y0 * k - z0 * s, pz = y0 * s + z0 * k, a = Math.sqrt((px / r[0]) ** 2 + (py / r[1]) ** 2 + (pz / r[2]) ** 2), b = Math.sqrt((px / r[0] ** 2) ** 2 + (py / r[1] ** 2) ** 2 + (pz / r[2] ** 2) ** 2); return b < 1e-6 ? -Math.min(...r) : a * (a - 1) / b; }; };
export const cap = (a, b, ra, rb) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const t = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l2)); return Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - (ra + (rb - ra) * t); }; };
export const segD = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / l2)); return Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t, p[2] - a[2] - d[2] * t); };
// ritka rácsú „surface nets”: csak a felszín közelében számol
export function polygonize(f, mn, mx, h) {
  const B = 8, n = mn.map((v, i) => Math.ceil((mx[i] - v) / h / B) * B), key = (i, j, k) => i + (n[0] + 1) * (j + (n[1] + 1) * k), V = new Map(), val = (i, j, k) => { const q = key(i, j, k); let v = V.get(q); if (v === undefined) { v = f(mn[0] + i * h, mn[1] + j * h, mn[2] + k * h); V.set(q, v); } return v; };
  const pos = [], idx = new Map(), I = [], cells = [], R = h * B * .5 * 3;
  for (let a = 0; a < n[0]; a += B) for (let b = 0; b < n[1]; b += B) for (let c = 0; c < n[2]; c += B) { if (Math.abs(f(mn[0] + (a + B / 2) * h, mn[1] + (b + B / 2) * h, mn[2] + (c + B / 2) * h)) > R) continue; for (let i = a; i < a + B; i++) for (let j = b; j < b + B; j++) for (let k = c; k < c + B; k++) {
    let m = 0; const v = []; for (let q = 0; q < 8; q++) { const d = val(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2 & 1)); v.push(d); if (d < 0) m |= 1 << q; } if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, e = 0;
    for (const [p, q] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) if ((v[p] < 0) !== (v[q] < 0)) { const t = v[p] / (v[p] - v[q]); x += (p & 1) + ((q & 1) - (p & 1)) * t; y += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; z += (p >> 2 & 1) + ((q >> 2 & 1) - (p >> 2 & 1)) * t; e++; }
    idx.set(key(i, j, k), pos.length / 3); pos.push(mn[0] + (i + x / e) * h, mn[1] + (j + y / e) * h, mn[2] + (k + z / e) * h); cells.push([i, j, k]); } }
  const at = (i, j, k) => idx.get(key(i, j, k)), quad = (a, b, c, d, fl) => { if (a == null || b == null || c == null || d == null) return; fl ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (const [i, j, k] of cells) { const v0 = val(i, j, k) < 0; if (v0 !== val(i + 1, j, k) < 0) quad(at(i, j, k), at(i, j - 1, k), at(i, j - 1, k - 1), at(i, j, k - 1), !v0); if (v0 !== val(i, j + 1, k) < 0) quad(at(i, j, k), at(i, j, k - 1), at(i - 1, j, k - 1), at(i - 1, j, k), !v0); if (v0 !== val(i, j, k + 1) < 0) quad(at(i, j, k), at(i - 1, j, k), at(i - 1, j - 1, k), at(i, j - 1, k), !v0); }
  return { pos: new Float32Array(pos), idx: new Uint32Array(I) };
}
export const grad = (f, x, y, z, e = .0025) => { const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...g) || 1; return g.map(v => v / l); };
export const compact = (pos, idx) => { const m = new Map(), P = [], I = new Uint32Array(idx.length); idx.forEach((v, i) => { let k = m.get(v); if (k === undefined) { k = P.length / 3; m.set(v, k); P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); } I[i] = k; }); return { pos: new Float32Array(P), idx: I }; };
export function ao(f, P, N, rays = 48, R = .45) { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, D = []; for (let i = 0; i < rays; i++) { const z = 1 - 2 * (i + .5) / rays, a = i * 2.39996, q = Math.sqrt(1 - z * z); D.push([Math.cos(a) * q, Math.sin(a) * q, z]); } const o = new Float32Array(P.length / 3); for (let i = 0; i < o.length; i++) { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], n = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]; let hit = 0, w = 0; for (const d of D) { const c = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; if (c < .08) continue; w += c; let t = .02 + r() * .01; while (t < R) { const v = f(p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t); if (v < .002) { hit += c * (1 - t / R); break; } t += Math.max(.012, v); } } o[i] = 1 - hit / w; } return o; }
export const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
