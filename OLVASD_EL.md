# Lovarda Tycoon 2, telefonra

Többféleképpen kerülhet fel a telefonra. Az első a leggyorsabb, iPhone-on és Androidon is megy.

## 1. Kezdőképernyős app (ajánlott, ingyenes, nem jár le)

A játék minden `main` ágra kerülő módosítás után magától frissül (Actions fül, „Lovarda”).

Nyisd meg: https://pertlbendeguz-prog.github.io/gp-lvarda-game/

- **iPhone-on Safariban**: Megosztás, **Főképernyőhöz adás**.
- **Androidon Chrome-ban**: a jobb felső menüben **Hozzáadás a kezdőképernyőhöz**, majd **Telepítés**.

Saját ikonnal, teljes képernyőn, internet nélkül is indul. A mentés a telefonon marad. A címet a barátaidnak is elküldheted.

## 2. Androidos app

- **Kipróbálni**: ebben a repóban **Actions, „Androidos app (Google Play)”, Run workflow**, és a futás alján a `LovardaTycoon-proba-apk`. Kicsomagolva bármelyik androidos telefonra feltehető (a telefon rákérdez, engeded-e az ismeretlen forrást).
- **Kiadni a Google Playen**: lépésről lépésre a `GOOGLE_PLAY.md` írja le. Az áruházi szövegek és képek a `play` mappában vannak.

## 3. Valódi iPhone-app Mac nélkül (IPA)

1. Ugyanebben a repóban: **Actions, „iPhone telepítőfájl (IPA) Mac nélkül”, Run workflow**. Egy GitHub-os Mac lefordítja az appot.
2. Töltsd le az elkészült `LovardaTycoon.ipa` fájlt.
3. Windowsról a Sideloadly vagy az AltStore programmal, a saját Apple ID-ddal telepítheted. Ingyenes Apple ID-val 7 naponta újra kell telepíteni.
4. A telefonon: Beállítások, Általános, VPN és eszközkezelés, ott bízz meg a saját fiókodban.

## 4. Valódi iPhone-app Mackel

```
npm install
npx cap sync ios
open ios/App/App.xcodeproj
```
Xcode-ban a Signing & Capabilities fülön válaszd ki a saját Apple ID-dat, válaszd ki a telefont, és Run.
Az App Store-hoz szükséges lépések (termékek, AdMob, adatlap): `APP_STORE.md`.

## Amit tudni érdemes

