// A ló modellje: valódi testarányok (marmagasság 1,65 m), izomcsoportok, csontok. Kimenet: ../www/js/horse-data.js
import fs from 'fs';
import { createRequire } from 'module';
import { smin, smax, tube, loft, ell, cap, segD, polygonize, grad, compact, ao, b64, sstep, refine } from './sdf.mjs';
const { MeshoptSimplifier: MS } = await import(process.env.MESHOPT || 'meshoptimizer'); await MS.ready;
const FX = .128, HX = .132, FZ = .07; // FZ: a mellső láb helye előrébb, a mellkas alatt
/* ---------- csontok nyugalmi helye: [x, y, z] ---------- */
export const J = {
  hip: [HX, 1.27, -.6], stifle: [.155, .925, -.43], hock: [HX, .572, -.712], hfet: [HX, .232, -.688], hcor: [HX, .085, -.612], htoe: [HX, 0, -.555],
  scap: [.09, 1.5, .33], shoulder: [.15, 1.12, .665], elbow: [FX + .01, .935, .425 + FZ], knee: [FX, .515, .442 + FZ], ffet: [FX, .235, .447 + FZ], fcor: [FX, .088, .525 + FZ], ftoe: [FX, 0, .59 + FZ],
  pelvis: [0, 1.42, -.55], loin: [0, 1.4, -.2], chest: [0, 1.36, .25], n1: [0, 1.4, .53], n2: [0, 1.63, .74], n3: [0, 1.83, .92], poll: [0, 1.965, 1.045], tail: [0, 1.46, -.86],
};
const KS = .82, KN = .89, HW = .83, HAX = [-.70 * KS, .714 * KS], HNO = [.714 * KN, .70 * KN], H0 = [0, 1.985, 1.05], hp = (s, n, x = 0) => [x, H0[1] + HAX[0] * s + HNO[0] * n, H0[2] + HAX[1] * s + HNO[1] * n]; // fej: s a tarkótól az orrig, n felfelé
/* ---------- felszín ---------- */
// törzs: [z, hát, has, közép x, félszélesség, körte]; a hátvonal: mar, nyereghely, ágyék, keresztcsont, farktő
const trunk = loft([[-.765, 1.492, 1.075, 0, .168, 0, .075], [-.7, 1.535, 1.04, 0, .212, -.05], [-.6, 1.579, 1.03, 0, .238, -.08], [-.5, 1.6, 1.025, 0, .25, -.1], [-.4, 1.597, 1.0, 0, .258, -.12], [-.3, 1.583, .962, 0, .272, -.14], [-.2, 1.57, .926, 0, .287, -.18], [-.1, 1.57, .9, 0, .295, -.22], [0, 1.586, .884, 0, .29, -.27], [.1, 1.612, .876, 0, .274, -.34], [.2, 1.632, .877, 0, .252, -.42], [.3, 1.628, .885, 0, .23, -.46], [.4, 1.595, .902, 0, .212, -.44], [.5, 1.53, .928, 0, .198, -.34], [.6, 1.45, .965, 0, .178, -.2], [.66, 1.4, 1.0, 0, .158, -.1, .105]]);
// nyak: a tengely a mar elől a tarkóig fut, s ezen mérve, a felső él a sörény éle, az alsó a torokél
const NU = [.653, .757], NM = [.757, -.653], neck = loft([[-.08, .29, -.27, 0, .16, -.35], [0, .305, -.325, 0, .178, -.42], [.08, .28, -.335, 0, .176, -.46], [.17, .243, -.291, 0, .163, -.48], [.28, .221, -.225, 0, .143, -.48], [.39, .201, -.17, 0, .125, -.46], [.5, .181, -.12, 0, .106, -.42], [.61, .159, -.078, 0, .091, -.36], [.7, .138, -.054, 0, .08, -.28], [.78, .111, -.04, 0, .07, -.14], [.835, .082, -.026, 0, .058, 0]], NU, [1.42, .42], NM);
const H = (s, top, bot, w, pe = 0, cp) => { const n = (top - bot) / 2; return [...hp(s, n), (top + bot) / 2 * KN, w * 1.03, pe, cp]; };
// oldalnézet: [s, homlok/orrvonal, állkapocs vonala, félszélesség, körte]. A mélység a fej hosszának fele az állkapocsnál, negyede a pofánál (valódi lovak fényképéről mérve).
const skull = tube([H(-.06, .05, .06, .05), H(-.02, .068, .092, .063, .05), H(.04, .088, .13, .079, .22), H(.1, .097, .163, .091, .38), H(.16, .095, .187, .097, .46), H(.215, .089, .196, .092, .46), H(.265, .082, .178, .078, .4), H(.315, .075, .147, .063, .26), H(.365, .069, .116, .053, .1), H(.41, .064, .094, .0475, 0), H(.45, .06, .082, .047, -.05), H(.49, .056, .078, .049, -.08), H(.522, .047, .07, .046, -.04), H(.541, .035, .058, .038, 0, .35)], 4);
// lábak: [y, elülső él, hátsó él, közép x, félszélesség]
const LU = [1, 0], LO = [0, 0], LM = [0, 1], fore = loft([[.09, .566, .478, .127, .042], [.13, .541, .463, .127, .034], [.165, .519, .441, .127, .0305], [.205, .5, .408, .127, .034], [.24, .488, .394, .127, .0365], [.275, .477, .393, .127, .032], [.315, .471, .398, .127, .0285], [.38, .472, .397, .127, .0285], [.435, .477, .396, .127, .034], [.475, .49, .397, .127, .0435], [.515, .498, .396, .127, .0465], [.555, .497, .398, .127, .0455], [.595, .492, .4, .127, .042], [.65, .494, .391, .128, .046], [.72, .504, .374, .13, .055], [.8, .515, .355, .133, .066], [.88, .53, .338, .138, .077], [.95, .556, .325, .143, .085], [1.03, .6, .322, .148, .088], [1.12, .65, .33, .15, .08, 0, .06]].map(a => { const q = FZ * (1 - .5 * sstep(.88, 1.15, a[0])); return [a[0], a[1] + q, a[2] + q, ...a.slice(3)]; }), LU, LO, LM);
const hind = loft([[.09, -.566, -.654, .132, .042], [.13, -.59, -.668, .132, .0345], [.17, -.612, -.69, .132, .0315], [.21, -.628, -.722, .132, .0355], [.245, -.638, -.736, .132, .0385], [.285, -.651, -.737, .132, .033], [.33, -.66, -.735, .132, .0295], [.4, -.667, -.742, .132, .0295], [.47, -.668, -.753, .132, .0335], [.52, -.662, -.765, .132, .039], [.56, -.652, -.775, .132, .0435], [.6, -.64, -.784, .132, .0435], [.645, -.62, -.787, .133, .042], [.69, -.588, -.762, .135, .044], [.74, -.543, -.733, .138, .056], [.8, -.48, -.708, .142, .073], [.86, -.418, -.707, .146, .088], [.92, -.366, -.728, .149, .1], [.98, -.334, -.762, .149, .111], [1.05, -.322, -.804, .145, .12], [1.15, -.332, -.846, .136, .128], [1.25, -.37, -.862, .124, .124], [1.34, -.46, -.85, .11, .1, 0, .06]], LU, LO, LM);
const heelT = ell([.132, .652, -.774], [.018, .036, .019]); // sarokgumó
const elbowB = cap([.158, .985, .33 + FZ], [.15, .925, .345 + FZ], .026, .02), carp = ell([.127, .548, .406 + FZ], [.022, .034, .018]), ses = [ell([.127, .24, .406 + FZ], [.03, .032, .017]), ell([.132, .24, -.722], [.031, .032, .017])]; // könyök, borsócsont, csüdízület hátul
const hoofF = (zc, xc) => (x, y, z) => { const t = Math.max(0, Math.min(1, y / .088)), cz = zc + (1 - t) * .036, rz = .0475 + (1 - t) * .024, rx = .046 + (1 - t) * .019, dz = z - cz, q = Math.hypot((x - xc) / rx, dz / (dz > 0 ? rz : rz * .92)), d = (q - 1) * Math.min(rx, rz) * .9; return smax(smax(d, -y, .006), y - .092, .012); };
const hf = hoofF(.526 + FZ, .127), hh = hoofF(-.61, .132);
// izmok és csontos pontok: [forma, simítás]
const mus = [
  [cap([0, 1.6, .34], [0, 1.565, -.02], .042, .012), .08], [cap([0, 1.46, -.7], [0, 1.436, -.835], .052, .032), .09], // mar éle, farktő
  [ell([.112, 1.36, .5], [.055, .24, .07], .78), .08], [ell([.13, 1.34, .375], [.068, .23, .085], .76), .08], // tövis előtti és tövis alatti izom a lapockán
  [ell([.155, 1.135, .625], [.055, .078, .066], .3), .07], // vállcsúcs
  [ell([.15, 1.22, .5], [.06, .13, .1], .7), .09], [ell([.158, 1.16, .455], [.066, .17, .105], .72), .08], [ell([.155, 1.07, .37 + FZ * .85], [.06, .12, .075], .1), .09], // háromfejű karizom
  [ell([.068, 1.11, .672], [.075, .12, .068], .35), .09], [ell([.09, .995, .61], [.075, .09, .085], .6), .1], // szügy
  [cap([.052, 1.79, .925], [.092, 1.5, .725], .034, .042), .08], [cap([.092, 1.5, .725], [.142, 1.2, .625], .042, .045), .1], // fej-kar izom
  [cap([.05, 1.86, .85], [.085, 1.58, .5], .045, .062), .09], // tarkóizom
  [cap([.075, 1.53, .06], [.085, 1.54, -.42], .04, .055), .09], // hosszú hátizom
  [ell([.14, 1.43, -.52], [.118, .13, .225], .12), .08], [ell([.182, 1.455, -.36], [.046, .055, .06]), .12], // farizom, csípőszöglet
  [cap([.2, 1.41, -.375], [.18, 1.07, -.385], .044, .036), .08], // combpólya feszítője
  [ell([.166, 1.2, -.575], [.092, .27, .14], -.16), .06], [cap([.08, 1.42, -.745], [.118, 1.2, -.765], .07, .07), .07], [cap([.118, 1.2, -.765], [.143, .95, -.67], .07, .042), .06], // kétfejű combizom, féliginas izom
  [ell([.166, .985, -.385], [.045, .062, .046]), .06], // térdkalács
  [ell([.168, .83, -.515], [.042, .135, .055], -.72), .05], [ell([.118, .84, -.585], [.045, .13, .065], -.45), .05], // lábszár külső és belső izma
  [cap([.148, .93, .452 + FZ], [.137, .72, .462 + FZ], .058, .034), .04], [cap([.15, .92, .39 + FZ], [.132, .7, .405 + FZ], .046, .022), .035], // alkar feszítői, hajlítói
].map(([f, k]) => [f, k, f.c, f.R]);
const crest = tube([[0, 1.6, .34, .05, .028, 0], [0, 1.69, .5, .045, .026, 0], [0, 1.8, .66, .04, .024, 0], [0, 1.915, .8, .035, .022, 0], [0, 1.985, .905, .028, .02, 0], [0, 2.015, .975, .018, .016, 0]], 3);
const ES = .165, EN = .046; // a szem helye a fejen
const jowl = ell(hp(.178, -.074), [.079, .104, .1], .1), brow = ell(hp(ES - .008, EN + .012, .068), [.027, .022, .038], .78), eyeS = ell(hp(ES, EN, .086), [.021, .022, .028], .78), cheek = cap(hp(.215, .01, .078), hp(.35, .004, .052), .012, .006), nasal = cap(hp(.24, .058, .03), hp(.44, .044, .026), .022, .018);
const nost = ell(hp(.49, .016, .043), [.024, .034, .026], .5), nosR = ell(hp(.501, .015, .06), [.0145, .03, .0155], .3), chin = ell(hp(.472, -.076), [.029, .029, .021], .78), lipU = ell(hp(.516, -.017), [.04, .034, .034], .78);
const headSN = (y, z) => { const a = y - H0[1], b = z - H0[2]; return [(a * HAX[0] + b * HAX[1]) / (HAX[0] ** 2 + HAX[1] ** 2), (a * HNO[0] + b * HNO[1]) / (HNO[0] ** 2 + HNO[1] ** 2)]; }, sg2 = (p, a, b) => segD([p[0] * KS, p[1] * KN, 0], [a[0] * KS, a[1] * KN, 0], [b[0] * KS, b[1] * KN, 0]);
const groove = (p, amp, a, b, r) => { const d = segD(p, a, b); return amp * Math.exp(-(d * d) / (r * r)); };
// árkok az izmok között és az inak mentén: [mélység, a, b, sugár]
const lines = [
  [.006, [.2, 1.38, .21], [.215, 1.04, .335], .05], // a háromfejű mögött
  [.0035, [.17, 1.5, .34], [.2, 1.24, .53], .022], // lapockatövis
  [.011, [.052, 1.7, .925], [.1, 1.32, .74], .026], // torkolati árok
  [.01, [0, 1.24, .775], [0, 1.02, .67], .026], // szügy közepe
  [.009, [.2, 1.27, -.71], [.185, 1.0, -.64], .028], // „szegényvonal”
  [.003, [.23, 1.33, -.47], [.2, 1.08, -.43], .035],
  [.011, [.27, 1.42, -.25], [.27, 1.25, -.27], .06], // horpasz
  [.005, [0, 1.6, -.3], [0, 1.57, -.7], .03], // gerincárok
  [.0095, [.18, .755, -.672], [.172, .69, -.72], .026], [.008, [.094, .755, -.672], [.095, .69, -.72], .024], // Achilles-ín előtt, kívül és belül
  [.03, [0, 1.36, -.87], [0, 1.02, -.8], .035], // a két comb között
];
const gLeg = (x, y, z) => { let g = 0; if (y > .6) return 0; const xx = Math.abs(x - .13); const f = z > 0, e = f ? sstep(.265, .3, y) * sstep(.46, .42, y) : sstep(.265, .3, y) * sstep(.5, .45, y); if (e > 0) { const zc = f ? .4245 + FZ : -.7135; g = .0052 * e * sstep(.008, .02, xx) * Math.exp(-(((z - zc) / .0085) ** 2)); } return g; }; // a hajlító inak elválnak a lábtőcsonttól
const bodyF = (X, y, z) => {
  const x = Math.abs(X); let d = trunk(x, y, z); if (y > 1 && z > .05) d = smin(d, neck(x, y, z), .1);
  if (y > 1.4) d = smin(d, crest(x, y, z), .05); if (y < 1.6) { const kk = .018 + .062 * sstep(.8, 1.05, y); let l = 9;
    if (z > .0) { l = fore(x, y, z); l = smin(l, elbowB(x, y, z), .03); l = smin(l, carp(x, y, z), .028); l = smin(l, ses[0](x, y, z), .03); if (y < .16) l = smin(l, hf(x, y, z), .008); }
    if (z < -.05) { let h = hind(x, y, z); h = smin(h, heelT(x, y, z), .025); h = smin(h, ses[1](x, y, z), .03); if (y < .16) h = smin(h, hh(x, y, z), .008); l = Math.min(l, h); }
    d = smin(d, l, kk); }
  for (const [m, k, c, R] of mus) if (Math.hypot(x - c[0], y - c[1], z - c[2]) - R < (d + k) * 1.6 + .01) d = smin(d, m(x, y, z), k);
  if (d < .12) { if (y > .56) { const p = [x, y, z]; for (const [a, u, v, r] of lines) d += groove(p, a, u, v, r); } if (y < .6) d += gLeg(x, y, z); }
  return d;
};
const headF = (X, y, z) => { const x = Math.abs(X) / HW; let d = skull(x, y, z); d = smin(d, jowl(x, y, z), .06); d = smin(d, brow(x, y, z), .035); d = smin(d, cheek(x, y, z), .025); d = smin(d, nasal(x, y, z), .035); d = smin(d, chin(x, y, z), .024); d = smin(d, lipU(x, y, z), .03); d = smin(d, nost(x, y, z), .025); d = smax(d, -nosR(x, y, z), .012); d = smin(d, eyeS(x, y, z), .012); const p = [x, y, z]; const [s, n] = headSN(y, z); // rajzolt vonalak az oldalnézet síkjában: száj, rágóizom kerek széle, arcél
  if (s > .3) { const q = sg2([s, n], [.56, -.043], [.44, -.055]); d += .0036 * Math.exp(-(q * q) / 7e-5) * sstep(.0, .012, x); }
  if (x > .03) { const r = Math.hypot((s - .175) * KS, (n + .078) * KN * .95), e = sstep(.116, .08, r); d -= .0062 * e * sstep(.03, .06, x); const v = sg2([s, n], [.225, .004], [.36, -.002]); d -= .003 * Math.exp(-(v * v) / 3e-4) * sstep(.2, .25, s) * sstep(.39, .33, s); }
  d -= groove(p, .003, hp(ES - .035, EN + .04, .066), hp(ES + .04, EN + .026, .08), .011); return d; };
