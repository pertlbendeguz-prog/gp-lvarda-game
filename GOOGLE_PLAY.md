# Kiadás a Google Playen: teendők

Az androidos app kész, és a GitHub egy gombnyomásra elkészíti. Ami hátravan, azt csak te tudod megcsinálni, mert a te nevedhez, pénzedhez és fiókodhoz kötődik. Haladj sorban, minden lépésnél ott van, mit írj be. A Google időnként átnevez egy-egy menüt: ha valami nem pont ezen a néven van ott, a hozzá leginkább hasonlót keresd.

**Amire szükséged lesz**

- Google-fiók, 25 dollár (egyszer kell kifizetni) és személyi igazolvány. A fiók tulajdonosának legalább 18 évesnek kell lennie.
- Egy igazi androidos telefon (Android 10 vagy újabb) néhány percre. Kölcsönkért is jó, iPhone nem.
- 12 ismerős androidos telefonnal, akik két hétig tesztelik a játékot. Ezt a Google minden új magánszemélytől kéri.

**Mennyi idő?** A kéthetes teszt és az elbírálások miatt a legjobb esetben is nagyjából három hét, mire a játék mindenkinek letölthető.

## 1. Fejlesztői fiók

1. Nyisd meg: https://play.google.com/console/signup , és jelentkezz be azzal a Google-fiókkal, amelyhez a játék tartozzon.
2. Fióktípusnak a **személyes** fiókot válaszd.
3. Fejlesztőnévnek azt írd, amit a játékosok lássanak (például `GP Lovarda`). Kapcsolattartó e-mailnek érdemes egy külön címet létrehozni, mert ez nyilvános lesz.
4. Fizesd be a 25 dollárt, és igazold magad a személyiddel.
5. Az eszköz igazolása: a kölcsönkért androidos telefonra telepítsd a **Play Console** appot, jelentkezz be a saját fiókoddal, és kövesd, amit kér. Utána kijelentkezhetsz, és visszaadhatod a telefont.

Ami rólad nyilvánosan látszik: a neved, az országod és a kapcsolattartó e-mail. A **lakcímedet csak akkor írja ki a Google, ha a játékkal pénzt keresel**. Ezért az első androidos változatban nincs vásárlás és nincs reklám (lásd a 10. pontot).

## 2. Feltöltési kulcs (egyszer kell)

A Google csak olyan csomagot fogad el, amelyet a te kulcsoddal írtak alá. A kulcs a te gépeden készül, és a repóba sosem kerül be.

1. Windowson: Start menü, írd be, hogy **PowerShell**, és nyisd meg.
2. Másold be ezt az egy sort, és nyomj Entert:

   ```
   irm https://raw.githubusercontent.com/pertlbendeguz-prog/gp-lvarda-game/main/tools/kulcs.ps1 | iex
   ```
3. Kétszer megnyit egy GitHub-oldalt, és megmondja, mit illessz be. Két titkot veszel fel: `PLAY_KULCS` és `PLAY_JELSZO`.
4. A Dokumentumok között lesz egy **Lovarda-kulcs** mappa. Csinálj róla másolatot, és ne küldd el senkinek. Ha elveszne, a Play Console-ban lehet új feltöltési kulcsot kérni.

## 3. A csomag elkészítése

1. Ebben a repóban: **Actions**, bal oldalt **Androidos app (Google Play)**, majd **Run workflow**. Pár perc múlva kész.
2. Kattints a futásra, és alul, az **Artifacts** résznél két fájlt találsz:
   - `LovardaTycoon-play-aab`: ezt kell a Play Console-ba feltölteni. Töltsd le, csomagold ki, a `.aab` fájl kell.
   - `LovardaTycoon-proba-apk`: ezt bárki azonnal felteheti egy androidos telefonra, a Play Áruház nélkül is. „Lovarda próba” néven, külön ikonnal települ.

Ha a `play-aab` hiányzik, a 2. lépés titkai még nincsenek meg.

## 4. Az app felvétele

Play Console, **Alkalmazás létrehozása**:

