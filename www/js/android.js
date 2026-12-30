// Ami csak androidos telefonon kell: a Vissza gomb, a képernyőszélek, és az androidos appban a mentés, a megosztás és a másolás.
const G = globalThis, C = G.Capacitor, web = !C && G.self === G.top && /Android|HarmonyOS|OpenHarmony/i.test(G.navigator?.userAgent || ''), MAX = 6;
export const droid = C?.getPlatform?.() === 'android'; // igaz, ha az androidos app fut (a böngésző nem az)

/* ---------- Vissza gomb: mindig a legfelső dolgot zárja be (ablakot, lapot, térképet), és csak ha már nincs mit, akkor lép ki ---------- */
// shut(): bezárja a legfelsőt, és igazat ad, ha volt mit; ask(): szól, hogy a következő nyomás már kilép
export function onBack({ shut, ask }) {
  if (droid) { let t = 0; C.addListener('App', 'backButton', () => { if (shut()) { t = 0; return; } if (Date.now() - t < 2600) { t = 0; C.nativePromise('App', 'minimizeApp', {}).catch(() => {}); } else { t = Date.now(); ask(); } }); return; }
  if (!web) return;
  // böngészőben: minden érintés letesz egy lépést az előzményekbe (legfeljebb hatot), a Vissza gomb ezeket fogyasztja. Érintés nélkül lerakott lépést a Chrome átugrana.
  let n = history.state?.lv || 0, own = false; const step = () => { if (n < MAX) try { history.pushState({ lv: n + 1 }, ''); n++; } catch {} }; addEventListener('pointerup', () => setTimeout(step), true);
  addEventListener('popstate', e => { n = e.state?.lv || 0; if (own) { own = false; return; } if (shut()) { if (!n) step(); return; } ask(); if (n) { own = true; history.go(-n); } });
}
// az app háttérbe kerül: a böngésző eseménye mellett ez biztosan szól, hogy menteni kell
export const onPause = f => { if (droid) C.addListener('App', 'pause', f); };

/* ---------- a saját androidos kiegészítőnk: android/app/src/main/java/hu/gplovarda/tycoon/Lovarda.java ---------- */
const call = (m, o) => C.nativePromise('Lovarda', m, o);
const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(b); });
// lovaglás és hajtás közben a képernyő szélén kezdett mozdulat ne legyen Vissza
let edge = false; export function edges(on) { if (!droid || on === edge) return; edge = on; call('szelek', { be: on }).catch(() => {}); }
// f: File. A telefon mentő ablaka nyílik meg; hamis, ha a játékos meggondolta magát
export const saveFile = async f => !!(await call('mentes', { nev: f.name, tipus: f.type, adat: await b64(f) })).ok;
// fénykép a galériába; hamis, ha a telefon régebbi, és helyette a megosztási ablak nyílt meg
export const savePic = async f => !!(await call('kep', { nev: f.name, tipus: f.type, adat: await b64(f) })).ok;
export const shareText = t => call('kuld', { szoveg: t });
export const copyText = async t => { if (droid) await call('masol', { szoveg: t }); else await navigator.clipboard.writeText(t); };
