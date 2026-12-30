// Mentés: böngésző / telefon tárhelye, Claude-fiók (ha elérhető), fájl és kód.
import * as M from './sim.js';
import { droid, saveFile } from './android.js';
const K = 'lovarda2_', SLOTS = ['auto', 's1', 's2', 's3']; const mem = {}; export const st = { local: true, cloud: false, cloudKnown: false, last: 0 };
const nat = () => window.Capacitor?.isNativePlatform?.() && window.Capacitor.nativePromise;
try { localStorage.setItem(K + 't', '1'); st.local = localStorage.getItem(K + 't') === '1'; localStorage.removeItem(K + 't'); } catch { st.local = false; }
const pack = S => ({ at: Date.now(), name: S.name, day: S.day, money: Math.round(S.money), json: JSON.stringify(S) });
const okp = p => { try { return p && p.json && M.valid(JSON.parse(p.json)) ? p : null; } catch { return null; } };
function put(slot, p) { mem[slot] = p; const s = JSON.stringify(p); if (st.local) try { localStorage.setItem(K + slot, s); } catch { st.local = false; } if (nat()) window.Capacitor.nativePromise('Preferences', 'set', { key: K + slot, value: s }).catch(() => {}); }
function take(slot) { if (mem[slot]) return mem[slot]; if (st.local) try { const p = okp(JSON.parse(localStorage.getItem(K + slot))); if (p) return mem[slot] = p; } catch {} return null; }
export const info = slot => take(slot);
export function old() { if (!st.local) return null; for (const k of ['lovardaTycoonSaveV1', 'lovardaTycoonSlot1', 'lovardaTycoonSlot2', 'lovardaTycoonSlot3']) try { let o = JSON.parse(localStorage.getItem(k)); if (o?.data) o = o.data; if (o && Array.isArray(o.horses) && o.facility) return o; } catch {} return null; }
let db = null, uid = null, writing = false, queue = {};
async function flush() { if (writing || !db) return; writing = true; try { for (const s in queue) { const p = queue[s]; delete queue[s]; await db.doc('data/users/' + uid + '/' + s).set(p); st.last = Date.now(); } } catch (e) { if (e?.code === 'invalid_argument' || e?.code === 'revoked' || e?.code === 'quota_exceeded') { st.cloud = false; db = null; } } writing = false; if (db && Object.keys(queue).length) setTimeout(flush, 1500); }
export function save(S, slot = 'auto', cloud = slot !== 'auto') { const p = pack(S); put(slot, p); if (db && cloud) { queue[slot] = p; flush(); } return st.local || !!db || !!nat(); }
export const load = slot => { const p = take(slot); return p ? M.upgrade(JSON.parse(p.json)) : null; };
// a fiókhoz kötött és a natív tárhely beolvasása; ha frissebbet talál, szól
export async function boot(onNewer) {
  if (nat()) for (const s of SLOTS) try { const r = await window.Capacitor.nativePromise('Preferences', 'get', { key: K + s }), p = okp(JSON.parse(r?.value || 'null')), l = take(s); if (p && (!l || p.at > l.at)) { mem[s] = p; onNewer(s, p); } } catch {}
  try { if (!window.claude?.use) return; const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); const id = u && await u.id(); if (!d || !id) return; const snaps = await Promise.all(SLOTS.map(s => d.doc('data/users/' + id + '/' + s).get())); db = d; uid = id; st.cloud = true; snaps.forEach((n, i) => { const s = SLOTS[i], p = n.exists ? okp({ ...n.data() }) : null, l = take(s); if (p && (!l || p.at > l.at + 1500)) { put(s, p); onNewer(s, p); } else if (l && (!p || l.at > p.at + 1500)) queue[s] = l; }); flush(); } catch {} finally { st.cloudKnown = true; }
}
/* a tárca (vásárolt patkó, jogosultságok) nem része a mentéseknek: külön kulcson él, és a mentés átadásával nem másolható */
const shopP = s => { try { const o = JSON.parse(s); return o && Array.isArray(o.tx) ? o : null; } catch { return null; } };
export async function getShop() { let a = null, b = null; if (st.local) try { a = shopP(localStorage.getItem(K + 'shop')); } catch {} if (nat()) try { b = shopP((await window.Capacitor.nativePromise('Preferences', 'get', { key: K + 'shop' }))?.value); } catch {} return a && b ? (a.at > b.at ? a : b) : a || b; }
export async function putShop(o) { o.at = Math.max(Date.now(), (o.at || 0) + 1); const s = JSON.stringify(o); let ok = false; if (st.local) try { localStorage.setItem(K + 'shop', s); ok = true; } catch {} if (nat()) { await window.Capacitor.nativePromise('Preferences', 'set', { key: K + 'shop', value: s }); ok = true; } if (!ok) throw new Error('nincs tárhely'); }
/* fájl és kód */
export const encode = S => 'LT2:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
export function parse(text) { // új mentés, régi mentés vagy bármelyik kód
  let t = String(text).replace(/^[\s\u200b\ufeff]+|[\s\u200b\ufeff]+$/g, ''), o; const m = t.match(/LT[12]:([A-Za-z0-9+/=\s\u200b]+)/); if (m) t = decodeURIComponent(escape(atob(m[1].replace(/[^A-Za-z0-9+/=]/g, '')))); o = JSON.parse(t); if (o?.json) o = JSON.parse(o.json); if (o?.data?.horses) o = o.data; if (M.valid(o)) return M.upgrade(o); if (o && Array.isArray(o.horses) && o.facility) return M.importV1(o); throw new Error('nem mentés');
}
export const FTYPE = '.json,application/json,text/plain' + (droid ? ',application/octet-stream' : ''); // Androidon a letöltött mentés néha típus nélküli fájl
export async function toFile(S) {
  const name = 'lovarda-' + S.name.replace(/[^\p{L}\d -]/gu, '').trim().replace(/\s+/g, '-') + '-' + S.day + '-nap.json', data = JSON.stringify(S);
  if (window.claude?.use) { const d = await window.claude.use('downloads').catch(() => null); if (d) { try { await d.save({ filename: name, data }); return 'ok'; } catch (e) { return e?.code === 'declined' ? 'no' : 'err'; } } return 'err'; }
  const f = new File([data], name, { type: 'application/json' }); if (droid) try { return await saveFile(f) ? 'ok' : 'no'; } catch { return 'err'; } if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) try { await navigator.share({ files: [f], title: name }); return 'ok'; } catch (e) { if (e?.name === 'AbortError') return 'no'; } if (nat()) return 'err'; const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); return 'ok';
}
