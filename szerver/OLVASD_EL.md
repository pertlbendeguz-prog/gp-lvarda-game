# A játék szervere

Online mentés, biztonsági mentések, heti ranglista, pénz szerinti rangsor és barátok. Cloudflare Worker (`src/index.js`) és D1-adatbázis (`migrations`). Nem kér valódi nevet és e-mail-címet, a belépőkódnak csak a lenyomatát tárolja.

## Próba helyben

```
npx wrangler d1 migrations apply lovarda --local
npx wrangler dev
node teszt.mjs http://localhost:8787
```

## Élesítés

1. Az adatbázis már megvan (EU), az azonosítója a `wrangler.jsonc`-ben van. Új fiókban: `npx wrangler d1 create lovarda --jurisdiction eu`, és a kapott azonosító kerül a `database_id` sorba.
2. `npx wrangler d1 migrations apply lovarda --remote`
3. `npx wrangler deploy`. A kiírt cím kerül a `www/js/data.js` `SZERVER` sorába.

Az API-kulcsot soha ne tedd fájlba.

## Amit tudni érdemes

- A mentés sorszámot (`rev`) kap. Ha közben másik eszköz mentett, a szerver 409-et ad, és a játékos választ.
- Rangsor: `GET rang?tol=0`, pénz szerint csökkenő sorrendben, lapokra osztva. Csak a becenevet, a pénzt és a helyezést adja vissza, kódot soha. A pénz a mentéssel együtt érkezik (`ment.penz`), ezért minden mentéskor frissül.
- Biztonsági mentések: a `bizt` tábla (0003-as migráció). Mentéskor készül egy, ha az előző egy óránál régebbi, és minden belépéskor. Az utolsó nyolc marad meg, és az utolsó hét játszott nap utolsó másolata. `GET bizt` a lista, `GET bizt?rev=…` egy másolat.
- A heti kihívás szabályait a `src/het.js` ismétli. Ha a játékban változik a hét feladata, a táv vagy a mérce, itt is át kell írni; a `teszt.mjs` szól, ha eltérnek.
- A szerver csak a lehetetlen eredményt szűri ki. Aki ért hozzá, hamis, de hihető időt be tud küldeni.
- A becenév két szavának sorrendje az `online.js`-ben van, azt nem szabad átrendezni.
- A saját becenév szabályai és a tiltott szavak a `src/nev.js`-ben vannak. Ha egy rossz név mégis átjut, a Cloudflare oldalán a D1 konzolban vedd el (a játékos visszakapja a véletlen nevét): `UPDATE jatekos SET s = NULL, sk = NULL WHERE s = 'a név';`
- Éjszakánként törli a 60 napnál régebbi heti eredményeket és az egy éve nem járt játékosokat.