| Mező | Mit írj |
|---|---|
| Alkalmazás neve | Lovarda Tycoon |
| Csomag neve | `hu.gplovarda.tycoon` (betűre így, később nem változtatható) |
| Alapértelmezett nyelv | magyar |
| Alkalmazás vagy játék | Játék |
| Díjmentes vagy fizetős | Díjmentes |
| Nyilatkozatok | olvasd el, és pipáld be |

## 5. Áruházi adatlap

Minden kész van a repó `play` mappájában.

| Mező | Magyar | Angol (a fordításoknál vedd fel mellé az angolt) |
|---|---|---|
| Alkalmazás neve | `play/hu/nev.txt` | `play/en/nev.txt` |
| Rövid leírás | `play/hu/rovid-leiras.txt` | `play/en/rovid-leiras.txt` |
| Teljes leírás | `play/hu/teljes-leiras.txt` | `play/en/teljes-leiras.txt` |
| Telefonos képernyőképek | `play/kepek/hu` (8 kép) | `play/kepek/en` (8 kép) |
| Alkalmazásikon | `play/kepek/ikon-512.png` | ugyanaz |
| Kiemelt kép | `play/kepek/kiemelt-1024x500.png` | ugyanaz |

Kategória: **Szimuláció**.

## 6. Alkalmazástartalom

Play Console, **Irányelvek és programok**, **Alkalmazástartalom**. Mindegyiket ki kell tölteni:

| Kérdés | Válasz |
|---|---|
| Adatvédelmi irányelvek | https://pertlbendeguz-prog.github.io/gp-lvarda-game/adatvedelem.html |
| Hirdetések | Nem tartalmaz hirdetést |
| Alkalmazás-hozzáférés | Minden funkció elérhető bejelentkezés nélkül |
| Tartalombesorolás | Játék. Erőszak, ijesztő tartalom, szexualitás, káromkodás, drog, szerencsejáték: mind nem. Nincs csevegés, helymegosztás és digitális vásárlás. A lóárverésen csak játékpénz van. A webes változatban lehet játékpénzzel fogadni a futamokra, az appban ez ki van kapcsolva (`CFG.betApp` a `www/js/monetization.js`-ben). Ha bekapcsolod, a kérdőívben szimulált szerencsejátékot kell jelölnöd, ami magasabb korhatárral jár. A munkatársládák véletlen lapokat adnak, arany patkóért is vehetők: ha a kérdőív véletlen jutalomra kérdez rá, jelöld be, hogy van ilyen. Az androidos változatban patkót nem lehet pénzért venni, az esélyek a játékban látszanak. Ha egyszer vásárlás kerül bele, ezt a választ át kell írni. |
| Célközönség és tartalom | 9–12, 13–15, 16–17, 18 és felette |
| Adatbiztonság | 3.13.0-tól az online rész miatt: gyűjt adatot, de csak ha a játékos bekapcsolja. Alkalmazástevékenység (játékállás, heti eredmény) és felhasználói azonosító; titkosítva megy, törölhető, harmadik félnek nem adjuk át |
| Hirdetésazonosító | Nem használja |
| Hírek, állami app, pénzügyi funkciók, egészség | Egyik sem |

**Miért van benne a 9–12 éves korosztály?** A játék nekik is való, és az ikonja meg a képei rajzfilmszerűek. Ha kihagynád őket, a Google visszadobhatja azzal, hogy a játék láthatóan gyerekeknek is tetszik. Ilyenkor a Google családi szabályai is érvényesek: ezeknek a mostani változat megfelel, mert nincs benne reklám, adatgyűjtés és bejelentkezés.

Az EU-ban rákérdeznek a **kereskedői státuszra** is. Ha hobbiból csinálod és nem keresel vele, a „nem kereskedő” illik rád. Ez nem jogi tanács, a döntés a tiéd.

## 7. Zárt tesztelés: 12 ember, 14 nap

