// Bolt: arany patkó tárca, App Store-vásárlás (StoreKit 2) és jutalomreklám (AdMob).
// A játék szabályai a sim.js-ben vannak, itt csak a vásárlás, a reklám és a jogosultság.
import * as M from './sim.js';
import * as SV from './save.js';
import { droid } from './android.js';

const ID = 'hu.gplovarda.tycoon.';
export const CFG = {
  // Kiadás előtt cseréld a saját AdMob-azonosítódra, és állítsd hamisra az adTest értékét (lásd APP_STORE.md).
  adUnit: 'ca-app-pub-3940256099942544/1712485313', adTest: true,
  // Csak a kábelen telepíthető próbaváltozatban igaz (az ios-ipa.yml állítja át): ott a vásárlás szimulált. A repóban maradjon hamis.
  proba: false,
  // A webes változatban nincs reklám, ezért ott a napi ajándékok reklám nélkül járnak.
  webFree: true, vipDays: 30, vipGems: 5, limit: { boost: 3, en: 3, epit: 5 },
  // Fogadás a futamokra. A telepített appban ki van kapcsolva, mert a szerencsejáték-utánzat miatt más korhatár és más célközönség kellene (lásd GOOGLE_PLAY.md és APP_STORE.md).
  betApp: false,
  // A Google Play-változatban most nincs vásárlás és reklám, ezért ott is ez a szabály érvényes (lásd GOOGLE_PLAY.md).
};
// k: c = elfogyó, n = végleges, v = 30 napos bérlet (nem újul meg magától)
export const PRODUCTS = {
  kezdocsomag:   { k: 'n', n: 'Kezdőcsomag', d: '120 patkó, 600 e Ft, rózsalugas és királykék klubszín. Egyszer vehető meg.', g: 120, i: 'gift' },
  reklammentes:  { k: 'n', n: 'Reklámmentesség', d: 'Örökre szól. Minden jutalmat reklám nélkül kapsz meg.', i: 'film' },
  vip30:         { k: 'v', n: 'VIP bérlet, 30 nap', d: 'Naponta 5 patkó, reklám nélküli jutalmak, és 4 órával hosszabb távolléti bevétel. Nem újul meg magától.', i: 'crown' },
  patko80:       { k: 'c', n: 'Egy marék patkó', d: '80 arany patkó', g: 80, i: 'patko' },
  patko250:      { k: 'c', n: 'Egy vödör patkó', d: '250 arany patkó', g: 250, i: 'patko' },
  patko700:      { k: 'c', n: 'Egy láda patkó', d: '700 arany patkó', g: 700, i: 'patko' },
};
export const shop = { gems: 0, adfree: 0, vip: 0, starter: 0, tx: [], src: {}, at: 0 };
export const app = !!window.Capacitor?.isNativePlatform?.();
export const betting = !app || CFG.betApp; // a weben a játékos a Beállításokban kapcsolhatja
let test = false; if (!app) try { const q = new URLSearchParams(location.search).get('bolt'); if (q === 'teszt') localStorage.setItem('lovarda2_bolt', '1'); if (q === 'ki') localStorage.removeItem('lovarda2_bolt'); test = localStorage.getItem('lovarda2_bolt') === '1'; } catch {}
export const mode = app && !droid ? (CFG.proba ? 'test' : 'app') : test ? 'test' : 'web'; // web: a bolt csak megmutatja, mi lesz az appban
export const shopOn = !droid; // az androidos appban a Bolt fül sem látszik
export const price = {}; export let ready = mode === 'test'; let onChange = () => {}, booted = null;
const call = (p, m, o = {}) => window.Capacitor.nativePromise(p, m, o), on = (p, e, f) => window.Capacitor.addListener(p, e, f);

export const vip = () => shop.vip > Date.now(), vipLeft = () => Math.max(0, Math.ceil((shop.vip - Date.now()) / 864e5));
export const noAds = () => !!shop.adfree || vip() || mode === 'web' && CFG.webFree;
M.wallet.n = () => shop.gems; M.wallet.take = n => { shop.gems = Math.max(0, shop.gems - n); SV.putShop(shop).catch(() => {}); };

/* ---------- jóváírás ---------- */
// Minden tranzakció csak egyszer ér: előbb tartósan elmentjük a jóváírást, és csak utána zárjuk le az App Store felé.
async function deliver(t) {
  const id = String(t.transactionId || ''), had = owned(String(t.productIdentifier || '').replace(ID, '')), key = String(t.productIdentifier || '').replace(ID, ''), P = PRODUCTS[key]; if (!id || !P) return false; let fresh = false;
  if (t.revocationDate) { if (!shop.src[key] || shop.src[key] === id) { if (key === 'reklammentes') shop.adfree = 0; if (key === 'vip30') shop.vip = 0; } if (!shop.tx.includes(id)) shop.tx.push(id); await SV.putShop(shop); onChange('price'); }
  else if (!shop.tx.includes(id)) {
    shop.tx.push(id); shop.src[key] = id; if (shop.tx.length > 400) shop.tx.splice(0, shop.tx.length - 400); fresh = true;
    if (P.g && !had) shop.gems += P.g * Math.max(1, t.quantity || 1); if (key === 'reklammentes') shop.adfree = 1; if (key === 'kezdocsomag') shop.starter = 1;
    if (P.k === 'v') { const from = Date.parse(t.purchaseDate) || Date.now(); shop.vip = Math.max(shop.vip, from) + CFG.vipDays * 864e5; }
    await SV.putShop(shop);
  }
  if (mode === 'app') await call('NativePurchases', 'finishTransaction', { transactionId: id }).catch(() => {});
  if (fresh) onChange('grant', key); return fresh;
}
// a kezdőcsomag játékbeli része mentésenként egyszer jár
export function starter(S) { if (!shop.starter || S.got.start) return false; S.got.start = 1; M.pay(S, 600e3, 'Csomag'); S.free.lugas = (S.free.lugas || 0) + 1; if (!S.cols.includes('kek')) S.cols.push('kek'); return true; }
export function vipGift(S) { if (!vip() || !S.dq || S.dq.vip) return false; S.dq.vip = 1; M.addGems(S, CFG.vipGems); return true; }

