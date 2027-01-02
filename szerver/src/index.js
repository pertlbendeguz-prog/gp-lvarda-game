// A Lovarda Tycoon szervere: online mentés és biztonsági mentések, rangsor pénz szerint, heti ranglista, barátok. Nem kér valódi nevet és e-mail-címet, IP-címet nem tárol.
import { hetOk } from './het.js';
import { nevKulcs, nevNez } from './nev.js';
const A32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', NAP = 864e5, ORA = 36e5, MAX = 900e3, BARAT = 50, SZO = 32, LAP = 50;
const FEJ = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, PUT, DELETE', 'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '86400' };
const ki = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...FEJ, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
class Hiba extends Error { constructor(s, h, o) { super(h); this.s = s; this.o = o; } }
const jel = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => A32[b & 31]).join('');
const lenyomat = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lovarda:' + s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const egesz = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const nevOk = o => egesz(o.a, 0, SZO - 1) && egesz(o.b, 0, SZO - 1) && egesz(o.n, 10, 99);
async function test(q, max = 2e3) { // a hosszt olvasás közben is nézzük, mert a fejléc hiányozhat vagy hazudhat
  if (+q.headers.get('content-length') > max) throw new Hiba(413, 'nagy'); const R = q.body?.getReader(), D = new TextDecoder(); let s = '', n = 0;
  if (R) for (;;) { const { done, value } = await R.read(); if (done) break; n += value.length; if (n > max) { await R.cancel(); throw new Hiba(413, 'nagy'); } s += D.decode(value, { stream: true }); }
  let o; try { o = JSON.parse(s + D.decode()); } catch {} if (!o || typeof o !== 'object') throw new Hiba(400, 'keres'); return o;
}
async function ki_az(q, db) {
  const m = /^Bearer ([2-9A-HJ-NP-Z]{16})$/.exec(q.headers.get('authorization') || ''), j = m && await db.prepare('SELECT id, kod, a, b, n, s, lat FROM jatekos WHERE k = ?').bind(await lenyomat(m[1])).first();
  if (!j) throw new Hiba(401, 'kulcs'); if (Date.now() - j.lat > NAP) await db.prepare('UPDATE jatekos SET lat = ? WHERE id = ?').bind(Date.now(), j.id).run(); return j;
}
const META = 'rev, at, nap, penz, nev', nev = x => ({ a: x.a, b: x.b, n: x.n, ...(x.s ? { s: x.s } : {}) });
// saját név: szabályos, nem csúnya, és másé sem; vissza: [név, kulcs], üresen a véletlen név marad
const sajat = async (o, db, id) => { if (o.s == null) return [null, null]; const [s, h] = nevNez(o.s); if (h) throw new Hiba(400, h); const k = nevKulcs(s); if (await db.prepare('SELECT 1 FROM jatekos WHERE sk = ? AND id != ?').bind(k, id).first()) throw new Hiba(400, 'nevfoglalt'); return [s, k]; };
// régi böngésző nem tud kicsomagolni, annak ?sima=1 esetén mi tesszük meg
const sima = async (m, u) => { if (u.searchParams.has('sima') && m.adat[0] === 'g') m.adat = 'j' + await new Response(new Blob([Uint8Array.from(atob(m.adat.slice(1)), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); return m; };
// biztonsági mentés a mostani online mentésből, ha az utolsó régebbi ennyinél. Marad az utolsó 8, és az utolsó 7 játszott nap utolsó mentése.
const bizt = (db, id, t, koz) => db.batch([
  db.prepare('INSERT INTO bizt (id, rev, at, nap, penz, nev, adat) SELECT id, rev, at, nap, penz, nev, adat FROM ment WHERE id = ?1 AND NOT EXISTS (SELECT 1 FROM bizt WHERE id = ?1 AND at > ?2) ON CONFLICT DO NOTHING').bind(id, t - koz),
  db.prepare('DELETE FROM bizt WHERE id = ?1 AND at NOT IN (SELECT at FROM bizt WHERE id = ?1 ORDER BY at DESC LIMIT 8) AND at NOT IN (SELECT MAX(at) FROM bizt WHERE id = ?1 GROUP BY at / 86400000 ORDER BY 1 DESC LIMIT 7)').bind(id)]);
const UT = {
  async 'POST uj'(q, db) { // új játékos: a belépőkód csak most, egyszer megy ki
    const o = await test(q); if (!nevOk(o)) throw new Hiba(400, 'nev'); const t = Date.now(), [s, sk] = await sajat(o, db, 0);
    for (let i = 0; i < 4; i++) { const k = jel(16), kod = jel(8); const r = await db.prepare('INSERT INTO jatekos (k, kod, a, b, n, uj, lat, s, sk) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(await lenyomat(k), kod, o.a, o.b, o.n, t, t, s, sk).run(); if (r.meta.changes) return { kulcs: k, kod, nev: nev({ ...o, s }), ment: null }; }
    throw new Hiba(503, 'foglalt');
  },
  async 'GET en'(q, db, j) { return { kod: j.kod, nev: nev(j), ment: await db.prepare(`SELECT ${META} FROM ment WHERE id = ?`).bind(j.id).first() }; },
  async 'PUT nev'(q, db, j) { const o = await test(q); if (!nevOk(o)) throw new Hiba(400, 'nev'); const [s, sk] = await sajat(o, db, j.id); await db.prepare('UPDATE OR IGNORE jatekos SET a = ?, b = ?, n = ?, s = ?, sk = ? WHERE id = ?').bind(o.a, o.b, o.n, s, sk, j.id).run().then(r => { if (!r.meta.changes) throw new Hiba(400, 'nevfoglalt'); }); return { nev: nev({ ...o, s }) }; },
  async 'DELETE en'(q, db, j) { await db.batch(['ment WHERE id = ?1', 'bizt WHERE id = ?1', 'het WHERE id = ?1', 'barat WHERE x = ?1 OR y = ?1', 'jatekos WHERE id = ?1'].map(s => db.prepare('DELETE FROM ' + s).bind(j.id))); return { ok: 1 }; },
  async 'GET ment'(q, db, j, u) {
    const m = await db.prepare(`SELECT ${META}, adat FROM ment WHERE id = ?`).bind(j.id).first(); if (!m) throw new Hiba(404, 'nincs'); return sima(m, u);
  },
  // rev: melyik állapotra épül a mentés. Ha közben másik eszköz mentett, nem írjuk felül, hanem visszaszólunk.
  async 'PUT ment'(q, db, j) {
    const o = await test(q, MAX), t = Date.now(); if (!egesz(o.rev, 0, 1e12) || !egesz(o.nap, 1, 1e6) || !Number.isSafeInteger(o.penz) || typeof o.nev !== 'string' || typeof o.adat !== 'string' || !/^(g[A-Za-z0-9+/]+={0,2}|j\{[\s\S]*\})$/.test(o.adat)) throw new Hiba(400, 'keres');
    const r = await db.prepare('INSERT INTO ment (id, rev, at, nap, penz, nev, adat) SELECT ?1, ?2 + 1, ?3, ?4, ?5, ?6, ?7 WHERE ?2 = 0 OR EXISTS (SELECT 1 FROM ment WHERE id = ?1) ON CONFLICT (id) DO UPDATE SET rev = excluded.rev, at = excluded.at, nap = excluded.nap, penz = excluded.penz, nev = excluded.nev, adat = excluded.adat WHERE ment.rev = ?2').bind(j.id, o.rev, t, o.nap, o.penz, o.nev.slice(0, 40), o.adat).run();
    if (!r.meta.changes) throw new Hiba(409, 'masik', { ment: await db.prepare(`SELECT ${META} FROM ment WHERE id = ?`).bind(j.id).first() });
    await bizt(db, j.id, t, ORA).catch(e => console.error('bizt', e?.message)); return { rev: o.rev + 1, at: t }; // a mentés akkor is kész, ha a másolat nem sikerül
  },
  // biztonsági mentések: óránként a mentéssel együtt, és minden belépéskor (POST) készülnek
  async 'POST bizt'(q, db, j) { await bizt(db, j.id, Date.now(), -1); return { ok: 1 }; },
  async 'GET bizt'(q, db, j, u) {
    if (!u.searchParams.has('rev')) return { lista: (await db.prepare(`SELECT ${META} FROM bizt WHERE id = ? ORDER BY at DESC`).bind(j.id).all()).results };
    const m = await db.prepare(`SELECT ${META}, adat FROM bizt WHERE id = ? AND rev = ?`).bind(j.id, +u.searchParams.get('rev') || 0).first(); if (!m) throw new Hiba(404, 'nincs'); return sima(m, u);
  },
  // minden játékos pénz szerint, 50-es lapokban. Csak a becenév és a pénz megy ki, kód és azonosító soha.
  async 'GET rang'(q, db, j, u) {
    const tol = +(u.searchParams.get('tol') || 0); if (!egesz(tol, 0, 1e6)) throw new Hiba(400, 'keres');
    const [L, en, db_] = await db.batch([
      db.prepare('SELECT j.a, j.b, j.n, j.s, m.penz, j.id = ?1 AS en FROM ment m JOIN jatekos j ON j.id = m.id ORDER BY m.penz DESC, m.id LIMIT ?2 OFFSET ?3').bind(j.id, LAP, tol),
      db.prepare('SELECT penz, (SELECT COUNT(*) FROM ment g WHERE g.penz > m.penz OR g.penz = m.penz AND g.id < m.id) + 1 AS hely FROM ment m WHERE id = ?').bind(j.id),
      db.prepare('SELECT COUNT(*) AS n FROM ment')]);
    return { lista: L.results.map(x => ({ ...nev(x), penz: x.penz, en: x.en })), tol, hely: en.results[0]?.hely ?? null, penz: en.results[0]?.penz ?? null, ossz: db_.results[0].n };
  },
  async 'POST het'(q, db, j) { // v: századokban, a kisebb a jobb
    const o = await test(q), t = Date.now(); if (!Number.isInteger(o.v) || !hetOk(o.het, o.v, t)) throw new Hiba(400, 'eredmeny');
    await db.prepare('INSERT INTO het (het, id, v, at) VALUES (?, ?, ?, ?) ON CONFLICT (het, id) DO UPDATE SET v = excluded.v, at = excluded.at WHERE excluded.v < het.v').bind(o.het, j.id, o.v, t).run(); return { ok: 1 };
  },
  async 'GET het'(q, db, j, u) {
    const h = u.searchParams.get('het') || ''; if (!/^\d{4}-\d{2}$/.test(h)) throw new Hiba(400, 'het'); const S = 'SELECT j.a, j.b, j.n, j.s, j.kod, h.v, j.id = ?2 AS en FROM ';
    const [top, bar, en, db_] = await db.batch([
      db.prepare(S + 'het h JOIN jatekos j ON j.id = h.id WHERE h.het = ?1 ORDER BY h.v, h.at LIMIT 20').bind(h, j.id),
      db.prepare(S + '(SELECT y AS id FROM barat WHERE x = ?2 UNION SELECT ?2) b JOIN jatekos j ON j.id = b.id LEFT JOIN het h ON h.het = ?1 AND h.id = j.id ORDER BY h.v IS NULL, h.v, h.at').bind(h, j.id),
      db.prepare('SELECT v, (SELECT COUNT(*) FROM het g WHERE g.het = h.het AND (g.v < h.v OR g.v = h.v AND g.at < h.at)) + 1 AS hely FROM het h WHERE het = ? AND id = ?').bind(h, j.id),
      db.prepare('SELECT COUNT(*) AS n FROM het WHERE het = ?').bind(h)]);
    return { top: top.results.map(({ kod, ...x }) => x), bar: bar.results, hely: en.results[0]?.hely ?? null, v: en.results[0]?.v ?? null, ossz: db_.results[0].n }; // idegen barátkódja nem megy ki
  },
  async 'POST barat'(q, db, j) {
    const o = await test(q), b = typeof o.kod === 'string' && await db.prepare('SELECT id, a, b, n, s FROM jatekos WHERE kod = ?').bind(o.kod).first(); if (!b) throw new Hiba(404, 'nincs'); if (b.id === j.id) throw new Hiba(400, 'sajat');
    const c = await db.prepare('SELECT MAX(c) AS c FROM (SELECT COUNT(*) AS c FROM barat WHERE x = ?1 UNION ALL SELECT COUNT(*) FROM barat WHERE x = ?2)').bind(j.id, b.id).first('c'); if (c >= BARAT) throw new Hiba(400, 'sok');
    await db.batch([[j.id, b.id], [b.id, j.id]].map(p => db.prepare('INSERT INTO barat (x, y) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(...p))); return { nev: nev(b) };
  },
  async 'DELETE barat'(q, db, j) { const o = await test(q); await db.prepare('DELETE FROM barat WHERE (x = ?1 AND y = (SELECT id FROM jatekos WHERE kod = ?2)) OR (y = ?1 AND x = (SELECT id FROM jatekos WHERE kod = ?2))').bind(j.id, String(o.kod)).run(); return { ok: 1 }; },
};
export default {
  async fetch(q, env) {
    if (q.method === 'OPTIONS') return new Response(null, { status: 204, headers: FEJ }); const u = new URL(q.url), ut = u.pathname.replace(/^\/v1\//, ''), f = u.pathname.startsWith('/v1/') && Object.hasOwn(UT, q.method + ' ' + ut) && UT[q.method + ' ' + ut];
    if (u.pathname === '/') return ki({ jatek: 'Lovarda Tycoon', ok: 1 }); if (!f) return ki({ hiba: 'ut' }, 404);
    try {
      const ip = q.headers.get('cf-connecting-ip') || '-'; for (const k of ut === 'uj' ? [env.KORLAT, env.UJKORLAT] : [env.KORLAT]) if (k && !(await k.limit({ key: ip })).success) throw new Hiba(429, 'sok');
      return ki(await f(q, env.DB, ut === 'uj' ? null : await ki_az(q, env.DB), u));
    } catch (e) { if (e instanceof Hiba) return ki({ hiba: e.message, ...e.o }, e.s); console.error(e?.message); return ki({ hiba: 'szerver' }, 500); }
  },
  // éjszakánként: a régi heti eredmények és az egy éve nem járt játékosok törlése
  async scheduled(c, env) {
    const t = Date.now(), db = env.DB; await db.prepare('DELETE FROM het WHERE at < ?').bind(t - 60 * NAP).run(); const R = 'SELECT id FROM jatekos WHERE lat < ?1';
    await db.batch([`ment WHERE id IN (${R})`, `bizt WHERE id IN (${R})`, `het WHERE id IN (${R})`, `barat WHERE x IN (${R}) OR y IN (${R})`, 'jatekos WHERE lat < ?1'].map(s => db.prepare('DELETE FROM ' + s).bind(t - 365 * NAP)));
  },
};
