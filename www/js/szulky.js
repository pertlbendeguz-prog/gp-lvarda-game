// Ügető: a kétkerekű szulky a hajtóval és a hámos lóval, meg a rajtautó, amelynek kinyíló szárnyai mögött repülőrajttal indul a mezőny. Előre: +z.
import { T, C, Kit, makeHorse3D, makePerson, posePerson, poseHorse, setReins, freeHorse, freePerson } from './art.js';
import { harness } from './kocsi.js';
const { sin, cos, PI, min, max } = Math, P2 = PI * 2, clamp = (v, a, b) => max(a, min(b, v));
const ALU = 0xd4dae0, BLK = 0x1b1b20;
export const HB = 1.72, WR = .33; // a ló közepe ennyivel jár a tengely előtt; a kerék sugara

/* ---------- szulky: két tárcsás kerék, hosszú rudak a ló két oldalán, alacsony ülés, kengyel a lábnak ---------- */
const GEO = {}; // színenként közös rajz
function body(col) {
  if (GEO[col]) return GEO[col]; const k = new Kit(), axle = [[-.62, WR, 0], [-.4, .5, .02], [.4, .5, .02], [.62, WR, 0]];
  for (let i = 1; i < 4; i++) k.beam(axle[i - 1], axle[i], .021, ALU, 8, .021, 9);
  for (const e of [-1, 1]) { // rúd: a tengelytől kifelé hajolva a hevederig, a vége a ló válla mellett
    const P = [[.36, .5, .02], [.4, .6, .5], [.43, .86, .98], [.42, 1.04, 1.5], [.4, 1.1, 2.06]].map(([x, y, z]) => [e * x, y, z]); for (let i = 1; i < P.length; i++) k.beam(P[i - 1], P[i], .02, col, 8, .02, 14); k.ball(.026, BLK, ...P[4], 0, 1, 0);
    k.beam([e * .36, .5, .02], [e * .16, .6, -.02], .015, ALU, 6, .015, 9); k.beam([e * .4, .6, .5], [e * .34, .66, .76], .013, ALU, 6, .013, 9); k.box(.1, .02, .05, BLK, e * .33, .655, .78, 0, .5, 0, 0); // kengyel
    k.box(.05, .1, .05, BLK, e * .41, 1.03, 1.72, 0, 0, 0, 0); } // a heveder hurka
  k.beam([-.4, .6, .5], [.4, .6, .5], .016, ALU, 8, .016, 9); k.box(.4, .05, .3, BLK, 0, .6, -.03, 0, .06, 0, 0); k.box(.36, .09, .05, BLK, 0, .63, -.19, 0, -.2, 0, 0); k.box(.3, .2, .012, col, 0, .36, -.16, 0, .12, 0, 14);
  const m = k.mesh(); m.traverse(q => { if (q.geometry) q.geometry.userData.sh = 1; }); return GEO[col] = m;
}
let WHL = null; function wheel() {
  if (WHL) return WHL; const k = new Kit(); k.add(new T.TorusGeometry(WR - .018, .018, 8, 36).rotateY(PI / 2), BLK, 0, 0, 0, 0, 0, 0, false, 0); for (const e of [-1, 1]) { const g = new T.CircleGeometry(WR - .03, 32).rotateY(e * PI / 2); k.add(g, 0xf4f1ea, e * .012, 0, 0, 0, 0, 0, false, 14); k.add(new T.RingGeometry(.15, .19, 28).rotateY(e * PI / 2), 0xffc52e, e * .016, 0, 0, 0, 0, 0, false, 14); } // a sárga folt mutatja, hogy forog
  for (const e of [-1, 1]) for (const a of [0, PI]) k.add(new T.CircleGeometry(.045, 12).rotateY(e * PI / 2), 0xd8433b, e * .019, sin(a) * .24, cos(a) * .24, 0, 0, 0, false, 14); k.add(new T.CylinderGeometry(.03, .03, .09, 10).rotateZ(PI / 2), ALU, 0, 0, 0, 0, 0, 0, false, 9);
  const m = k.mesh(); m.traverse(q => { if (q.geometry) q.geometry.userData.sh = 1; }); return WHL = m;
}
export function sulky(col) { const G = new T.Group(), wh = []; G.add(body(col).clone()); for (const e of [-1, 1]) { const w = new T.Group(); w.add(wheel().clone()); w.position.set(e * .6, WR, 0); w.rotation.z = e * .05; G.add(w); wh.push(w); } return { G, wh }; }

