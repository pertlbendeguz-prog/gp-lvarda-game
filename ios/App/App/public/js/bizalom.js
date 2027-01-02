// Bizalom: a csikók, a fiatal és a mentett lovak foglalkozásai közelről. Mindegyiknek ugyanaz a lényege:
// figyeled a lovat, és akkor engedsz, amikor megfeszül. A végén q (0–1) mondja meg, mennyire ment szépen.
import { Jelenet, Kotel, halter, A, M, T, Kit, V, P2, sfx, buzz, ic, clamp, lerp, ss, wrap } from './jelenet.js';
import { dog } from './tanyatelep.js';
const { sin, cos, atan2, hypot, PI, abs, max, min, random, round } = Math, CP = [0x7c4bb0, 0x2d6fb7, 0x2f8f6b, 0xd8433b];
// ph: a foglalkozás szakaszai; taps: a pillanatok nevei; seq: milyen járást kérsz; homok: körkarám
const MOD = {
  kez: { t: 'Kézhez szoktatás', ph: ['kozel', 'simit'], x: 'Tartsd nyomva a <b>Közelebb</b> gombot, amíg legel. Ha felkapja a fejét, engedd el, és várd meg, míg megnyugszik.' },
  kotofek: { t: 'Kötőfék', ph: ['kozel', 'pill'], taps: ['Megszagolja', 'Az orrára csúszik', 'Becsatolod'], say: ['Megszagolta', 'Az orrán van', 'Rajta van!'], x: 'Lassan odamész hozzá, aztán három jó pillanat kell: koppints, amikor a jelölő a <b>zöld</b> részen jár.' },
  vezet: { t: 'Vezetés', ph: ['vezet'], x: 'Tartsd nyomva a <b>Sétálok</b> gombot. Ha megáll szaglászni, várd meg, hogy laza maradjon a szár. A bójáknál álljatok meg együtt.' },
  futo: { t: 'Futószár', ph: ['tempo'], seq: [['walk', .22], ['trot', .5], ['canter', .8], ['trot', .5]], homok: 1, x: 'Középen állsz, ő körbejár. Nyomva tartva gyorsul, elengedve lassul. Tartsd a jelölőt a <b>zöld</b> sávban.' },
  nyereg: { t: 'Nyereg és kantár', ph: ['kozel', 'pill'], taps: ['Alátét', 'Nyereg', 'Heveder'], say: ['Megszokta az alátétet', 'Meg se moccant', 'Szépen áll'], homok: 1, x: 'Odamész hozzá, aztán sorban felkerül rá minden. Koppints, amikor a jelölő a <b>zöld</b> részen jár: olyankor nyugodt.' },
  lovas: { t: 'Valaki a hátamon', ph: ['pill'], taps: ['Kengyelbe lépsz', 'Ráhasalsz', 'Beleülsz'], say: ['Megtartott', 'Nyugodt maradt', 'Fent vagy!'], homok: 1, x: 'Az első alkalom, hogy valaki felül rá. Csak akkor mozdulj, amikor ő is nyugodt: a <b>zöld</b> részen koppints.' },
  kor: { t: 'Az első körök', ph: ['tempo'], seq: [['walk', .22], ['trot', .5], ['walk', .22], ['trot', .5], ['idle', .03]], homok: 1, x: 'Most már te ülsz rajta. Nyomva tartva gyorsul, elengedve lassul. Tartsd a jelölőt a <b>zöld</b> sávban, a végén álljatok meg.' },
  mentett: { t: 'Türelem', ph: ['kozel', 'var'], x: 'Sokat bántották, ezért mindentől fél. Csak akkor lépj, amikor nem téged figyel. A végén várd meg, hogy <b>magától</b> nyújtsa az orrát az almáért.' },
};
const GN = { idle: 'Állj', walk: 'Lépés', trot: 'Ügetés', canter: 'Vágta' }, GV = { idle: 0, walk: 1.6, trot: 3.3, canter: 5.6 };

