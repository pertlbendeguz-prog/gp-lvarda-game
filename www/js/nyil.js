// Útmutatás: nagy iránytű-nyíl a képernyő tetején, szóval is kiírva, és sárga nyilak a talajon, amelyek a kanyart is kirajzolják a célig.
import * as A from './art.js';
const { T } = A, { sin, cos, atan2, hypot, PI, abs, max, min, sign } = Math, wrap = d => atan2(sin(d), cos(d)), clamp = (v, a, b) => max(a, min(b, v));
const SVG = (k, d) => `<svg class="${k}" viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
export const WAY = `<div class="rd-way"><i>${SVG('w-go', '<path d="M24 3.5 42.5 23H31.500V44.500H16.500V23H5.500z" fill="currentColor" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>')}${SVG('w-uu', '<path d="M37 43V21.500a11 11 0 0 0-22 0V26" fill="none" stroke="currentColor" stroke-width="9"/><path d="M3.5 25h23L15 41z" fill="currentColor" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>')}${SVG('w-st', '<rect x="11" y="9" width="9.5" height="30" rx="2.5" fill="currentColor"/><rect x="27.5" y="9" width="9.5" height="30" rx="2.5" fill="currentColor"/>')}</i><b><em></em><span></span></b></div>`;

// an: a cél iránya a nézethez képest, balra pozitív; tele(oldal): megforduláskor arra hány ponton állna fal az útban
export class Way {
  constructor(root) { this.el = root.querySelector('.rd-way'); this.go = this.el.querySelector('.w-go'); this.uu = this.el.querySelector('.w-uu'); this.em = this.el.querySelector('em'); this.sp = this.el.querySelector('span'); this.k = ''; this.side = 1; this.r = null; this.el.style.opacity = 0; }
  text(w, t) { if (w !== this.w) this.em.textContent = this.w = w; if (t !== this.t) this.sp.textContent = this.t = t; }
  mode(k) { if (k !== this.k) this.el.className = 'rd-way way-' + (this.k = k); }
  set(an, txt, dt = .016, tele) {
    const u = abs(an) > (this.k === 'u' ? 2.15 : 2.45), f = abs(an) < (this.w === 'Egyenesen' ? .42 : .3); if (!u || this.k !== 'u') this.side = sign(an) || 1; if (u && this.k !== 'u' && tele && tele(-this.side) < tele(this.side)) this.side *= -1; this.r = this.r == null ? an : this.r + wrap(an - this.r) * min(1, dt * 11); this.mode(u ? 'u' : 'g'); this.go.style.transform = `rotate(${-this.r}rad)`; this.uu.style.transform = `scaleX(${this.side})`;
    this.text(u ? 'Fordulj meg' : f ? 'Egyenesen' : an > 0 ? 'Balra' : 'Jobbra', txt); this.el.style.opacity = 1;
  }
  // merre és meddig kanyarodjon a talajon futó nyílsor, hogy a képernyő-nyíllal egyezzen
  get arc() { return [this.side, this.k === 'u' ? 1.6 : 2.5]; }
  stop(w, txt) { this.mode('s'); this.text(w, txt); this.r = null; this.el.style.opacity = 1; }
  hide() { this.el.style.opacity = 0; this.r = null; }
}

// lapos nyíl +z felé: lila perem, benne sárga test, hogy füvön, földúton és kövön is elváljon
export function arrowGeo(s = 1) {
  const P = [[0, 1], [.78, .02], [.3, .02], [.3, -.8], [-.3, -.8], [-.3, .02], [-.78, .02]], F = [[0, 1, 6], [2, 3, 4], [2, 4, 5]], pos = [], col = [], ix = [];
  for (const [o, c, y] of [[.15, 0x47214f, 0], [0, 0xffc52e, .012]]) { const C = new T.Color(c), b = pos.length / 3; for (let i = 0; i < 7; i++) { const [x, z] = P[i], X = i === 0 ? 0 : x + sign(x) * (i === 1 || i === 6 ? o * 2 : o), Z = i === 0 ? z + o * 1.75 : z - (i === 2 || i === 5 ? -.0001 : o); pos.push(X * s, y, Z * s); col.push(C.r, C.g, C.b); } for (const t of F) ix.push(...t.map(i => b + i)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); return g;
}
export const arrowMat = () => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .95, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: false });

// nyílsor a talajon: a lovak orrától indul, kanyarodva rááll az útvonalra, és a cél felé folyik
const GAP = 2.6, STEP = .35, X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), MX = new T.Matrix4(), SC = new T.Vector3();
export class Trail {
  constructor(parent, H, o = {}) { this.H = H; this.len = o.len || 17; this.lift = o.lift ?? .2; this.k = o.k || .24; this.n = Math.ceil(this.len / GAP) + 1; this.g = arrowGeo(o.s || .95); this.m = arrowMat(); this.mesh = new T.InstancedMesh(this.g, this.m, this.n); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; this.mesh.count = 0; parent.add(this.mesh); this.ph = 0; }
  hide() { this.mesh.count = 0; }
  // R: az útvonal pontjai, cut: ennyivel a vége előtt megáll, arc: megforduláskor merre és mekkora eltérés fölött, skip: [x, z, r] körben nem rajzol
  update(dt, v, x, z, a, R, cut = 2, [side, lim] = [1, 2.5], skip) {
    const Q = [], L = this.len + 8; let l = 0; for (let i = 1; i < R.length && l < L; i++) { const [ax, az] = R[i - 1], dx = R[i][0] - ax, dz = R[i][1] - az, d = hypot(dx, dz), n = max(1, Math.ceil(d / .6)); for (let j = i > 1 ? 1 : 0; j <= n && l < L; j++) { Q.push(ax + dx * j / n, az + dz * j / n); if (j) l += d / n; } } const N = Q.length / 2 - 1; if (N < 1) return this.hide();
    const P = [], ends = l < L; let q = 0; for (let s = 0; s < this.len; s += STEP) { while (q < N && hypot(Q[q * 2 + 2] - x, Q[q * 2 + 3] - z) <= hypot(Q[q * 2] - x, Q[q * 2 + 1] - z)) q++; const t = min(N, q + 7); if (ends && hypot(Q[N * 2] - x, Q[N * 2 + 1] - z) < cut) break; const e = wrap(atan2(Q[t * 2] - x, Q[t * 2 + 1] - z) - a), m = this.k * STEP; a += abs(e) > lim ? side * m : clamp(e, -m, m); x += sin(a) * STEP; z += cos(a) * STEP; P.push(x, z, a); }
    const S = P.length / 3 * STEP; this.ph = ((this.ph + (1.5 - v) * dt) % GAP + GAP) % GAP; let c = 0;
    for (let s = this.ph; s < S && c < this.n; s += GAP) { const i = min(P.length / 3 - 1, Math.floor(s / STEP)) * 3, px = P[i], pz = P[i + 1], b = P[i + 2]; if (skip && hypot(px - skip[0], pz - skip[1]) < skip[2]) continue; const k = clamp(s / 1.1, 0, 1) * clamp((S - s) / 1.6, 0, 1), h = this.H(px, pz); if (k < .05) continue; X.set(cos(b), this.H(px + cos(b) * .4, pz - sin(b) * .4) - this.H(px - cos(b) * .4, pz + sin(b) * .4), -sin(b)); X.y /= .8; Z.set(sin(b), (this.H(px + sin(b) * .5, pz + cos(b) * .5) - this.H(px - sin(b) * .5, pz - cos(b) * .5)), cos(b)); X.normalize(); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); MX.makeBasis(X, Y, Z).scale(SC.setScalar(k)).setPosition(px, h + this.lift, pz); this.mesh.setMatrixAt(c++, MX); }
    this.mesh.count = c; this.mesh.instanceMatrix.needsUpdate = true;
  }
  free() { this.mesh.parent?.remove(this.mesh); this.mesh.dispose(); this.g.dispose(); this.m.dispose(); }
}
