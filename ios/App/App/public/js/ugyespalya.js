// Ügyességi pálya: szlalom, híd, kapu, hordóvitel és szűk fordulók. Nem a gyorsaság dönt, hanem hogy a ló mennyire figyel rád.
import { Jelenet, JOY, GBT, GAIT, A, M, T, Kit, V, P2, sfx, buzz, clamp, lerp, ss, wrap, dec } from './jelenet.js';
import { bridgeK, drumK, standKosar } from './tanyatelep.js';
import { standK, mast } from './telepek.js';
import { WAY, Way, Trail } from './nyil.js';
const { sin, cos, atan2, hypot, PI, abs, max, min, floor, random, sign } = Math, X = 26, Z = 17.5;
// szlalom: s mondja meg, melyik oldalon kell elmenni; a sorrend: szlalom, híd, kapu, hordó, állvány, folyosó, cél
const POL = [-14, -9.2, -4.4, .4, 5.2].map((x, i) => ({ x, z: -11, s: i % 2 ? -1 : 1 })), HID = [18, -1], KAPU = [7, 11.2], KEG = [-6, 13], ALL = [-19.5, 6];
const FOLY = [[[-14, -5.3], [-9.9, -5.3]], [[-9.9, -5.3], [-5.7, -5.3]], [[-5.7, -5.3], [-5.7, -1.8]], [[-5.7, -1.8], [-5.7, 1.7]], [[-5.7, 1.7], [-2.3, 1.7]], [[-2.3, 1.7], [1, 1.7]], [[-14, -2.7], [-11.2, -2.7]], [[-11.2, -2.7], [-8.3, -2.7]], [[-8.3, -2.7], [-8.3, .8]], [[-8.3, .8], [-8.3, 4.3]], [[-8.3, 4.3], [-3.7, 4.3]], [[-3.7, 4.3], [1, 4.3]]], CEL = [7.5, 3];
// az út pontjai szakaszonként; a nyílsor ezt követi
const UT = [POL.map(p => [p.x, p.z + p.s * 1.5]), [[14, -9.5], [18, -5.4], [18, -1], [18, 2.6]], [[16, 9], [11.5, 11.2], [7, 11.2], [3.4, 11.2]], [[-2, 11.4], [-5.2, 11.4]], [[-12, 11], [-18, 7.6]], [[-19.6, 1], [-17.6, -4], [-14, -4], [-7.6, -4], [-7, 2.6], [-6, 3], [1, 3]], [[7.5, 3]]];
const SZ = ['Szlalom', 'Híd', 'Kapu', 'Hordó', 'Állvány', 'Szűk forduló', 'Cél'];

