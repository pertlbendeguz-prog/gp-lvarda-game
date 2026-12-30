// A történet vége: alkonyatkor Napsugár belép a kapun. A tanya saját világában játszódik, bármikor átugorható.
import * as A from './art.js';
import * as M from './sim.js';
import { makeSun as SUNH } from './titok.js';
import { pistaFig } from './bevezeto.js';
import { sfx } from './audio.js';
const { sin, min, max } = Math, ease = k => k * k * (3 - 2 * k);
const SHOTS = h => [
  { s: 7, z: [80, 63], c: [[.8, 2, 34.5], [.6, 1.8, 40]], l: [[0, 1.7, 62], [0, 1.4, 58]], t: 'Az országút felől két alak közeledett a porban.' },
  { s: 7, z: [63, 52.4], c: [[-5.2, 1.7, 59.6], [-4.4, 1.6, 48.6]], l: [[0, 1.3, 62.2], [0, 1.4, 51.6]], f: 1, t: 'Napsugár. Pont olyan arany, mint a régi levélben.' },
  { s: 6.5, z: [52.4, 49.6], c: [[2.9, 1.8, 43], [2.3, 1.7, 44.2]], l: [[0, 1.5, 51], [0, 1.75, 50.4]], t: 'A kapuban megállt, és beleszagolt a levegőbe.' },
  { s: 8, z: [49.6, 39.8], ...h ? { c: [[1.7, 2.3, 36.2], [-.2, 1.75, 34.4]], l: [[-.5, 1.45, 43.5], [-.5, 1.45, 40]] } : { c: [[2.3, 2.3, 31.4], [1.6, 2, 32]], l: [[-.2, 1.4, 45], [-.6, 1.35, 39.4]] }, t: h ? 'Öreg Harcos odalépett hozzá. Két csillag, egymás mellett.' : 'Aztán besétált, mintha csak tegnap ment volna el.' },
  { s: 8, z: [39.8, 39.8], c: [[1.6, 3.6, 50], [2.6, 11.5, 69]], l: [[-.4, 1.4, 38], [-.2, 1.2, 18]], t: 'Több mint nyolcvan év után hazaért.' },
];
export class Homecoming {
  constructor(world, o) {
    Object.assign(this, o); const w = this.w = world, S = this.S; this.t = 0; this.st = 0; this.i = -1; this.state = 'run'; this.keep = [w.t.x, w.t.z, w.dist, w.yaw]; w.clock = () => 1092; const old = this.old = M.harcos(S); this.L = SHOTS(!!old); w.skip = old?.id ?? null;
    const add = (h, x, z, a) => { const q = A.makeHorse3D({ ...h, clean: 100, col: M.colHex(S) }); q.position.set(x, 0, z); q.rotation.y = a; q.userData.detail(true); w.scene.add(q); return q; }; this.h = add({ ...SUNH(structuredClone(S)), id: 9e8 + 520 }, 0, 80, Math.PI); if (old) this.o = add(old, -1.55, 41.8, 0); const pr = this.pr = A.makePerson({ look: 65, long: true, helmet: false, hair: 0xa9743c, top: 0x3f7f86, pants: 0x3b4a63 }); pr.userData.detail(true); this.pi = pistaFig(); this.pi.userData.detail(true); this.pi.position.set(-3.5, 0, 38.8); this.pi.rotation.y = .4; w.scene.add(pr, this.pi); this.z = 80; this.ph = 0;
    this.box.innerHTML = '<div class="film hz"><i></i><p></p><button class="fskip">Átugrom</button><i></i></div>'; const e = this.el = this.box.firstChild; e.addEventListener('pointerdown', ev => { if (!ev.target.closest('.fskip') && this.st > 1) this.next(); }); e.addEventListener('click', ev => { if (ev.target.closest('.fskip')) this.end(); }); this.next();
  }
  next() { const f = this.L[++this.i]; if (!f) return this.end(); this.st = 0; const p = this.el.querySelector('p'); p.classList.remove('on'); clearTimeout(this.tt); this.tt = setTimeout(() => { p.textContent = f.t; p.classList.add('on'); }, this.i ? 300 : 900); if (this.i === 2) sfx('snort'); if (this.i === 3) sfx('nicker'); if (this.i === 4) { sfx('neigh'); } }
  update(dt) {
    dt = min(dt, .05); this.t += dt; this.st += dt; const f = this.L[this.i], w = this.w, t = this.t; if (!f) return; const k = min(1, this.st / f.s), e = f.f ? k : ease(k), z0 = this.z, mv = min(1, this.st / (f.s * .86)); this.z = f.z[0] + (f.z[1] - f.z[0]) * mv; const v = (z0 - this.z) / max(dt, .001), go = v > .15; this.ph += max(0, z0 - this.z) / A.STRIDE.walk / this.h.userData.s;
    this.h.position.set(0, 0, this.z); A.poseHorse(this.h, go ? 'walk' : 'idle', this.ph, t); if (Math.floor(this.ph * 4) !== this.hf && go) { this.hf = Math.floor(this.ph * 4); sfx('hoof'); } this.pr.position.set(.95, 0, this.z - .9); this.pr.rotation.y = Math.PI; A.posePerson(this.pr, go ? 'walk' : 'stand', this.ph * 1.15, { t, arms: go ? null : 'pat' }); A.posePerson(this.pi, 'stand', 0, { t, arms: this.i === 4 && sin(t * 2) > -.2 ? 'wave' : null });
    if (this.o) { // Harcos a kapun belül várja, megfordul, és mellé lép
      const o = this.o, tu = this.i > 3 ? 1 : this.i < 3 ? 0 : min(1, max(0, (this.st - 2.2) / 2.4)), d = tu === 1 ? min(o.position.z - 39.7, dt * 1.1) : 0; o.visible = this.i > 2; o.rotation.y = -Math.PI * ease(tu); if (d > 0) o.position.z -= d; this.op = (this.op || 0) + (d > .001 ? d / A.STRIDE.walk : tu > 0 && tu < 1 ? dt * .45 : 0); A.poseHorse(o, d > .001 || tu > 0 && tu < 1 ? 'walk' : 'idle', this.op, t + 3); }
    w.dist = 40; w.t.x = 0; w.t.z = 30; w.goal = null; w.wxAt = { x: 0, y: 0, z: 40 }; w.update(dt, 0); const mix = (a, b) => a.map((q, i) => q + (b[i] - q) * e), por = w.cam.aspect < 1, c = mix(...f.c), l = mix(...f.l), q = por ? 1.32 : 1; w.cam.position.set(l[0] + (c[0] - l[0]) * q, l[1] + (c[1] - l[1]) * q, l[2] + (c[2] - l[2]) * q); w.cam.fov = por ? 52 : 38; w.cam.updateProjectionMatrix(); w.cam.lookAt(...l); w.sky.position.copy(w.cam.position); w.grass.mesh.visible = true; w.grass.at(l[0], l[2] - 6); const sun = w.sun, d = sun.position.clone().sub(sun.target.position); sun.target.position.set(0, 0, l[2]); sun.position.copy(sun.target.position).add(d);
    if (this.st > f.s + .4) this.next();
  }
  home() { this.end(); }
  quit() { this.end(); }
  end() { if (this.state === 'end') return; this.state = 'end'; clearTimeout(this.tt); this.done(); }
  resize(w, h) { this.w.resize(w, h); }
  render() { this.w.render(); }
  close() { clearTimeout(this.tt); const w = this.w; delete w.clock; w.skip = w.wxAt = null; for (const h of [this.h, this.o]) if (h) { w.scene.remove(h); A.freeHorse(h); } for (const p of [this.pr, this.pi]) { w.scene.remove(p); A.freePerson(p); } [w.t.x, w.t.z, w.dist, w.yaw] = this.keep; w.resize(innerWidth, innerHeight); this.box.innerHTML = ''; }
}