const F = (x, y, z) => { const b = y > 1.5 || z > .8 ? 1 : 0, d = bodyF(x, y, z); return b ? smin(d, headF(x, y, z), .04) : d; };
if (process.env.PREVIEW) { const r = polygonize(F, [-.24, 1.2, .3], [.24, 2.16, 1.6], .0085), N = []; for (let i = 0; i < r.pos.length; i += 3) N.push(...grad(F, r.pos[i], r.pos[i + 1], r.pos[i + 2], .004)); fs.writeFileSync(process.env.PREVIEW, JSON.stringify({ p: [...r.pos].map(v => +v.toFixed(4)), n: N.map(v => +v.toFixed(3)), i: [...r.idx], H0, HAX, HNO, ES, EN })); process.exit(0); }

/* ---------- súlyok ---------- */
const seg = { // csont: [a, b, sugár]
  pelvis: [[0, 1.33, -.88], [0, 1.33, -.45], .2], loin: [[0, 1.32, -.35], [0, 1.32, .0], .2], chest: [[0, 1.3, .1], [0, 1.27, .55], .2],
  n1: [[0, 1.45, .56], [0, 1.6, .7], .12], n2: [[0, 1.65, .755], [0, 1.8, .885], .1], n3: [[0, 1.85, .93], [0, 1.94, 1.01], .08], head: [hp(.02, 0), hp(.56, 0), .07],
};
const side = (p, a, b) => segD(p, a, b);
function weights(X, y, z) {
  const s = X >= 0 ? 0 : 1, x = Math.abs(X), p = [x, y, z], W = {}, add = (n, w) => { if (w > .002) W[n] = (W[n] || 0) + w; };
  // láb vagy törzs?
  const dF = fore(x, y, z), dH = hind(x, y, z), legF = z > 0 ? sstep(1.16, .9, y + Math.abs(z - .44 - FZ) * .25) * Math.max(sstep(.02, .1, x), sstep(.85, .65, y)) * (y < .4 ? 1 : sstep(.12, .0, dF)) : 0, legH = z < -.1 ? sstep(1.2, .9, y - (z + .6) * .1) * Math.max(sstep(.015, .09, x), sstep(.85, .65, y)) * (y < .4 ? 1 : sstep(.14, .02, dH)) : 0;
  const chain = (nm, pts, sg, w) => { const d = nm.map((_, i) => segD(p, pts[i], pts[i + 1])), mn = Math.min(...d), e = d.map((v, i) => Math.exp(-(v - mn) / sg[i])), t = e.reduce((a, b) => a + b, 0); nm.forEach((n, i) => add(n + s, w * e[i] / t)); };
  if (legF > 0) { const q = J; chain(['hum', 'fore', 'can', 'pas', 'hoof'], [[.14, 1.1, .5 + FZ * .7], q.elbow, q.knee, q.ffet, q.fcor, [FX, -.05, .6 + FZ]], [.03, .018, .012, .01, .006], legF); }
  if (legH > 0) chain(['fem', 'tib', 'hcan', 'hpas', 'hhoof'], [J.hip, J.stifle, J.hock, J.hfet, J.hcor, [HX, -.05, -.54]], [.05, .022, .012, .01, .006], legH);
  const T = 1 - Math.max(legF, legH); if (T > .002) {
    // lapocka bőre a vállon
    const sc = z > 0 ? .66 * sstep(.05, .17, x) * sstep(.27, .06, segD(p, [.13, 1.45, .34], [.15, 1.14, .57])) : 0, hu = z > 0 ? .55 * sstep(.05, .16, x) * sstep(.21, .04, segD(p, [.15, 1.1, .6], [.14, 1.0, .45 + FZ])) : 0, fe = z < -.1 ? .72 * sstep(.04, .13, x) * sstep(.3, .1, segD(p, [.14, 1.2, -.6], J.stifle)) : 0;
    const top = Math.min(.92, sc + hu + fe); add('scap' + s, T * sc); add('hum' + s, T * hu); add('fem' + s, T * fe); const R = T * (1 - Math.min(1, sc + hu + fe)); const k = Object.keys(seg), d = k.map(n => segD(p, seg[n][0], seg[n][1]) / 1), mn = Math.min(...d), sg = n => n === 'head' ? .02 : n === 'n1' ? .075 : n[0] === 'n' ? .05 : .07, e = d.map((v, i) => Math.exp(-(v - mn) / sg(k[i]))), t = e.reduce((a, b) => a + b, 0); k.forEach((n, i) => add(n, Math.max(0, R) * e[i] / t)); }
  const o = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 4), t = o.reduce((a, b) => a + b[1], 0); return o.map(([n, w]) => [n, w / t]);
}
export const BONES = ['root', 'pelvis', 'loin', 'chest', 'n1', 'n2', 'n3', 'head', 'ear0', 'ear1', 't1', 't2', 't3', 't4', ...[0, 1].flatMap(s => ['scap', 'hum', 'fore', 'can', 'pas', 'hoof', 'fem', 'tib', 'hcan', 'hpas', 'hhoof'].map(n => n + s))];
const bi = Object.fromEntries(BONES.map((n, i) => [n, i]));