export class Bizalom extends Jelenet {
  // o: { S, h, mode, box, done(q) }; q: 0–1, vagy null, ha elkezdés előtt kiléptél
  constructor(gl, o) {
    super(gl, o, 46); const h = this.h, m = this.m = MOD[this.mode]; this.N = clamp((this.mode === 'mentett' ? 1.15 - (h.mh?.t || 0) / 180 : 1.05 - h.calm / 110 - (h.kd || 0) / 260 + (h.age < 3 ? .12 - (h.nev?.k || 0) / 600 : 0)), .25, 1.2); this.pi = -1; this.Q = []; this.nerv = .2; this.al = 0; this.err = 0; this.pr = 0;
    this.stage(); this.hud(); this.resize(innerWidth, innerHeight); this.pose(.016); this.kam(1, true);
  }
  stage() {
    const S = this.scene, s = this.season, m = this.m, R0 = this.R0 = m.homok ? 9.5 : 13; this.sky({ R: 46, grass: .9, sh: 16, paint: p => { if (m.homok) p.disc(0, 0, R0 + .3, R0 + .3, 1, 1); else p.disc(0, 0, 3, 2.4, 0, .25); p.curve([[R0, 3], [R0 + 9, 6], [26, -6], [60, -12]], 2.6, 0, .9); } });
    const k = new Kit(), n = 30, col = m.homok ? 0x8f6a45 : 0xf4f1ea; for (let i = 0; i < n; i++) { const a = i / n * P2, b = (i + 1) / n * P2, x = sin(a) * R0, z = cos(a) * R0, x2 = sin(b) * R0, z2 = cos(b) * R0; k.cyl(.065, .075, 1.35, col, x, 0, z, 8); for (const y of [.42, .82, 1.22]) k.beam([x, y, z], [x2, y, z2], .038, col, 6, .038); } S.add(k.mesh());
    A.setSeason(s); const b = A.BLD.stable(clamp(this.S.b.stable || 1, 1, 3)); b.position.set(-7, 0, -25); S.add(b); this.trees((x, z) => hypot(x, z) > R0 + 9 && !(abs(x + 7) < 18 && z < -14 && z > -36) && !(x > 0 && abs(z) < 11 && x < 64), 230);
    const q = this.q = this.horse(this.h, { a: .5 }); this.sz = q.G.scale.y;
    this.me = this.person({ look: 7, helmet: ['futo', 'kor', 'lovas', 'nyereg'].includes(this.mode), top: M.colHex(this.S), gloves: false }, .7, 8.6, PI); this.mp = { x: .7, z: 8.6, a: PI, ph: 0, v: 0 };
    const u = q.G.userData; if (this.mode === 'vezet') halter(q.G, true); if (this.mode === 'futo') halter(q.G, true); if (this.mode === 'nyereg') halter(q.G, true);
    if (this.mode === 'vezet' || this.mode === 'futo' || this.mode === 'nyereg' || this.mode === 'lovas') this.rope = new Kotel(S, CP[this.h.id % 4], 18);
    if (this.mode === 'lovas') { u.tack.visible = u.bridle.visible = true; q.a = PI / 2; this.mp.x = .1; this.mp.z = -.9; this.helper = this.person({ look: 23, helmet: false }, 1.9, .5, -2); }
    if (this.mode === 'kor') { this.scene.remove(this.me); this.Ps.splice(this.Ps.indexOf(this.me), 1); q.p = this.me; this.Ps.push(this.me); this.me.position.set(0, 0, 0); this.me.rotation.set(0, 0, 0); q.g = A.mount(q.G, this.me); q.x = 7; }
    if (this.mode === 'futo') { this.mp.x = this.mp.z = 0; q.x = 6.4; q.z = 0; q.a = 0; }
    if (this.mode === 'kotofek') { const g = new T.Group(), kk = new Kit(); for (const [r, y] of [[.1, 0], [.13, -.1]]) kk.add(new T.TorusGeometry(r, .012, 6, 18), 0xc8342c, 0, y, 0, PI / 2.3, 0, 0); g.add(kk.mesh()); this.me.userData.hands[0].add(g); this.inHand = g; }
    if (this.mode === 'mentett') { const kk = new Kit(); kk.ball(.045, 0xd8332b, 0, 0, 0, 1, .95); kk.cyl(.005, .005, .03, 0x5a3a22, 0, .035, 0, 5); const g = kk.mesh(); g.position.y = -.02; this.me.userData.hands[0].add(g); this.inHand = g; }
    if (this.mode === 'vezet') { const kk = new Kit(); this.stops = [1.35, 3.1, 4.9].map(a => ({ a, ok: 0, t: 0 })); for (const q0 of this.stops) for (const r of [6.4, 9.6]) { const x = sin(q0.a) * r, z = cos(q0.a) * r; kk.add(new T.ConeGeometry(.17, .46, 14), 0xf07a2a, x, .23, z); kk.box(.42, .03, .42, 0xf07a2a, x, 0, z); } S.add(kk.mesh()); this.wa = .25; q.x = sin(.02) * 8; q.z = cos(.02) * 8; q.a = PI / 2; }
    // a háttérben: az anyja vagy egy társa legel, és a kutya is odaül nézni
    const S0 = this.S, mate = S0.horses.find(x => x.own && x.age > 3 && x.id !== this.h.id && this.h.par?.[0] === x.n) || S0.horses.find(x => x.own && x.age > 3 && x.id !== this.h.id && !x.mh); if (mate && !m.homok) { this.mate = this.horse(mate, this.mode === 'vezet' ? { x: -1.4, z: -1, a: 1.9 } : { x: -6.5, z: -6, a: 1.9 }); this.mate.G.userData.detail(false); }
    if (S0.all?.k) { const d = this.dog = dog(S0.all.k.f); d.position.set(R0 * .72 + 1.2, 0, R0 * .72 + 1); d.rotation.y = atan2(-d.position.x, -d.position.z); S.add(d); }
  }
  hud() {
    const m = this.m; this.frame({ top: `<div class="uj-t"><div class="uj-bar"><span>Nyugalom</span><i><b></b></i></div><div class="uj-bar p"><span></span><i><b></b></i></div></div>`, ctl: `<div class="uj-c"><div class="uj-pl" hidden><i></i><b></b></div><button class="uj-b" data-b="go"><span>Közelebb</span></button></div>`, intro: `<h2>${m.t}</h2><p>${m.x}</p>` }, 'bz');
    this.who(this.h.n, m.t); const $ = this.$; this.b1 = $('.uj-bar b'); this.b2 = $('.uj-bar.p b'); this.l2 = $('.uj-bar.p span'); this.pl = $('.uj-pl'); this.zo = $('.uj-pl i'); this.nd = $('.uj-pl b'); this.bt = $('.uj-b'); this.bl = $('.uj-b span'); this.label(0);
  }
  label(i) { const k = this.m.ph[i]; this.l2.textContent = { kozel: 'Távolság', simit: 'Bizalom', pill: 'Lépések', tempo: 'Kör', vezet: 'Út', var: 'Bizalom' }[k]; this.bl.textContent = { kozel: 'Közelebb', simit: 'Simogatom', pill: this.m.taps?.[0], tempo: 'Gyorsabb', vezet: 'Sétálok', var: 'Odaadom' }[k]; this.pl.hidden = k !== 'pill' && k !== 'tempo'; }
  begin() { this.next(); }
  next() {
    if (this.pi >= 0) this.Q.push(clamp(this.score(), 0, 1)); this.pi++; const k = this.ph1 = this.m.ph[this.pi]; if (!k) return this.win(); this.label(this.pi); this.pr = 0; this.err = 0; this.w = 1.2; this.al = 0; this.pt = 0; this.step2 = 0; this.hit = 0; this.good = 0; this.cn = 0; this.nerv = min(this.nerv, .3);
    if (k === 'kozel') { this.calmT = 1.6 + random(); this.talk('Most legel, elindulhatsz', 3); } if (k === 'simit') { this.talk('Húzd lassan az ujjad a nyakán', 4); } if (k === 'pill') this.band(); if (k === 'tempo') { this.sp = 0; this.si = 0; this.st = 0; this.ang = 0; this.seg(); } if (k === 'vezet') { this.sniff = 4 + random() * 2; this.ten = 0; this.talk('Indulj el, ő majd követ', 3); } if (k === 'var') { this.sig = 0; this.sw = 2 + random() * 1.5; this.talk('Ne mozdulj. Várd meg, hogy ő jöjjön', 4); }
  }
  score() { const k = this.ph1; if (k === 'kozel') return 1.05 - this.err * .22; if (k === 'simit') return 1.02 - this.err * .2; if (k === 'pill') return this.good / 3; if (k === 'tempo') return this.hit / max(1, this.cn) * 1.12; if (k === 'vezet') return .55 + this.stops.reduce((a, s) => a + s.ok, 0) * .16 - this.err * .16; return 1.02 - this.err * .17; }
  win() { this.state = 'out'; this.ot = 0; this.res = clamp(this.Q.reduce((a, b) => a + b, 0) / this.Q.length, 0, 1); this.$('.uj-c').hidden = true; this.say(this.res > .8 ? 'Megbízik benned!' : this.res > .5 ? 'Szép munka!' : 'Lassan megszokja', this.res > .5 ? 'gold' : ''); sfx(this.res > .5 ? 'win' : 'ok'); sfx('nicker'); buzz('HEAVY'); }
  finish() { this.end(this.res); }
  out() { return { out: 1 }; }
  band() { const i = this.step2; this.zw = clamp(.34 - this.N * .1 - i * .03, .15, .36); this.zc = .3 + random() * .4; this.zo.style.left = (this.zc - this.zw / 2) * 100 + '%'; this.zo.style.width = this.zw * 100 + '%'; this.ps = .85 + i * .16 + this.N * .25; this.bl.textContent = this.m.taps[i]; }
  seg() { const [g, c] = this.m.seq[this.si]; this.zc = c; this.zw = g === 'idle' ? .16 : .27; this.zo.style.left = (c - this.zw / 2) * 100 + '%'; this.zo.style.width = this.zw * 100 + '%'; this.talk(GN[g] + '!', 2.4); if (this.si) sfx('tap'); }
  press(d) { return this.held('go') || this.keys.Space || this.keys.ArrowUp || d; }
  down(k) { if (k === 'go' || k === 'm' && this.ph1 !== 'simit') this.tapped(); }
  key(k, d) { if (d && (k === 'Space' || k === 'ArrowUp')) this.tapped(); }
  // ijedtség: a ló hátrál, és ez a hibák közé számít
  spook(x) { this.err++; this.nerv = .45; sfx('snort'); buzz('HEAVY'); this.say(x || 'Megijedt', 'bad'); }
  tapped() {
    if (this.state !== 'run' || this.nxt > 0) return; const k = this.ph1;
    if (k === 'pill' && this.w < 0) { const d = abs(this.nx - this.zc) / (this.zw / 2); if (d < 1) { this.good += d < .45 ? 1 : .78; this.say(this.m.say[this.step2], d < .45 ? 'gold' : ''); sfx(d < .45 ? 'win' : 'ok'); buzz(); this.wear(this.step2); this.step2++; this.w = 1.5; this.nerv = max(0, this.nerv - .2); this.pr = this.step2 / 3; if (this.step2 > 2) this.nxt = 1.1; else this.nextB = 1; } else { this.good -= .2; this.nerv += .3; this.w = .9; if (this.nerv > 1) this.spook(); else { this.say('Még ne!', 'bad'); sfx('snort'); } } }
    if (k === 'var' && this.w < 0) { if (this.sig > 0) { this.pr += 1 / 3; this.say(['Elfogadta!', 'Egyre közelebb', 'Megbízik benned'][min(2, round(this.pr * 3) - 1)], this.pr > .9 ? 'gold' : ''); sfx('ok'); sfx('nicker'); buzz(); this.sig = 0; this.sw = 1.8 + random() * 2; this.w = .8; this.nerv = max(0, this.nerv - .3); if (this.pr > .95) { this.inHand.visible = false; this.nxt = 1.3; } } else { this.w = .8; this.spook('Túl korán'); this.sw = 2 + random() * 1.6; } }
  }
  // ami a pillanatok után felkerül rá
  wear(i) {
    const u = this.q.G.userData; if (this.mode === 'kotofek') { if (i > 0) { this.inHand.visible = false; halter(this.q.G, true); } } if (this.mode === 'nyereg') { u.tack.visible = true; u.pad.visible = true; u.sad.visible = u.lea.visible = i > 0; u.irn.forEach(m => { m.visible = i > 0; }); u.gir.visible = i > 1; if (i > 1) { u.bridle.children.forEach(b => { b.visible = true; }); } }
    if (this.mode === 'lovas' && i > 1) { this.scene.remove(this.me); this.me.position.set(0, 0, 0); this.me.rotation.set(0, 0, 0); this.q.p = this.me; this.q.g = A.mount(this.q.G, this.me); } else if (this.mode === 'lovas') this.lie = i + 1;
  }
  // ahová a ló mellett állsz: bal oldalt, a vállánál
  side(x = .66, z = .62) { const q = this.q, s = this.sz; return [q.x + cos(q.a) * x * s + sin(q.a) * z * s, q.z - sin(q.a) * x * s + cos(q.a) * z * s]; }
  step(dt) {
    const k = this.ph1, go = !!this.press(), q = this.q; this.w -= dt; if (this.state === 'out') { this.ot += dt; if (this.ot > 2.9) return this.finish(); } if (this.state === 'run') { if (this.nxt > 0 && (this.nxt -= dt) <= 0) return this.next();
      if (k === 'kozel') {
        const [tx, tz] = this.side(), P = this.mp, d = hypot(tx - P.x, tz - P.z); this.d0 ||= d; if (!this.flee) { this.calmT -= dt; if (this.al <= 0 && this.calmT < 0) { this.al = .01; this.alT = .9 + random() * .8 + this.N * .5; this.talk('Figyel téged, várj!', 9); sfx('snort'); } if (this.al > 0) { this.al += dt; if (this.al > .42 && go) this.nerv += dt * (1 + this.N * 1.1); else this.nerv = max(0, this.nerv - dt * .22); if (this.al > this.alT && !go) { this.al = 0; this.calmT = 1.5 + random() * 1.9 - this.N * .4; this.talk('Megnyugodott, mehetsz', 1.8); } } else this.nerv = max(0, this.nerv - dt * .1); }
        if (this.nerv >= 1 && !this.flee) { this.spook(); this.al = 0; this.calmT = 2.6; const a = atan2(q.x - P.x, q.z - P.z) + (random() - .5) * 1.2, r = 3.6; let x = q.x + sin(a) * r, z = q.z + cos(a) * r; const R = this.R0 - 3, l = hypot(x, z); if (l > R) { x *= R / l; z *= R / l; } this.flee = { x, z }; }
        P.v = lerp(P.v, go && !this.flee ? 1.35 : 0, min(1, dt * 6)); const w = atan2(tx - P.x, tz - P.z); P.a += wrap(w - P.a) * min(1, dt * 5); P.x += sin(w) * P.v * dt; P.z += cos(w) * P.v * dt; P.ph += P.v * dt / 1.45; this.pr = 1 - clamp(d / this.d0, 0, 1); if (d < .2) { P.v = 0; this.al = 0; this.say('Ideengedett', 'gold'); sfx('nicker'); this.next(); }
      } else if (k === 'simit') {
        const p = this.held('m') || this.held('go'); let v = 0; if (p) { v = (p.d - (p.d0 || 0)) / dt; p.d0 = p.d; } this.sv = lerp(this.sv || 0, v, min(1, dt * 5)); const on = p ? this.sv > 34 ? 1 : p.k === 'go' ? .6 : 0 : this.keys.Space ? .6 : 0; if (this.sv > 1150) { this.nerv += dt * 1.1; this.talk('Lassabban, gyengéden', 1.2); } else this.nerv = max(0, this.nerv - dt * .25); if (on) { this.pr += dt / 5.4 * on; this.stph = (this.stph || 0) + dt * (1.6 + min(2, this.sv / 400)); if ((this.brT = (this.brT || 0) - dt) < 0) { this.brT = .9; sfx('brush'); } } if (this.nerv > 1) this.spook(); if (this.pr >= 1) this.next();
      } else if (k === 'pill') { if (this.w < 0 && this.nextB) { this.nextB = 0; this.band(); } if (this.w < .5) this.pt += dt * this.ps; this.nx = .5 - .47 * cos(this.pt * 1.9); this.nd.style.left = this.nx * 100 + '%'; const z = abs(this.nx - this.zc) < this.zw / 2; this.al = z || this.w > 0 ? 0 : .5; this.nerv = max(0, this.nerv - dt * .05); this.bt.classList.toggle('hot', z && this.w < 0); }
      else if (k === 'tempo') {
        this.sp = clamp(this.sp + dt * (go ? .36 : -.3) * (1 - .25 * (go ? this.sp : 1 - this.sp)), 0, 1); this.nd.style.left = this.sp * 100 + '%'; const ok = abs(this.sp - this.zc) < this.zw / 2; this.st += dt; if (this.st > 1.9) { this.cn += dt; if (ok) this.hit += dt; } this.bt.classList.toggle('hot', ok); this.nerv = clamp(this.nerv + dt * (ok ? -.16 : .05), 0, .9); const v = this.sp < .07 ? 0 : this.sp < .36 ? 1 + this.sp * 2.4 : this.sp < .66 ? 2.2 + (this.sp - .36) * 5 : 4.4 + (this.sp - .66) * 6; q.v = lerp(q.v, v, min(1, dt * 2.6));
        const r = this.mode === 'kor' ? 7 : 6.4; this.ang += q.v * dt / r; this.pr = (this.si + min(1, this.st / 7)) / this.m.seq.length; if (this.st > (this.m.seq[this.si][0] === 'idle' ? 4.5 : 7)) { this.st = 0; if (++this.si >= this.m.seq.length) { this.hit = min(this.hit, this.cn); return this.next(); } this.seg(); }
      } else if (k === 'vezet') this.lead(dt, go);
      else if (k === 'var') { if (this.sig > 0) { if ((this.sig -= dt) <= 0) { this.talk('Lemaradtál, várd meg a következőt', 2); this.sw = 1.5 + random() * 1.8; this.err += .34; } } else if (this.w < 0 && this.pr < .95 && (this.sw -= dt) < 0) { this.sig = 1.25 - this.N * .2; sfx('nicker'); } this.bt.classList.toggle('hot', this.sig > 0); if (this.sig > 0) this.talk('Most!', .3); this.nerv = max(0, this.nerv - dt * .1); }
    }
    this.pose(dt); this.kam(min(1, dt * 3.2)); this.b1.style.width = (1 - clamp(this.nerv, 0, 1)) * 100 + '%'; this.b1.className = this.nerv > .62 ? 'r' : this.nerv > .35 ? 'y' : ''; this.b2.style.width = clamp(this.pr, 0, 1) * 100 + '%'; if (k === 'kozel') this.bt.className = 'uj-b ' + (this.al > 0 ? 'stop' : 'hot') + (this.held('go') ? ' on' : '');
  }
  // vezetőszáron: te mész elöl a kör mentén, ő lazán követ, néha megáll szaglászni
  lead(dt, go) {
    const q = this.q, P = this.mp, R = 8; P.v = lerp(P.v, go ? 1.45 : 0, min(1, dt * 5)); this.wa += P.v * dt / R; P.x = sin(this.wa) * (R - .45); P.z = cos(this.wa) * (R - .45); P.a = this.wa + PI / 2; P.ph += P.v * dt / 1.45;
    this.ha ??= .02; const gap = (this.wa - this.ha) * R; if (this.sn > 0) { this.sn -= dt; if (this.sn <= 0) { this.talk('Jön tovább', 1.4); this.sniff = 5 + random() * 3; } } else if ((this.sniff -= dt) < 0 && this.pr < .9 && !this.stops.some(s => !s.ok && abs(s.a - this.wa) < .35)) { this.sn = 2 + random() * 1.4 + this.N * .6; this.talk('Megállt szaglászni, várd meg!', 2.6); sfx('snort'); } const v = this.sn > 0 ? 0 : clamp((gap - 1.35) * 2.2, 0, 2); q.v = lerp(q.v, v, min(1, dt * 4)); this.ha += q.v * dt / R; q.x = sin(this.ha) * R; q.z = cos(this.ha) * R; q.a = this.ha + PI / 2; q.tu = .2;
    this.gap = gap; if (gap > 2.3) { this.nerv += dt * (gap - 2) * (.9 + this.N * .6); if (gap > 2.9) { P.v *= .2; this.wa = this.ha + 2.9 / R; } } else this.nerv = max(0, this.nerv - dt * .2); if (this.nerv > 1) { this.spook('Megrántottad'); this.sn = max(this.sn || 0, 1.2); }
    for (const s of this.stops) if (!s.ok && !s.no) { const d = s.a - this.wa; if (abs(d) < .1) { if (!s.in) { s.in = 1; this.talk('Itt álljatok meg!', 2.4); } if (P.v < .2) { s.t += dt; if (s.t > 1.1) { s.ok = 1; this.say('Szép megállás', 'gold'); sfx('ok'); buzz(); } } } else if (d < -.1) { s.no = 1; this.talk('Továbbmentetek a bójánál', 2); } } this.pr = this.wa / (P2 + .3); if (this.pr >= 1) this.next();
  }
  pose(dt) {
    const q = this.q, P = this.mp, k = this.state === 'out' ? 'end' : this.ph1 || this.m.ph[0], R = q.G.userData, t = this.t; let mode = 'idle', st = 0, rope = null; R.pin = this.al > 0 || this.nerv > .8 ? .95 : .03;
    if (this.flee) { const f = this.flee, d = hypot(f.x - q.x, f.z - q.z); if (d > .3) { const w = atan2(f.x - q.x, f.z - q.z); q.a += clamp(wrap(w - q.a), -dt * 5, dt * 5); q.v = lerp(q.v, 3.4, min(1, dt * 6)); q.x += sin(q.a) * q.v * dt; q.z += cos(q.a) * q.v * dt; if ((f.t = (f.t || 0) + dt) > 3) { f.x = q.x; f.z = q.z; } } else { q.v = lerp(q.v, 0, min(1, dt * 8)); const w = atan2(P.x - q.x, P.z - q.z) - .55, e = wrap(w - q.a); q.a += clamp(e, -dt * 2.4, dt * 2.4); if (abs(e) < .15) { q.v = 0; this.flee = null; } } mode = null; }
    else if (k === 'kozel') { mode = this.al > 0 ? 'idle' : 'graze'; st = this.al > 0 ? -.75 : 0; if (this.state === 'intro') mode = 'graze'; } else if (k === 'simit' || k === 'end') st = k === 'end' ? .25 : this.pr * .55 - this.nerv * .7; else if (k === 'pill') st = .22 - (this.al > 0 ? .6 : 0) - this.nerv * .3; else if (k === 'vezet') { mode = this.sn > 0 ? 'graze' : null; st = .15; } else if (k === 'tempo') { const r = this.mode === 'kor' ? 7 : 6.4; q.x = cos(this.ang || 0) * r; q.z = -sin(this.ang || 0) * r; q.a = (this.ang || 0) + PI; q.tu = .42; mode = null; } else if (k === 'var') { st = this.sig > 0 ? .9 : .05; }
    this.stv = lerp(this.stv || 0, st, min(1, dt * 4)); const near = k === 'var' ? 1 : 0; if (near) { const [tx, tz] = [q.x + sin(q.a) * (1.95 - this.pr * .35 - (this.sig > 0 ? .25 : 0)) * this.sz, q.z + cos(q.a) * (1.95 - this.pr * .35 - (this.sig > 0 ? .25 : 0)) * this.sz]; P.x = lerp(P.x, tx, min(1, dt * 2.4)); P.z = lerp(P.z, tz, min(1, dt * 2.4)); P.a += wrap(atan2(q.x - P.x, q.z - P.z) - P.a) * min(1, dt * 5); }
    const sit = this.mode === 'kor' || q.p; this.gait(q, dt, { mode: mode || undefined, horse: { stretch: this.stv, bend: k === 'simit' || k === 'pill' ? .1 : q.tu * .5 }, sound: 1, rider: k === 'end' && sit ? { arms: 'pat' } : {} }); if (this.mate) A.poseHorse(this.mate.G, 'graze', 0, t); this.dog?.userData.pose('sit', 0, t);
    if (!sit || this.mode === 'futo') {
      const p = this.me, G = q.G, tgt = (n, x, y, z) => A.spot(G, n, x, y, z, V(0, 0, 0)); G.updateMatrixWorld(true); if (this.mode === 'futo') P.a = atan2(q.x, q.z); if ((k === 'simit' || k === 'pill' || k === 'end') && this.mode !== 'lovas' && this.mode !== 'mentett' && this.mode !== 'vezet' && this.mode !== 'futo') { const [x, z] = this.side(.68, this.mode === 'nyereg' ? .2 : .66); P.x = lerp(P.x, x, min(1, dt * 4)); P.z = lerp(P.z, z, min(1, dt * 4)); P.a += wrap(q.a - PI / 2 + (this.mode === 'nyereg' ? 0 : .25) - P.a) * min(1, dt * 6); }
      let py = 0, lean = 0; if (this.mode === 'lovas') { const l = this.lie || 0, [x, z] = this.side(.52 - (l > 1 ? .16 : 0), -.02); P.x = lerp(P.x, x, min(1, dt * 5)); P.z = lerp(P.z, z, min(1, dt * 5)); P.a = q.a - PI / 2; this.py = lerp(this.py || 0, l ? .62 * this.sz : 0, min(1, dt * 5)); py = this.py; this.le = lerp(this.le || 0, l > 1 ? .75 : .08, min(1, dt * 4)); lean = this.le; } if (this.mode === 'mentett' && k !== 'kozel') lean = .22; p.position.set(P.x, py, P.z); p.rotation.y = P.a; p.updateMatrixWorld(true); const o = { t, lean };
      if (k === 'simit' || k === 'end' && this.mode === 'kez') { const u = this.stph || t * 1.4, w = tgt('n1', .11, 1.5 - .12 * sin(u * 2), .66 + .1 * cos(u * 2)); o.arms = 'to'; o.to = this.reachTo(p, w, 0); } else if (this.mode === 'kotofek' && k !== 'kozel' && !R.bridle.visible) { o.arms = 'to'; o.to = this.reachTo(p, tgt('head', .1, 1.72, 1.1), 0); } else if (this.mode === 'nyereg' && k === 'pill' || this.mode === 'lovas') { const w = tgt('chest', .2, 1.42, .02); o.arms = 'to'; o.both = 1; o.to = this.reachTo(p, w, 0); o.to2 = this.reachTo(p, tgt('chest', .2, 1.42, -.22), 1); } else if (this.mode === 'mentett') { o.arms = 'to'; o.to = [0, k === 'var' ? -.3 : -.38, k === 'var' ? .46 : .3]; } else if (this.mode === 'futo' || this.mode === 'vezet') o.arms = 'hold'; else if (k === 'end') { o.arms = 'pat'; }
      if (o.arms === 'pat') delete o.arms; A.posePerson(p, P.v > .15 ? 'walk' : 'stand', P.ph, { ...o, turn: this.mode === 'vezet' ? .5 : 0 }); if (this.rope && this.mode !== 'lovas') { p.updateMatrixWorld(true); rope = [p.userData.hands[0].getWorldPosition(V(0, 0, 0)), A.bitAt(G, 0, V(0, 0, 0)), this.mode === 'futo' ? .55 : clamp(.5 - ((this.gap ?? 1.6) - 1.3) * .32, .04, .5)]; }
    }
    if (this.helper) { const [x, z] = this.side(-.45, 1.5); this.helper.position.set(x, 0, z); this.helper.rotation.y = q.a + PI + .35; A.posePerson(this.helper, 'stand', 0, { t, arms: 'hold' }); this.helper.updateMatrixWorld(true); q.G.updateMatrixWorld(true); rope = [this.helper.userData.hands[0].getWorldPosition(V(0, 0, 0)), A.bitAt(q.G, 0, V(0, 0, 0)), .12]; }
    if (this.rope) { this.rope.m.visible = !!rope; if (rope) this.rope.set(...rope); } this.focus(q.x, q.z);
  }
  kam(k, cut) {
    const q = this.q, P = this.mp, por = this.por, s = this.sz, f = this.state === 'out' ? 'end' : this.ph1 || this.m.ph[0]; let p, l, fov = por ? 50 : 40, c = false; const L = (x, y, z) => [q.x + cos(q.a) * x + sin(q.a) * z, y, q.z - sin(q.a) * x + cos(q.a) * z];
    if (f === 'kozel') { const w = atan2(q.x - P.x, q.z - P.z), D = por ? 4.3 : 3.7, sd = por ? .62 : 1.25, d = hypot(q.x - P.x, q.z - P.z); p = [P.x - sin(w) * D - cos(w) * sd, 2.15, P.z - cos(w) * D + sin(w) * sd]; l = [lerp(P.x, q.x, .62), .95 * (.5 + .5 * s), lerp(P.z, q.z, .62)]; fov = (por ? 50 : 42) - ss(d, 4, 10) * 8; }
    else if (f === 'vezet') { const a = this.wa - .12, D = por ? 4.5 : 4.3; p = [sin(a) * (8 + D), 2, cos(a) * (8 + D)]; l = [sin(a) * 8, .9, cos(a) * 8]; fov = por ? 58 : 48; }
    else if (f === 'tempo' && this.mode === 'futo') { const a = atan2(q.x, q.z) + .22, D = por ? 4.4 : 3.9; p = [-sin(a) * D, 2.5, -cos(a) * D]; l = [q.x * .66, .9, q.z * .66]; fov = por ? 54 : 46; }
    else if (f === 'tempo' || f === 'end' && this.mode === 'kor') { p = L(2, 2.4, por ? -5.2 : -4.6); l = L(0, 1.35, 1.6); fov = por ? 54 : 46; }
    else if (this.mode === 'lovas' || this.mode === 'nyereg') { p = L(por ? 4.2 : 3.5, 1.85, por ? 2.5 : 1.8); l = L(.1, por ? 1.12 : 1.42, por ? .5 : .35); fov = por ? 58 : 54; }
    else if (f === 'var' || this.mode === 'mentett') { p = L(por ? 3.5 : 3, 1.55, 2.6 * s + .5); l = L(0, por ? 1.02 : 1.2, 1.35 * s); fov = por ? 52 : 50; }
    else if (this.mode === 'vezet') { const a = this.wa - .12; p = [sin(a) * 12.5, 1.9, cos(a) * 12.5]; l = [sin(a) * 8, 1, cos(a) * 8]; }
    else if (por) { p = L(1.25 * s + .35, .55 + 1.15 * s, 3.1 * s + .9); l = L(.3 * s, .28 + .95 * s, .6 * s); fov = 51; } else { p = L(1.25 * s + .5, .9 + .7 * s, 3.1 * s + 1.5); l = L(.3 * s, 1.06, .6 * s); fov = 46; }
    this.look(p, l, fov, k, cut || c);
  }
}
