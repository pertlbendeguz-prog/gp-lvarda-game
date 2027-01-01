// A ládák és a munkatárskártyák lapjai: csapat, gyűjtemény, egy kártya lapja, esélyek; és a lapok rajza a ládanyitáshoz.
// A segédfüggvényeket a ui.js adja át.
import * as D from './data.js';
import * as M from './sim.js';
import { ic } from './icons.js';
import { cardFace } from './nepek.js';
import { chestMesh } from './lada.js';
const { ft, ftk } = M; let U; // { G, btn, bar, pips, gem, tag, chips, esc, num1, shot, lazy }

/* ---------- képek ---------- */
const FC = new Map(), draw = k => { let u = FC.get(k); if (!u) FC.set(k, u = cardFace(k)); return u; };
// arckép: a lapokon késve, képkockánként kettesével rajzolódik ki, a ládanyitásnál azonnal
const face = (k, now) => now || FC.has(k) ? `<img src="${draw(k)}" alt="">` : `<img ${U.lazy('k' + k, () => draw(k))} alt="">`;
export const ladaPic = k => U.shot('lada_' + k, () => chestMesh(k), [.5, .42, .92], 1);

/* ---------- egy kártya ---------- */
const dec = v => U.num1(v), effV = (e, v) => dec(D.KAEFF[e].int ? Math.round(v) : Math.min(D.KAEFF[e].m ?? 1e9, v)), effX = (e, v) => D.KAEFF[e].x.replace('{v}', effV(e, v));
// on: dolgozik, ilyenkor az összhang és a csapatvezető is beleszámít
const effs = (k, l, on) => D.CARD[k].e.map((e, i) => `<li>${ic(D.KAEFF[e].i)}<span>${effX(e, M.kaBase(k, i, l) * (on ? M.kaMulAt(U.G.S, k, i) : 1))}</span></li>`).join('');
const teamTag = t => `<span class="tag">${D.CSAPAT[t]}</span>`, rarTag = r => `<span class="tag rt r${r}">${D.RITKA[r]}</span>`;
// gyűjtés állása: hány azonos lap kell a következő szinthez
const progress = (S, k) => { const c = S.ka.c[k], q = M.kaNeed(S, k); return !c ? '' : q ? `<span class="kn ${c.n >= q.n ? 'up' : ''}">${U.bar(c.n, q.n, c.n >= q.n ? '#2f8f4b' : '#d99a00')}<small>${Math.min(c.n, 99)}/${q.n}</small></span>` : '<span class="kn"><small>Legfelső szint</small></span>'; };
// a felfordult nagy lap; q: { k, nw, up, pe, on }
export function big(S, q) {
  const C = D.CARD[q.k], c = S.ka.c[q.k]; return `<div class="kf-f"><div class="kf-h">${rarTag(C.r)}${q.nw ? '<b class="kf-n">Új!</b>' : q.pe ? `<b class="kf-n p">+${q.pe} pecsét</b>` : '<b class="kf-n p">+1 lap</b>'}</div><div class="kf-i">${face(q.k, 1)}</div><h3>${U.esc(C.n)}</h3><p>${C.j}</p><ul class="ke">${effs(q.k, c.l)}</ul><div class="kf-l">${q.on ? '<span class="tag g">Máris munkába állt</span>' : q.up ? '<span class="tag g">Szintet léphet</span>' : progress(S, q.k)}</div></div>`;
}
const mini = (S, k, act, x = '') => { const C = D.CARD[k], c = S.ka.c[k], up = c && M.kaUpOk(S, k); return `<button class="kt r${C.r} ${c ? '' : 'no'}" data-a="${act}"><span class="kt-i">${face(k)}${c ? `<i class="kt-l">${c.l}</i>` : ''}${c?.w ? '<em>Új</em>' : up ? `<em class="u">${ic('flip')}</em>` : ''}</span><b>${c ? U.esc(C.n) : '???'}</b><small>${C.j}</small>${x || (c ? progress(S, k) : '')}</button>`; };
// összegzés a ládanyitás végén
// a biztos lap esélyei a legalacsonyabb megengedett ritkaságtól fölfelé, kerekítve
const biz = C => { const L = C.o.slice(C.min), s = L.reduce((a, b) => a + b, 0); return L.map(v => Math.round(v / s * 100) + '%').join(' és '); };
export function sum(S, r) { return `<div class="ks"><h2>${D.CHEST[r.k].n}</h2><div class="kg n${r.L.length}">${r.L.map(q => `<div class="kt r${q.r}"><span class="kt-i">${face(q.k, 1)}${q.nw ? '<em>Új</em>' : ''}</span><b>${U.esc(D.CARD[q.k].n)}</b><small>${D.CARD[q.k].j}</small><small class="kx">${q.pe ? `+${q.pe} pecsét` : q.on ? 'Dolgozik' : q.nw ? 'A gyűjteményben' : q.up ? 'Szintet léphet' : '+1 lap'}</small></div>`).join('')}</div><p class="ks-p">${ic('medal')}<b>+${r.pe} pecsét</b> a láda mellé, összesen ${S.ka.pe}</p></div>`; }
// egy megnyert láda sora az eredményablakokban; k üres is lehet
export const ladaLine = k => k ? `<div class="note row" style="margin-top:12px"><img class="li" src="${ladaPic(k)}" alt=""><div class="g"><b>${D.CHEST[k].n}</b><div class="sml">${D.CHEST[k].c > 1 ? 'Két munkatársat rejt.' : 'Egy munkatársat rejt.'}</div></div>${U.btn('lada|' + k, 'Kinyitom', 'sm')}</div>` : '';

