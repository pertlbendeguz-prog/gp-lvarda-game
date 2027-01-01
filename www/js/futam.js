// A lóversenyek fizikája: galopp és ügető ugyanazon az oválpályán, mindenkire azonos szabályokkal. A 3D-s futam (race.js), az átugrás és a fogadás
// eredménye is innen jön, így ami a képen történik, az dönti el a tétet. Tiszta szabály, nem nyúl a képernyőhöz.
const { sin, cos, PI, abs, max, min } = Math, P2 = PI * 2, clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const HL = 112, RI = 58, W = 15, D0 = 2.2, RC = RI + D0, LAP = 4 * HL + P2 * RC, FIN = HL * 1.55; // félegyenes, a belső korlát sugara, pályaszélesség, az ideális ív; FIN: a cél helye a célegyenesen
// Jobb kézre futnak: a belső korlát jobbról van. s: megtett út az ideális íven, d: távolság a belső korláttól; vissza: x, z, irány, ívben van-e. A célegyenes elöl van (+z), és −x felé tart
export function at(s, d, o = []) { let q = (s % LAP + LAP) % LAP; const R = RI + d, a = 2 * HL, b = PI * RC; if (q < a) { o[0] = HL - q; o[1] = R; o[2] = -PI / 2; o[3] = 0; } else if ((q -= a) < b) { const t = q / RC; o[0] = -HL - sin(t) * R; o[1] = cos(t) * R; o[2] = -PI / 2 - t; o[3] = 1; } else if ((q -= b) < a) { o[0] = -HL + q; o[1] = -R; o[2] = PI / 2; o[3] = 0; } else { const t = (q - a) / RC; o[0] = HL + sin(t) * R; o[1] = -cos(t) * R; o[2] = PI / 2 - t; o[3] = 1; } return o; }

/* v0, ve: utazótempó és az erő hatása; up: hajrá; acc: gyorsulás; full: ennyi másodperc hajrára elég; kick: innen engedi el az ellenfél; lane: rajthelyek köze
   see, tuck, dw: széltakarás; fw, av, gap: mikor áll valaki elöl; fb, ff, fr, side: szabad sáv keresése; rail, row: utazósávok; pack: ennyire tartja együtt a mezőnyt a táv közepén; ln, wd, hard: ekkora helyet foglal; d0: ilyen közel mehet a korláthoz
   rh: az ügető ló felpörgése hajrá alatt (1-nél vágtába ugrik), ease, rest: ennyivel nyugszik utazás és tartás közben */
export const KIND = {
  g: { v0: 14.7, ve: .0185, up: 1.105, acc: 1.55, full: 23.5, kick: 235, lane: 1.5, see: 9, tuck: 5.5, dw: 1.25, fw: .95, av: 5.5, gap: 3.25, fb: 2.8, ff: 7, fr: 1.1, side: [1.4, -1.4, 2.8, 4.2], rail: 1, row: .9, pack: .3, ln: 2.5, wd: .92, hard: .6, d0: .75 },
  u: { v0: 11.6, ve: .0165, up: 1.095, acc: 1.25, full: 29, kick: 250, lane: 1.62, see: 11, tuck: 7, dw: 1.5, fw: 1.4, av: 8, gap: 5, fb: 5, ff: 9, fr: 1.6, side: [1.7, -1.7, 3.3, 4.8], rail: 1.15, row: 1.62, pack: .5, ln: 4.4, wd: 1.45, hard: 1.1, d0: 1.05, rh: 1 / 8.5, ease: .085, rest: .24 },
};
export const ROLL = 9, BREAK = 2.6, OUT = 3; // az ügetők repülőrajtjának sebessége; egy beugrás hossza; ennyi beugrás után kizárják
// egy induló; r: véletlen
export function runner(f, i, k, m, r = Math.random) { const K = KIND[k], q = { ...f, i, s: FIN - m, d: 1 + (i + .5) * K.lane, v: 0, en: 1, ph: r(), lead: 1, kick: 0, ty: f.st ?? .5, wob: r() * 9, rh: 0, brk: 0, bn: 0, lim: .8 + r() * .222 }; q.vc = K.v0 + f.e * K.ve; q.D = q.d; return q; }
export const delay = (q, k, r = Math.random) => { q.dl = r() * (k === 'u' ? .12 : .22); if (k === 'u') q.v = ROLL; };
// a mezőny a célban: a kizárt ló az utolsó
export const order = L => [...L].sort((a, b) => (a.dq || 0) - (b.dq || 0) || (a.ft ?? 1e9) - (b.ft ?? 1e9) || b.s - a.s);

// szabad sáv keresése: kifelé, ha lehet, különben befelé
function free(q, E) { const K = E.K; for (const d of K.side) { const x = q.d + d; if (x < K.d0 + .05 || x > W - 1) continue; if (!E.R.some(o => o !== q && o.s - q.s > -K.fb && o.s - q.s < K.ff && abs(o.d - x) < K.fr)) return x; } return q.d; }
// ügetőknél: a legbelső szabad oszlop; aki kintről indul, az besorol valaki mögé
function file(q, E) { const K = E.K; for (let j = 0; j < 3; j++) { const x = K.rail + j * K.row; if (x >= q.d - .2) return x; if (!E.R.some(o => o !== q && abs(o.s - q.s) < K.ln + 1 && o.d < q.d - .5 && abs(o.d - x) < K.wd)) return x; } return q.d; }
/* Egy ló egy lépése; ugyanaz a szabály mindenkire. E: { R: a mezőny, K: KIND, m: táv, rt: futamidő, t: óra, pk: a mezőny közepe, top: a legerősebb ereje,
   ctl(q): a játékos parancsa { mode: 1 hajrá, 0 utazó, −1 tart; lat } vagy semmi, ev(q, mi): 'zart' elzárták, 'ugr' vágtába ugrott, 'jo' újra üget, 'ki' kizárták } */