export class Ugyes extends Jelenet {
  // o: { S, h, r, train, field, cim, box, done({ t, f } | { out } | null) }
  constructor(gl, o) { super(gl, o, 50); this.k = clamp(M.spV(this.h, 'ugyes') / 100, .1, 1); this.f = 0; this.tm = 0; this.si = 0; this.pi = 0; this.g = 0; this.gmax = 3; this.wob = 0; this.best = this.field?.length ? [...this.field].sort((a, b) => M.ugyT(a) - M.ugyT(b))[0] : null; this.stage(); this.hud(); this.resize(innerWidth, innerHeight); this.pose(.016); this.kam(.016, 1); }
  stage() {
    const S = this.scene, r = this.rng, l = clamp(this.S.b.ugyes || 1, 1, 3); this.sky({ R: 62, nap: this.S.t > 1020 ? 'eve' : 'day', grass: .5, paint: p => { p.rect(0, 0, X * 2 + 22, Z * 2 + 16, 0, .5); p.rect(0, 0, X * 2, Z * 2, 1); } });
    const k = new Kit(), seats = [], stand = []; for (const z of [-Z, Z]) for (let x = -X; x <= X; x += 4) k.cyl(.07, .08, 1.15, 0xf4f1ea, x, 0, z, 8); for (const x of [-X, X]) for (let z = -Z; z <= Z + .1; z += 3.5) k.cyl(.07, .08, 1.15, 0xf4f1ea, x, 0, z, 8); for (const y of [.55, 1.08]) { for (const z of [-Z, Z]) k.beam([-X, y, z], [X, y, z], .045, 0xf4f1ea, 6); for (const x of [-X, X]) k.beam([x, y, -Z], [x, y, Z], .045, 0xf4f1ea, 6); }
    for (let i = 0; i < 11; i++) k.box(4.4, .8, .1, [0x47214f, 0xffc52e, 0x2f8f6b, 0xd8433b, 0x2d6fb7][i % 5], -X + 3 + i * 4.6, .1, -Z - .25, 0, 0, 0, 14); for (let i = 0; i < 12; i++) A.flagpole(k, -X + 2 + i * 4.4, -Z - 1.2, i, 4.2); standK(k, 0, -Z - 3.4, 0, 26 + l * 6, 2 + l, l > 1, seats, 0x47214f); if (l > 2) for (const [x, z] of [[-X - 4, -Z - 3], [X + 4, -Z - 3], [-X - 4, Z + 4], [X + 4, Z + 4]]) mast(k, x, z, 0, 0, 13); for (let i = 0; i < 30; i++) stand.push([-X + 2 + r() * (X * 2 - 4), 0, Z + 1 + r() * 1.8, PI]); for (let i = 0; i < 14; i++) stand.push([(i % 2 ? 1 : -1) * (X + 1 + r() * 1.3), 0, -12 + r() * 24, (i % 2 ? -1 : 1) * PI / 2]);
    bridgeK(k, HID[0], HID[1]); for (const e of [-1, 1]) { const z = KAPU[1] + e * 1.55; k.cyl(.09, .1, 1.7, 0xf4f1ea, KAPU[0], 0, z, 10); k.ball(.13, 0xffc52e, KAPU[0], 1.78, z, 1); } for (const [a, b] of [[6.4, 9.65], [12.75, Z]]) for (const y of [.5, .95]) k.beam([KAPU[0], y, a], [KAPU[0], y, b], .05, 0xf4f1ea, 6); for (const z of [6.4, 8]) k.cyl(.07, .08, 1.2, 0xf4f1ea, KAPU[0], 0, z, 8);
    drumK(k, KEG[0], KEG[1] + .5, 0x2d6fb7, .95); standKosar(k, ALL[0] - .9, ALL[1]); for (const [x, z] of [[-X + 1.6, Z - 1.6], [X - 1.6, Z - 1.6], [X - 1.6, -Z + 1.6], [12, 4.5], [-13, 2]]) { k.cyl(.5, .4, .5, 0xf4f1ea, x, 0, z, 14); for (let i = 0; i < 9; i++) k.ball(.16, [0xd8433b, 0xffc52e, 0xf4f1ea][i % 3], x + sin(i * 2.4) * .3, .6 + (i % 3) * .07, z + cos(i * 2.4) * .3, 1); }
    for (const e of [-1, 1]) { const z = CEL[1] + e * 2.5; k.cyl(.07, .07, 2.6, 0xf4f1ea, CEL[0], 0, z, 8); k.box(.06, .5, .7, e > 0 ? 0xd8433b : 0xffffff, CEL[0], 2, z + e * .38); const q = -11 + e * 2.6; k.cyl(.07, .07, 2.2, 0xf4f1ea, -19, 0, q, 8); k.box(.06, .45, .6, 0x2f8f4b, -19, 1.7, q + e * .34); } for (let i = 0; i < 12; i++) k.box(.18, .012, .4, 0xffffff, CEL[0], .006, CEL[1] - 2.2 + i * .4); S.add(k.mesh());
    // kapuszárny, póznák, rudak, a kis hordó
    const g = this.leaf = new T.Group(), kg = new Kit(); for (const y of [.35, .7, 1.05]) kg.beam([0, y, 0], [0, y, 2.86], .04, 0xffc52e, 7); kg.beam([0, .35, .05], [0, 1.05, 2.8], .035, 0xffc52e, 6); for (const z of [.03, 2.84]) kg.beam([0, .2, z], [0, 1.2, z], .05, 0xffc52e, 7); g.add(kg.mesh()); g.position.set(KAPU[0], 0, KAPU[1] - 1.43); S.add(g); this.ga = 0;
    this.pol = POL.map((p, i) => { const G = new T.Group(), q = new Kit(); q.cyl(.16, .2, .07, 0x5d646c, 0, 0, 0, 14); for (let j = 0; j < 6; j++) q.cyl(.032, .032, .34, j % 2 ? 0xf4f1ea : [0xd8433b, 0x2d6fb7][i % 2], 0, .05 + j * .34, 0, 9); G.add(q.mesh()); G.position.set(p.x, 0, p.z); S.add(G); return { G, d: 0, a: 0, ry: 0 }; });
    this.rud = FOLY.map(([a, b], i) => { const G = new T.Group(), q = new Kit(), L = hypot(b[0] - a[0], b[1] - a[1]), n = 4; for (let j = 0; j < n; j++) q.beam([0, .06, -L / 2 + j * L / n], [0, .06, -L / 2 + (j + 1) * L / n], .055, j % 2 ? 0xf4f1ea : 0xd8433b, 10); G.add(q.mesh()); G.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); G.rotation.y = atan2(b[0] - a[0], b[1] - a[1]); S.add(G); return { G, a, b, hit: 0, o: 0 }; });
    { const q = new Kit(); q.cyl(.15, .15, .34, 0x9a6838, 0, -.17, 0, 16); for (const y of [-.12, .08]) q.cyl(.157, .157, .035, 0x5d646c, 0, y, 0, 16); this.keg = q.mesh(); this.keg.position.set(KEG[0], 1.13, KEG[1] + .5); S.add(this.keg); }
    { const a = A.label(this.cim || 'Gyakorlás', 9, 1, '#47214f', '#ffffff'); a.position.set(-15.5, 2.5, -Z - .9); S.add(a); const b = A.label(this.best ? 'Élen: ' + this.best.r + ', ' + dec(M.ugyT(this.best)) : 'Híd, kapu, hordó', 9, .9, '#ffc52e', '#33193a'); b.position.set(15.5, 2.5, -Z - .9); S.add(b); }
    this.crowd(seats, this.train ? stand.slice(0, 6) : stand, this.train ? .08 : .55 + l * .12); this.trees((x, z) => !(abs(x) < X + 16 && abs(z) < Z + 15), 250);
    const m = this.mk = new T.Mesh(new T.RingGeometry(1.1, 1.42, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0xffc52e, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide, fog: false })); m.position.y = .03; m.renderOrder = 2; m.visible = false; S.add(m); this.trail = new Trail(S, () => 0, { len: 12, k: .34, lift: .05 }); this.dust();
    this.q = this.horse(this.h, { rider: { look: this.r ? this.r.look : 7, top: M.colHex(this.S), gloves: true }, x: -23.4, z: -11, a: PI / 2 });
  }
  hud() {
    this.frame({ nums: `<div class="sh-num wide"><b class="a">0,0</b><span>idő</span></div><div class="sh-num"><b class="b">0</b><span>hiba</span></div>`, top: WAY, ctl: JOY + GBT + '<button class="jmp rd-j" data-b="act"><i></i><span>Kapu</span></button>', intro: `<h2>${this.train ? 'Ügyességi pálya' : this.cim}</h2><p>${this.best ? `${this.field.length + 1} páros indul. Élen: ${this.best.r}, <b>${dec(M.ugyT(this.best))} mp</b>.` : 'Gyakorlás, senki sem siet.'}</p><p>Bal hüvelykujjal irányítasz, a <b>+</b> és a <b>−</b> vált járásmódot. Kövesd a nyilakat: szlalom, híd, kapu, hordó, szűk fordulók.</p><p>A kapunál, a hordónál és az állványnál állj meg, és nyomd meg a sárga gombot. Minden hiba <b>5 másodperc</b>.</p>` }, 'gd');
    this.who(this.h.n, this.r ? this.r.n : this.train ? 'Gyakorlás' : 'Te lovagolod'); this.nA = this.$('.a'); this.nB = this.$('.b'); this.way = new Way(this.el); this.act = this.$('.rd-j'); this.at = this.$('.rd-j span'); this.ar = this.$('.rd-j i'); this.gear(0); this.act.style.opacity = .25;
  }
  begin() { this.gear(1); sfx('neigh'); this.talk('Indulj a zöld zászlók között', 3); }
  down(k) { if (k === 'act') this.press(); } key(k, d) { if (d && k === 'Space') this.press(); }
  hiba(x) { this.f++; this.nB.textContent = this.f; this.say(x + ' +5 mp', 'bad'); sfx('knock'); buzz('HEAVY'); }
  jo(x) { this.say(x, 'gold'); sfx('ok'); buzz(); this.up = this.t + 1.3; }
  // a sárga gomb: amit épp kell, azt csinálja
  press() {
    if (this.state !== 'run' || !this.can) { if (this.state === 'run' && [2, 3, 4].includes(this.si)) this.talk(this.near > 2.6 ? 'Menj közelebb' : 'Állítsd meg', 1.4); return; }
    if (this.si === 2) { this.gt = 1; sfx('knock'); this.talk('Nyílik, menj át', 2); } else if (this.si === 3) { this.has = 1; this.wob = 0; this.jo('Nálad a hordó'); this.talk('Óvatosan, vágtában elejted', 3); this.next(); } else if (this.si === 4) { this.has = 2; this.put = 0; this.jo('A helyén van'); this.next(); }
  }
  next() { this.si++; this.pi = 0; }
  begin2() { this.on = 1; sfx('bell'); buzz(); }
  step(dt) {
    const q = this.q, run = this.state === 'run', Q = .55 + this.k * .6; let tv = 0, tu = 0; if (run) { tv = GAIT[this.g][1] * (this.g > 1 ? .94 + this.k * .1 : 1); tu = this.bot ? this.bot(this) : this.wish(q); } if (this.state === 'out') { this.ot += dt; if (q.x < X - 7 && this.ot < 1) tv = 2.4; if (this.ot > 3) return this.finish(); }
    let [x, z] = this.ride(q, dt, tv, tu, 1.35 + Q * .5); this.col(x, z, dt);
    if (run) { if (!this.on && q.x > -19) this.begin2(); if (this.on) this.tm += dt; this.rules(dt); this.marks(dt); this.nA.textContent = dec(this.tm + this.f * 5); }
    this.anim(dt); this.pose(dt); this.cheer(this.state === 'out' || this.up > this.t ? 1 : .1, dt); this.kam(dt);
  }
  // korlát, hídkorlát, kapu, hordó: ezeken nem lehet átmenni
  col(x, z, dt) {
    const q = this.q; let hit = 0; const B = X - 1, C = Z - 1; if (abs(x) > B || abs(z) > C) { x = clamp(x, -B, B); z = clamp(z, -C, C); hit = 1; } const hx = x - HID[0], hz = z - HID[1]; if (abs(hz) < 2.1 && abs(abs(hx) - 1.02) < .5) { x = HID[0] + sign(hx) * (abs(hx) < 1.02 ? .5 : 1.54); } const nx = q.x + sin(q.a) * 1.1, gx = x + sin(q.a) * 1.1;
    if ((nx - KAPU[0]) * (gx - KAPU[0]) <= 0 && z > 6.2 && (this.ga < 1.2 || abs(z - KAPU[1]) > 1.5)) { x = q.x; z = q.z; hit = 2; } for (const [a, b, r] of [[KEG[0], KEG[1] + .5, 1], [ALL[0] - .9, ALL[1], 1]]) { const d = hypot(x - a, z - b); if (d < r) { x = a + (x - a) / (d || 1) * r; z = b + (z - b) / (d || 1) * r; q.v = min(q.v, 1.6); } }
    if (hit) { q.v = min(q.v, hit > 1 ? .2 : 1.2); if (this.t - (this.ht || -9) > 2.5) { this.ht = this.t; sfx('snort'); if (this.state === 'run') this.talk(hit > 1 ? 'Előbb nyisd ki a kaput' : 'Vigyázz, korlát!', 1.6); } } q.x = x; q.z = z;
  }
  rules(dt) {
    const q = this.q, s = this.si; this.can = 0; this.near = 99;
    for (const [i, p] of POL.entries()) { const o = this.pol[i]; if (!o.d && hypot(q.x + sin(q.a) * .5 - p.x, q.z + cos(q.a) * .5 - p.z) < .5) { o.d = 1; o.ry = q.a; this.hiba('Feldőlt a pózna!'); } }
    if (s === 0) { const p = POL[this.pi]; if (q.x > p.x && this.px <= p.x) { if (sign(q.z - p.z) !== p.s) this.hiba('Rossz oldal!'); else if (!this.pol[this.pi].d) sfx('tap'); if (++this.pi > 4) { this.jo('Szép szlalom'); this.next(); } } this.px = q.x; }
    else if (s === 1) { const hz = q.z - HID[1], on = abs(q.x - HID[0]) < .95 && abs(hz) < 2; if (on && !this.ho) { this.ho = hz < 0 ? 1 : -1; } if (on) { if (q.v > 4.9 && !this.hf) { this.hf = 1; this.hiba('A hídon csak lépés vagy ügetés!'); } if (floor(this.q.ph * 4) !== this.hk) { this.hk = floor(this.q.ph * 4); sfx('knock'); } } else if (this.ho) { if (hz > 1.8 && this.ho > 0) { this.jo('Bátran átment'); this.next(); } this.ho = 0; } }
    else if (s === 2) { this.near = hypot(q.x - KAPU[0], q.z - KAPU[1]); this.can = this.near < 3.1 && q.v < 1.9 && !this.gt && q.x > KAPU[0]; if (q.x < KAPU[0] - 1.9) { this.gt = 2; this.jo('Ügyes!'); this.next(); } }
    else if (s === 3) { this.near = hypot(q.x - KEG[0], q.z - KEG[1]); this.can = this.near < 2.5 && q.v < 1; }
    else if (s === 4) { this.near = hypot(q.x - ALL[0], q.z - ALL[1]); this.can = this.near < 2.5 && q.v < 1; const k = (q.v > 4.9 ? .75 : q.v > 2.5 ? abs(q.tu) * .5 : 0) * (1.3 - this.k * .6) - .22; this.wob = clamp(this.wob + k * dt, 0, 1); if (this.wob > .55 && !(this.wt > this.t)) { this.wt = this.t + 1.6; this.talk('Lassabban, billeg!', 1.4); } if (this.wob >= 1) { this.has = 3; this.fall = 0; this.hiba('Leesett a hordó!'); this.next(); } }
    else if (s === 5) { if (q.x > .6 && abs(q.z - 3) < 1.6 && this.fo) { this.jo(this.rud.some(r => r.hit) ? 'Megvan!' : 'Hibátlan forduló'); this.next(); } if (hypot(q.x + 13, q.z + 4) < 1.4) this.fo = 1; }
    else if (s === 6 && q.x > CEL[0] && this.px <= CEL[0] + .5 && abs(q.z - CEL[1]) < 2.6) { this.state = 'out'; this.ot = 0; this.way.hide(); this.trail.hide(); this.mk.visible = false; const t = this.tm + this.f * 5, w = this.best ? t < M.ugyT(this.best) : !this.f; this.win = w; this.say(dec(t) + ' mp', w ? 'gold' : ''); sfx(w ? 'win' : 'ok'); sfx('cheer'); buzz('HEAVY'); } if (s === 6) this.px = q.x;
    // a földön fekvő rudak: bármelyik lába hozzáér
    if (s > 3) for (const r of this.rud) if (!r.hit) for (const e of [.8, -.6]) { const x = q.x + sin(q.a) * e, z = q.z + cos(q.a) * e, dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], L = dx * dx + dz * dz, u = clamp(((x - r.a[0]) * dx + (z - r.a[1]) * dz) / L, 0, 1), d = hypot(x - r.a[0] - dx * u, z - r.a[1] - dz * u); if (d < .24) { r.hit = 1; r.dx = sin(q.a) * (.5 + q.v * .12); r.dz = cos(q.a) * (.5 + q.v * .12); if (this.t - (this.rt ?? -9) > .9) { this.rt = this.t; this.hiba('Rudat ért!'); } break; } }
    this.act.style.opacity = this.can ? 1 : [2, 3, 4].includes(s) && !(s === 2 && this.gt) ? .5 : .2; this.ar.classList.toggle('hot', !!this.can); const n = ['Kapu', 'Kapu', 'Kapu', 'Felveszem', 'Leteszem', 'Leteszem', ''][s]; if (this.at.textContent !== n) this.at.textContent = n; this.act.hidden = s > 4;
  }
  marks(dt) {
    const q = this.q, P = UT[min(this.si, 6)]; while (this.si !== 0 && this.pi < P.length - 1 && (hypot(P[this.pi][0] - q.x, P[this.pi][1] - q.z) < 1.9 || this.pi < P.length - 1 && hypot(P[this.pi + 1][0] - q.x, P[this.pi + 1][1] - q.z) < hypot(P[this.pi + 1][0] - P[this.pi][0], P[this.pi + 1][1] - P[this.pi][1]) * .7)) this.pi++;
    const R = [[q.x, q.z], ...P.slice(this.pi), ...(UT[this.si + 1] || []).slice(0, this.si === 2 || this.si === 3 || this.si === 4 ? 0 : 2)], c = R[1]; this.R = R; if (this.can) this.way.stop(['', '', 'Nyisd ki', 'Vedd fel', 'Tedd le'][this.si], SZ[this.si]); else this.way.set(wrap(atan2(c[0] - q.x, c[1] - q.z) - this.ca), SZ[this.si], dt); this.trail.update(dt, q.v, q.x + sin(q.a) * 1.7, q.z + cos(q.a) * 1.7, q.a, R, 1, this.way.arc);
    const m = { 2: [KAPU[0] + 2.2, KAPU[1]], 3: [KEG[0] + .2, KEG[1] - 1.5], 4: [ALL[0] + .9, ALL[1]] }[this.si]; this.mk.visible = !!m && !(this.si === 2 && this.gt); if (m) { this.mk.position.set(m[0], .03, m[1]); this.mk.scale.setScalar(1 + .06 * sin(this.t * 5)); }
  }
  anim(dt) {
    const o = this.gt === 1 ? 1.75 : 0; this.ga += (o - this.ga) * min(1, dt * 3.2); this.leaf.rotation.y = -this.ga; for (const p of this.pol) if (p.d && p.a < 1.5) { p.v = (p.v || 1) + dt * 9; p.a = min(1.5, p.a + p.v * dt); p.G.rotation.order = 'YXZ'; p.G.rotation.set(p.a, p.ry, 0); } for (const r of this.rud) if (r.hit && r.o < 1) { const k = min(1, r.o + dt * 2.6) - r.o; r.o += k; r.G.position.x += r.dx * k * (1.6 - r.o); r.G.position.z += r.dz * k * (1.6 - r.o); r.G.rotation.y += k * .25; }
    const K = this.keg; if (this.has === 2) { this.put = min(1, this.put + dt * 2.4); K.position.lerp(V(ALL[0] - .9, 1.36, ALL[1]), this.put); K.rotation.set(0, 0, 0); } else if (this.has === 3) { this.fall += dt * 9; K.position.y = max(.15, K.position.y - this.fall * dt); K.rotation.x = min(PI / 2, K.rotation.x + dt * 4); }
  }
  pose(dt) {
    const q = this.q, out = this.state === 'out' && this.win && this.ot > .5, o = this.has === 1 ? { arms: ['to', null], to: [-.02, -.3, .34 + .02 * sin(this.t * 9) * this.wob] } : out ? { arms: 'up' } : this.can ? { arms: ['to', null], to: [.25, -.25, .35] } : {}; this.gait(q, dt, { sound: 1, rider: { turn: clamp(q.tu * .5, -.5, .5), ...o } });
    if (this.has === 1) { q.G.updateMatrixWorld(true); const p = q.p.userData.hands[0].getWorldPosition(V(0, 0, 0)); p.y += .06; this.keg.position.lerp(p, this.put0 = min(1, (this.put0 || 0) + dt * 3)); this.keg.rotation.set(sin(this.t * 11) * this.wob * .35, q.a, cos(this.t * 9) * this.wob * .35); }
  }
  kam(dt, cut) {
    const q = this.q; if (this.state === 'intro') { const b = .2 + sin(this.t * .25) * .2, por = this.por; this.ca = q.a; this.look([q.x + sin(b) * 6.4, 2.1, q.z + cos(b) * 6.4], [q.x, por ? .7 : 1.3, q.z], por ? 56 : 44, 1, cut); this.focus(q.x, q.z); return; }
    if (this.state === 'out') { const b = q.a + 2.5 - this.ot * .35, d = this.por ? 7.6 : 6.8; this.look([q.x + sin(b) * d, 2.3, q.z + cos(b) * d], [q.x, 1.3, q.z], this.por ? 56 : 46, min(1, dt * 4)); this.focus(q.x, q.z); return; } this.chase(q, dt, { D: 7.2, h: 3.4, ly: .9, f: 3.4, fov: 50, B: [X + 1.5, Z + 1.5] });
  }
  finish() { this.end({ t: Math.round(this.tm * 10) / 10, f: this.f }); }
  free() { this.trail.free(); }
}
