// A tanya kutyája a lovas mellett: kilovagláskor elkísér, előreszalad, megállóban leül. A vizsla a közeli patkóhoz vezet.
import { landH } from './world.js';
import { WL } from './patak.js';
import { dog } from './tanyatelep.js';
import { sfx } from './audio.js';
const { sin, cos, atan2, hypot, PI, abs, max, min, floor, random } = Math, P2 = PI * 2, wrap = d => atan2(sin(d), cos(d));

export class Kiser {
  // r: a kilovaglás (Ride), a: { n: név, f: fajta }
  constructor(r, a) { this.r = r; this.a = a; const o = this.o = dog(a.f); this.s = o.userData.s; r.G.add(o); this.e = 1; this.ph = 0; this.v = 0; this.an = r.a; this.x = this.z = null; this.w = 0; this.y = 0; this.jel = new Set(); this.lab = [.52, .66, .74][a.f]; o.rotation.order = 'YXZ'; this.put(); }
  put() { const r = this.r, [x, z] = this.hely(1.9, .4); this.x = x; this.z = z; this.an = r.a; }
  // a ló melletti pont: oldalra és előre mérve
  hely(u, v) { const r = this.r, s = sin(r.a), c = cos(r.a); return [r.x + c * u * this.e + s * v, r.z - s * u * this.e + c * v]; }
  // a vizsla orra: a legközelebbi patkó, ha elég közel van
  szimat() { if (this.a.f !== 1) return null; const r = this.r; let b = null, bd = 46; for (const q of r.sh) if (q.G.visible) { const d = hypot(q.x - r.x, q.z - r.z); if (d < bd) { bd = d; b = q; } } return b && { q: b, d: bd }; }
  run(dt, t) {
    const r = this.r, o = this.o, v = r.v, go = r.state === 'run'; let mode = 'sit', tx = this.x, tz = this.z, tv = 0, nez = null; const n = go && !r.deep ? this.szimat() : null, mely = (r.deep || r.swim) && hypot(r.x - this.x, r.z - this.z) < 32;
    if (mely) { nez = [r.x, r.z]; } // a partról figyeli, ahogy úsztok
    else if (n && n.d > 3.4) { const k = min(n.d - 1.3, 8 + v * .7) / n.d; tx = r.x + (n.q.x - r.x) * k; tz = r.z + (n.q.z - r.z) * k; tv = 1; nez = hypot(n.q.x - this.x, n.q.z - this.z) < 2.4 ? [n.q.x, n.q.z] : null; if (n.d < 32 && !this.jel.has(n.q.i)) { this.jel.add(n.q.i); sfx('vau'); r.say(this.a.n + ' szagot fogott'); } }
    else { const el = v > .4 ? 1.1 + 1.5 * sin(t * .21) : 1.3; [tx, tz] = this.hely(v > 5 ? 2.5 : 1.9, el); if (r.solid(tx, tz)) { this.e = -this.e; [tx, tz] = this.hely(1.9, el); } tv = 1; }
    const dx = tx - this.x, dz = tz - this.z, d = hypot(dx, dz), veg = mely ? 9 : v < .3 && !n ? .9 : .5; if (d > 34) { this.put(); return; } let cv = tv && d > veg ? min(d > 9 ? v + 5 : v + d * 1.3, 12.5) : 0; if (cv > 0 && cv < .9) cv = .9; this.v += (cv - this.v) * min(1, dt * 5);
    if (this.v > .25) { let a = atan2(dx, dz); const q = .7; if (r.solid(this.x + sin(a) * q, this.z + cos(a) * q)) { for (const e of [.7, -.7, 1.4, -1.4, 2.2, -2.2]) if (!r.solid(this.x + sin(a + e) * q, this.z + cos(a + e) * q)) { a += e; break; } } { const ux = r.x - this.x, uz = r.z - this.z, ld = hypot(ux, uz); if (ld < 1.35) a = atan2(-ux, -uz); } this.an += wrap(a - this.an) * min(1, dt * 9); this.x += sin(this.an) * this.v * dt; this.z += cos(this.an) * this.v * dt; mode = this.v > 2.3 ? 'run' : 'walk'; this.ph += this.v * dt / (mode === 'run' ? 1.5 : .72) / this.s; this.w = 0; }
    else { this.w += dt; const c = nez || [r.x, r.z], a = atan2(c[0] - this.x, c[1] - this.z); this.an += wrap(a - this.an) * min(1, dt * 4); mode = nez && !mely ? 'stand' : this.w < .5 ? 'stand' : this.w > 14 ? 'lie' : 'sit'; }
    const g = landH(this.x, this.z), viz = max(0, WL - g), uszik = this.z < -186 && !r.ice && viz > this.lab * .7, y0 = uszik ? WL - this.lab * .62 : r.H(this.x, this.z); let h = 0; for (const f of r.f) { const a = this.x - f.x, b = this.z - f.z; if (abs(a) < 2.6 && abs(b) < 2.6) { const la = a * cos(f.ry) - b * sin(f.ry), al = a * sin(f.ry) + b * cos(f.ry); if (abs(la) < 2.2 && abs(al) < 1.5) h = max(h, (f.h + .22) * cos(al / 1.5 * PI / 2)); } } this.y += (h - this.y) * min(1, dt * 14); if (viz > .1 && !r.ice && this.z < -186 && this.v > 1 && random() < dt * 9) r.fx.burst(this.x, this.z, 3, .25);
    o.position.set(this.x, y0 + this.y, this.z); const sl = (r.H(this.x + sin(this.an) * .4, this.z + cos(this.an) * .4) - r.H(this.x - sin(this.an) * .4, this.z - cos(this.an) * .4)) / .8; o.rotation.set(uszik ? 0 : -atan2(sl, 1) * .9, this.an, 0); o.userData.pose(uszik && mode !== 'run' ? 'walk' : mode, this.ph, t);
  }
}