export function step(q, dt, E) {
  if (q.dl > 0) { q.dl -= dt; return; } const K = E.K, left = FIN - q.s, T0 = E.m / q.vc, me = E.ctl?.(q); let mode = 0, lat = 0, front = null, fd = K.see, dr = 0;
  for (const o of E.R) if (o !== q) { const ds = o.s - q.s, dd = abs(o.d - q.d); if (ds > 0 && ds < K.see && dd < K.dw) { const near = 1 - clamp((ds - K.tuck) / 3.5, 0, 1); dr = max(dr, near * (1 - dd / K.dw * .5)); } if (ds > 0 && ds < fd && dd < K.fw) { fd = ds; front = o; } }
  q.dr = dr; if (me) { mode = me.mode; lat = me.lat; }
  else { // ellenfél: stílus szerint oszt be, a végén elengedi
    const kick = K.kick + (1 - q.ty) * 150 + (q.e - E.top) * 1.5; mode = left < kick && q.en > .02 ? 1 : left > E.m - 90 ? (q.ty < .35 ? 1 : 0) : q.ty > .72 && left > E.m * .5 ? -1 : 0; if (q.en < .3 && left > 300) mode = -1; const want = front && front.v < q.v + .25 && fd < K.av && !(K.rh && left > kick + 90 && dr > .3) ? free(q, E) : left < 330 ? q.d : K.rh ? file(q, E) : K.rail + (q.i % 3) * K.row; q.D += clamp(want - q.D, -dt * 2.6, dt * 2.6); lat = clamp((q.D - q.d) * 1.6, -.8, .8); if (q.ty > .5 && dr > .4 && left > kick) mode = min(mode, 0);
    if (K.rh) { if (q.rh > q.lim) q.ez = 1; else if (q.rh < .45) q.ez = 0; if (q.ez) mode = min(mode, 0); } // az ügetőhajtó visszavesz, mielőtt beugrana
  }
  if (K.rh) { if (q.brk > 0) { if ((q.brk -= dt) <= 0) { q.brk = 0; E.ev?.(q, 'jo'); } } else { q.rh = clamp(q.rh + (mode === 1 ? K.rh * (q.rk || 1) : mode ? -K.rest : -K.ease) * dt, 0, 1); if (q.rh >= 1 && !q.ft) { q.brk = BREAK; q.rh = .5; q.ez = 1; q.lim = min(q.lim, .88); if (++q.bn >= OUT) q.dq = 1; E.ev?.(q, q.dq ? 'ki' : 'ugr'); } } if (q.brk) mode = -1; }
  // az ellenfelek a táv közepén együtt tartják a mezőnyt
  const tired = q.en <= 0; let v1 = q.vc * (q.dq ? .5 : q.brk ? .77 : tired ? .925 : [.93, 1, K.up][mode + 1]); if (!me) { v1 *= 1 + sin(E.t * .7 + q.wob) * .006; if (left > 330) v1 += clamp((E.pk - q.s) * .016, -K.pack, K.pack); } const c = at(q.s, q.d, O)[3]; q.v += clamp(v1 - q.v, -dt * 2.6, dt * (q.v < 9 ? 7.5 : K.acc)); q.block = false; if (front && fd < K.gap && q.v > front.v) { q.v = max(front.v - .05, q.v - dt * 9); q.block = true; if (me) E.ev?.(q, 'zart'); }
  const use = (mode === 1 ? 1 / K.full : mode === 0 ? .46 / T0 : -.009) * (mode < 0 ? 1 : 1 - .5 * dr); if (!q.ft) q.en = clamp(q.en - use * dt, 0, 1); q.kick = lerp(q.kick, mode === 1 && !tired ? 1 : 0, min(1, dt * 4)); q.lat = lerp(q.lat || 0, lat, min(1, dt * 6)); const o0 = q.d; q.d = clamp(q.d + q.lat * 2.5 * dt, K.d0, W - .9); for (const o of E.R) if (o !== q && abs(o.s - q.s) < K.ln && abs(o.d - q.d) < K.wd) { q.d = o0 + (q.d < o.d ? -1 : 1) * dt * .5; if (abs(o.d - q.d) < K.hard) q.d += (q.d < o.d ? -1 : 1) * dt * 1.2; } q.d = clamp(q.d, K.d0, W - .9);
  const ds = q.v * dt * (c ? RC / (RI + q.d) : 1); if (!q.ft && q.s + ds >= FIN) q.ft = E.rt + (FIN - q.s) / max(1, q.v); q.s += ds;
}
const O = [];
// az egész mezőny egy lépése
export function tickAll(E, dt) { E.rt += dt; E.pk = E.R.reduce((a, q) => a + q.s, 0) / E.R.length; for (const q of E.R) step(q, dt, E); }
// egy teljes futam kép nélkül; f: indulók { e, st }, m: táv, k: 'g' vagy 'u'
export function runOut(f, m, k = 'g', r = Math.random) { const R = f.map((x, i) => runner(x, i, k, m, r)), E = { R, K: KIND[k], k, m, rt: 0, t: 0, top: max(...f.map(x => x.e)) }; for (const q of R) delay(q, k, r); let n = 0; while (R.some(q => !q.ft) && n++ < 5000) { E.t += .05; tickAll(E, .05); } return order(R); }