1. **Tesztelés és kiadás**, **Tesztelés**, **Zárt tesztelés**, a kész csatornánál **Csatorna kezelése**.
2. Országok: Magyarország, és ahol még van tesztelőd.
3. **Tesztelők** fül, **E-mail-lista létrehozása**: írd be az ismerőseid Gmail-címét. Jobb, ha 15-en vannak, mert ha bárki kilép és 12 alá mentek, a 14 nap nem számít folyamatosnak.
4. **Új kiadás létrehozása**, húzd be a `.aab` fájlt. A „Play alkalmazás-aláírás” maradjon bekapcsolva. A kibocsátási megjegyzés a `play/hu/ujdonsagok.txt`.
5. **Tovább**, majd **Közzététel megkezdése**. Az elbírálás pár napig tarthat.
6. Ha elfogadták, a **Tesztelők** fülön megjelenik egy link. Ezt küldd el a tesztelőknek.

Ezt írhatod nekik:

> Szia! Készítettem egy lovardás játékot, és a Google csak akkor engedi ki, ha 12 ember két hétig kipróbálja. Segítesz? Csak androidos telefonnal működik.
> 1. Nyisd meg ezt a linket azzal a Google-fiókkal, amelyiket megadtad: (IDE A LINK)
> 2. Nyomj rá, hogy tesztelő leszel, és telepítsd a játékot a Play Áruházból.
> 3. Két hétig ne töröld le és ne lépj ki a tesztből, és néha játssz vele egy kicsit.
> Ha valami furcsa, írd meg nekem. Köszi!

Írd fel, ki mit mondott: a következő lépésnél a Google rákérdez.

## 8. Éles hozzáférés és megjelenés

1. A 14. nap után a Play Console **Irányítópultján** megjelenik az **Éles hozzáférés igénylése** gomb.
2. Három rövid kérdéssor jön: hogyan találtál tesztelőket és mit mondtak, kinek szól a játék, és miért van kész. A saját tapasztalataidat írd le. Ehhez jól jön:
   - Kinek szól: lovakat szerető gyerekeknek és felnőtteknek, akik szeretnek építkezni és versenyezni.
   - Mitől más: a versenyeket te lovagolod, a csikók valódi öröklés szerint kapják a színüket, és nincs benne reklám.
3. Az elbírálás általában legfeljebb hét nap.
4. Utána **Éles** csatorna, **Új kiadás létrehozása**, ugyanaz a `.aab`, országnak mindenhol, és **Közzététel megkezdése**.

## 9. Ha később változik a játék

A weboldal magától frissül, az androidos app nem. Ha szeretnéd, hogy a Play Áruházban is az új változat legyen: futtasd le újra a 3. lépést, és töltsd fel a friss `.aab` fájlt. A sorszáma magától nagyobb lesz.

## 10. Vásárlás és reklám később

A bolt és a jutalomreklám most csak az iPhone-os appban van bekötve. Androidon azért maradt ki, mert:

- pénzkeresés esetén a Google kiírja a teljes lakcímedet,
- adó- és bankadatok kellenek hozzá,
- a gyerekeknek is szóló játék reklámjaira szigorúbb szabályok vannak, így az első elbírálás is nehezebb lenne.

Később bármikor beköthető. Addig a napi jutalmak Androidon ingyen járnak, arany patkót pedig játékkal lehet szerezni.

## 11. Huawei

Az app nem használ Google-szolgáltatást, ezért Google nélküli Huawei telefonra is feltelepíthető, és a Huawei saját áruházába (AppGallery) is feltölthető. Ahhoz külön, ingyenes Huawei fejlesztői fiók kell.

## Források

- [Kezdő lépések a Play Console-ban](https://support.google.com/googleplay/android-developer/answer/6112435?hl=hu) (díj, életkor, igazolás)
- [Az eszköz igazolása új fiókoknál](https://support.google.com/googleplay/android-developer/answer/14316361)
- [Milyen adatok látszanak nyilvánosan](https://support.google.com/googleplay/android-developer/answer/13628312?hl=hu)
- [A 12 tesztelő és a 14 nap](https://support.google.com/googleplay/android-developer/answer/14151465?hl=hu)
- [Zárt teszt beállítása](https://support.google.com/googleplay/android-developer/answer/9845334?hl=hu)
- [Célközönség](https://support.google.com/googleplay/android-developer/answer/9867159) és a [családi szabályok](https://support.google.com/googleplay/android-developer/answer/9893335)