/* ---------- App Store ---------- */
export const boot = f => { if (f) onChange = f; return booted ||= (async () => {
  const o = await SV.getShop(); if (o) Object.assign(shop, o); onChange('load'); if (mode !== 'app') return;
  try {
    await call('NativePurchases', 'configure', { autoFinishTransactions: false }).catch(() => {}); on('NativePurchases', 'transactionUpdated', t => { deliver(t).catch(() => {}); });
    await sweep(); await prices();
  } catch {}
})(); };
// utólag jóváhagyott (szülői engedélyes) vagy félbeszakadt vásárlás: visszatéréskor és a bolt megnyitásakor is megnézzük
export const check = () => mode === 'app' && booted ? booted.then(sweep).catch(() => 0) : Promise.resolve(0);
async function sweep() { let n = 0; for (const [m, k, a] of [['getUnfinishedTransactions', 'transactions', {}], ['getPurchases', 'purchases', { onlyCurrentEntitlements: true }]]) try { for (const t of (await call('NativePurchases', m, a))[k] || []) if (await deliver(t)) n++; } catch {} return n; }
export async function prices() { if (mode !== 'app') return; try { const r = await call('NativePurchases', 'getProducts', { productIdentifiers: Object.keys(PRODUCTS).map(k => ID + k), productType: 'inapp' }); for (const p of r.products || []) price[p.identifier.replace(ID, '')] = String(p.priceString).replace(/[.,]00(?!\d)/, ''); ready = Object.keys(price).length > 0; onChange('price'); } catch { ready = false; } }
export const owned = k => k === 'reklammentes' ? !!shop.adfree : k === 'kezdocsomag' ? !!shop.starter : false;
export async function buy(k) { // ok | cancel | pending | err | web
  if (mode === 'web') return 'web'; if (owned(k)) return 'ok'; if (mode === 'test') { await deliver({ transactionId: 'teszt-' + Date.now(), productIdentifier: ID + k, purchaseDate: new Date().toISOString() }); return 'ok'; }
  try { await deliver(await call('NativePurchases', 'purchaseProduct', { productIdentifier: ID + k, productType: 'inapp', isConsumable: PRODUCTS[k].k === 'c', autoAcknowledgePurchases: false })); return 'ok'; }
  catch (e) { const m = String(e?.message || e); if (!/cancel|pending/i.test(m)) console.warn('Bolt: ' + m); return /cancel/i.test(m) ? 'cancel' : /pending/i.test(m) ? 'pending' : 'err'; }
}
export async function restore() { if (mode !== 'app') return 0; await call('NativePurchases', 'restorePurchases'); return sweep(); }

/* ---------- jutalomreklám: csak akkor indul, ha a játékos kéri ---------- */
let adOn = false, loaded = false, busy = false; export let privacy = false;
async function adInit() {
  if (adOn) return; try { let c = await call('AdMob', 'requestConsentInfo'); if (c.status === 'REQUIRED' && c.isConsentFormAvailable) c = await call('AdMob', 'showConsentForm'); privacy = c.privacyOptionsRequirementStatus === 'REQUIRED'; if (c.canRequestAds === false) throw new Error('nincs hozzájárulás'); } catch (e) { if (/hozzájárulás/.test(e?.message)) throw e; }
  await call('AdMob', 'initialize', { tagForChildDirectedTreatment: true, maxAdContentRating: 'General', initializeForTesting: CFG.adTest }); adOn = true;
}
const load = async () => { await call('AdMob', 'prepareRewardVideoAd', { adId: CFG.adUnit, npa: true, isTesting: CFG.adTest }); loaded = true; };
const soon = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('túl lassú')), ms))]);
export const privacyForm = () => call('AdMob', 'showPrivacyOptionsForm');
// igaz: jár a jutalom, hamis: a játékos bezárta, hiba: most nincs reklám
export async function reward(show) {
  if (noAds()) return true; if (busy) return false; busy = true;
  try {
    if (mode === 'test' && !app) return await show(); await adInit(); if (!loaded) await soon(load(), 15000); loaded = false;
    const won = await new Promise((res, no) => { let w = false; const subs = [], end = f => { subs.forEach(s => s.remove()); f(); }; subs.push(on('AdMob', 'onRewardedVideoAdReward', () => { w = true; }), on('AdMob', 'onRewardedVideoAdDismissed', () => setTimeout(() => end(() => res(w)), 250)), on('AdMob', 'onRewardedVideoAdFailedToShow', () => end(() => no(new Error('nem indult el'))))); call('AdMob', 'showRewardVideoAd').then(() => { w = true; }).catch(e => end(() => no(e))); });
    load().catch(() => {}); return won;
  } finally { busy = false; }
}