// a versenylapokon: melyik helyért melyik láda jár; t: a DOBOGO kulcsa
export const dobogo = t => `<div class="dob">${D.DOBOGO[t].map((k, i) => `<button data-a="open|ladak"><i class="d${i}">${i + 1}.</i><img src="${ladaPic(k)}" alt=""><b>${D.CHEST[k].n}</b></button>`).join('')}</div>`;

/* ---------- Emberek, Kártyák ---------- */
const FIL = [['all', 'Mind'], ['uj', 'Léptethető'], ...D.RITKA.map((n, i) => [i + '', n]), ...Object.entries(D.CSAPAT)], inF = (f, k) => /^\d$/.test(f) ? D.CARD[k].r === +f : D.CARD[k].t === f;
export function cards() {
  const { G, btn, bar, chips } = U, S = G.S, K = S.ka, now = Date.now(), n = M.kaN(S), all = Object.keys(D.CARD), slots = M.kaSlots(S), T = M.kaTeam(S), free = M.freeChest(S, now), has = k => K.ch[k] + (k === 'fa' && free ? 1 : 0), ks = Object.keys(D.CHEST).sort((a, b) => (has(b) > 0) - (has(a) > 0));
  const team = Object.entries(T).filter(([, q]) => q > 1).map(([t, q]) => [t, q, M.osszMul(q), K.on.find(k => D.CARD[k].t === t && D.CARD[k].e.includes('tars'))]), tot = Object.entries(K.x).filter(([, v]) => v), ok = { all: () => 1, uj: k => M.kaUpOk(S, k) }, pass = k => { const f = G.kf || 'all'; return ok[f] ? ok[f](k) : inF(f, k); }, have = f => { const L = all.filter(k => inF(f, k)); return L.filter(k => K.c[k]).length + '/' + L.length; };
  const list = all.filter(pass).sort((a, b) => (K.c[b] ? 1 : 0) - (K.c[a] ? 1 : 0) || D.CARD[b].r - D.CARD[a].r);
  return `<div class="ladak">${ks.map(k => { const q = has(k); return `<button class="${q ? 'on' : ''}" data-a="${q ? 'lada|' + k : 'open|ladak'}"><img src="${ladaPic(k)}" alt="">${q > 1 || q && !(k === 'fa' && free) ? `<em>${q}</em>` : ''}<b>${D.CHEST[k].n}</b><small>${k === 'fa' && free ? 'Ma ingyen' : q ? 'Kinyitom' : U.gem(D.CHEST[k].g)}</small></button>`; }).join('')}</div>${btn('open|ladak', 'Ládát veszek, esélyek', 'sm sec wide')}
    <h3>Dolgoznak, ${K.on.length}/${slots}</h3><div class="kg on">${K.on.map(k => mini(S, k, 'open|kartya|' + k, `<span class="kt-e">${ic(D.KAEFF[D.CARD[k].e[0]].i)}${teamShort(k)}</span>`)).join('')}${Array.from({ length: Math.max(0, slots - K.on.length) }, () => `<button class="kt mt" data-a="kavalogat"><span>+</span><small>${n > K.on.length ? 'Szabad hely' : 'Nyiss ládát!'}</small></button>`).join('')}${M.kaNext(S) ? `<div class="kt mt lk"><span>${ic('lock')}</span><small>${M.kaNext(S)[0]} kártyától</small></div>` : ''}</div>
    ${team.map(([t, q, m, v]) => `<div class="note sml ${m > 1 ? 'osz' : ''}" style="margin-top:8px"><b>${D.CSAPAT[t]} csapat, ${q} fő.</b> ${m > 1 ? `Összhang: a hatásuk ${dec(m)}-szeres.` : 'Még egy közülük, és összhangba kerülnek: a hatásuk 1,2-szeres lesz.'}${v ? ` <span>Csapatvezető: <b>${U.esc(D.CARD[v].n)}</b>, a többiek ${dec(M.kaVez(S, t))}%-kal erősebbek.</span>` : ''}</div>`).join('')}
    ${tot.length ? `<h3>Ezt adják együtt</h3><ul class="ke">${tot.map(([e, v]) => `<li>${ic(D.KAEFF[e].i)}<span>${effX(e, v)}</span></li>`).join('')}</ul><p class="sml mut">A kártyák munkatársai nem kérnek bért.</p>` : '<p class="sml mut" style="margin-top:8px">Nyiss ki egy ládát: az első három munkatársad magától munkába áll. Bért nem kérnek.</p>'}
    <h3 id="kgy">Gyűjtemény, ${n}/${all.length}</h3><div class="note row sml" style="margin-bottom:4px">${ic('medal')}<div class="g"><b>${K.pe} pecsét.</b> Bármelyik kártya lapján beválthatod arra, akit szeretnél.</div></div>${chips(G.kf || 'all', FIL.map(([k, x]) => [k, x, k === 'uj' ? all.filter(q => M.kaUpOk(S, q)).length : k === 'all' ? null : have(k)]).filter(x => x[0] !== 'uj' || x[2]), 'kaf')}<div class="kg">${list.map(k => mini(S, k, 'open|kartya|' + k)).join('')}</div>${list.length ? '' : '<p class="mut">Ilyen kártya most nincs.</p>'}`;
}
const teamShort = k => { const S = U.G.S, e = D.CARD[k].e[0]; return effV(e, M.kaBase(k, 0, S.ka.c[k].l) * M.kaMulAt(S, k)) + (D.KAEFF[e].x.includes('{v}%') ? '%' : ''); };

