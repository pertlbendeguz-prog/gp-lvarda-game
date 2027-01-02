# Kiadás az App Store-ban: teendők

A kód kész a vásárlásra és a jutalomreklámra, de most **teszt azonosítókkal** fut. Ezeket a lépéseket csak te tudod megcsinálni, mert a te fiókodhoz kötődnek.

## 1. Fiókok

- **Apple Developer Program** (fizetős, éves tagság). Enélkül nincs App Store és nincs vásárlás.
- App Store Connect, Business: **Paid Apps szerződés**, adó- és bankadatok. Amíg ez nincs meg, a termékek nem jelennek meg az appban.
- App Store Connect, Business: a kereskedői státusz (EU, DSA) kitöltése.
- **Google AdMob** fiók a reklámokhoz.

## 2. Termékek az App Store Connectben

Az azonosítónak betűre egyeznie kell. Az árat te állítod be, a játék az App Store-ból olvassa ki.

| Azonosító | Típus | Mit ad |
|---|---|---|
| `hu.gplovarda.tycoon.patko80` | Consumable | 80 arany patkó |
| `hu.gplovarda.tycoon.patko250` | Consumable | 250 arany patkó |
| `hu.gplovarda.tycoon.patko700` | Consumable | 700 arany patkó |
| `hu.gplovarda.tycoon.reklammentes` | Non-Consumable | Minden jutalom reklám nélkül, örökre |
| `hu.gplovarda.tycoon.kezdocsomag` | Non-Consumable | 120 patkó, 600 e Ft, rózsalugas, királykék klubszín |
| `hu.gplovarda.tycoon.vip30` | Non-Renewing Subscription | 30 nap: napi 5 patkó, reklám nélküli jutalmak, +4 óra távolléti bevétel |

Xcode-ban a Signing & Capabilities fülön add hozzá az **In-App Purchase** képességet.

## 3. AdMob

Hozz létre egy iOS appot és egy **Rewarded** hirdetési egységet, majd cseréld ki:

1. `ios/App/App/Info.plist`, `GADApplicationIdentifier`: a saját alkalmazásazonosítód (`~` jel van benne).
2. `www/js/monetization.js`, `CFG.adUnit`: a saját hirdetési egységed (`/` jel van benne).
3. `www/js/monetization.js`, `CFG.adTest`: `false`.
4. `Info.plist`, `SKAdNetworkItems`: a Google aktuális listája az AdMob iOS-dokumentációjából. Most csak a Google saját azonosítója van benne.
5. `npm run sync`

Amíg `adTest` igaz, csak Google-teszthirdetés jön, ezért nem jár pénz. Saját éles hirdetésre soha ne koppints teszteléskor.

A játék nem személyre szabott (`npa`), gyermekbarát beállítással kér reklámot, és nem kér követési engedélyt. Reklám magától sosem indul el.

## 4. Az App Store-adatlap

- **Adatvédelmi URL**: https://pertlbendeguz-prog.github.io/gp-lvarda-game/adatvedelem.html . Olvasd át, és írd bele a saját kapcsolattartási adatodat. Nem jogi tanács, közzététel előtt érdemes szakemberrel megnézetni.
- **App Privacy**: a Google hirdetési SDK miatt a reklámhoz kötődő adatokat be kell jelölni a Google AdMob útmutatója szerint. 3.13.0-tól a bekapcsolható online rész miatt a Gameplay Content és a User ID is bejelölendő (App Functionality, követés nélkül).
- **Kategória**: Játék, Szimuláció. Ne a Gyerekek (Kids) kategóriát válaszd, ott harmadik fél reklámjára külön, szigorú szabályok vannak.
- **Korhatár-kérdőív**: jelöld be, hogy van benne reklám és vásárlás. Szimulált szerencsejáték: **nincs**, mert a futamokra fogadás az appban ki van kapcsolva (`CFG.betApp` a `www/js/monetization.js`-ben). Ha bekapcsolod, ezt is jelölnöd kell, és magasabb lesz a korhatár. Ha zsákmányládára (loot box) kérdez rá: **igen**, mert a munkatársládák véletlen lapokat adnak, és a boltban vásárolt arany patkóért is vehetők. Az Apple előírja, hogy az esélyek vásárlás előtt látszódjanak: ez megvan (Emberek, Kártyák, „Ládát veszek, esélyek”). Belgiumban a pénzért vehető zsákmányláda szerencsejátéknak számít, ezt az országot a kiadásnál érdemes kihagyni, és más országok szabályait is nézd meg előtte.

## 5. Próba kiadás előtt

1. App Store Connect, Users and Access, Sandbox: hozz létre egy tesztfiókot.
2. TestFlighttal vagy Xcode-ból telepítsd igazi iPhone-ra.
3. Próbáld végig: mindegyik vásárlás, vásárlás közben bezárt app, visszaállítás, reklám végignézve és bezárva, repülőgép mód.

Böngészőben fizetés nélkül is végigpróbálhatod: `…/gp-lvarda-game/?bolt=teszt`. Kikapcsolás: `?bolt=ki`.

## Hogyan működik?

- Minden App Store-tranzakció csak egyszer ér. Előbb elmentjük a jóváírást, és csak utána zárjuk le az Apple felé, így félbeszakadt vásárlás sem vész el.
- A vásárolt patkó és a jogosultság nem a mentésben van, ezért mentési kóddal nem másolható. Az elfogyó patkó készülékhez kötött, ezt az App Store sem tudja visszaállítani. A Reklámmentesség és a kezdőcsomag visszaállítható.
