// Kapcsolat a szerverrel (szerver mappa): online mentés és biztonsági mentések, rangsor pénz szerint, heti ranglista, barátok. Internet nélkül minden megy tovább, a küldés várhat.
import * as M from './sim.js';
import * as SV from './save.js';
import { SZERVER } from './data.js';
import { lang } from './nyelv.js';
const K = 'lovarda2_online', GAP = 24e4, nat = () => window.Capacitor?.isNativePlatform?.() && window.Capacitor.nativePromise;
// a becenév két szava sorszámként megy a szerverre, ezért a sorrend nem változhat, és a végére sem kerülhet több 32-nél
const AW = ['Fürge|Swift', 'Bátor|Brave', 'Vidám|Merry', 'Szelíd|Gentle', 'Aranyos|Golden', 'Ezüstös|Silver', 'Vágtázó|Galloping', 'Ügető|Trotting', 'Büszke|Proud', 'Huncut|Cheeky', 'Csillogó|Shiny', 'Mezei|Meadow', 'Hajnali|Dawn', 'Holdfényes|Moonlit', 'Napos|Sunny', 'Szeles|Windy', 'Havas|Snowy', 'Tavaszi|Spring', 'Őszi|Autumn', 'Nyári|Summer', 'Téli|Winter', 'Pöttyös|Dappled', 'Éber|Alert', 'Türelmes|Patient', 'Kíváncsi|Curious', 'Jókedvű|Cheerful', 'Rettenthetetlen|Fearless', 'Nyugodt|Calm', 'Ügyes|Clever', 'Szorgos|Busy', 'Messzi|Faraway', 'Híres|Famous'].map(x => x.split('|'));
const BW = ['Csikó|Foal', 'Póni|Pony', 'Patkó|Horseshoe', 'Nyereg|Saddle', 'Sörény|Mane', 'Csikós|Herder', 'Kengyel|Stirrup', 'Lovas|Rider', 'Lovász|Groom', 'Kokárda|Rosette', 'Kantár|Bridle', 'Zabla|Bit', 'Pata|Hoof', 'Rét|Meadow', 'Istálló|Stable', 'Karám|Paddock', 'Zab|Oats', 'Répa|Carrot', 'Alma|Apple', 'Fecske|Swallow', 'Gólya|Stork', 'Szellő|Breeze', 'Patak|Brook', 'Puszta|Prairie', 'Kocsis|Coachman', 'Tölgy|Oak', 'Vándor|Wanderer', 'Bajnok|Champion', 'Ugrató|Jumper', 'Galopp|Gallop', 'Hátas|Mount', 'Lucerna|Clover'].map(x => x.split('|'));
export const on = !!SZERVER, rnd = () => ({ a: Math.random() * 32 | 0, b: Math.random() * 32 | 0, n: 10 + (Math.random() * 90 | 0) });
export const nick = o => { if (o.s) return o.s; const i = lang === 'en' ? 1 : 0; return `${AW[o.a]?.[i] || '?'} ${BW[o.b]?.[i] || '?'} ${o.n}`; };
// A: a belépett játékos (kulcs, kod, nev, rev: a legutóbb egyeztetett mentés, at és nap: annak ideje és játéknapja, het: az elküldött heti eredmény)
export const st = { a: null, uj: null, baj: '', most: false, het: null, rang: null, bizt: null }; let hear = () => {}, kesz = false, utolso = 0;
const keep = () => { const s = JSON.stringify(st.a); try { st.a ? localStorage.setItem(K, s) : localStorage.removeItem(K); } catch {} if (nat()) window.Capacitor.nativePromise('Preferences', st.a ? 'set' : 'remove', st.a ? { key: K, value: s } : { key: K }).catch(() => {}); };
const okA = s => { try { const a = JSON.parse(s); return a && /^[2-9A-HJ-NP-Z]{16}$/.test(a.kulcs) && a.nev ? a : null; } catch { return null; } };
async function call(m, p, b, k = st.a?.kulcs) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15e3); let r, o;
  try { r = await fetch(SZERVER + '/v1/' + p, { method: m, signal: c.signal, headers: { ...(k ? { authorization: 'Bearer ' + k } : {}), ...(b ? { 'content-type': 'application/json' } : {}) }, body: b ? JSON.stringify(b) : undefined }); o = await r.json(); } catch { throw Object.assign(new Error('net'), { h: 'net' }); } finally { clearTimeout(t); }
  if (!r.ok) throw Object.assign(new Error(o.hiba), { h: o.hiba, o }); return o;
}
export const why = e => ({ net: 'Most nem érem el a szervert. Próbáld meg később.', kulcs: 'Ez a belépőkód nem jó', sok: 'Várj egy percet, aztán próbáld újra', nincs: 'Ilyen barátkód nincs', sajat: 'Ez a saját barátkódod', nevrossz: 'A becenév 3–16 betű lehet, legfeljebb 4 számmal', nevtilos: 'Ezt a nevet nem lehet használni', nevfoglalt: 'Ez a név már foglalt', regi: 'Az online mentés nem olvasható. Frissítsd a játékot, és próbáld újra.' }[e?.h] || 'Most nem sikerült. Próbáld meg később.');
/* ---------- belépés ---------- */
// a beírt név; ha a játékos a véletlen nevet hagyta benne, azt két szóként küldjük, hogy angolul is jó legyen
export const irt = (o, v) => { const t = String(v ?? '').replace(/\s+/g, ' ').trim(), { a, b, n } = o; return !t || t === nick({ a, b, n }) ? { a, b, n } : { a, b, n, s: t }; };
const enter = (k, r) => { st.a = { kulcs: k, kod: r.kod, nev: r.nev, rev: 0, at: 0, nap: 0, het: null }; st.baj = ''; st.uj = r.ment; st.rang = st.bizt = null; utolso = 0; keep(); hear(); if (r.ment) mentB(); };
export async function join(nev) { const r = await call('POST', 'uj', nev, null); enter(r.kulcs, r); }
export async function login(code) { const k = String(code).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (!/^[2-9A-HJ-NP-Z]{16}$/.test(k)) throw Object.assign(new Error('kulcs'), { h: 'kulcs' }); enter(k, await call('GET', 'en', null, k)); }
export const shown = k => k.replace(/(.{4})(?=.)/g, '$1-');
export function logout() { st.a = null; st.uj = null; st.het = st.rang = st.bizt = null; st.baj = ''; keep(); hear(); }
export async function erase() { await call('DELETE', 'en'); logout(); }
export async function rename(nev) { st.a.nev = (await call('PUT', 'nev', nev)).nev; st.het = st.rang = null; keep(); hear(); }
// a hibát megjegyezzük a lapnak; ha a kódot a szerver már nem ismeri, kiléptetünk
const bad = e => { if (e?.h === 'kulcs') { logout(); st.baj = 'kulcs'; } else st.baj = e?.h || 'hiba'; hear(); };
/* ---------- mentés: a rev mondja meg, mire épül. Ha közben másik eszköz mentett, a játékos dönt ---------- */
// force: a játékos ezt a mentést választotta, felülírhatja az onlinét. gap: ennyi ezredmásodpercnek kell eltelnie az előző küldés óta
export async function up(force, gap = GAP) {
  const A = st.a, p = on && A && SV.info('auto'); if (!p || st.most || !force && (st.uj || p.at <= A.at)) return false;
  if (!force && p.day < A.nap) { st.uj = { rev: A.rev, at: A.sat, nap: A.nap, nev: A.ln, penz: A.lp, vissza: 1 }; hear(true); return false; } // új vagy régebbi tanya: ne törölje ki csendben a nagyot
  if (!force && Date.now() - utolso < gap) return false;
  st.most = true; utolso = Date.now(); const rev = st.uj?.rev ?? A.rev;
  try { const r = await call('PUT', 'ment', { rev, nap: p.day, penz: Math.round(p.money) || 0, nev: p.name, adat: await SV.zip(p.json) }); if (st.a !== A) return false; Object.assign(A, { rev: r.rev, at: p.at, sat: r.at, nap: p.day, ln: p.name, lp: p.money }); st.uj = null; st.baj = ''; st.bizt = null; if (st.rang) st.rang.t = 0; keep(); return true; } catch (e) { if (st.a !== A) return false; if (e.h === 'masik') { if (e.o.ment) { st.uj = e.o.ment; hear(true); } else { A.rev = 0; A.nap = 0; keep(); utolso = 0; } } else bad(e); return false; } finally { st.most = false; hear(); }
}
const sima = j => typeof DecompressionStream === 'undefined' ? j + 'sima=1' : '', olvas = async m => { try { const o = JSON.parse(await SV.unzip(m.adat)); if (!M.valid(o)) throw 0; return M.upgrade(o); } catch { throw Object.assign(new Error('regi'), { h: 'regi' }); } };
export async function down() { // az online mentés lesz az automatikus
  const A = st.a, m = await call('GET', 'ment' + sima('?')), S = await olvas(m);
  Object.assign(A, { rev: m.rev, sat: m.at, nap: m.nap, ln: m.nev, lp: m.penz, at: 0 }); st.uj = null; SV.save(S, 'auto'); A.at = SV.info('auto').at; keep(); hear(); return S;
}
/* ---------- biztonsági mentések a szerveren: óránként a mentéssel együtt, és belépéskor kérünk egyet ---------- */
const mentB = () => call('POST', 'bizt').then(() => { st.bizt = null; }).catch(() => {});
export async function backs() { const A = st.a; if (!on || !A || st.bizt && Date.now() - st.bizt.t < 3e4) return; st.bizt = { l: st.bizt?.l, t: Date.now() }; try { const r = await call('GET', 'bizt'); if (st.a !== A) return; st.bizt = { l: r.lista, t: Date.now() }; } catch (e) { if (st.a !== A) return; st.bizt = { l: st.bizt?.l, t: Date.now(), baj: e?.h || 'hiba' }; } hear(); }
export const backLoad = async rev => olvas(await call('GET', 'bizt?rev=' + rev + sima('&')));
/* ---------- rangsor: minden játékos, pénz szerint. A szerver az online mentésekből számolja, ezért minden mentéskor frissül ---------- */
// st.rang: l: az eddig lekért sorok, hely és penz: a sajátunk, ossz: hányan vagyunk, t: mikor kérdeztük (0: mentettünk azóta, újra kell)
let rangT = 0; export async function rank(more) {
  const A = st.a, R = st.rang, t = Date.now(); if (!on || !A || (more ? !R || R.l.length >= R.ossz : R && t - R.t < 6e4) || t - rangT < (more ? 300 : 1500)) return; rangT = t;
  try { const r = await call('GET', 'rang?tol=' + (more ? R.l.length : 0)); if (st.a !== A) return; const l = more ? [...R.l, ...r.lista] : r.lista; st.rang = { l, hely: r.hely, penz: r.penz, ossz: r.lista.length ? r.ossz : l.length, t: Date.now() }; st.baj = ''; } catch (e) { if (st.a !== A) return; if (e?.h === 'kulcs') return bad(e); st.rang = { ...(R || { l: [], ossz: 0 }), t: Date.now() - 45e3, baj: e?.h || 'hiba' }; } hear();
}
/* ---------- heti ranglista ---------- */
export async function week(S) {
  const A = st.a; if (!on || !A) return; const W = M.weekGet(S), v = S.wk9.best == null ? null : Math.round(S.wk9.best * 100), jo = A.het?.k === W.key && A.het.v <= v;
  try { if (v != null && !jo) { await call('POST', 'het', { het: W.key, v }).catch(e => { if (e.h !== 'eredmeny') throw e; }); A.het = { k: W.key, v }; keep(); } const r = await call('GET', 'het?het=' + W.key); if (st.a !== A) return; st.het = { ...r, k: W.key, t: Date.now() }; st.baj = ''; hear(); } catch (e) { if (st.a === A) bad(e); }
}
export async function friend(code, del) { const r = await call(del ? 'DELETE' : 'POST', 'barat', { kod: String(code).toUpperCase().replace(/[^0-9A-Z]/g, '') }); st.het = null; hear(); return r; }
// a lap rajzolásakor: percenként legfeljebb egyszer kérdez, hiba után negyed percig vár
let hetT = 0, hetV; export function fresh(S) { const H = st.het, v = S.wk9.key + S.wk9.best, t = Date.now(); if (H && v === hetV && t - H.t < 6e4 || v === hetV && !H && st.baj && t - hetT < 15e3 || t - hetT < 1500) return; hetT = t; hetV = v; week(S); }
/* ---------- indulás: ha a szerveren más eszközről újabb mentés van, szól ---------- */
export async function boot(f) {
  hear = f; if (!on) return; let a = null; try { a = okA(localStorage.getItem(K)); } catch {} if (!a && nat()) try { a = okA((await window.Capacitor.nativePromise('Preferences', 'get', { key: K }))?.value); } catch {}
  if (!a) return; st.a = a; hear(); await mentB(); await check();
}
export async function check() { const A = st.a; if (!on || !A || st.most) return; try { const r = await call('GET', 'en'); if (st.a !== A || st.most) return; A.kod = r.kod; A.nev = r.nev; st.baj = ''; if (r.ment && r.ment.rev > A.rev) { const uj = st.uj?.rev !== r.ment.rev; st.uj = r.ment; hear(uj); } else { if (!r.ment) { A.rev = 0; A.nap = 0; A.at = 0; } hear(); up(); } keep(); } catch (e) { if (st.a === A) bad(e); } }
