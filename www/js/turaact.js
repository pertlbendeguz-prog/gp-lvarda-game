// A lovastúrák gombjai: a csapat összeállítása, indulás, és az eredmény kiírása.
import * as D from './data.js';
import * as M from './sim.js';
import { ic } from './icons.js';
import { sfx, buzz } from './audio.js';
import { G, modal, esc, btn, $, st5 } from './ui.js';
import { ladaLine } from './kartyaui.js';
import { Tura } from './turaut.js';

export function TURAACT(c) {
  const { H, no, re, save, back } = c, tip = (r, T) => r.com < 45 ? 'Sokszor lemaradtak mögötted. Hegynek felfelé lépésben együtt marad a csapat.' : r.seen < r.all ? 'Maradt látnivaló, ahol nem álltatok meg. A csillagok jelzik az út fölött.' : r.db && r.jo < r.db * .7 ? 'A vágtán sok ág talált el titeket. Az alacsonyaknál hajolj le időben.' : r.er < 25 ? 'A lovak nagyon elfáradtak. A gázlónál és a forrásnál igyanak.' : 'Mindenki mosolyogva szállt le a nyeregből.';
  return {
    tuw: w => { G.tu.w = w; sfx('tap'); re(); }, tux: id => { G.tu.L = G.tu.L.filter(x => x !== +id); sfx('tap'); re(); }, tue: id => { G.tu.L = [+id, ...G.tu.L.filter(x => x !== +id)]; sfx('ok'); re(); },
    tua: id => { const T = G.tu; if (T.L.length >= M.TUH || T.L.includes(+id)) return; T.L.push(+id); sfx('ok'); re(); },
    tugo: k => {
      const S = G.S, T = G.tu, D0 = D.TURA[k], L = (T?.L || []).map(H).filter(h => h && !M.turaHp(S, h, k)), p = M.turaProblem(S, k, L); if (p) return no(p); const w = T.w, rs = M.turaRs(S, w, L.length - 1); if (!M.turaStart(S, k, L)) return no('Most nem indulhattok'); const r0 = c.run(gl => new Tura(gl, { S, k, tier: M.TUK.indexOf(k), nev: D0.n, L0: L, rs, box: $('#show'), done: r => {
        if (!r) { M.turaBack(S); return c.leave(); } const f = M.turaDone(S, k, L, rs, w, r); G.tu = null; sfx(r.out ? 'ok' : 'win'); if (f.pec.length || f.chest) buzz('HEAVY'); save(true); const pec = f.pec.length ? `<div class="note row" style="margin-top:12px;background:var(--sun)">${ic('cam')}<div class="g"><b>${f.pec.length > 1 ? 'Új pecsétek a túrafüzetben' : 'Új pecsét a túrafüzetben'}</b><div class="sml">${f.pec.map(x => `<span>${D.TURAF[x]}</span>`).join(', ')}</div></div></div>` : '';
        if (r.out) return modal(`<h2>Visszafordultatok</h2><p>${r.r > .5 ? 'A táv nagyobb részét már megtettétek.' : 'Majd egy másik napon végigjárjátok.'}</p>${pec}${back()}`);
        modal(`<h2>${['', 'Hosszú nap volt', 'Hazaértetek', 'Szép túra volt', 'Remek túra!', 'Felejthetetlen túra!'][f.st]}</h2><div style="margin:6px 0 10px">${st5(f.st)}</div><div class="erd">${[['Hangulat', r.com + '%'], ['Látnivalók', r.seen + '/' + r.all], ['Kikerült ágak', r.jo + '/' + r.db], ['A lovak ereje', Math.round(r.er) + '%']].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>${f.m ? `<p class="good" style="margin-top:10px"><b>+${M.ft(f.m)}</b></p>` : ''}${f.uj ? '<p class="good"><b>Először jártátok végig: +1 arany patkó</b></p>' : f.rec ? '<p class="good"><b>Ez volt a legjobb túrátok ezen az úton!</b></p>' : ''}${pec}${f.chest ? '<p style="margin-top:10px"><b>Betelt a túrafüzet!</b></p>' + ladaLine(f.chest) : ''}<p class="sml mut" style="margin-top:10px">${tip(r, D0)}</p>${back()}`);
      } })); if (r0 === false) M.turaBack(S);
    },
  };
}