/* ---------- egy fogat: ló, szulky, hajtó ---------- */
export class Trotter {
  // o: { horse, look, top, hat, col: a rudak színe }
  constructor(scene, o) {
    this.sc = scene; const H = this.H = o.obj || makeHorse3D(o.horse); this.own = !o.obj; H.rotation.order = 'YXZ'; this.hm = harness(H, 0); H.userData.tack.visible = false; if (this.own) scene.add(H); this.s = H.userData.s;
    const c = this.c = sulky(o.col ?? 0xd8433b); scene.add(c.G); c.G.rotation.order = 'YXZ'; const p = this.p = makePerson({ look: o.look, top: o.top, hat: o.hat, pants: 0xf4f1ea, gloves: true, long: false }); p.position.set(0, .625, -.03); c.G.add(p); this.nr = null; this.roll = 0; this.wr = 0; this.a = null;
  }
  // a ló helye és iránya; ph: a lépés fázisa, mode: ügetés, vágta vagy állás, push: 0–1 biztatás; near: közelről minden részlet
  pose(x, z, a, v, dt, t, { mode = 'extend', ph = 0, amp = 1, bend = 0, push = 0, near = true, arms = 'rein', lean = 0 } = {}) {
    const H = this.H, c = this.c, d = HB * this.s; H.position.set(x, 0, z); H.rotation.y = a; poseHorse(H, mode, ph, t, { amp, bend, lead: 1 }); if (this.a == null) this.a = a; const e = Math.atan2(sin(a - this.a), cos(a - this.a)); this.a += e * min(1, dt * max(.5, v) / HB); // a szulky kicsit késve követi a lovat
    const k = min(1, v / 10), b = sin(ph * P2 * 2) * .008 * k; c.G.position.set(x - sin(this.a) * d, b * .5, z - cos(this.a) * d); c.G.rotation.set(-b * .4, this.a, lean * .03); this.wr += v * dt / WR; for (const w of c.wh) w.rotation.x = this.wr;
    if (this.nr !== near) { this.nr = near; H.userData.detail(near); this.p.userData.detail(near); } posePerson(this.p, 'bench', 0, { t, arms, both: arms === 'up', lean: -.24 + push * (.3 + .1 * sin(ph * P2)), turn: 0, head: .1 }); if (near) setReins(H, this.p.userData.hands); else setReins(H, null);
  }
  // messziről csak a helye változik
  at(x, z, a) { const d = HB * this.s; this.a = a; this.c.G.position.set(x - sin(a) * d, 0, z - cos(a) * d); this.c.G.rotation.set(0, a, 0); }
  free() { this.sc.remove(this.c.G); freePerson(this.p); if (this.own) { this.sc.remove(this.H); freeHorse(this.H); } else { const R = this.H.userData; R.rig.remove(this.hm); R.bridle.remove(R.blk); R.harn = R.blk = null; R.bridle.visible = R.rein.visible = false; } }
}

/* ---------- rajtautó: nyitott hátú kocsi, a hátuljára szerelt két szárny a pálya teljes szélességét elzárja ---------- */
export function startCar(w = 13) {
  const G = new T.Group(), k = new Kit(), W = 0xfbfaf6, R = 0xd8433b; k.box(1.86, .5, 4.3, W, 0, .42, .3, 0, 0, 0, 14); k.box(1.9, .1, 4.34, R, 0, .62, .3, 0, 0, 0, 14); k.box(1.7, .5, 1.7, 0x25303a, 0, .92, .75, 0, 0, 0, 14); k.box(1.74, .07, 1.5, W, 0, 1.42, .72, 0, 0, 0, 14); k.box(1.5, .1, .8, W, 0, .92, 2.0, 0, .05, 0, 14);
  k.box(1.7, .06, 1.5, BLK, 0, .93, -1.1, 0, 0, 0, 0); for (const e of [-1, 1]) { k.box(.05, .5, 1.5, W, e * .84, .93, -1.1, 0, 0, 0, 14); for (const z of [-1.1, 1.75]) { const g = new T.CylinderGeometry(.34, .34, .22, 20).rotateZ(PI / 2); k.add(g, BLK, e * .86, .34, z, 0, 0, 0, false, 0); k.add(new T.CylinderGeometry(.19, .19, .24, 14).rotateZ(PI / 2), ALU, e * .86, .34, z, 0, 0, 0, false, 9); } k.add(new T.BoxGeometry(.3, .14, .05), 0, e * .62, .74, 2.46, 0, 0, 0, true); k.box(.28, .12, .05, R, e * .66, .78, -1.87, 0, 0, 0, 14); }
  k.box(.9, .12, .3, 0xf0a020, 0, 1.49, .72, 0, 0, 0, 14); for (let i = 0; i < 2; i++) k.cyl(.04, .04, 1.1, ALU, i ? .5 : -.5, .95, -1.78, 8, 0, 0, 0, 9); k.box(1.9, .08, .08, ALU, 0, 1.3, -1.86, 0, 0, 0, 9); G.add(k.mesh());
  // a szárnyak: csíkos kapu három vízszintes rúdból
  const wings = [], L = w / 2 - .5; for (const e of [-1, 1]) { const g = new T.Group(), q = new Kit(); for (const y of [0, .3]) q.box(L, .07, .05, W, e * L / 2, y, 0, 0, 0, 0, 14); const n = Math.round(L / .62); for (let i = 0; i < n; i++) q.box(L / n - .02, .24, .03, i % 2 ? R : W, e * (i + .5) * L / n, .05, 0, 0, 0, 0, 14); q.beam([0, .55, 0], [e * L * .7, .33, 0], .018, ALU, 6, .018, 9); g.add(q.mesh()); g.position.set(e * .5, 1.02, -1.92); G.add(g); wings.push([g, e]); }
  // open: 1 kinyitva, 0 a kocsi mellé hajtva előre
  return { G, set(open) { for (const [g, e] of wings) g.rotation.y = -e * (1 - open) * 1.42; } };
}