/* ---------- háló ---------- */
console.time('háló'); const FAST = process.env.GYORS, OUT = process.env.KI || new URL('../www/js/horse-data.js', import.meta.url), raw = polygonize(F, [-.42, -.03, -1.0], [.42, 2.12, 1.45], +process.env.H || (FAST ? .0125 : .0085), 1); console.timeEnd('háló'); console.log('nyers', raw.pos.length / 3, raw.idx.length / 3);
for (let i = 0; i < raw.pos.length; i += 3) for (let k = 0; k < 2; k++) { const x = raw.pos[i], y = raw.pos[i + 1], z = raw.pos[i + 2], d = F(x, y, z), g = grad(F, x, y, z); raw.pos[i] -= g[0] * d * .8; raw.pos[i + 1] -= g[1] * d * .8; raw.pos[i + 2] -= g[2] * d * .8; }
// enyhe simítás (Taubin): a törzsön erősebb, a fejen és a lábvégeken alig
{ const n = raw.pos.length / 3, nb = Array.from({ length: n }, () => new Set()); for (let i = 0; i < raw.idx.length; i += 3) { const [a, b, c] = [raw.idx[i], raw.idx[i + 1], raw.idx[i + 2]]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); } for (let it = 0; it < (FAST ? 6 : 12); it++) { const o = raw.pos.slice(), l = it % 2 ? -.52 : .5; for (let i = 0; i < n; i++) { const y = o[i * 3 + 1], z = o[i * 3 + 2], w = l * sstep(.45, .75, y) * (1 - .93 * sstep(.08, -.02, bodyF(o[i * 3], y, z) - headF(o[i * 3], y, z)) * (z > 1.0 ? 1 : 0)) + l * .06; let sx = 0, sy = 0, sz = 0; for (const q of nb[i]) { sx += o[q * 3]; sy += o[q * 3 + 1]; sz += o[q * 3 + 2]; } const k = nb[i].size; raw.pos[i * 3] += (sx / k - o[i * 3]) * w; raw.pos[i * 3 + 1] += (sy / k - y) * w; raw.pos[i * 3 + 2] += (sz / k - z) * w; } } }
// normálisok a simított hálóból
const rn = new Float32Array(raw.pos.length); { for (let i = 0; i < raw.idx.length; i += 3) { const [a, b, c] = [raw.idx[i] * 3, raw.idx[i + 1] * 3, raw.idx[i + 2] * 3], P = raw.pos, u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [a, b, c]) for (let k = 0; k < 3; k++) rn[q + k] += n[k]; } for (let i = 0; i < rn.length; i += 3) { const l = Math.hypot(rn[i], rn[i + 1], rn[i + 2]) || 1; rn[i] /= l; rn[i + 1] /= l; rn[i + 2] /= l; } }
const RN = new Map(); for (let i = 0; i < rn.length; i += 3) RN.set(raw.pos[i] + ',' + raw.pos[i + 1] + ',' + raw.pos[i + 2], i);
if (0) for (let i = 0; i < rn.length; i += 3) rn.set(grad(F, raw.pos[i], raw.pos[i + 1], raw.pos[i + 2]), i);
// a fej és a lábvégek részletesebbek maradnak
function lod(tris, err) {
  const w = raw.pos.slice(); for (let i = 0; i < w.length; i += 3) { const y = w[i + 1], k = 1 + .9 * sstep(.8, .6, y); if (k > 1) { const x0 = w[i] > 0 ? .13 : -.13, z0 = w[i + 2] > 0 ? .445 + FZ : -.68; w[i] = x0 + (w[i] - x0) * k; w[i + 2] = z0 + (w[i + 2] - z0) * k; } else if (y > 1.55) { const q = 1 + .45 * sstep(.96, 1.08, w[i + 2]); w[i] *= q; w[i + 1] = 1.8 + (y - 1.8) * q; w[i + 2] = 1.2 + (w[i + 2] - 1.2) * q; } } const [q] = MS.simplifyWithAttributes(raw.idx, w, 3, rn, 3, [.055, .055, .055], null, tris * 3, err, []); const c = compact(raw.pos, q), n = c.pos.length / 3, N = new Float32Array(n * 3), P = [...c.pos], I = [...c.idx], nn = [], si = [], sw = [], part = [];
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; { const q = RN.get(x + ',' + y + ',' + z); nn.push(rn[q], rn[q + 1], rn[q + 2]); } const W = weights(x, y, z); for (let k = 0; k < 4; k++) { si.push(W[k] ? bi[W[k][0]] : 0); sw.push(W[k] ? W[k][1] : 0); } part.push(0); }
  const A = [...ao(F, P, nn, FAST ? 14 : 56, .5)];
  // fül: kagyló alakú, két réteg; szem: fényes gömb
  const addG = (pos, nor, ix, bone, pt, a = 1) => { const o = P.length / 3; P.push(...pos); nn.push(...nor); for (let i = 0; i < pos.length / 3; i++) { si.push(bone, 0, 0, 0); sw.push(1, 0, 0, 0); part.push(pt); A.push(a); } I.push(...ix.map(v => v + o)); };
  const hi = tris > 5000, m = hi ? 9 : 5, L = hi ? 8 : 5;
  let ex = .12; while (F(...hp(ES, EN, ex)) > 0) ex -= .001;
  for (const s of [0, 1]) { const sg = s ? -1 : 1, base = hp(-.012, .062, sg * .042), ax = (t, a, off) => { // t: hossz 0..1, a: körív
      const w = .031 * Math.sin(Math.PI * Math.min(1, .16 + t * .84) ** .8) ** .8 * (1 - t * .15) + .001, op = Math.PI * (.62 + .2 * (1 - t)), an = -op + 2 * op * a, lx = Math.sin(an) * w * (off ? .8 : 1), lz = -Math.cos(an) * w * (off ? .55 : .85) + .012 * t * t + (off ? .003 : 0), ly = t * .158 - .012; const c = Math.cos(sg * .22), q = Math.sin(sg * .22), x = lx * c + ly * q, yy = -lx * q + ly * c; return [base[0] + x, base[1] + yy * .985 + lz * -.12, base[2] + lz + yy * .1]; };
    for (const off of [0, 1]) { const pos = [], ix = []; for (let i = 0; i <= L; i++) for (let j = 0; j <= m; j++) pos.push(...ax(i / L, j / m, off)); for (let i = 0; i < L; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + 1, c = a + m + 1, d = c + 1; const tri = [a, c, b, b, c, d]; off ? ix.push(tri[0], tri[2], tri[1], tri[3], tri[5], tri[4]) : ix.push(...tri); }
      const nor = new Float32Array(pos.length); for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]].map(v => pos.slice(v * 3, v * 3 + 3)), u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [ix[i], ix[i + 1], ix[i + 2]]) for (let k = 0; k < 3; k++) nor[q * 3 + k] += n[k]; } for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
      addG(pos, [...nor], ix, bi['ear' + s], off ? 2 : 0, off ? .55 : 1); }
    { const c = hp(ES, EN, sg * (ex - .011)), r = .025, pos = [], nor = [], ix = [], U = hi ? 10 : 6, Vv = hi ? 7 : 4; for (let i = 0; i <= Vv; i++) for (let j = 0; j <= U; j++) { const th = i / Vv * Math.PI * .5, ph = j / U * Math.PI * 2, n = [Math.cos(th) * sg, Math.sin(th) * Math.sin(ph), Math.sin(th) * Math.cos(ph)]; pos.push(c[0] + n[0] * r * .98, c[1] + n[1] * r, c[2] + n[2] * r * 1.12); nor.push(...n); } for (let i = 0; i < Vv; i++) for (let j = 0; j < U; j++) { const a = i * (U + 1) + j, b = a + 1, q = a + U + 1, d = q + 1; sg > 0 ? ix.push(a, q, b, b, q, d) : ix.push(a, b, q, b, d, q); } addG(pos, nor, ix, bi.head, 1);
      // felső és alsó szemhéj
      for (const [f0, f1, t0] of [[.12, 3.02, .55], [3.5, 5.92, .86]]) { const P2 = [], N2 = [], X2 = [], mm = hi ? 9 : 5, nn2 = 3; for (let i = 0; i <= nn2; i++) for (let j = 0; j <= mm; j++) { const u = j / mm, ph = f0 + (f1 - f0) * u, th = t0 + (1.62 - t0) * i / nn2 + (1 - Math.sin(u * Math.PI)) * .5 * (1 - i / nn2), v = [Math.cos(th) * sg, Math.sin(th) * Math.sin(ph), Math.sin(th) * Math.cos(ph)], e = 1.035 + .07 * Math.sin(i / nn2 * Math.PI); const q = hp(0, 0), a = .5, cy = v[1] * Math.cos(a) - v[2] * Math.sin(a), cz = v[1] * Math.sin(a) + v[2] * Math.cos(a); P2.push(c[0] + v[0] * r * e, c[1] + cy * r * e, c[2] + cz * r * e * 1.12); N2.push(v[0], cy, cz); } for (let i = 0; i < nn2; i++) for (let j = 0; j < mm; j++) { const a = i * (mm + 1) + j, b = a + 1, q = a + mm + 1, d = q + 1; sg > 0 ? X2.push(a, q, b, b, q, d) : X2.push(a, b, q, b, d, q); } addG(P2, N2, X2, bi.head, 0, .8); } }
  }
  const cnt = P.length / 3, p16 = new Int16Array(cnt * 3), n8 = new Int8Array(cnt * 3), w8 = new Uint8Array(cnt * 4); for (let i = 0; i < cnt * 3; i++) { p16[i] = Math.round(P[i] * 14000); n8[i] = Math.round(nn[i] * 127); } for (let i = 0; i < cnt; i++) { let t = 0, mx = 0; for (let k = 0; k < 4; k++) { w8[i * 4 + k] = Math.round(sw[i * 4 + k] * 255); t += w8[i * 4 + k]; } w8[i * 4] += 255 - t; }
  console.log('lod', cnt, 'csúcs', I.length / 3, 'háromszög'); return { p: b64(p16), n: b64(n8), b: b64(new Uint8Array(si)), w: b64(w8), a: b64(new Uint8Array(A.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)))), k: b64(new Uint8Array(part)), i: b64(new Uint16Array(I)), P, nn, si, sw, I };
}
// LODC: gyorsítótár-fájl, ha csak a szerszámon vagy a sörényen változik valami
const LC = process.env.LODC, [L0, L1] = LC && fs.existsSync(LC) ? JSON.parse(fs.readFileSync(LC, 'utf8')) : [lod(+process.env.T0 || 15500, .02), lod(+process.env.T1 || 3200, .06)]; if (LC && !fs.existsSync(LC)) fs.writeFileSync(LC, JSON.stringify([L0, L1]));
if (FAST) { const o = (await import('../www/js/horse-data.js')).default; o.lod = [L0, L1].map(({ p, n, b, w, a, k, i }) => ({ p, n, b, w, a, k, i })); o.J = J; fs.writeFileSync(OUT, 'export default ' + JSON.stringify(o) + ';\n'); process.exit(0); } // gyors próba: csak a test készül el, a sörény és a zabla helye a régi
/* ---------- a zabla helye és az ülés magassága; a felszerelést a www/js/szerszam.js készíti a kész hálóhoz ---------- */
const shell = (dir, c, ang, max) => { const at = t => F(c[0] + dir[0] * t, c[1] + dir[1] * t, c[2] + dir[2] * t); let t = max, o = max; while (t > 0) { const d = at(t); if (d < 0) { let a = t, b = o; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; at(m) < 0 ? a = m : b = m; } return a; } o = t; t -= Math.max(.003, d * .5); } return 0; };
const q3 = g => ({ p: b64(new Int16Array(g.pos.map(v => Math.round(v * 14000)))), n: b64(new Int8Array(g.nor.map(v => Math.round(v * 127)))), i: b64(new Uint16Array(g.ix)) });
const surf = (s, a) => { const c = hp(s, -.02), d = [Math.sin(a), .714 * Math.cos(a), .7 * Math.cos(a)], r = shell(d, c, a, .3); return c.map((v, k) => v + d[k] * (r + .008)); };
const bits = [1, -1].map(s => surf(.448, s * 2.2));
/* ---------- sörény, üstök, fonatok ---------- */
const crestP = refine([[1.625, .36], [1.74, .5], [1.86, .655], [1.965, .795], [2.03, .905], [2.045, .985]], 8), hair = { pos: [], nor: [], uv: [], ix: [], si: [], sw: [] }, sk4 = (o, x, y, z) => { const W = weights(x, y, z); for (let k = 0; k < 4; k++) { o.si.push(W[k] ? bi[W[k][0]] : 0); o.sw.push(W[k] ? Math.round(W[k][1] * 255) : 0); } };
const neckC = t => { const a = refine([[1.43, .52], [1.56, .665], [1.68, .785], [1.79, .885], [1.885, .965], [1.95, 1.02]], 8), i = Math.min(a.length - 1.001, t * (a.length - 1)), k = Math.floor(i); return a[k].map((v, q) => v + (a[k + 1][q] - v) * (i - k)); };
const orient = o => { for (let i = 0; i < o.ix.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => o.pos.slice(o.ix[i + k] * 3, o.ix[i + k] * 3 + 3)), u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; let d = 0; for (let k = 0; k < 9; k++) d += n[k % 3] * o.nor[o.ix[i + (k / 3 | 0)] * 3 + k % 3]; if (d < 0) [o.ix[i + 1], o.ix[i + 2]] = [o.ix[i + 2], o.ix[i + 1]]; } }; // minden háromszög kifelé nézzen, különben hátulról kap fényt
let sr = 5; const rnd = () => (sr = sr * 16807 % 2147483647) / 2147483647;
function tuft(pts, w0, w1, uo, ref) { // ref: a tincs szélességének iránya (a sörénynél a nyak éle)
  const o = hair.pos.length / 3; pts.forEach((p, i) => { const t = i / (pts.length - 1), w = (w0 + (w1 - w0) * t) * (1 - .35 * t * t), a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = b.map((v, k) => v - a[k]), g = grad(F, ...p, .02), dl = Math.hypot(...d) || 1, rd = ref ? (ref[0] * d[0] + ref[1] * d[1] + ref[2] * d[2]) / dl / dl : 0, c = ref ? ref.map((v, k) => v - d[k] * rd) : [d[1] * g[2] - d[2] * g[1], d[2] * g[0] - d[0] * g[2], d[0] * g[1] - d[1] * g[0]], l = Math.hypot(...c) || 1; for (const s of [-1, 1]) { const q = p.map((v, k) => v + c[k] / l * w * s); hair.pos.push(...q); hair.nor.push(...g); hair.uv.push(uo + s * .5, t); sk4(hair, ...p); } if (i) { const q = o + (i - 1) * 2; hair.ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }); }
for (const [n, off, side, wd] of [[34, .010, 0, .031], [40, .017, .5, .025], [34, .025, .25, .021], [18, .034, .6, .016]]) for (let i = 0; i < n; i++) { const t = Math.max(.002, Math.min(.992, (i + side) / n + (rnd() - .5) * .014)), ci = t * (crestP.length - 1), k = Math.min(crestP.length - 2, Math.floor(ci)), cy = crestP[k][0] + (crestP[k + 1][0] - crestP[k][0]) * (ci - k), cz = crestP[k][1] + (crestP[k + 1][1] - crestP[k][1]) * (ci - k), pts = [], lean = .3 + rnd() * .55, endW = 1 - sstep(0, .15, t), endP = sstep(.88, 1, t), long = (n === 18 ? .8 : 1) * (.84 + rnd() * .27) * (1 - .5 * endW) * (1 - .3 * endP), wv = rnd() * 6; for (let j = 0; j <= 9; j++) { const u = j / 9, [ny, nz] = neckC(t), dy = cy - ny, dz = cz - nz, L0 = Math.hypot(dy, dz), an = -.2 + u * 2.6 * long, fall = u * u * .17 * (1 - t * .3), dir = [-Math.sin(an), dy / L0 * Math.cos(an), dz / L0 * Math.cos(an)], c = [0, ny - fall * .5, nz - fall * lean * .4], r = shell(dir, c, an, .45), p = c.map((v, q) => v + dir[q] * (r - .03 * Math.max(0, 1 - u * 10) + .0135 + off * .8 * sstep(.15, .7, u) + .010 * Math.sin(u * 4.5 + wv) * u)); p[1] -= fall * .7; p[2] += .012 * Math.sin(u * 5 + wv) * u + u * u * (.05 * endP - .075 * endW); pts.push(p); } tuft(pts, wd * .95, wd * 1.05, Math.floor(rnd() * 90), [0, crestP[k + 1][0] - crestP[k][0], crestP[k + 1][1] - crestP[k][1]]); }
// a sörény töve: folytonos sáv a nyak élén, hogy a tincsek kezdete ne lépcsőzzön
{ const n = 72, m = 5, o = hair.pos.length / 3; for (let i = 0; i <= n; i++) { const t = .004 + i / n * .986, ci = t * (crestP.length - 1), k = Math.min(crestP.length - 2, Math.floor(ci)), cy = crestP[k][0] + (crestP[k + 1][0] - crestP[k][0]) * (ci - k), cz = crestP[k][1] + (crestP[k + 1][1] - crestP[k][1]) * (ci - k), [ny, nz] = neckC(t), dy = cy - ny, dz = cz - nz, L0 = Math.hypot(dy, dz); for (let j = 0; j <= m; j++) { const an = -.32 + j / m * .78, e = Math.min(1, (1 - Math.abs(j / m * 2 - 1)) * 2.6) * Math.min(1, Math.min(t, 1 - t) * 16), dir = [-Math.sin(an), dy / L0 * Math.cos(an), dz / L0 * Math.cos(an)], c = [0, ny, nz], r = shell(dir, c, an, .45), p = c.map((v, q) => v + dir[q] * (r - .007 + e * .016)), g = grad(F, ...p, .02); hair.pos.push(...p); hair.nor.push(...g); hair.uv.push(t * 34, .02 + j / m * .1); sk4(hair, ...p); if (i && j) { const q = o + i * (m + 1) + j, w = q - m - 1; hair.ix.push(w - 1, w, q - 1, w, q, q - 1); } } } }
orient(hair); const maneN = hair.ix.length; // üstök
for (let i = 0; i < 13; i++) { const x0 = (i - 6) * .009, pts = [], len = .29 - Math.abs(i - 6) * .009 + rnd() * .03; for (let j = 0; j <= 7; j++) { const u = j / 7, s = -.05 + u * len, a = x0 * 9 * (.55 + u * .7) + Math.sin(i * 2.3) * .16 * u, c = hp(s, -.02), d = [Math.sin(a), .714 * Math.cos(a), .7 * Math.cos(a)], r = shell(d, c, a, .3); pts.push(c.map((v, k) => v + d[k] * (r + .006 + .006 * Math.sin(u * 3.1) + (i % 3) * .003))); } tuft(pts, .017, .015, Math.floor(rnd() * 90)); }
const braid = { pos: [], nor: [], ix: [], si: [], sw: [] }; for (let i = 0; i < 15; i++) { const t = .05 + i / 15 * .93, ci = t * (crestP.length - 1), k = Math.min(crestP.length - 2, Math.floor(ci)), c = [-.012, crestP[k][0] + .004, crestP[k][1]], o = braid.pos.length / 3; for (let a = 0; a <= 5; a++) for (let b = 0; b <= 7; b++) { const th = a / 5 * Math.PI, ph = b / 7 * Math.PI * 2, n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; braid.pos.push(c[0] + n[0] * .021, c[1] + n[1] * .024, c[2] + n[2] * .025); braid.nor.push(...n); sk4(braid, ...c); } for (let a = 0; a < 5; a++) for (let b = 0; b < 7; b++) { const q = o + a * 8 + b; braid.ix.push(q, q + 1, q + 8, q + 1, q + 9, q + 8); } }
orient(hair); orient(braid);
const qs = g => ({ ...q3(g), b: b64(new Uint8Array(g.si)), w: b64(new Uint8Array(g.sw)) });
const seatY = shell([0, 1, 0], [0, 1.24, -.05], 0, .7) + 1.24;
const out = { bones: BONES, J, head: { H0, HAX, HNO, ES, EN, HW }, seat: seatY, bits, lod: [L0, L1].map(({ p, n, b, w, a, k, i }) => ({ p, n, b, w, a, k, i })), mane: { ...qs(hair), uv: b64(new Int16Array(hair.uv.map(v => Math.round(v * 2000)))), mn: maneN }, braid: qs(braid) };
fs.writeFileSync(OUT, '// Készítette: tools/gen-horse.mjs. Kézzel ne szerkeszd.\nexport default ' + JSON.stringify(out) + ';\n'); console.log('nyereg', seatY.toFixed(3), 'méret', (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB');
