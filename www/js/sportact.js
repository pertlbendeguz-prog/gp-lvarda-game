// Az új versenyszámok elindítása és az eredmény kiírása. A szabályok a sport.js-ben, a pályák a saját moduljukban vannak.
import * as D from './data.js';
import * as M from './sim.js';
import { sfx } from './audio.js';
import { G, modal, esc, btn, $, st5 } from './ui.js';
import { ladaLine } from './kartyaui.js';
import { Ugyes } from './ugyespalya.js';
import { Ijasz } from './ijaszpalya.js';
import { Polo } from './polopalya.js';
import { Tav } from './tavlov.js';
import { Szan } from './szanut.js';
const d1 = v => v.toFixed(1).replace('.', ',');

export function SPORTACT(c) {
  const { H, no, save, back, table, sec } = c, show$ = () => $('#show');
  // egy eredmény kiírva; hosszabb alakja a táblázatba kerül
  const val = (k, q) => q.out ? q.x ? 'kizárták' : 'feladta' : k === 'ugyes' ? d1(M.ugyT(q)) + ' mp' : k === 'ijasz' ? q.p + ' pont' : k === 'tav' ? sec(q.t) : `${q.f} hiba`, more = (k, q) => q.out ? '' : k === 'ugyes' ? q.f ? q.f + ' hiba' : 'hibátlan' : k === 'tav' ? 'a ló állapota ' + q.c + '%' : k === 'ejjel' ? q.f2 != null ? 'összevetés: ' + (q.f2 > 90 ? 'feladta' : q.f2 + ' hiba, ' + d1(q.t2) + ' mp') : d1(q.t) + ' mp' : '';
  const best = (S, k, q) => { const v = k === 'ugyes' ? M.ugyT(q) : k === 'tav' ? q.t : k === 'ijasz' ? -q.p : q.f * 100 + q.t, B = S.sp[k]; if (q.out || B.bv != null && v >= B.bv) return false; B.bv = v; B.best = val(k, q) + (k === 'ejjel' ? ', ' + d1(q.t) + ' mp' : ''); return true; };
  // verseny vége: helyezés, díj, láda, táblázat
  const over = (k, hs, r, field, q, sim) => {
    const S = G.S, n = M.spN(S, k), me = { me: 1, h: hs[0].n, r: r ? r.n : 'Te', ...q }, rec = best(S, k, q), { all, pl } = M.spRank(k, field, me), R = M.spFinish(S, k, hs, r, q.out ? Math.max(pl, 5) : pl, q.out ? '' : val(k, q)); sfx(R.pl < 4 ? 'win' : 'ok'); save(true);
    modal(`<h2>${q.out ? q.x || 'Feladtad' : R.pl === 1 ? 'Győzelem!' : R.pl + '. hely'}</h2><p>${n}${q.out ? '' : `, <b>${val(k, q)}</b>`}</p>${rec ? '<p class="sml good"><b>Új tanyacsúcs!</b></p>' : ''}${R.prize ? `<p class="good"><b>+${M.ft(R.prize)}</b></p>` : ''}${R.up ? `<div class="note" style="margin-top:10px;background:var(--sun)"><b>Feljutottál!</b> Innentől: ${R.up}.</div>` : ''}${ladaLine(R.chest)}${table(all.map(x => [x.h, x.r, val(k, x) + (more(k, x) ? `<br><span class="sml">${more(k, x)}</span>` : ''), x.me]))}${R.gain > .05 ? `<p class="sml mut" style="margin-top:8px">${D.SPORT[k].n}: a tudása ${d1(R.gain)} ponttal nőtt.</p>` : ''}${sim ? `<div class="btns">${btn('newbig|sport', 'Rendben', 'big')}</div>` : back()}`);
  };
  // gyakorlás vége
  const prac = (k, h, q, good) => { const S = G.S, rec = best(S, k, q), g = M.spPracDone(S, h, k, q.out ? .2 : good); sfx('ok'); save(true); modal(`<h2>${q.out ? 'Majd legközelebb' : rec ? 'Új tanyacsúcs!' : 'Jó munka volt'}</h2>${q.out ? '' : `<p class="bigt">${val(k, q)}</p>${more(k, q) ? `<p class="sml mut">${more(k, q)}</p>` : ''}`}<p><b>${esc(h.n)}</b> tudása <b class="good">+${d1(g)}</b>, most ${Math.floor(M.spV(h, k))}.</p>${g < .15 ? '<p class="sml mut">Ebben már elérte a plafonját.</p>' : ''}${back()}`); };
  const P = {
    ugyes: { field: S => M.ugyField(S, M.SPPAR.ugyes), good: q => M.clamp(1.5 - M.ugyT(q) / M.SPPAR.ugyes, 0, 1), cls: Ugyes },
    ijasz: { field: S => M.ijaszField(S), good: q => q.p / 75, cls: Ijasz },
    ejjel: { field: S => M.ejjField(S) },
    tav: { field: S => M.tavField(S, M.SPPAR.tav), good: q => M.clamp(1.15 - M.tavT(q) / 360 + q.c / 320, 0, 1), cls: Tav, kell: 1 },
  };
  // éjszakai díjugratás: a megszokott ugrópálya kivilágítva; hibátlan körök után összevetés
  const ejjel = (h, r, train) => {
    const S = G.S, cim = train ? 'Villanyfényes edzés' : M.spN(S, 'ejjel'), o = { h, r, disc: 0, tier: 5, nite: 1, cim }; c.launch({ ...o, train, done: q => {
      if (!q) { if (!train) M.spBack(S, 'ejjel'); return c.leave(); } if (train) return prac('ejjel', h, q, q.q);
      const field = M.ejjField(S, c.show.L / c.show.pace * .985, c.show.f.length), riv = field.filter(x => x.f === 0).length; if (q.f || !riv) return over('ejjel', [h], r, field, q);
      c.tie(() => { c.show.close(); c.launch({ ...o, jo: 1, done: j => { M.jumpOff(S, field, c.show.L / c.show.pace * .97, M.spStr(S, 'ejjel')); over('ejjel', [h], r, field, { ...q, f2: j ? j.f : 98, t2: j ? j.t : 999 }); } }); }); sfx('win'); modal(`<h2>Hibátlan pálya!</h2><p>Rajtad kívül még ${riv} páros ért be hiba nélkül. Összevetés dönt: hat akadály, kicsit magasabban, és az idő is számít.</p><div class="btns">${btn('jump', 'Jöhet az összevetés', 'big')}</div>`);
    } });
  };
  const go = (k, h, r, train) => { if (k === 'ejjel') return ejjel(h, r, train);
    const S = G.S, W = P[k], field = train ? null : W.field(S); return c.run((gl, world) => new W.cls(W.kell ? world : gl, { S, h, r, train, field, sk: M.spV(h, k), cim: train ? '' : M.spN(S, k), box: show$(), done: q => { if (!q) { if (!train) M.spBack(S, k); return c.leave(); } if (q.out) q = { out: 1, x: q.x, t: 999, f: 0, p: 0, c: 0 }; train ? prac(k, h, q, W.good(q)) : over(k, [h], r, field, q); } }));
  };
  // póló: négy ló egyszerre, a lovasok közül a három legügyesebb ül fel
  const pcs = S => [...S.riders].sort((a, b) => b.v[2] + b.v[0] - a.v[2] - a.v[0]).slice(0, 3);
  const polo = (train, sim) => {
    const S = G.S, hs = M.poloL(S), rs = pcs(S), ell = M.poloEll(S), n = M.spN(S, 'polo'); if (hs.length < 4 || train && (hs.some(h => h.prac) || S.phase !== 'day')) return no('Négy kipihent ló kell hozzá'); if (!train && !M.spEnter(S, 'polo', hs)) return no('Most nem nevezhetsz');
    const fin = (q, sim) => {
      if (train) { const s = M.clamp(.5 + (q.a - q.b) * .12 + q.a * .05, .15, 1), g = hs.reduce((a, h) => a + M.spPracDone(S, h, 'polo', q.out ? .2 : s), 0) / 4; sfx('ok'); save(true); return modal(`<h2>${q.out ? 'Majd legközelebb' : q.a > q.b ? 'Megnyertétek!' : 'Jó edzés volt'}</h2>${q.out ? '' : `<p class="bigt">${q.a} : ${q.b}</p>`}<p>A négy ló póló tudása átlagosan <b class="good">+${d1(g)}</b>.</p>${back()}`); }
      const pl = q.out ? 5 : M.poloPl(q.a, q.b), R = M.spFinish(S, 'polo', hs, null, pl, q.out ? '' : q.a + ':' + q.b); for (const r of rs) { r.idle = 0; r.mood = M.clamp(r.mood + (pl < 2 ? 6 : 2)); } sfx(pl < 4 ? 'win' : 'ok'); save(true);
      modal(`<h2>${q.out ? 'Feladtátok' : q.a > q.b ? 'Győzelem!' : q.a === q.b ? 'Döntetlen' : 'Most ők nyertek'}</h2>${q.out ? '' : `<p class="bigt">${q.a} : ${q.b}</p>`}<p>${n}, az ellenfél: ${ell}.</p>${R.prize ? `<p class="good"><b>+${M.ft(R.prize)}</b></p>` : ''}${R.up ? `<div class="note" style="margin-top:10px;background:var(--sun)"><b>Feljutottatok!</b> Innentől: ${R.up}.</div>` : ''}${ladaLine(R.chest)}<p class="sml mut" style="margin-top:8px">A lovak póló tudása átlagosan ${d1(R.gain)} ponttal nőtt.</p>${sim ? `<div class="btns">${btn('newbig|sport', 'Rendben', 'big')}</div>` : back()}`);
    }; if (sim) return fin(M.spSim(S, 'polo', hs[0], rs[0] || null), 1); const e = M.poloPow(S, hs), s = train ? M.clamp(e - 4, 20, 80) : M.spStr(S, 'polo'); if (c.run(gl => new Polo(gl, { S, hs, rs, e, s, ell: train ? '' : ell, train, cim: n, box: show$(), done: q => { if (!q) { if (!train) M.spBack(S, 'polo'); return c.leave(); } fin(q.out ? { out: 1, a: 0, b: 1 } : q); } })) === false && !train) M.spBack(S, 'polo');
  };
  // téli szánút a szálló vendégeivel
  const szango = () => {
    const S = G.S, p = M.szanProblem(S), L = M.szanL(S); if (p) return no(p); return c.run((gl, world) => new Szan(world, { S, L, box: show$(), done: r => {
      if (!r) return c.leave(); const f = M.szanDone(S, L, r.q, r.seen); sfx(f.st > 3 ? 'win' : 'ok'); save(true);
      modal(`<h2>${f.st > 4 ? 'Mesébe illő este!' : f.st > 3 ? 'Kipirult, boldog arcok' : f.st > 2 ? 'Jó volt, de hideg' : 'Ez most nem sikerült'}</h2><div style="margin:6px 0 10px">${st5(f.st)}</div><p class="good"><b>+${M.ft(f.m)}</b></p><p>${r.seen === r.all ? 'Mind a három megállónál jártatok.' : r.seen ? `${r.seen} megállónál jártatok a háromból.` : 'Egyik megállóig sem jutottatok el.'} ${r.m < 40 ? 'Sokat fáztak: legközelebb válaszd a teát vagy a pokrócot.' : r.com < 60 ? 'Sokat rázkódtak. Kanyarban és mély hóban lassíts.' : r.fel ? 'A vendégek szívesen maradtak volna még.' : 'A vendégek egész úton énekeltek, a lovak is élvezték a havat.'}</p>${back()}`);
    } }));
  };
  return {
    szango,
    spgo: (k, id, sim) => { if (k === 'polo') return polo(0, sim === '1'); const S = G.S, h = H(id), r = S.riders.find(x => x.id === G.er) || null; if (!P[k] || !h || M.spProblem(S, h, k)) return no('Most nem indulhat'); if (!M.spEnter(S, k, [h])) return no('Most nem nevezhetsz'); if (sim === '1') { const par = M.SPPAR[k]; return over(k, [h], r, P[k].field(S), M.spSim(S, k, h, r, par), 1); } if (go(k, h, r) === false) M.spBack(S, k); },
    spprac: (k, id) => { if (k === 'polo') return polo(1); const S = G.S, h = H(id), p = h && M.spPrac(S, h, k); if (!h || p) return no(p || 'Most nem gyakorolhat'); go(k, h, null, true); },
  };
}