export function CARDUI(u) {
  U = u; const { G, btn, bar, esc, gem } = u;
  return {
    /* ---------- egy kártya lapja ---------- */
    kartya: { t: k => D.CARD[k]?.n || '', back: 'people|kartya', o: k => k, b(k) {
      const S = G.S, K = S.ka, C = D.CARD[k]; if (!C) return ''; const c = K.c[k], q = M.kaNeed(S, k), on = K.on.includes(k), free = K.on.length < M.kaSlots(S), T = M.kaTeam(S)[C.t] || 0, m = on ? M.osszMul(T) : 1, vz = on ? M.kaVez(S, C.t, k) : 0, hc = M.hivCost(k); if (c) c.w = 0;
      return `<div class="kh r${C.r} ${c ? '' : 'no'}">${face(k, 1)}${c ? `<i class="kt-l">${c.l}</i>` : ''}</div><p class="row" style="margin-top:14px;gap:6px;flex-wrap:wrap">${rarTag(C.r)}${teamTag(C.t)}${on ? '<span class="tag g">Dolgozik</span>' : ''}</p><p style="margin-top:9px"><b>${C.j}.</b> ${C.d}</p>
      <h3>${c ? c.l + '. szinten' : 'Első szinten'}</h3><ul class="ke">${effs(k, c?.l || 1, on)}</ul>${m > 1 ? `<p class="sml good">Az összhang miatt ${dec(m)}-szeres.</p>` : ''}${vz ? `<p class="sml good">A csapatvezető miatt még ${dec(vz)}%-kal több.</p>` : ''}${C.e.includes('tars') ? `<p class="sml mut">${on && T < 2 ? 'Most egyedül van a csapatából, ezért nincs kit erősítenie.' : 'Csak azokat erősíti, akik vele egy csapatban dolgoznak.'}</p>` : ''}
      ${!c ? '<div class="note" style="margin-top:12px"><b>Még nincs meg.</b><p class="sml">Ládából jöhet, vagy pecsétekért szerződtetheted.</p></div>' : `<div style="display:grid;gap:9px;margin-top:14px">${on ? btn('kaset|' + k, 'Pihenőre küldöm', 'sec wide') : free ? btn('kaset|' + k, 'Munkába állítom', 'big wide') : ''}</div>${!on && !free ? `<h3>Kit váltson le?</h3><div class="kg">${K.on.map(w => mini(S, w, `kaswap|${w}|${k}`, `<span class="kt-e">${ic(D.KAEFF[D.CARD[w].e[0]].i)}${teamShort(w)}</span>`)).join('')}</div>` : ''}`}
      ${c ? `<h3>Fejlesztés</h3>${q ? `<div class="attr" style="grid-template-columns:118px 1fr 58px"><span>Azonos lapok</span>${bar(c.n, q.n, c.n >= q.n ? '' : '#d99a00')}<b>${c.n}/${q.n}</b></div><p class="sml">A ${c.l + 1}. szinten:</p><ul class="ke">${effs(k, c.l + 1, on)}</ul><div style="margin-top:10px">${btn('kaup|' + k, `Fejlesztem<span class="sml">${ft(q.ft)}</span>`, 'wide' + (c.n >= q.n ? '' : ' sec'), c.n < q.n || S.money < q.ft)}</div>${c.n < q.n ? `<p class="sml mut" style="margin-top:6px">Még ${q.n - c.n} ugyanilyen lap kell.</p>` : ''}` : '<div class="note"><b>Elérte a legfelső szintet.</b><p class="sml">A további lapjai pecsétre váltódnak.</p></div>'}` : ''}
      <h3>Pecsétekért</h3><div class="row"><p class="g sml">${hc} pecsétért ${c ? 'kapsz még egy lapot belőle' : 'azonnal leszerződik hozzád'}. Most <b>${K.pe}</b> pecséted van.</p>${btn('kahiv|' + k, c ? 'Kérek egy lapot' : 'Leszerződtetem', 'sm', !M.hivOk(S, k))}</div>`;
    } },

    /* ---------- ládák és esélyek ---------- */
    ladak: { t: 'Ládák', back: 'people|kartya', b() {
      const S = G.S, K = S.ka, now = Date.now(), P = M.pityLeft(S), free = M.freeChest(S, now), pc = v => String(v).replace('.', ',') + '%';
      return `<p style="margin-bottom:12px">Minden ládában egy munkatárs lapja van, a Bajnokládában kettő. Az esélyek itt mind látszanak.</p><div class="list">${Object.entries(D.CHEST).map(([k, C]) => { const n = K.ch[k], cost = M.faCost(S); return `<div><div class="hr"><img class="sp" src="${ladaPic(k)}" alt=""><span style="flex:1"><b>${C.n}</b><span class="sml" style="display:block">${C.c} lap és ${C.p + M.kaV(S, 'pecset')} pecsét. ${C.d}</span></span></div><div class="kob">${C.o.map((v, i) => v ? `<i class="r${i}" style="flex:${Math.max(v, 1.2)}"></i>` : '').join('')}</div><p class="sml">${C.o.map((v, i) => v ? `<span class="ko r${i}">${D.RITKA[i]} ${pc(v)}</span>` : '').filter(Boolean).join(' ')}</p>${C.c > 1 ? `<p class="sml mut">Az egyik lap biztosan epikus vagy legendás, ${biz(C)} eséllyel. A másikra a fenti esélyek érvényesek.</p>` : ''}<div class="kv">${n || k === 'fa' && free ? btn('lada|' + k, k === 'fa' && free ? 'Kinyitom, ma ingyen' : `Kinyitom${n > 1 ? `, ${n} van` : ''}`, 'sm') : ''}${btn('kaveszek|' + k, 'Veszek egyet ' + gem(C.g), 'sm sec', M.gems(S) < C.g)}${k === 'fa' && M.faOk(S) ? btn('kafa', `Veszek egyet<span class="sml">${ftk(cost)}</span>`, 'sm sec', S.money < cost) : ''}</div></div>`; }).join('')}</div>
      <h3>Biztosan jön</h3><p>Legkésőbb <b>${P[0][1]} lapon</b> belül epikus, és <b>${P[1][1]} lapon</b> belül legendás munkatárs érkezik. Ha előbb jön, a számláló újraindul.</p>
      <h3>Jó tudni</h3><ul class="news"><li>Ládát arany patkóért bármikor vehetsz, most <b>${M.gems(S)}</b> patkód van. Előbb a játékban szerzett patkó fogy, utána a boltban vásárolt.</li><li>Faládát naponta egyszer forintért is adnak.</li><li>Minden versenyen más láda jár az első, a második és a harmadik helyért.</li><li>Ami még hiányzik a gyűjteményedből, kétszer akkora eséllyel jön, mint a többi azonos ritkaságú.</li><li>Ugyanazokból a lapokból szintet léphet a munkatársad. Ami már nem kell, pecsétet ér.</li><li>Három vagy öt azonos csapatbeli összhangba kerül, és erősebb a hatásuk.</li><li>Négy csapatnak epikus vezetője is van: amíg dolgozik, a csapattársai erősebbek.</li></ul>`;
    } },
  };
}