- Az androidos app a GitHubon készül, és emulátoron végig lett próbálva Android 14-en, 16-on és 17-en. Nincs benne vásárlás és reklám, az okát lásd: `GOOGLE_PLAY.md`.
- Az iPhone-app a GitHub Macjén lefordul. A vásárlást és a reklámot valódi iPhone-on, App Store-tesztfiókkal még ki kell próbálni, lásd `APP_STORE.md`.
- Fejlesztéshez: a játék a `www` mappában van, build lépés nélkül. A számok hangolása: `www/js/data.js`. Szabályok: `sim.js`, a lovak színeié és jegyeié (gének, öröklés, fajtánként lehetséges színek, hóka, kesely láb, színnevek): `szin.js`, a hozzájuk tartozó esélyek a `data.js` fajtáinál (`g`, `mj`, `sh`), a kirajzolásuk az `art.js` `coatColors` függvényében és a `horse.js` szőr-árnyalójában van. A gazdaság szabályai (boxok, ridegtartás, kaszálók, szövetkezet, egyesület, nyergek): `gazda.js`. A galopp-pálya, a hajtópálya, a lovas szálló és a nagy nyergesház szabályai: `birtok.js`, lapjaik: `birtokui.js`, épületeik: `telepek.js`. Kocsik és hámok: `kocsi.js`, a kocsikázás és az akadályhajtás: `drive.js`, az utat mutató nyilak: `nyil.js`, a galopp- és ügetőfutam: `race.js`, a futó lovak mozgása: `futam.js` (ez számolja a nem nézett futamokat is), a szulky és a rajtautó: `szulky.js`, a nyergesház belülről: `nyerges.js`. Az ügető szabályai: `ugeto.js`. A fogadás mezőnye, szorzói és kifizetése: `fogadas.js`, lapjai: `fogadasui.js`, számai a `data.js`-ben (`BETS`, `BETW`). Ha a `futam.js`-ben változik a lovak mozgása, a `BETW` súlyait újra kell mérni, különben a szorzók nem a valódi esélyeket mutatják. A telepített appban nincs fogadás (`CFG.betApp` a `monetization.js`-ben). A western edzés és a hordókerülés szabályai: `western.js`, az aréna épülete: `westerntelep.js`, a futam: `rodeo.js`. Ládák és munkatárskártyák: a szabályok a `kartya.js`-ben, a kártyák, az esélyek és a hatások számai a `data.js`-ben (`CARD`, `CHEST`, `KAEFF`), a lapok a `kartyaui.js`-ben, a ládanyitás jelenete a `lada.js`-ben. A széna férőhelye a `HAYCAP` (szénatároló) és a `BALA` (bálatelep) táblában van, szintenként; a kettő közös lapját a `ui.js` `hayBld` függvénye rajzolja. Az évszakos árak (`HAYP`) és a szerződő vevők (`VEVO`) a `data.js`-ben, az aszály, a kemény tél, a háromféle bála és a szénaszerződések szabályai a `szena.js`-ben, lapjuk a `szenaui.js`-ben. A ládák ára patkóban a `CHEST` `g` mezője, a dobogós helyek ládái a `DOBOGO` táblában vannak. A lovak mozgásigénye, a jártatógép, a szolárium, az úsztatás és a lóterápia: `mozgas.js`, épületeik: `mozgastelep.js`. Családfa, vérvonalak és tenyésztési napló: `csalad.js`, a hozzájuk tartozó lapok: `lovasui.js`. Patak és tó: `patak.js`, napszakok, lámpák, köd: `fenyek.js`, háttérhangok: `hangtaj.js`. Az év eseményeinek szabályai (lóárverés, tábor, lovasünnep, szüret, heti kihívás): `esemeny.js`, lapjaik: `esemenyui.js`, jeleneteik: `arveres.js`, `unnep.js`, `felvonulas.js`, a táborhely és a gyerekek: `tabor.js`. Etetési terv: `etetes.js`. A falu szabályai: `kozseg.js`, a bejárható falu: `falu.js`, lakói: `nepek.js`. Saját pálya: a nyomvonal, a csillagok és a pályakód `palya.js`, a szerkesztő `palyaterv.js`, az akadályok `akadaly.js`. Nevelés, belovaglás, kedvenc ló, mentett lovak és tanítványok szabályai: `nevelo.js`; állatok, vihar, kert, téli bunda, sétány, utak és kerítések, kunyhó: `udvar.js`. Ezek lapjai: `tanyaui.js`, gombjaik: `tanyaact.js`, a tanyán álló részeik: `tanyatelep.js`, a közeli foglalkozások (simogatás, kötőfék, nyereg, mentett ló): `bizalom.js`, az éjszaka a kunyhónál: `kunyho.js`, a kilovagláskor elkísérő kutya: `kiseret.js`. Az öt új versenyszám szabályai: `sport.js`, lapjaik: `sportui.js`, gombjaik: `sportact.js`, jeleneteik: `ugyespalya.js`, `tavlov.js`, `ijaszpalya.js`, `polopalya.js`, `ejszaka.js`, a téli szánúté: `szanut.js`; a közös alapjuk (színtér, irányítás, kamera, nézők) a `jelenet.js`, a tűz, a pára, a hószemcsék és a lámpások a `hangulat.js`. Lovastúrák: a szabályok `tura.js`, a táj és az útvonalak `turavilag.js`, a tárgyak és a látnivalók `turahely.js`, maga a túra `turaut.js`, a lapok `turaui.js`, a gombok `turaact.js`. A tanya titka: a fejezetek `titok.js`, a nyomok a kilovagláson `nyomok.js`, a zárófilm `hazater.js`. Ezek lapjai: `ujui.js`. Az új játékosok bevezetője (nyitófilm és Pista bácsi tippjei): `bevezeto.js`. Az angol nyelv: `nyelv.js`, a szótára `en.js`: a játék magyarul íródik, a kulcs a magyar szöveg, a változó részek helyén `{}` áll. Ha új magyar szöveg kerül a játékba, a fordítását ide kell felvenni; amíg nincs bent, angolul is magyarul látszik. Épületek és tárgyak: `art.js` és `telep.js`, anyagok, talaj, fű és ég: `look.js`, ló és járásmódok: `horse.js`, emberek: `person.js`, tanya: `world.js`, kaszálók: `field.js`, istálló belülről: `barn.js`, kaszálás traktorral: `mow.js`, versenyek: `show.js`, kilovaglás: `ride.js`, felület: `ui.js` és `farmui.js`, bolt és reklám: `monetization.js`. Ami csak androidos telefonon kell (Vissza gomb, mentő ablak, galéria, megosztás): `android.js`, a natív párja `android/app/src/main/java/hu/gplovarda/tycoon/Lovarda.java`.
- A ló és az ember testét a `tools/gen-horse.mjs` és a `tools/gen-person.mjs` állítja elő (`npm i meshoptimizer`, majd `MESHOPT=<az index.js útja> node tools/gen-horse.mjs`), az eredmény a `horse-data.js` és a `person-data.js`. Gyors próbához a ló testéről: `GYORS=1 KI=proba.js` ugyanezzel a paranccsal (kb. 10 mp). A nyergeket, az alátéteket, a hevedert és a kantárt a `www/js/szerszam.js` építi fel induláskor, a kész lótesthez mérve; a nyeregfajták alakja ott a `KIND` táblában van.
- Az ikon forrása a `tools/ikon.svg`, ebből készülnek a `www/icons` képei és az iPhone-app ikonja. Az androidos ikonokat és az indítóképet a `node tools/android-ikon.cjs` rajzolja újra belőle.
- Az `ios/App/App/public` a `www` másolata. Módosítás után `npm run sync`, ellenőrzés: `npm run check`. Az androidos app a `www` mappát fordításkor magától bemásolja.
- Helyi próba: `npx serve www`.
- Az építési idők az árból jönnek: `EPIT` a `www/js/data.js`-ben (első épület ideje, növekedés, leghosszabb idő, patkóár), a napi reklámos vagy ingyenes befejezések száma `CFG.limit.epit` a `www/js/monetization.js`-ben.
- Teljesítmény: a `latoter.js` válogatja ki minden kép előtt, mi látszik, és minek az árnyéka ér be a képre (fű, fák, talaj, lovak, emberek), ez darabolja fel a nagy hálókat, és ez dönti el, változott-e valami szünetben; a lap mögötti kép sávja és a szünet a `main.js` `draw` függvényében van. A kép ettől nem változhat: ha ezekhez nyúlsz, vesd össze a régi és az új képet képpontonként.
- Online rész: a szerver a `szerver` mappában van (leírása: `szerver/OLVASD_EL.md`), a játékbeli fele az `online.js` (belépés, mentés, ranglista, rangsor, online biztonsági mentések; az eszközön lévőké a `save.js`-ben van) és az `onlineui.js` (lapok). A szerver címe a `data.js` elején a `SZERVER`; ha üres, a játék az online részek nélkül fut.
- Új verziónál növeld a verziószámot a `www/sw.js` elején, a `www/js/data.js` elején (`VER`, ez látszik a Beállítások alján) és a `package.json`-ban, írd be a változásokat magyarul és angolul a `www/js/frissitesek.js` elejére (ezt mutatja a Beállítások, Frissítések lap), új fájlnál pedig vedd fel az ottani listába is, különben internet nélkül nem indul a játék.
- Androidra helyben: `npm ci && npx cap sync android`, majd az `android` mappában `./gradlew assembleDebug` (JDK 21 és Android SDK kell hozzá).

A three.js (MIT), valamint a Sansita, az Asap és a Caveat betűtípus (SIL OFL) szabadon terjeszthető.
