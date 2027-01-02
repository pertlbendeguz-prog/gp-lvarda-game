// Lovarda Tycoon – adatok. Itt lehet a legkönnyebben hangolni a játékot.
export const VER = '3.14.0'; // a Beállítások alján látszik; ugyanez a szám kell a www/sw.js elejére és a package.json-ba, a változások pedig a frissitesek.js elejére
export const DAY_START = 360, DAY_END = 1200, SEASON_DAYS = 12;
export const SZERVER = 'https://lovarda.lovardasimulator.workers.dev'; // a játék szerverének címe (szerver mappa); amíg üres, az online részek nem látszanak
export const SEASONS = ['Tavasz', 'Nyár', 'Ősz', 'Tél'];
export const SLOT = 30;

// Fajták: [név, méret, zömökség, potenciál ugrás/díjlovaglás/állóképesség, nyugalom, ár-szorzó, színgének]
// Színgének (g): valószínűség, hogy egy allél domináns (E fekete, A agouti, C krém, G szürkülő, T tarka, R deres, L párducfoltos, D vadas). Ami nincs felsorolva, a fajtában nem fordul elő.
// mj: fejjegy és lábjegy hajlama, harmadiknak a legnagyobb fejjegy, ami még előfordul (szin.js, FEJ); sh: az árnyalat közepe és szórása, 0 világos, 99 sötét
export const BREEDS = {
  sport:   { n: 'Magyar sportló',      s: 1.02, w: 1.0,  p: [68, 64, 60], calm: 52, x: 1.15, g: { E: .55, A: .65, G: .07 }, mj: [.55, .45], sh: [48, 32] },
  osztrak: { n: 'Osztrák sportló',     s: 1.03, w: 1.0,  p: [72, 66, 58], calm: 58, x: 1.2,  g: { E: .58, A: .68, G: .08 }, mj: [.55, .48], sh: [50, 32] },
  furioso: { n: 'Furioso-North Star',  s: 1.02, w: 1.03, p: [66, 62, 66], calm: 55, x: 1.1,  g: { E: .72, A: .62 }, mj: [.35, .22], sh: [64, 24] },
  gidran:  { n: 'Gidrán',              s: 1.0,  w: .98,  p: [70, 58, 70], calm: 42, x: 1.15, g: { E: 0, A: .5 }, mj: [.72, .5], sh: [42, 34] },
  kisber:  { n: 'Kisbéri félvér',      s: 1.02, w: .95,  p: [73, 62, 72], calm: 38, x: 1.3,  g: { E: .35, A: .7 }, mj: [.55, .45], sh: [34, 30], met: .45 },
  noniusz: { n: 'Nóniusz',             s: 1.03, w: 1.12, p: [54, 58, 64], calm: 72, x: .9,   hs: 1.04, g: { E: .92, A: .42 }, mj: [.22, .08, 4], sh: [78, 16] },
  shagya:  { n: 'Shagya arab',         s: .95,  w: .93,  p: [60, 66, 78], calm: 50, x: 1.25, hs: .94, g: { E: .5, A: .6, G: .52 }, mj: [.5, .35], sh: [45, 30] },
  lipicai: { n: 'Lipicai',             s: .97,  w: 1.08, p: [50, 80, 58], calm: 66, x: 1.35, g: { E: .7, A: .5, G: .8 }, mj: [.12, .05, 3], sh: [60, 26] },
  hucul:   { n: 'Hucul',               s: .84,  w: 1.1,  p: [48, 46, 76], calm: 80, x: .65,  hs: 1.05, g: { E: .82, A: .72, T: .1, D: .36 }, mj: [.14, .06, 3], sh: [46, 30] },
  hafling: { n: 'Haflingi',            s: .87,  w: 1.12, p: [46, 54, 66], calm: 84, x: .75,  g: { E: 0, A: .5 }, mj: [.82, .12], sh: [36, 32], flax: 1 },
  friz:    { n: 'Fríz',                s: 1.02, w: 1.1,  p: [44, 78, 54], calm: 70, x: 1.35, hs: 1.03, g: { E: 1, A: 0 }, mj: [.2, 0, 2], sh: [90, 8], hair: 1.6 },
  teliver: { n: 'Angol telivér',       s: 1.03, w: .9,   p: [74, 58, 82], calm: 26, x: 1.3,  hs: .97, g: { E: .52, A: .74, G: .04 }, mj: [.62, .48], sh: [50, 32] },
  conne:   { n: 'Connemara póni',      s: .85,  w: 1.02, p: [66, 58, 62], calm: 74, x: .95,  hs: .97, g: { E: .65, A: .68, G: .32, C: .24 }, mj: [.28, .2], sh: [42, 30] },
  shetl:   { n: 'Shetlandi póni',      s: .62,  w: 1.2,  p: [34, 34, 52], calm: 78, x: .4,   hs: 1.12, g: { E: .55, A: .45, T: .3, R: .1, C: .1, D: .05 }, mj: [.35, .28], sh: [50, 36], hair: 1.4 },
  mura:    { n: 'Muraközi',            s: 1.06, w: 1.28, p: [36, 46, 70], calm: 90, x: .8,   hs: 1.07, g: { E: .3, A: .5, R: .1 }, mj: [.68, .5], sh: [52, 30], flax: 1 },
  quarter: { n: 'Quarter horse',       s: .95,  w: 1.1,  p: [52, 60, 64], calm: 76, x: 1.0,  g: { E: .42, A: .62, C: .22, R: .16, T: .05, D: .12 }, mj: [.62, .48], sh: [42, 32] },
  // 3.6: a western fajták és négy világjáró; L: párducfoltos szőr, met: fémes fény
  appa:    { n: 'Appaloosa',           s: .96,  w: 1.05, p: [54, 56, 70], calm: 72, x: 1.1,  g: { E: .52, A: .6, C: .07, R: .05, D: .05, L: .8 }, mj: [.4, .3], sh: [46, 36] },
  paint:   { n: 'Paint horse',         s: .95,  w: 1.1,  p: [54, 60, 64], calm: 75, x: 1.1,  g: { E: .45, A: .6, C: .15, D: .05, T: .85 }, mj: [.85, .7], sh: [44, 34] },
  musztang:{ n: 'Musztáng',            s: .9,   w: 1.03, p: [52, 46, 80], calm: 44, x: .8,   g: { E: .62, A: .7, C: .14, R: .16, D: .28, T: .12, L: .06, G: .05 }, mj: [.45, .38], sh: [46, 38] },
  criollo: { n: 'Criollo',             s: .9,   w: 1.12, p: [48, 52, 84], calm: 70, x: .95,  g: { E: .65, A: .7, C: .2, R: .2, D: .4, T: .08 }, mj: [.5, .42], sh: [44, 34] },
  morgan:  { n: 'Morgan',              s: .93,  w: 1.08, p: [56, 70, 68], calm: 74, x: 1.15, hs: .97, g: { E: .58, A: .64, C: .05 }, mj: [.35, .22], sh: [60, 30], hair: 1.3 },
  andaluz: { n: 'Andalúz',             s: .98,  w: 1.08, p: [54, 84, 58], calm: 68, x: 1.5,  g: { E: .84, A: .58, G: .6 }, mj: [.25, .14], sh: [58, 28], hair: 1.5 },
  akhal:   { n: 'Ahal-teke',           s: .99,  w: .88,  p: [66, 66, 86], calm: 34, x: 1.6,  hs: .98, g: { E: .58, A: .66, C: .46, G: .04 }, mj: [.5, .42], sh: [38, 34], met: 1 },
  shire:   { n: 'Shire',               s: 1.13, w: 1.3,  p: [32, 48, 66], calm: 90, x: 1.1,  hs: 1.06, g: { E: .88, A: .58, G: .17 }, mj: [1.1, 1], sh: [62, 26], hair: 1.25 },
  ugeto:   { n: 'Magyar ügető',        s: .99,  w: .96,  p: [48, 62, 80], calm: 58, x: 1.2,  g: { E: .6, A: .74, G: .03 }, mj: [.42, .34], sh: [56, 28] },
};
export const NAMES_K = ['Szellő', 'Csillag', 'Rege', 'Szikra', 'Boglárka', 'Fecske', 'Tündér', 'Holdfény', 'Mandula', 'Kökény', 'Pipacs', 'Mályva', 'Fruska', 'Ibolya', 'Napsugár', 'Dália', 'Zsálya', 'Berkenye', 'Délibáb', 'Kikelet', 'Sellő', 'Pille', 'Menta', 'Harmat'];
export const NAMES_M = ['Villám', 'Vándor', 'Bajnok', 'Zafír', 'Buksi', 'Pajkos', 'Sudár', 'Betyár', 'Táltos', 'Zivatar', 'Bakony', 'Bátor', 'Dongó', 'Huszár', 'Koppány', 'Mokány', 'Nimród', 'Rigó', 'Sólyom', 'Vitéz', 'Zsivány', 'Bodza', 'Kormos', 'Toldi'];
export const FIRST = ['Anna', 'Bence', 'Csenge', 'Dani', 'Emese', 'Feri', 'Gréta', 'Hanna', 'István', 'Juli', 'Kristóf', 'Luca', 'Máté', 'Nóra', 'Olivér', 'Petra', 'Réka', 'Szabolcs', 'Tímea', 'Zoli', 'Lili', 'Áron', 'Zoé', 'Marci', 'Dorka', 'Gergő', 'Flóra', 'Vince', 'Sára', 'Bálint'];
export const LAST = ['Kovács', 'Szabó', 'Tóth', 'Varga', 'Kiss', 'Molnár', 'Németh', 'Farkas', 'Balogh', 'Papp', 'Lakatos', 'Juhász', 'Takács', 'Fehér', 'Bíró', 'Sipos', 'Vass', 'Hegedűs'];

export const ATTR = ['Ugrás', 'Díjlovaglás', 'Állóképesség'];
export const ATTR_S = ['jump', 'dress', 'stam'];

// Vendégfoglalkozások
export const LESSON = {
  futo:  { n: 'Futószár',       d: 30, pay: 14000, en: 14, at: 'round', b: 'round', rep: 0,   a: 1 },
  ovi:   { n: 'Ovi Lovi',       d: 30, pay: 11000, en: 9,  at: 'round', b: 'round', rep: 20,  a: 1 },
  okt:   { n: 'Oktatás',        d: 60, pay: 24000, en: 22, at: 'sand',  b: 'sand',  rep: 0,   a: 1 },
  dij:   { n: 'Díjlovas edzés', d: 60, pay: 40000, en: 28, at: 'sand',  b: 'sand',  rep: 220, a: 1, lv: 2 },
  ugro:  { n: 'Ugróedzés',      d: 60, pay: 46000, en: 34, at: 'jump',  b: 'jump',  rep: 160, a: 0 },
  terep: { n: 'Tereptúra',      d: 90, pay: 52000, en: 36, at: 'trail', b: 'trail', rep: 120, a: 2 },
  west:  { n: 'Western',        d: 60, pay: 44000, en: 24, at: 'western', b: 'western', rep: 140, a: 2, w: 1 },
  ter:   { n: 'Lovasterápia',   d: 75, pay: 6000,  en: 9,  at: 'therapy', b: 'therapy', rep: 0, a: 1, ter: 1 },
};

// Épületek: ár szintenként, szükséges hírnév szintenként
export const BUILD = {
  stable: { n: 'Istálló', cost: [0, 380e3, 1.3e6, 4.2e6, 12e6, 28e6, 60e6], rep: [0, 0, 140, 340, 600, 740, 860], d: ['3 box', '6 box', '10 box', '14 box', '20 box', '24 box', '28 box'], up: 'Több ló fér el, és jobban pihennek éjjel.' },
  hay:    { n: 'Szénatároló', cost: [0, 160e3, 700e3, 2e6, 6e6, 14e6, 17e6, 21e6, 25e6, 30e6], rep: [0, 0, 150, 300, 420, 520, 620, 700, 780, 860], d: ['30 adag', '90 adag', '220 adag', '500 adag', '900 adag', '1500 adag', '2200 adag', '3100 adag', '4200 adag', '5500 adag'], up: 'Itt áll a széna és a szenázs. Nyáron olcsón bevásárolhatsz télre.' },
  bala:   { n: 'Bálatelep', cost: [1e6, 2e6, 3.6e6, 6e6, 9e6, 13e6, 18e6, 24e6, 31e6, 39e6], rep: [200, 260, 330, 410, 490, 570, 650, 720, 790, 850], d: ['+600 adag, letakart bálasor', '+1400 adag, két bálasor', '+2400 adag, három bálasor', '+3700 adag, négy bálasor', '+5200 adag, bálacsarnok', '+7000 adag, magasabb csarnok és traktor', '+9200 adag, két csarnok', '+11 800 adag, három csarnok', '+14 900 adag, magas csarnokok cseréptetővel', '+18 500 adag, nagy középső csarnok'], up: 'A szénatároló mellett áll, és hozzáadódik a férőhelyéhez.' }, // a Szénatároló lapján fejleszthető, a tároló alatt
  round:  { n: 'Futószárkör', cost: [0, 220e3, 5e6], rep: [0, 40, 480], d: ['Egy kör', 'Nagyobb, kerített kör', 'Puha gumitalaj'], up: 'Több kezdő vendég, jobb élmény.' },
  paddock:{ n: 'Karámok', cost: [0, 200e3, 650e3, 1.8e6, 7e6, 18e6], rep: [0, 0, 160, 380, 580, 760], d: ['1 karám', '2 karám', '3 karám', 'Legelő itatóval', 'Gyógynövényes legelő', 'Vetett gyep, árnyékolók'], up: 'A lovak jobb kedvűek és gyorsabban regenerálódnak.' },
  sand:   { n: 'Homokos pálya', cost: [180e3, 620e3, 3.4e6, 11e6, 26e6], rep: [0, 130, 360, 600, 800], d: ['Alap pálya', 'Tükrös díjlovas négyszög', 'Versenytalaj', 'Öntözőrendszer', 'Olimpiai négyszög'], up: 'Oktatás és díjlovas edzés.' },
  club:   { n: 'Klubház', cost: [260e3, 1.1e6, 5e6, 13e6, 30e6], rep: [30, 200, 460, 660, 820], d: ['Büfé és öltöző', 'Terasz és közösségi tér', 'Panorámás klub', 'Étterem', 'Rendezvényközpont'], up: 'Több lovas tag, napi büfébevétel.' },
  jump:   { n: 'Ugrópálya', cost: [450e3, 1.6e6, 6e6, 15e6, 32e6], rep: [90, 260, 520, 680, 840], d: ['Alap akadályok', 'Teljes parkúr', 'Nemzetközi parkúr', 'Pályaépítő műhely', 'Világkupa-parkúr'], up: 'Ugróedzés, gyorsabb ugrófejlődés.' },
  trail:  { n: 'Tereppálya', cost: [380e3, 1.4e6, 7e6, 17e6], rep: [70, 300, 560, 780], d: ['Erdei kör', 'Vízi akadályos terep', 'Dombvidéki pálya', 'Négycsillagos terep'], up: 'Tereptúra, állóképesség.' },
  tack:   { n: 'Nyergesműhely', cost: [300e3, 1.2e6, 6e6, 15e6], rep: [80, 320, 540, 760], d: ['Saját szerszámok', 'Méretre készült nyergek', 'Nyeregpróba minden lónak', 'Mesterműhely'], up: 'Elégedettebb vendégek, tisztább lovak.' },
  foal:   { n: 'Csikólegelő', cost: [600e3, 3.5e6, 10e6, 24e6], rep: [150, 400, 600, 800], d: ['Fedeztetés és ellés', 'Csikóiskola', 'Ellető kamerával', 'Ménestelep'], up: 'Saját csikók. A legjobb lovakat csak tenyészteni lehet.' },
  vet:    { n: 'Állatorvosi szoba', cost: [420e3, 1.5e6, 8e6], rep: [140, 380, 640], d: ['Rendelő', 'Rehabilitáció', 'Lóklinika'], up: 'Ritkább betegség, gyors gyógyulás.' },
  truck:  { n: 'Lószállító', cost: [350e3, 1.6e6, 6.5e6, 20e6], rep: [60, 280, 540, 780], d: ['Utánfutó, 1 indulás', 'Kamion, 2 indulás', 'Versenykamion, 3 indulás', 'Légrugós flotta, 4 indulás'], up: 'Enélkül csak a helyi versenyen indulhatsz.' },
  hall:   { n: 'Fedeles lovarda', cost: [4.5e6, 16e6, 45e6], rep: [320, 640, 860], d: ['Fedett pálya', 'Lelátós csarnok', 'Fűtött aréna'], up: 'Esőben és télen is teljes a nap.' },
  walker: { n: 'Jártatógép', cost: [1.6e6, 6.5e6, 20e6], rep: [150, 400, 660], d: ['4 állás, naponta 10 ló', 'Fedett, 6 állás, 28 ló', 'Nagy kör, 8 állás, 70 ló'], up: 'Aki napokig nem mozog, feszült lesz, és nehezebb vele dolgozni. A jártatógép magától azokat a lovakat viszi körbe, akik a legrégebben álltak.' },
  solar:  { n: 'Lószolárium', cost: [2.2e6, 8.5e6, 24e6], rep: [220, 480, 740], d: ['1 állás, esténként 6 ló', '2 állás, 18 ló', '4 állás rezgőpaddal, 48 ló'], up: 'Esténként a legfáradtabb lovak állnak a meleg lámpák alá. Reggelre több erejük lesz, ellazulnak, és bemelegített izmokkal 12 százalékkal jobban fejlődnek az edzésen.' },
  therapy:{ n: 'Lóterápiás központ', cost: [3.2e6, 11e6, 32e6], rep: [260, 520, 780], d: ['Foglalkoztató és kis pálya', 'Fedett rámpa, érzékelő ösvény', 'Rehabilitációs központ'], up: 'Nyugodt lovakkal segítesz gyerekeknek és időseknek. Keveset fizet, viszont sok hírnevet ad, és a visszajáróknak a sikerét is látod.' },
  camp:   { n: 'Lovas tábor', cost: [3.6e6, 13e6, 36e6], rep: [240, 500, 760], d: ['Sátras tábor, 8 gyerek', 'Faházak és kiülő, 14 gyerek', 'Nagy táborhely tűzrakóval, 20 gyerek'], up: 'Nyáronként öt napra benépesül a tanya. Te állítod össze a napi programot, és a végén a szülők csillagokat adnak.' },
  smith:  { n: 'Kovácsműhely', cost: [520e3, 3e6, 12e6], rep: [170, 440, 720], d: ['Patkolás helyben', 'Sportpatkók', 'Méretre kovácsolt patkók'], up: 'A lovak kevésbé fáradnak, és jobb formában versenyeznek.' },
  academy:{ n: 'Lovasakadémia', cost: [1.8e6, 7e6, 22e6], rep: [280, 560, 800], d: ['Tanterem és szimulátor', 'Edzői program', 'Nemzeti képzőközpont'], up: 'Gyorsabban fejlődnek a lovasaid, és alaposabb a csikónevelés.' },
  barn:   { n: 'Nagyistálló', cost: [7e6, 24e6, 60e6, 140e6], rep: [380, 560, 740, 880], d: ['+12 box', '+28 box', '+48 box', '+72 box'], up: 'Második istálló a tanya mögött. A régivel együtt száz ló fér el nálad, és több bértartó gazda jelentkezik.' },
  big:    { n: '52 boxos istálló', cost: [32e6], rep: [500], d: ['52 box egy udvar körül'], up: 'Négyzetes udvaros ménesistálló a tanya hátsó sarkában. Két szárnyában 26-26 box, közöttük kupolacsarnok. Egyszerre készül el az egész, és jóval több bértartó gazda jelentkezik.' },
  rideg:  { n: 'Ridegszállás', cost: [220e3, 900e3, 3.2e6, 9e6, 22e6], rep: [0, 120, 320, 560, 760], d: ['4 ló, nyitott beálló', '8 ló, zárt beálló', '14 ló, fagymentes itató', '24 ló, etetőház', '40 ló, ménesszállás'], up: 'Ridegtartás: a lovak egész évben kint élnek. Nem kell nekik box, és tavasztól őszig alig esznek szénát.' },
  inn:    { n: 'Vendégház', cost: [900e3, 4e6, 14e6, 36e6], rep: [220, 480, 700, 860], d: ['4 szoba', 'Reggeliző terasz', 'Medencés vendégház', 'Lovas wellness'], up: 'Napi szállásbevétel, és a tanya akkor is többet keres, amikor nem játszol.' },
  western:{ n: 'Western aréna', cost: [2.2e6, 15e6, 62e6], rep: [140, 420, 680], d: ['Homokos aréna kikötőrúddal', 'Hordópálya lelátóval, saloonnal', 'Rodeóaréna villanyfénnyel'], up: 'Itt tartod a western órákat, hajnalban itt edzenek a western lovaid, és minden évszak 1. és 5. napján hordókerülő versenyt rendezel. Az országút felé, a körúton kívül kap helyet. Western nyereg is kell hozzá.' },
  tackh:  { n: 'Nagy nyergesház', cost: [2.4e6, 9e6, 28e6, 70e6], rep: [260, 460, 660, 840], d: ['+24 nyereg, hámkamra', '+56 nyereg, kölcsönző', '+96 nyereg, mesterműhely', '+150 nyereg, nyeregmúzeum'], up: 'Külön épület a nyergeknek és a hámoknak. Ha minden dolgozó lovadnak jut saját nyereg, elégedettebbek a vendégek, és jobb az edzés. A fölös nyergeket a 2. szinttől más lovardák bérlik.' },
  hotel:  { n: 'Lovas szálló', cost: [12e6, 38e6, 110e6, 260e6], rep: [380, 560, 740, 880], d: ['Panzió, 8 szoba', 'Lovas szálló, 18 szoba', 'Négycsillagos szálló medencével, 34 szoba', 'Kastélyszálló, 60 szoba'], up: 'Éjszakánként szobabevétel. A vendégek reggelente lovas kocsira ülnének: elviheted őket te magad, vagy kocsist fogadsz. Az első kocsi a szállóval jár.' },
  fogat:  { n: 'Hajtópálya', cost: [40e6, 110e6, 260e6], rep: [540, 740, 880], d: ['Füves pálya bójakapukkal', 'Maratonakadályok, vízzel és híddal', 'Fogathajtó stadion, négyesfogat'], up: 'Fogatlovakat képezhetsz, és minden évszak 3., 7. és 11. napján akadályhajtó versenyt rendezel. Drága a fenntartása is.' },
  kert:   { n: 'Kert és gyümölcsös', cost: [180e3, 900e3, 3.4e6], rep: [30, 180, 420], d: ['4 ágyás, 2 almafa', '6 ágyás, 4 almafa', '8 ágyás, 6 almafa és öntözőcsap'], up: 'Saját répa és alma a kovácsműhely mellett. Jutalomfalat lesz belőle a lovaknak, vagy eladod a falusi piacon.' },
  setany: { n: 'Ménesi sétány', cost: [1.2e6, 5e6, 18e6], rep: [200, 460, 700], d: ['3 hely a bajnokoknak', '6 hely, hársfasor és padok', '10 hely, szökőkút és díszkapu'], up: 'Kavicsos sétány a nagyistálló mögött. A visszavonult bajnokaid táblát vagy szobrot kapnak, és a vendégek megállnak előttük.' },
  ugyes:  { n: 'Ügyességi pálya', cost: [240e3, 1.6e6, 7e6], rep: [20, 220, 500], d: ['Híd, kapu és szlalom', 'Hordóállvány és korlátfolyosó', 'Nézőtér és villanyfény'], up: 'Híd, kapu, hordó és szűk fordulók. Kezdő lovakkal is indulhatsz rajta: itt a figyelem és a nyugalom számít, nem a magas ugrás.' },
  kunyho: { n: 'Erdei kunyhó', cost: [320e3, 2e6, 8e6], rep: [50, 260, 540], d: ['Kunyhó tűzrakóhellyel', 'Kilátótorony és fedett lóállás', 'Cseréptető, asztal és fényfüzér'], up: 'Kilovagláskor idáig is eljuthatsz, a patak partján. Ha ott alszotok, a ló reggelre kipihent, és közelebb kerültök egymáshoz.' },
  galopp: { n: 'Galopp-pálya', cost: [60e6, 170e6, 400e6], rep: [600, 800, 920], d: ['Homokkör, lelátó, startgép', 'Gyeppálya, fedett tribün', 'Nemzetközi pálya, villanyfénnyel'], up: 'Reggelente vágta- és ügetőedzés. Minden évszak 2., 6. és 10. napján galoppfutam, 1., 5. és 9. napján ügetőverseny a saját pályádon, nézőkkel és nagy díjakkal. A tanya legdrágább építkezése, a fenntartása is sokba kerül.' },
};
// Építési idő valódi időben, az árból számolva: base másodperc az első, cost Ft-os épület, és az árral nő, legfeljebb max másodperc.
// Az azonnali befejezés gem × √perc arany patkó, reklámért naponta a monetization.js CFG.limit.epit szerint; ha már csak min másodperc van hátra, nem kínáljuk fel.
export const EPIT = { base: 4, cost: 160e3, pow: 1.1, max: 4 * 3600, gem: 1.2, min: 10 };
// a nagy telepek napi fenntartása szintenként; a többi épületé szint × szint × 900 Ft
export const UPK = { bala: [0, 1e3, 2e3, 3e3, 5e3, 7e3, 10e3, 13e3, 17e3, 22e3, 28e3], hay: [0, 900, 3600, 8100, 14400, 22500, 32400, 36e3, 40e3, 44e3, 48e3], western: [0, 7e3, 30e3, 90e3], camp: [0, 4e3, 12e3, 30e3], walker: [0, 3e3, 9e3, 24e3], solar: [0, 4e3, 13e3, 34e3], therapy: [0, 3e3, 10e3, 26e3], galopp: [0, 60e3, 160e3, 380e3], fogat: [0, 40e3, 110e3, 250e3], hotel: [0, 18e3, 60e3, 160e3, 380e3] };
// eddig a szintig változik az épület alakja, fölötte zászlókkal és díszekkel gazdagodik
export const ARTMAX = { bala: 10, western: 3, camp: 3, walker: 3, solar: 3, therapy: 3, stable: 5, hay: 10, round: 2, paddock: 4, sand: 3, club: 3, jump: 3, trail: 2, tack: 2, foal: 2, vet: 2, truck: 4, hall: 2, smith: 3, academy: 3, inn: 4, barn: 4, big: 1, rideg: 5, tackh: 4, hotel: 4, fogat: 3, galopp: 3, kert: 3, setany: 3, ugyes: 3, kunyho: 3 };
export const BOXES = [3, 6, 10, 14, 20, 24, 28], BARN = [0, 12, 28, 48, 72], BIG = 52, RIDEG = [0, 4, 8, 14, 24, 40], HAYCAP = [30, 90, 220, 500, 900, 1500, 2200, 3100, 4200, 5500], BALA = [0, 600, 1400, 2400, 3700, 5200, 7000, 9200, 11800, 14900, 18500]; // BALA: ennyivel több fér el a bálateleppel

export const DECO = {
  virag:  { n: 'Virágágyás', c: 25e3, r: 1.2, b: 2 },
  bokor:  { n: 'Rózsabokor', c: 35e3, r: .9, b: 2 },
  pad:    { n: 'Pad', c: 40e3, r: 1.1, b: 2 },
  lampa:  { n: 'Kerti lámpa', c: 60e3, r: .5, b: 3 },
  hordo:  { n: 'Muskátlis hordó', c: 45e3, r: .7, b: 3 },
  zaszlo: { n: 'Zászló', c: 70e3, r: .5, b: 3 },
  nyir:   { n: 'Nyírfa', c: 90e3, r: 1.2, b: 4 },
  jegenye:{ n: 'Jegenyenyár', c: 120e3, r: 1.1, b: 5 },
  napra:  { n: 'Napraforgótábla', c: 150e3, r: 3, b: 7 },
  szeker: { n: 'Szénásszekér', c: 220e3, r: 2.2, b: 9 },
  gemes:  { n: 'Gémeskút', c: 380e3, r: 2.2, b: 14 },
  golya:  { n: 'Gólyafészek', c: 520e3, r: 1, b: 18 },
  szokokut:{ n: 'Szökőkút', c: 1.1e6, r: 2.6, b: 30 },
  szobor: { n: 'Bronz lószobor', c: 2.8e6, r: 2.4, b: 60 },
  lugas:  { n: 'Rózsalugas', g: 30, r: 1.6, b: 26 },
  pavilon:{ n: 'Zenepavilon', g: 60, r: 3, b: 48 },
  aranylo:{ n: 'Aranyozott szobor', g: 140, r: 2.4, b: 110 },
};

export const STAFF = {
  groom: { n: 'Lovász', wage: 15000, max: 20, d: 'Naponta 5 lovat ápol, etet és almoz.', up: 'Képzettebben 2-vel több lovat lát el.' },
  instr: { n: 'Oktató', wage: 24000, max: 6, d: 'Párhuzamos órák: több vendég fér a napba, gyorsabb edzés.', up: 'Képzettebben gyorsabban fejlődnek nála a lovak.' },
  boss:  { n: 'Istállóvezető', wage: 34000, max: 1, d: 'Reggel beosztja a vendégeket, és rendel szénát, ha fogy.', up: 'Képzettebben elégedettebbek a vendégek.', auto: 'Beosztás és szénarendelés' },
  coach: { n: 'Edző', wage: 46000, max: 1, rep: 180, d: 'Minden reggel edzéstervet ad annak a lónak, amelyiknek nincs, és lovast is keres hozzá.', up: 'Képzettebben hatékonyabb minden edzés.', auto: 'Edzéstervek' },
  med:   { n: 'Ügyeletes állatorvos', wage: 38000, max: 1, rep: 240, need: 'vet', d: 'Azonnal kezeli a beteg lovaidat, féláron, és a bérlovak gazdáit is ő értesíti.', up: 'Képzettebben a betegség is ritkább.', auto: 'Kezelés' },
  mgr:   { n: 'Versenymenedzser', wage: 60000, max: 1, rep: 340, need: 'truck', d: 'Ha versenynapon délután ötig nem neveztél, elindítja a legjobb párosaidat.', up: 'Képzettebben jobban készíti fel őket.', auto: 'Nevezés' },
  kocsis:{ n: 'Kocsis', wage: 32000, max: 4, rep: 300, need: 'hotel', d: 'Délután két vendégcsapatot visz el kocsikázni, ha addig te nem vitted el őket.', up: 'Képzettebben elégedettebbek nála az utasok.', auto: 'Kocsikázás' },
  terap: { n: 'Terapeuta', wage: 34000, max: 2, rep: 260, need: 'therapy', d: 'Naponta két foglalkozással többet tarthattok a terápiás központban, és jobban sikerülnek.', up: 'Képzettebben minden foglalkozás többet ér.' },
};
export const TRAIN = [0, 1.2e6, 6e6]; // a személyzet 2. és 3. képzési szintjének ára

export const TIERS = [
  { n: 'Falunapi kupa', fee: 8e3,  prize: 160e3, str: 26, fences: 6, h: .7,  need: 16 },
  { n: 'Megyei kör', fee: 25e3, prize: 420e3, str: 40.5, fences: 8, h: .9,  need: 28 },
  { n: 'Regionális bajnokság', fee: 60e3, prize: 1e6, str: 55.5, fences: 9, h: 1.05, need: 42 },
  { n: 'Országos bajnokság', fee: 140e3, prize: 1.8e6, str: 69.5, fences: 10, h: 1.2, need: 62 },
  { n: 'Nemzetközi kör', fee: 320e3, prize: 3.2e6, str: 82, fences: 11, h: 1.35, need: 84 },
  { n: 'Budapest Nagydíj', fee: 700e3, prize: 7e6, str: 91, fences: 12, h: 1.5, need: 104 },
  { n: 'Európa-kupa', fee: 1.2e6, prize: 7e6, str: 96, fences: 12, h: 1.55, need: 124 },
  { n: 'Világkupa', fee: 2e6, prize: 9e6, str: 100, fences: 12, h: 1.6, need: 150 },
  { n: 'Világbajnokság', fee: 3.5e6, prize: 14e6, str: 104, fences: 12, h: 1.65, need: 999 },
];
export const DISC = [
  { k: 'ugras', n: 'Díjugratás', a: 0, d: 'Hibátlanul, időre. Az elugrás pillanata dönt.' },
  { k: 'dij', n: 'Díjlovaglás', a: 1, d: 'Ritmus és pontos segítségek, két hüvelykujjal.' },
  { k: 'terep', n: 'Terepverseny', a: 2, d: 'Hosszú pálya, tömör akadályok. Oszd be az erejét.' },
  { k: 'galopp', n: 'Galoppfutam', d: 'Az nyer, aki a célegyenesre is hagy erőt.' },
  { k: 'fogat', n: 'Akadályhajtás', d: 'Bóják között, időre.' },
  { k: 'hordo', n: 'Hordókerülés', d: 'Három hordó, egy lóherelevél, és az óra.' },
  { k: 'ugeto', n: 'Ügetőverseny', d: 'Kétkerekű szulkyban, végig ügetésben.' },
];
export const PTS = [10, 7, 5, 3, 2, 1];
export const RIVALS = [
  ['Kővári Dóra', 'Monsun'], ['Bálint Ákos', 'Karcsi'], ['Szendrei Panna', 'Kékfény'], ['Hódi Márton', 'Orkán'], ['Vas Eszter', 'Primadonna'],
  ['Czakó Levente', 'Zápor'], ['Ormos Kinga', 'Ametiszt'], ['Rácz Tibor', 'Generális'], ['Pintér Zita', 'Halvány'], ['Somogyi Ádám', 'Taranis'], ['Lukács Vera', 'Cseresznye'], ['Bende Gáspár', 'Félhold'],
];
export const TRAITS = {
  bator:   { n: 'Bátor', d: 'Terepen és ugrásban bátrabb.', a: [4, 0, 6] },
  preciz:  { n: 'Precíz', d: 'Díjlovaglásban erős.', a: [0, 7, 0] },
  turelmes:{ n: 'Türelmes', d: 'Gyorsabban összeszokik a lovakkal.', a: [0, 2, 0] },
  szorgos: { n: 'Szorgalmas', d: 'Gyorsabban fejlődik.', a: [0, 0, 0] },
};
export const WISH = {
  szurke: 'szürke lovat szeretne', sotet: 'fekete lóról álmodik', poni: 'kisebb lovat kér', nagy: 'magas lovat kér', nyugodt: 'nagyon nyugodt lovat kér', csinos: 'fényesre kefélt lovat vár',
};

export const CHAPTERS = ['Kapunyitás', 'Híre megy', 'Kokárdák', 'Csikóévek', 'Az élvonal', 'A Nagydíj', 'Európa színpadán', 'Nemesítők', 'A világ tetején', 'Lovasbirodalom'];
// Célok: fejezet, szöveg, mérő, cél, jutalom, tipp, 1 = a 2.3-ban került be (a régi mentések sorszámát ez alapján igazítjuk)
const fsum = s => Object.values(s.falu?.b || {}).reduce((a, b) => a + b, 0);
export const GOALS = [
  [0, 'Ápold le Öreg Harcost', s => s.st.care, 1, 20e3, 'Koppints a ló fölött a sárga kefére.'],
  [0, 'Oszd be az első vendéget', s => s.st.assigned, 1, 20e3, 'Napi terv: válassz lovat a vendéghez.'],
  [0, 'Tarts meg 4 foglalkozást', s => s.st.lessons, 4, 40e3, 'Minden vendég más lóval boldog. Nézd a csillagokat.'],
  [0, 'Építs homokos pályát', s => s.b.sand, 1, 60e3, 'Építés: innentől jöhet az oktatás.'],
  [0, 'Vegyél egy második lovat', s => s.horses.length, 2, 60e3, 'Lovak, Vásár fül. Egy nyugodt ló a kezdőknek aranyat ér.'],
  [0, 'Szerezz egy ötcsillagos értékelést', s => s.st.five, 1, 50e3, 'Kipihent, tiszta, a szintjéhez illő ló kell hozzá.'],
  [0, 'Indulj az első versenyen', s => s.st.shows, 1, 80e3, 'Verseny: a naptárban látod a következő napot.'],
  [1, 'Nézz be az istállóba', s => s.st.inside, 1, 40e3, 'Koppints az istállóra, aztán a Belépek gombra.', 1],
  [1, 'Bővítsd az istállót 6 boxra', s => s.b.stable, 2, 100e3, 'Több ló, több vendég.'],
  [1, 'Vegyél fel egy lovászt', s => s.staff.groom, 1, 40e3, 'Emberek: ő ápol helyetted.'],
  [1, 'Fogadj be egy bérlovat', s => s.st.boarded, 1, 60e3, 'Lovak, Bértartás fül. Napi biztos bevétel.'],
  [1, 'Legyen 2 saját nyerged', s => Object.values(s.sad).reduce((a, b) => a + b, 0), 2, 50e3, 'Gazdaság, Felszerelés. Ha nincs elég, bérelned kell.', 1],
  [1, 'Nyiss ki egy ládát', s => s.st.ladak || 0, 1, 60e3, 'Emberek, Kártyák. Naponta egy faláda ingyen van, benne egy munkatárssal.', 7],
  [1, 'Legyen 2 lovas tagod', s => s.riders.length, 2, 60e3, 'Emberek, Lovasok. Klubházzal több fér be.'],
  [1, 'Építsd fel a klubházat', s => s.b.club, 1, 100e3, ''],
  [1, 'Érj el 1 csillagnyi hírnevet', s => s.rep, 200, 120e3, 'Jó értékelések és versenyek hozzák.'],
  [1, 'Adj etetési tervet egy lónak', s => s.horses.filter(h => h.fd?.some(Boolean)).length, 1, 60e3, 'Gazdaság, Etetés. Más kell a dolgozó lónak, és más a csikónak.', 6],
  [1, 'Olvasd el Pista bácsi régi levelét', s => s.st.titok || (s.titok?.st > 1 ? 1 : 0), 1, 80e3, 'Gazdaság, A tanya titka. Pista bácsi szól, ha talált valamit.', 6],
  [1, 'Szerezz egy dobogós helyezést', s => s.st.podium, 1, 150e3, ''],
  [2, 'Építs ugrópályát', s => s.b.jump, 1, 150e3, ''],
  [2, 'Építs saját pályát, és lovagold végig', s => s.st.palok, 1, 200e3, 'Verseny, Saját pálya. Te rakod le az akadályokat.', 6],
  [2, 'Vásárolj lószállítót', s => s.b.truck, 1, 150e3, 'Enélkül csak a falunapi kupán indulhatsz.'],
  [2, 'Juss fel a Megyei körbe', s => s.league.tier, 1, 250e3, 'Gyűjts bajnoki pontot.'],
  [2, 'Vedd meg az első kaszálódat', s => s.st.land, 1, 150e3, 'Gazdaság, Kaszálók. Innentől saját szénád is lesz.', 1],
  [2, 'Kaszálj le egy rétet', s => s.st.mows, 1, 150e3, 'Ülj traktorra te magad, vagy fogadj bérkaszást.', 1],
  [2, 'Dolgozzon nálad 3 kártyás munkatárs', s => s.ka?.on.length || 0, 3, 200e3, 'Emberek, Kártyák. Koppints egy kártyára, és állítsd munkába.', 7],
  [2, 'Eddz egy lovat 50 fölé bármiben', s => Math.max(0, ...s.horses.filter(h => h.trained).map(h => Math.max(...h.v))), 50, 150e3, 'Állíts be napi edzést a ló lapján.'],
  [2, 'Nyerj meg egy versenyt', s => s.st.wins, 1, 300e3, ''],
  [2, 'Teljesíts egy kérést a faluban', s => s.st.kerok, 1, 200e3, 'Gazdaság, A falu. Az emberek megjegyzik, ki segített.', 6],
  [2, 'Díszítsd 40 pontra a tanyát', s => s.beauty, 40, 150e3, 'Építés, Díszek fül.'],
  [2, 'Juss fel a Regionális bajnokságba', s => s.league.tier, 2, 500e3, ''],
  [3, 'Építs ridegszállást, és vigyél ki 2 lovat', s => s.horses.filter(h => h.out).length, 2, 300e3, 'A hucul, a shetlandi és a haflingi szereti a legjobban.', 1],
  [3, 'Újíts fel valamit a faluban', s => fsum(s), 1, 350e3, 'Gazdaság, A falu. A főtér, az iskola vagy a malom is vár rád.', 6],
  [3, 'Építs western arénát', s => s.b.western || 0, 1, 350e3, 'Építés, Épületek. Az országút felé, a körúton kívül kap helyet.', 7],
  [3, 'Tarts meg 3 western foglalkozást', s => s.st.west || 0, 3, 300e3, 'Western nyereg kell hozzá: Gazdaság, Felszerelés.', 7],
  [3, 'Építs csikólegelőt', s => s.b.foal, 1, 250e3, ''],
  [3, 'Szülessen meg az első csikó', s => s.st.foals, 1, 300e3, 'Egy kanca lapján válassz mént. Előre látod, milyen színű lehet.'],
  [3, 'Neveld fel: lépjen munkába egy saját csikó', s => s.st.grown, 1, 500e3, 'Három évesen lehet nyereg alá venni.'],
  [3, 'Legyen 10 ló a tanyán', s => s.horses.length, 10, 400e3, ''],
  [3, 'Alapíts lovas egyesületet', s => s.assoc ? 1 : 0, 1, 500e3, 'Építés, Lovas egyesület. A versenyeredményeitek után támogatás jár.', 1],
  [3, 'Összeszokott páros: 50-es kötődés', s => Math.max(0, ...s.horses.flatMap(h => Object.values(h.bond))), 50, 300e3, 'Ugyanaz a lovas eddze ugyanazt a lovat.'],
  [4, 'Juss fel az Országos bajnokságba', s => s.league.tier, 3, 1e6, ''],
  [4, 'Építs fedeles lovardát', s => s.b.hall, 1, 800e3, ''],
  [4, 'Alapíts szövetkezetet', s => s.coop ? 1 : 0, 1, 900e3, 'Építés, Szövetkezet. Saját gépekkel ingyen kaszálsz.', 1],
  [4, 'Építs jártatógépet', s => s.b.walker, 1, 900e3, 'Aki napokig nem mozog, feszült lesz. A gép magától megjáratja őket.', 4],
  [4, 'Nézz szét egy lóárverésen', s => s.st.auc, 1, 800e3, 'Gazdaság, Események. Minden évszak 5. napján.', 5],
  [4, 'Ússz egyet egy lóval a patakban', s => s.st.swims, 1, 600e3, 'Egy ló lapján: Úsztatni viszem. Télen befagy.', 4],
  [4, 'Nyerj meg egy hordókerülést', s => s.st.wwins || 0, 1, 900e3, 'Koppints a western arénára. Minden évszak 1. és 5. napján.', 7],
  [4, 'Építs nagyistállót', s => s.b.barn, 1, 1.5e6, 'Újabb 12 box a tanya mögött.', 1],
  [4, 'Építs nagy nyergesházat', s => s.b.tackh, 1, 1e6, 'Építés, Épületek. Sokkal több nyereg fér el benne.', 3],
  [4, 'Állj dobogóra saját tenyésztésű lóval', s => s.st.homewin, 1, 1.2e6, ''],
  [4, 'Érj el 4 csillagnyi hírnevet', s => s.rep, 800, 1e6, ''],
  [4, 'Újítsd fel a malmot', s => s.falu?.b.malom || 0, 1, 1e6, 'Gazdaság, A falu. Olcsóbb lesz a zab, és Pista bácsi is keres ott valamit.', 6],
  [4, 'Szerezz 12 kokárdát', s => s.ros.length, 12, 800e3, ''],
  [5, 'Szerezz érmet a heti kihíváson', s => s.st.wmed, 1, 1.5e6, 'Gazdaság, Események. Kölcsönlóval indulsz, bármikor próbálkozhatsz.', 5],
  [5, 'Juss be a Nemzetközi körbe', s => s.league.tier, 4, 2e6, ''],
  [5, 'Kvalifikálj a Budapest Nagydíjra', s => s.league.tier, 5, 3e6, ''],
  [5, 'Nyerd meg a Budapest Nagydíjat', s => s.st.gp, 1, 10e6, 'Fejlődő páros, friss ló, pontos elugrás.'],
  [6, 'Adj nevelési jegyet egy csikónak', s => s.st.edu, 1, 3e6, 'A csikó lapján válassz nevelést. Három éves koráig tart.'],
  [6, 'Alapíts vérvonalat', s => s.lines?.length || 0, 1, 3e6, 'Gazdaság, Törzskönyv. Saját nevelésű ló vagy díjnyertes kell hozzá.', 4],
  [6, 'Vegyél fel edzőt', s => s.staff.coach, 1, 2e6, 'Emberek, Személyzet.'],
  [6, 'Építs vendégházat', s => s.b.inn, 1, 3e6, 'Akkor is hoz pénzt, amikor nem játszol.'],
  [6, 'Fejtsd meg a tanya titkát', s => s.st.titok, 8, 6e6, 'Gazdaság, A tanya titka. Nyolc fejezet, régi levelekkel.', 6],
  [6, 'Legyen 30 ló a tanyán', s => s.horses.length, 30, 5e6, 'Bérlovak, megbízások és ménes: minden ló számít.', 1],
  [6, 'Legyen 15 különböző kártyád', s => kn(s), 15, 3e6, 'Minél több félét gyűjtesz, annál többen dolgozhatnak egyszerre.', 7],
  [6, 'Teljesíts 15 napi küldetést', s => s.st.quests, 15, 4e6, 'Minden nap három új vár.'],
  [6, 'Segíts célba egy visszajárót a terápián', s => s.st.thok, 1, 3e6, 'Lóterápiás központ kell hozzá, és nyugodt lovak.', 4],
  [6, 'Építs lovas tábort', s => s.b.camp, 1, 3e6, 'Építés, Épületek. Nyaranta öt napig gyerekek lakják be a tanyát.', 5],
  [6, 'Nyisd meg a lovas szállót', s => s.b.hotel, 1, 3e6, 'Építés, Épületek. Az országút mellé kerül, a kaputól jobbra.', 3],
  [6, 'Vidd el kocsikázni a szálló vendégeit', s => s.st.drives, 1, 2e6, 'Koppints a szállóra a tanyán, válassz csapatot, és fogj be két lovat.', 3],
  [6, 'Juss be az Európa-kupába', s => s.league.tier, 6, 6e6, ''],
  [6, 'Legyen 10 lovas tagod', s => s.riders.length, 10, 5e6, 'Nagyobb klubház kell hozzá.'],
  [7, 'Nevelj harmadik generációs lovat', s => Math.max(0, ...s.horses.map(h => h.gen || 0)), 3, 8e6, 'A saját csikóid csikójának a csikója.'],
  [7, 'Légy Nemesítő', s => s.br, 45, 8e6, 'A tenyésztői rangot jó csikókkal, jegyekkel és győzelmekkel növeled.'],
  [7, 'Adj 6 nevelési jegyet', s => s.st.edu, 6, 8e6, ''],
  [7, 'Juss be a Világkupába', s => s.league.tier, 7, 12e6, ''],
  [7, 'Szerezz 40 kokárdát', s => s.ros.length, 40, 10e6, ''],
  [7, 'Díszítsd 300 pontra a tanyát', s => s.beauty, 300, 10e6, ''],
  [7, 'Végezz 9 felújítást a faluban', s => fsum(s), 9, 12e6, 'Gazdaság, A falu.', 6],
  [7, 'Istálló 7. szint', s => s.b.stable, 7, 15e6, ''],
  [7, 'Építsd fel az 52 boxos istállót', s => s.b.big, 1, 12e6, 'Építés, Épületek. A tanya hátsó sarkában kap helyet.', 2],
  [7, 'Építs hajtópályát', s => s.b.fogat, 1, 6e6, 'Építés, Épületek. A körút mögött, a bal hátsó sarokban.', 3],
  [7, 'Építs galopp-pályát', s => s.b.galopp, 1, 9e6, 'A legnagyobb beruházás a tanyán. A körút mögött kap helyet.', 3],
  [7, 'Nyerj meg egy akadályhajtást', s => s.st.hwins, 1, 6e6, 'Koppints a hajtópályára. Minden évszak 3., 7. és 11. napján.', 3],
  [7, 'Nyerj meg egy galoppfutamot', s => s.st.gwins, 1, 10e6, 'Koppints a galopp-pályára. Telivér és kisbéri való hozzá, sok vágtaedzéssel.', 3],
  [8, 'Juss ki a világbajnokságra', s => s.league.tier, 8, 20e6, ''],
  [8, 'Edz egy lovat 95-re', s => Math.max(0, ...s.horses.map(h => Math.max(...h.v))), 95, 15e6, 'Ehhez kivételes plafon kell: nemzedékek munkája.'],
  [8, 'Nyerd meg a világbajnokságot', s => s.st.world, 1, 60e6, 'Innentől a mezőny minden győzelmed után erősebb.'],
  [8, 'Nyerd meg saját tenyésztésű lóval is', s => s.st.worldhome, 1, 100e6, ''],
  [8, 'Szerezz 120 kokárdát', s => s.ros.length, 120, 100e6, ''],
  [9, 'Legyen 60 ló a tanyán', s => s.horses.length, 60, 60e6, 'Nagyistálló és ridegszállás együtt.', 1],
  [9, 'Légy a falu díszpolgára', s => s.falu?.t || 0, 140, 80e6, 'Kérésekkel és felújításokkal nő a bizalom.', 6],
  [9, 'Újítsd fel az egész falut', s => fsum(s), 18, 100e6, '', 6],
  [9, 'Legyen az egyesületed nemzetközi tag', s => s.assoc?.lv || 0, 5, 80e6, '', 1],
  [9, 'Építsd ki teljesen a szövetkezetet', s => s.coop?.lv || 0, 5, 80e6, '', 1],
  [9, 'Legyen mind a hat kaszáló a tiéd', s => s.land.filter(Boolean).length, 6, 60e6, '', 1],
  [9, 'Legyen mesternyerged minden szakágban', s => Object.keys(SADDLE).filter(k => s.sad[k] && s.sadq[k] > 1).length, 6, 80e6, 'Gazdaság, Felszerelés. Hatféle nyereg van.', 1],
  [9, 'Legyen 100 ló a tanyán', s => s.horses.length, 100, 200e6, 'Ekkora ménese keveseknek volt a világon.', 1],
  [9, 'Legyen 150 ló a tanyán', s => s.horses.length, 150, 300e6, 'Mind a három istálló és a ridegszállás kell hozzá.', 2],
  [9, 'Építsd ki teljesen a hajtópályát', s => s.b.fogat, 3, 25e6, '', 3],
  [9, 'Építsd ki teljesen a western arénát', s => s.b.western || 0, 3, 25e6, '', 7],
  [9, 'Gyűjtsd össze az összes kártyát', s => kn(s), 38, 150e6, 'A pecsétjeidért azt is felveheted, aki a ládákból nem akar előjönni.', 7],
  [9, 'Építsd ki teljesen a lovas szállót', s => s.b.hotel, 4, 30e6, '', 3],
  [9, 'Építsd ki teljesen a galopp-pályát', s => s.b.galopp, 3, 40e6, '', 3],
  [9, 'Legyen 60 saját nyerged', s => Object.values(s.sad).reduce((a, b) => a + b, 0), 60, 20e6, 'A nagy nyergesház szintjei adják a helyet.', 3],
  [9, 'Legyen 1 milliárd forintod', s => s.money, 1e9, 100e6, '', 1],
];

// Döntéses események: [cím, szöveg, feltétel, [[gomb, hatásleírás, fn], ...]]
// az ötödik elem, ha van: melyik lóval eshet meg
export const EVENTS = [
  ['Vihar tépte meg a kerítést', 'Az éjjel leszakadt két pálya a karám oldalán.', () => true, [['Rendes javítás', '60 000 Ft', s => { s.pay(-60e3, 'Javítás'); }], ['Összedrótozzuk', 'Ingyen, de a lovak nyugtalanok', s => { s.horses.forEach(h => h.mood -= 14); }]]],
  ['Iskolai csoport érkezne', 'A szomszéd falu iskolája kér egy ingyenes bemutatót a gyerekeknek.', () => true, [['Jöjjenek!', 'Hírnév nő, a lovak fáradnak', s => { s.addRep(16); s.horses.forEach(h => h.en -= 8); }], ['Most nem fér bele', 'Nem történik semmi', () => {}]]],
  ['Olcsó széna', 'A szomszéd gazdának maradt 25 adag szénája, féláron adja.', s => s.hay < s.hayCap - 10, [['Megveszem', '25 adag, 30 000 Ft', s => { s.pay(-30e3, 'Széna'); s.hay = Math.min(s.hayCap, s.hay + 25); }], ['Köszönöm, nem', '', () => {}]]],
  ['Filmforgatás', 'Egy stáb két napra kibérelné a tanyát. Jól fizetnek, de felfordulást hoznak.', s => s.rep > 150, [['Jöhetnek', '+280 000 Ft, a lovak kedve romlik', s => { s.pay(280e3, 'Filmforgatás'); s.horses.forEach(h => h.mood -= 18); }], ['Inkább nyugalom', 'A tagok hálásak', s => { s.riders.forEach(r => r.mood += 12); }]]],
  ['Elszabadult ló az úton', 'Egy idegen ló kóborol a kapu előtt.', () => true, [['Befogjuk és megkeressük a gazdáját', 'Hírnév nő', s => { s.addRep(12); s.horses.forEach(h => h.mood -= 3); }], ['Szólunk a polgárőrségnek', '', s => { s.addRep(2); }]]],
  ['Patkolókovács a faluban', 'Kedvezményt ad, ha az összes lovat egyszerre patkolja.', s => s.horses.length > 1, [['Mindet megpatkoltatom', '15 000 Ft lovanként, a bérlovakét a gazdájuk állja', s => { s.pay(-15e3 * s.horses.filter(h => h.own).length, 'Patkolás'); s.horses.forEach(h => { h.hp += 25; h.mood += 5; }); }], ['Majd legközelebb', '', () => {}]]],
  ['Újságíró telefonál', 'Cikket írna a tanyáról. Mire legyen kihegyezve?', s => s.rep > 60, [['A versenysikerekre', 'Hírnév a kokárdák szerint', s => { s.addRep(6 + s.ros.length * 2); }], ['A gyerekfoglalkozásokra', 'Holnap több vendég', s => { s.boost = 3; s.addRep(6); }]]],
  ['Kólika gyanú', '{ló} nyugtalan, kaparja az almot.', s => s.horses.some(h => h.own), [['Állatorvos, azonnal', '70 000 Ft', s => { s.pay(-70e3, 'Állatorvos'); s.pick.hp += 10; }], ['Sétáltatjuk és figyeljük', 'Lehet, hogy elmúlik', s => { if (Math.random() < .5) { s.pick.sick = 4; s.pick.hp -= 30; s.note(s.pick.n + ' megbetegedett.'); } else s.note(s.pick.n + ' jobban van.'); }]], h => h.own],
  ['Nyugtalan bérló', '{ló} nem eszik, és az oldalát nézegeti. Nem a te lovad, a gazdája dönt róla.', s => s.horses.some(h => !h.own && !h.sick), [['Felhívom a gazdáját', 'Ő küldi és fizeti az orvost', s => { s.pick.hp += 10; if (s.pick.sat != null) s.pick.sat += 10; s.st.told++; s.note((s.pick.owner || 'A gazdája') + ' azonnal orvost küldött.'); }], ['Sétáltatjuk és figyeljük', 'Lehet, hogy elmúlik', s => { if (Math.random() < .5) { s.pick.sick = 4; s.pick.hp -= 30; s.note(s.pick.n + ' megbetegedett.'); } else s.note(s.pick.n + ' jobban van.'); }]], h => !h.own],
  ['Szponzori ajánlat', 'Egy takarmánybolt logót tenne a nyeregalátétekre.', s => s.league.tier > 0, [['Aláírom', '+200 000 Ft', s => { s.pay(200e3, 'Szponzor'); }], ['Szénában kérem', '60 adag széna', s => { s.hay = Math.min(s.hayCap, s.hay + 60); }]]],
  ['Edzőtábor', 'Egy neves edző egy délutánt tartana a lovasaidnak.', s => s.riders.length > 0, [['Meghívom', '120 000 Ft, minden lovas fejlődik', s => { s.pay(-120e3, 'Edzőtábor'); s.riders.forEach(r => { r.v = r.v.map(x => Math.min(100, x + 3)); r.mood += 8; }); }], ['Nincs rá keret', '', () => {}]]],
  ['Kiscicák a szénában', 'Három kiscica költözött a szénatárolóba.', s => !s.cats, [['Maradhatnak', 'Mindenki jobb kedvű', s => { s.cats = 1; s.horses.forEach(h => h.mood += 10); s.riders.forEach(r => r.mood += 10); }], ['Gazdát keresünk nekik', 'Hírnév nő', s => { s.cats = 2; s.addRep(8); }]]],
  ['Esküvői fotózás', 'Egy pár hófehér lovat keres a képekhez.', s => s.horses.some(h => h.g.G !== 'nn' && h.age > 5), [['Szívesen', '+150 000 Ft', s => { s.pay(150e3, 'Fotózás'); s.addRep(5); }], ['Ma nem', '', () => {}]]],
  ['Vaddisznók a kaszálón', 'Az éjjel feltúrták a rét szélét.', s => s.land.some(l => l && !l.st), [['Villanypásztort teszünk ki', '45 000 Ft', s => { s.pay(-45e3, 'Földek'); }], ['Majd kinövi', 'Lassabban nő be a fű', s => { s.land.forEach(l => { if (l && !l.st) l.g = Math.max(0, l.g - 22); }); }]]],
  ['Diákok jönnének segíteni', 'A mezőgazdasági iskola két napra gyakornokokat küldene.', s => s.horses.length > 4, [['Jöhetnek', 'Minden ló ápolt, az almok tiszták', s => { s.horses.forEach(h => { h.clean = 100; h.bed = 100; h.mood += 5; }); }], ['Most nincs rájuk időnk', '', () => {}]]],
  ['Megkopott hevederek', 'A nyergeskamrában több heveder elhasználódott.', s => Object.values(s.sad).reduce((a, b) => a + b, 0) > 3, [['Kicserélem mindet', '55 000 Ft', s => { s.pay(-55e3, 'Felszerelés'); }], ['Megfoltozzuk', 'A vendégek ma elégedetlenebbek', s => { s.addRep(-6); }]]],
  ['Nyeregvásár a megyében', 'Egy bezáró lovarda eladja a nyergeit.', s => s.league.tier > 0 && s.sadFree > 0, [['Megnézem', 'Egy ugrónyereg 110 000 Ft-ért', s => { if (s.sadFree < 1) return; s.pay(-110e3, 'Felszerelés'); s.sad.ugro++; }], ['Van elég', '', () => {}]]],
  ['Csikós bemutató', 'A pusztáról érkezne egy ötösfogatos csikós, ha szállást adsz a lovainak.', s => s.b.rideg > 0, [['Szívesen látjuk', 'Hírnév nő, a ménes megélénkül', s => { s.addRep(18); s.horses.forEach(h => { if (h.out) h.mood += 15; }); }], ['Nincs hely', '', () => {}]]],
  ['Pályázati ellenőr', 'Az egyesület könyveit nézné meg.', s => !!s.assoc, [['Rendben vannak', 'Ha szép a tanya, elismerő levél jön', s => { if (s.beauty > 30 || s.rep > 500) { s.assoc.pts += 8; s.assoc.tot += 8; s.addRep(8); s.note('Az ellenőr mindent rendben talált. +8 egyesületi pont.', 'good'); } else s.note('Az ellenőr szebb tanyát várt volna.'); }], ['Kérek egy könyvelőt', '80 000 Ft, biztos siker', s => { s.pay(-80e3, 'Könyvelés'); s.assoc.pts += 8; s.assoc.tot += 8; }]]],
  ['Szénát kérne a szomszéd', 'Elázott a szénája, és nincs mit adnia a lovainak.', s => s.hay > 40, [['Adok 20 adagot', 'Hírnév nő', s => { s.hay = Math.max(0, s.hay - 20); s.addRep(14); }], ['Eladok neki 20 adagot', '+60 000 Ft', s => { s.hay = Math.max(0, s.hay - 20); s.pay(60e3, 'Szénaeladás'); }]]],
  ['Esküvő a szállóban', 'Egy ifjú pár hintón érkezne a saját lakodalmára.', s => s.b.hotel > 0 && (s.carr.hinto || s.carr.disz), [['Befogunk nekik', '+900 000 Ft, a lovak fáradnak', s => { s.pay(900e3, 'Kocsikázás'); s.addRep(12); s.horses.forEach(h => { if (h.own) h.en -= 5; }); }], ['Aznap nem ér rá a kocsis', '', () => {}]]],
  ['Tévések a galoppon', 'Élőben közvetítenék a következő futamnapot.', s => s.b.galopp > 0, [['Jöhet a stáb', 'Hírnév nő, 600 000 Ft jogdíj', s => { s.pay(600e3, 'Galopp-pálya'); s.addRep(15); }], ['Maradjon családias', 'A lovak nyugodtabbak', s => { s.horses.forEach(h => h.mood += 6); }]]],
  ['Egy öreg nyerges hagyatéka', 'Harminc év munkája, eladó az egész műhely.', s => s.b.tackh > 0 && s.sadFree > 4, [['Megveszem a nyergeket', '4 univerzális nyereg 200 000 Ft-ért', s => { if (s.sadFree < 4) return; s.pay(-200e3, 'Felszerelés'); s.sad.uni += 4; }], ['Nincs rá szükség', '', () => {}]]],
  ['Kiszabadult és körbevágtázott', '{ló} napok óta állt, most kitört a boxából, és az udvaron vágtázik.', s => s.horses.some(h => (h.ten || 0) > 60), [['Hadd fussa ki magát', 'Lenyugszik, de összetör két virágládát', s => { s.pick.ten = 0; s.pick.still = 0; s.pick.mood += 10; s.pay(-45e3, 'Javítás'); }], ['Szép lassan megfogjuk', 'Kicsit megnyugszik', s => { s.pick.ten = Math.max(0, (s.pick.ten || 0) - 25); }]], h => (h.ten || 0) > 60],
  ['Rajz a terápiáról', 'Egy anyuka hozott egy rajzot: a kislánya {ló} hátán ül, és mosolyog.', s => s.st.thok > 0, [['Kiteszem a klubház falára', 'Hírnév nő', s => { s.addRep(14); }], ['Megmutatom a lónak is', 'Kap érte egy répát', s => { s.pick.mood += 15; s.addRep(5); }]], h => h.tc > 0],
  ['Horgászok a patakparton', 'Kérdezik, horgászhatnak-e, amíg ti nem úsztattok.', s => s.day > 20 && Math.floor((s.day - 1) / 12) % 4 < 3, [['Persze, csak csendben', 'Ajándék hal és jó szomszédság', s => { s.addRep(6); s.pay(25e3, 'Ajándék'); }], ['Inkább ne', 'A lovak nyugalma az első', s => { s.horses.forEach(h => h.mood += 4); }]]],
  ['Gólyapár a ridegszálláson', 'Fészket raktak a beálló tetején.', s => s.b.rideg > 1 && !s.gol, [['Vigyázunk rájuk', 'A falu odáig van', s => { s.gol = 1; s.addRep(15); }]]],
];

/* ---------- csikónevelés, tenyésztői rang ---------- */
export const EDU = {
  kez:   { n: 'Higgadtság', d: 'Nyugodtabb ló lesz, kezdők alá is.', j: 'Kezes', a: -1 },
  ugri:  { n: 'Cavaletti', d: 'Magasabb ugróplafon.', j: 'Ruganyos', a: 0 },
  jart:  { n: 'Jármódok', d: 'Magasabb díjlovas plafon.', j: 'Elegáns', a: 1 },
  terep: { n: 'Terepjárás', d: 'Magasabb állóképesség-plafon.', j: 'Edzett', a: 2 },
};
export const EDU_NEED = 60;
export const RANKS = [[0, 'Kezdő tenyésztő'], [15, 'Elismert tenyésztő'], [45, 'Nemesítő'], [110, 'Törzstenyésztő'], [240, 'Aranykoszorús tenyésztő']];

/* ---------- napi küldetések: [szöveg, számláló, darab, feltétel] ---------- */
export const QUESTS = {
  care:   ['Ápolj le {n} lovat magad', s => s.st.care, [4, 6, 8], s => s.staff.groom * 5 < s.horses.length],
  lesson: ['Tarts meg {n} foglalkozást', s => s.st.lessons, [10, 18, 30]],
  five:   ['Szerezz {n} ötcsillagos értékelést', s => s.st.five, [2, 5, 9]],
  train:  ['Fejezz be {n} edzést', s => s.st.trained, [4, 10, 18], s => s.b.sand + s.b.jump + s.b.trail > 0],
  patko:  ['Szedj össze {n} elveszett patkót kilovagláson', s => s.st.shoes || 0, [2, 3, 5]],
  prac:   ['Tarts {n} kézi edzést', s => s.st.prac, [1, 2, 3], s => s.b.sand + s.b.jump + s.b.trail > 0],
  ride:   ['Lovagolj le {n} versenyt te magad', s => s.st.rides, [1, 1, 2], s => s.league.tier === 0 || s.b.truck > 0],
  podium: ['Állj dobogóra {n} alkalommal', s => s.st.podium, [1, 1, 2], s => s.st.podium > 0],
  treat:  ['Adj almát {n} lónak', s => s.st.treats, [3, 6, 10]],
  deco:   ['Helyezz el {n} díszt a tanyán', s => s.st.decos, [1, 2, 3]],
  days:   ['Zárj le {n} napot', s => s.st.closed, [4, 6, 8]],
  alom:   ['Almozz ki {n} boxot magad', s => s.st.muck, [2, 4, 6]],
  kasza:  ['Kaszálj le {n} rétet', s => s.st.mows, [1, 1, 2], s => s.land.some(l => l && !l.st && l.g > 45)],
  kocsi:  ['Vigyél el {n} csapatot kocsikázni', s => s.st.drives, [1, 2, 3], s => s.b.hotel > 0],
  etet:   ['Etess meg jól {n} lovat', s => s.st.fed || 0, [5, 15, 40], s => s.horses.some(h => h.fd?.some(Boolean))],
  keres:  ['Teljesíts {n} kérést a faluban', s => s.st.kerok || 0, [1, 1, 2], s => s.day > 8],
  sajat:  ['Lovagolj végig {n} saját vagy baráti pályát', s => s.st.palok || 0, [1, 2, 2], s => s.st.palok > 0],
  west:   ['Tarts {n} western foglalkozást', s => s.st.west || 0, [1, 3, 5], s => s.b.western > 0 && s.sad.western > 0],
  lada:   ['Nyiss ki {n} ládát', s => s.st.ladak || 0, [1, 1, 1], s => s.st.ladak > 0],
  tart:   ['Végezz el {n} napi teendőt az istállóban', s => s.st.muck + s.st.care + s.st.treats, [6, 10, 16]],
};
export const VISITS = [['g', 3], ['hay', 15], ['g', 4], ['m', 1], ['g', 5], ['en', 40], ['g', 12]]; // hét látogatás ajándékai

/* ---------- arany patkó ---------- */
export const GEMS = {
  dupla:   { n: 'Telt hétvége', d: 'Két napig dupla a vendégek bevétele.', g: 12, i: 'coin' },
  energia: { n: 'Pihentető nap', d: 'Minden ló kap 40 energiát.', g: 8, i: 'bolt' },
  vasar:   { n: 'Válogatott vásár', d: 'Öt új, átlagon felüli ló a vásárba.', g: 6, i: 'horse' },
  men:     { n: 'Bajnok mén', d: 'Egy kiemelkedő fedezőmén érkezik.', g: 15, i: 'cup' },
  csiko:   { n: 'Gondos nevelés', d: 'Minden csikó hat napot fejlődik.', g: 10, i: 'heart' },
  penz:    { n: 'Pénzváltás', d: '', g: 10, i: 'coin' },
};
export const COLS = [['lila', 'Padlizsán', 0x5a2a6b, 0], ['kek', 'Királykék', 0x1f4fa8, 15], ['zold', 'Vadászzöld', 0x1f5a3c, 15], ['bordo', 'Bordó', 0x7a1f33, 15], ['narancs', 'Narancs', 0xe07a1c, 20], ['turkiz', 'Türkiz', 0x1a8f9c, 20], ['rozsa', 'Rózsaszín', 0xd9508a, 20], ['fekete', 'Fekete-arany', 0x201c24, 35]];
// a 2.1-ben érkezett telkek: középpont x, z, szélesség, mélység
export const SITES = { inn: [62, 36, 17, 12], smith: [-14, -31, 11, 8], academy: [-58, -29, 17, 12] };

/* ================= 2.3: ridegtartás, kaszálók, szövetkezet, egyesület, felszerelés ================= */
// a 2.3-ban érkezett telkek; az egyesület háza a régi területen belül van, a többi a tanya mögött és az országúton túl
export const SITES5 = { assoc: [-57, 35, 16, 12], barn: [2, -67, 66, 25], rideg: [-55, -68, 42, 42], coop: [-59, 78, 34, 25] };
// 2.4: az 52 boxos istálló telke
export const SITES6 = { big: [60, -70, 42, 42] };
// 2.5: galopp-pálya, hajtópálya, lovas szálló, nagy nyergesház
// 2.6: jártatógép, szolárium, lóterápiás központ
export const SITES8 = { walker: [-35, -32.5, 18, 17], solar: [37.2, 40, 15, 10], therapy: [-75.5, 33, 16, 25] };
export const WALKER = [0, 10, 28, 70], WSLOT = [0, 4, 6, 8]; // naponta ennyi ló, egyszerre ennyi

/* ================= 2.7: lóárverés, nyári tábor, lovasünnep, szüreti felvonulás, heti kihívás ================= */
export const SITES9 = { camp: [-77, -26, 13.6, 30] };
// 3.6: a western aréna a körút túloldalán
export const SITES10 = { western: [107, -16, 33, 40] };
// 3.7: a bálatelep a szénatároló és a két nagy istálló között
export const SITES11 = { bala: [32.5, -37.8, 32, 15] };
// 3.15: kert a kovácsműhely és a szénatároló mögött, sétány és ügyességi pálya a nagyistálló mögött, kunyhó a patak partján
export const SITES12 = { kert: [-2, -42, 30, 8.6], setany: [-10, -88.5, 32, 13], ugyes: [23, -88.5, 25, 13], kunyho: [70, -192, 17, 12] };
export const STARN = [['Napsugár Királynő', 'Ezüst Hattyú', 'Tiszavirág', 'Aranyfürt', 'Holdvarázs', 'Déli Szél', 'Hajnalpír', 'Selyemfény'], ['Kincsem Öröksége', 'Vihar Herceg', 'Aranysas', 'Fekete Gyémánt', 'Csillagvető', 'Tündöklő', 'Szélkirály', 'Pusztafi']];
// a szomszéd lovardák az árverésen. t: mi tetszik neki; w: milyen gyorsan licitál
export const BIDR = [
  { n: 'Kerekes Gábor', s: 'Kerekes Ménes', c: 0x2f5d4a, look: 31, w: .85, j: 1, t: (h, M) => h.age < 5 || M.avgP(h) > 72, d: 'fiatal, ígéretes lovakat keres' },
  { n: 'Hollósi Vera', s: 'Hollós Lovarda', c: 0x1f1f2b, look: 42, w: 1.1, f: 1, t: h => h.v[0] === Math.max(...h.v), d: 'ugrólovat keres' },
  { n: 'Bodor Imre', s: 'Bodor Tanya', c: 0x8a5a2a, look: 57, w: .7, t: h => h.calm > 68, d: 'nyugodt lovat keres' },
  { n: 'Széchy Klára', s: 'Széchy Birtok', c: 0x7a1f33, look: 18, w: 1, f: 1, j: 1, t: h => h.v[1] === Math.max(...h.v), d: 'díjlovat keres' },
  { n: 'Arany Béni', s: 'Arany Patkó Kft.', c: 0xb8860b, look: 66, w: 1.35, j: 1, t: (h, M) => h.star || M.has(h.g, 'C') || M.has(h.g, 'T'), d: 'a különleges színű lovakat szereti' },
];
export const AUCT = 4.4; // ennyi másodperc után üti le az árverésvezető
export const CAMPN = [0, 8, 14, 20], CAMPD = 5, CAMPP = [0, 42e3, 58e3, 80e3], CAMPT = [480, 720, 900, 1080]; // férőhely, napok, napi részvételi díj gyerekenként, a programok kezdete
// táborprogramok. f: élmény, s: tudás, t: fáradtság; dry: esőben nem megy, sun: csak napsütésben, eve: esti program
export const CAMPA = {
  lovas: { n: 'Lovaglás', i: 'saddle', f: 3.6, s: 4, t: 2.6, dry: 1, d: 'A lovaiddal, minden négy gyerekhez egy.' },
  apol: { n: 'Lóápolás', i: 'brush', f: 2.4, s: 2.6, t: 1, d: 'A gyerekek megkefélik a piszkos lovakat.' },
  uszas: { n: 'Fürdés a patakban', i: 'wave', f: 4.6, s: .8, t: 2.4, dry: 1, sun: 1, d: 'Kánikulában még jobb.' },
  kocsi: { n: 'Kocsikázás', i: 'cart', f: 3.6, s: .8, t: .4, dry: 1, d: 'Két lóval és egy saját kocsival.' },
  kezm: { n: 'Patkófestés', i: 'patko', f: 2.8, s: .8, t: .2, d: 'Esőben is jó, a kiülő alatt.' },
  elm: { n: 'Lovas ismeretek', i: 'list', f: 1.4, s: 3.4, t: .8, d: 'Kvíz és csontváz-kirakó.' },
  kincs: { n: 'Kincskeresés', i: 'map', f: 4.2, s: .6, t: 2.4, dry: 1, d: 'Nyomok a tanya körül.' },
  bot: { n: 'Vesszőparipa-verseny', i: 'cup', f: 3.6, s: 1.2, t: 2, d: 'Saját készítésű lovacskával.' },
  tuz: { n: 'Tábortűz', i: 'fire', f: 4, s: 0, t: .6, dry: 1, eve: 1, d: 'Szalonnasütés és nóták.' },
  csill: { n: 'Csillagnézés', i: 'star', f: 3.4, s: .8, t: .2, sun: 1, dry: 1, eve: 1, d: 'Csak tiszta égnél.' },
  film: { n: 'Filmest', i: 'film', f: 2.8, s: .2, t: 0, eve: 1, d: 'Esőnapra való.' },
  tanc: { n: 'Táncház', i: 'play', f: 3.2, s: .2, t: 1.6, eve: 1, d: 'Csizmában az igazi.' },
};
// az ünnep műsorszámai. f: mennyire való hozzá a ló; big: csak nagy ló (póni nem); even: egyforma termetűek kellenek; w: súlya; g: hangulata; cue: a gomb felirata a nagy pillanatokban
export const ACTS = {
  otos: { n: 'Puszta-ötös', n2: 5, w: 5, g: 'gyors', f: h => h.v[2] * .7 + h.calm * .3, min: 30, big: 1, even: 1, cue: 'Hajrá!', no: 'Öt erős, nagy ló kell hozzá, póni nem jó', d: 'Öt ló vágtában, a csikós a két hátsó hátán áll.' },
  ugro: { n: 'Ugróbemutató', n2: 1, w: 4, g: 'gyors', f: h => h.v[0], cue: 'Ugrás!', no: 'Ugróló kell hozzá', d: 'Egyre magasabb akadályok.' },
  dij: { n: 'Díjlovas kűr', n2: 1, w: 4, g: 'szép', f: h => h.v[1], cue: 'Most!', no: 'Díjló kell hozzá', d: 'Passzázs, nyújtott ügetés, piaffe.' },
  fogat: { n: 'Fogatparádé', n2: 2, w: 4, g: 'szép', f: h => h.v[2], cue: 'Köszönj!', no: 'Kocsi és két ló kell hozzá', d: 'A saját kocsijaid ünneplőben.' },
  vagta: { n: 'Vágtabemutató', n2: 3, w: 3, g: 'gyors', f: h => h.v[2], even: 1, cue: 'Vágta!', no: 'Három hasonló termetű ló kell hozzá', d: 'Három ló fej fej mellett.' },
  szabad: { n: 'Szabadidomítás', n2: 1, w: 3, g: 'szép', f: (h, M) => M.calmE(h), cue: 'Jelezz!', no: 'Nyugodt ló kell hozzá', d: 'Ágaskodik és meghajol, szár nélkül, csak intésre.' },
  karikas: { n: 'Karikás ostor', n2: 1, w: 3, g: 'vidám', f: (h, M) => M.calmE(h) * .5 + h.v[2] * .5, big: 1, cue: 'Csatt!', no: 'Bátor, nagy ló kell hozzá, póni nem jó', d: 'Üvegeket ver le a csikós, lóhátról.' },
  pony: { n: 'Pónikeringő', n2: 3, w: 2, g: 'vidám', f: (h, M) => M.size(h) < .88 ? 30 + h.calm * .7 : 0, min: 30, cue: 'Integess!', no: 'Három póni kell hozzá', d: 'Gyerekek pónikon, virágos karikákon át.' },
  csiko: { n: 'Csikók szabadon', n2: 1, w: 2, g: 'vidám', cue: 'Játssz!', no: 'Csikó kell hozzá', f: () => 1, d: 'A tenyészeted kicsinyei.' },
};
// árusok az ünnepen. c: költség, e: bevétel vendégenként, wx: melyik időben kelendő
export const STALL = {
  langos: { n: 'Lángos', c: 34e3, e: 380, c3: 0xd8433b, wx: { sun: 1, cloud: 1.15, rain: 1.1, heat: .75 } },
  kurtos: { n: 'Kürtőskalács', c: 30e3, e: 330, c3: 0xc9803a, wx: { sun: 1, cloud: 1.2, rain: 1.1, heat: .7 } },
  limo: { n: 'Limonádé', c: 18e3, e: 260, c3: 0xf0b52e, wx: { sun: 1.35, cloud: .7, rain: .4, heat: 2 } },
  gulyas: { n: 'Bográcsgulyás', c: 46e3, e: 440, c3: 0x7a1f33, wx: { sun: .95, cloud: 1.25, rain: 1.35, heat: .6 } },
  kezm: { n: 'Kézművesek', c: 26e3, e: 300, c3: 0x2f8f6b, wx: { sun: 1.15, cloud: 1.05, rain: .6, heat: 1 } },
  arc: { n: 'Arcfestés', c: 14e3, e: 200, c3: 0x7c4bb0, wx: { sun: 1.2, cloud: 1.1, rain: .5, heat: 1 } },
};
// heti kihívás: feladat, éremhatárok a mérce szorzójaként (bronz, ezüst, arany)
export const WEEK = [
  { k: 'ugro', n: 'Díjugratás', i: 'cup', m: [1.36, 1.12, 1], d: 'Az idő számít, és minden hibapont egy másodperc büntetés.' },
  { k: 'futam', n: 'Galopp', i: 'gallop', m: [1.03, 1.01, 1], d: 'Egyedül az óra ellen. Jól oszd be a ló erejét.' },
  { k: 'terep', n: 'Terepvágta', i: 'map', m: [1.3, 1.08, 1], d: 'Dombok és természetes akadályok. Minden hibapont egy másodperc.' },
  { k: 'dij', n: 'Díjlovaglás', i: 'star', m: [1.4, 1.15, 1], d: 'A bírói százalék számít. Tartsd a ritmust.' },
];
export const SOLAR = [0, 6, 18, 48], SSTALL = [0, 1, 2, 4], THERN = [0, 2, 4, 6];
// a terápiás központ visszajárói: kor, ennyi jó alkalom kell, a siker története
export const THER = {
  beszed: { n: 'Beszédfejlesztés', age: [4, 8], of: 8, x: ['{n} ma először szólította a nevén a lovat: „{ló}, gyere!”', '{n} ma egy egész mesét mondott el {ló} hátán.'] },
  mozgas: { n: 'Mozgásfejlesztés', age: [6, 14], of: 10, x: ['{n} ma kapaszkodás nélkül ült végig egy kört {ló} hátán.', '{n} ma egyedül szállt fel a rámpáról. Tapsolt mindenki.'] },
  figyel: { n: 'Figyelem', age: [7, 13], of: 8, x: ['{n} fél órán át csak a lóra figyelt. Az iskolában is dicsérik.', '{n} ma egyedül lekefélte {ló} lovat, elejétől a végéig.'] },
  bator:  { n: 'Önbizalom', age: [9, 16], of: 8, x: ['{n} már nem fél: ma ő vezette vissza {ló} lovat az istállóba.', '{n} ma megmutatta az osztálytársainak, hogyan kell lovat vezetni.'] },
  rehab:  { n: 'Felépülés', age: [24, 58], of: 10, x: ['{n} ma bot nélkül sétált {ló} mellett az udvaron.', '{n} azt mondta, a ló hátán érezte először, hogy visszatér az ereje.'] },
  idos:   { n: 'Nyugdíjas csoport', age: [66, 84], of: 7, x: ['{n} azt mondta, {ló} hátán húsz évvel fiatalabb.', '{n} elhozta az unokáit is, hogy megmutassa nekik {ló} lovat.'] },
};
export const SITES7 = { galopp: [24, -138, 114, 68], fogat: [-60, -138, 42, 68], hotel: [106, 33, 40, 32], tackh: [69, 10, 20, 15] };
// mennyire bírja a fajta a kinti életet: 3 edzett … −1 kényes
export const HARD = { hucul: 3, shetl: 3, hafling: 2, conne: 2, mura: 2, noniusz: 1, quarter: 1, shagya: 1, furioso: 1, teliver: -1, kisber: -1, musztang: 3, criollo: 3, appa: 2, paint: 1, morgan: 1, shire: 1, akhal: -1, ugeto: 1 };
export const HARDN = { '-1': 'Kényes, télen fázik', 0: 'Jó beállóval elvan', 1: 'Jól bírja', 2: 'Edzett fajta', 3: 'Kint van elemében' };

// Kaszálók: név, hektár, ár, hírnév, hely [x, z, szélesség, mélység]
export const LAND = [
  { n: 'Kapu előtti rét', ha: 2, c: 320e3, rep: 0, at: [-20, 77, 30, 22] },
  { n: 'Nyárfás kaszáló', ha: 3, c: 750e3, rep: 90, at: [17, 77, 36, 22] },
  { n: 'Gólyás rét', ha: 4, c: 1.6e6, rep: 200, at: [59, 77, 40, 22] },
  { n: 'Patakparti kaszáló', ha: 6, c: 3.6e6, rep: 360, at: [-16, 104, 44, 24] },
  { n: 'Hosszúhát', ha: 8, c: 7.5e6, rep: 520, at: [36, 104, 52, 24] },
  { n: 'Öregtölgyes', ha: 12, c: 16e6, rep: 680, at: [-62, 106, 40, 26] },
];
export const GROW = [13, 9, 6, 0], HAHAY = 26, DRY = 2; // napi növekedés évszakonként (%), hektáronkénti hozam, száradási napok
export const HAYP = [2600, 1600, 2400, 4600], HALUC = 60, FOLIA = 6e3, VETES = [25e3, 45e3]; // a széna átlagára évszakonként; a lucerna hozama; a szenázs fóliája és a vetés (fű, lucerna) ára hektáronként

// Szövetkezet: a semmiből, pénzért alapítod; m a taglétszám felső határa, inc a tagonkénti napi részesedés
export const COOP = [
  { c: 1.8e6, rep: 200, m: 4, inc: 5000, sell: .85, d: 'Közös traktor és kasza. A bérkaszás helyett a saját géped dolgozik, ingyen, és a fölös szénát jó áron veszik.' },
  { c: 5.5e6, rep: 340, m: 9, inc: 6500, sell: .92, d: 'Rendkezelő és bálázó. Egy nappal hamarabb szárad a széna, és ha kéred, a gépész magától kaszál.' },
  { c: 15e6, rep: 500, m: 18, inc: 8500, sell: 1, d: 'Közös beszerzés. A vásárolt széna negyedével olcsóbb.' },
  { c: 34e6, rep: 660, m: 32, inc: 11000, sell: 1.08, d: 'Takarmánykeverő. Minden lovad jobb erőben ébred.' },
  { c: 75e6, rep: 800, m: 55, inc: 14000, sell: 1.18, d: 'Magtár és telephely. A környék összes gazdája nálatok szerződik.' },
];

// Lovas egyesület: need = összes egyesületi pont a szinthez, mult = a támogatás szorzója
export const ASSOC = [
  { n: 'Helyi egyesület', need: 0, mult: 1, c: 1.2e6, rep: 160, rid: 2 },
  { n: 'Megyei tagegyesület', need: 60, mult: 1.25 },
  { n: 'Régiós központ', need: 220, mult: 1.5 },
  { n: 'Országos tagegyesület', need: 600, mult: 1.8 },
  { n: 'Nemzetközi tagegyesület', need: 1500, mult: 2.2 },
];
// Pályázatok: [név, feladat, számláló, darab egyesületi szintenként, feltétel, 1 = állapotot mér, nem gyűjt]
export const TENDER = {
  verseny: ['Versenyprogram', 'Szerezzetek {n} kokárdát', s => s.st.podium, [1, 2, 4, 6, 8]],
  utan:    ['Utánpótlás-nevelés', 'Tartsatok {n} Ovi Lovi vagy futószáras foglalkozást', s => s.st.kids, [6, 12, 20, 28, 36]],
  edzes:   ['Edzésprogram', 'Fejezzetek be {n} edzést', s => s.st.trained, [10, 24, 45, 70, 100]],
  tag:     ['Taglétszám-növelés', 'Legyen {n} lovas tagotok a szezon végén', s => s.riders.length, [3, 5, 8, 11, 14], null, 1],
  nyit:    ['Nyitott kapuk', 'Kapjatok {n} ötcsillagos értékelést', s => s.st.five, [6, 14, 28, 45, 60]],
  hagy:    ['Lovas hagyományok', 'Lovagoljatok ki {n} alkalommal', s => s.st.tours, [2, 3, 4, 5, 6]],
  teny:    ['Hazai tenyésztés', 'Szülessen {n} csikó', s => s.st.foals, [1, 1, 2, 2, 3], s => s.b.foal > 0],
  fold:    ['Tájgazdálkodás', 'Kaszáljatok le {n} rétet', s => s.st.mows, [1, 2, 3, 4, 5], s => s.land.some(Boolean)],
  rideg:   ['Ridegtartási program', 'Legyen {n} ridegen tartott ló a szezon végén', s => s.horses.filter(h => h.out).length, [2, 4, 8, 14, 20], s => s.b.rideg > 0, 1],
  indul:   ['Versenyeztetés', 'Induljatok el {n} versenyen', s => s.st.shows, [2, 4, 6, 8, 10]],
};
// Saját rendezvény: évszakonként egyszer
export const HOST = {
  nap:   { n: 'Falusi lovasnap', d: 'Kürtőskalács, póniztatás, csikósbemutató. Szinte biztosan megéri.', c: .35, lo: 1.1, hi: 1.5, rep: 14, pts: 4 },
  kupa:  { n: 'Háziverseny', d: 'Díjugratás a környék lovardáinak. Jó idő és szép tanya kell hozzá.', c: .8, lo: .85, hi: 1.75, rep: 24, pts: 12, need: 'jump' },
  gala:  { n: 'Díjlovas gála', d: 'Esti bemutató zenére. A gazdag közönség sokat költ, ha elégedett.', c: 1.2, lo: .7, hi: 2, rep: 34, pts: 18, need: 'hall' },
};

// Nyergek: ár, bérleti díj alkalmanként, melyik képességhez való (a), mely foglalkozásokhoz
export const SADDLE = {
  uni:   { n: 'Univerzális nyereg', c: 90e3, r: 5e3, k: ['futo', 'ovi', 'okt'], d: 'Mindenre jó, oktatáshoz a legjobb.' },
  poni:  { n: 'Póninyereg', c: 60e3, r: 3500, k: ['ovi'], d: 'Kis lovakra és kis lovasokra. Az Ovi Lovi így a legszebb.' },
  ugro:  { n: 'Ugrónyereg', c: 240e3, r: 11e3, a: 0, k: ['ugro'], d: 'Előrevágott lap, sekély ülés, erős térdtámasz.' },
  dij:   { n: 'Díjlovas nyereg', c: 280e3, r: 13e3, a: 1, k: ['dij'], d: 'Hosszú, egyenes lap és mély ülés.' },
  terep: { n: 'Terepnyereg', c: 210e3, r: 10e3, a: 2, k: ['terep'], d: 'Könnyű, széles talpú, hosszú túrákra.' },
  western: { n: 'Western nyereg', c: 260e3, r: 12e3, k: ['west'], d: 'Nyeregszarv, magas hátsó kápa, hosszú bőrlap. Egész nap kényelmes benne.' },
};
export const SADQ = ['Klasszikus', 'Kézműves', 'Mester'], SADQC = [0, 5, 22]; // a minőség javításának ára az új nyereg árának többszörösében
export const TACKCAP = [4, 8, 14, 22, 32], TACKH = [0, 24, 56, 96, 150], LENDN = [0, 0, 12, 30, 60]; // TACKH: a nagy nyergesház többlete; LENDN: ennyi nyerget bérelnek naponta más lovardák

/* ================= 2.5: galopp, fogathajtás, szálló ================= */
// Futamnapok szintenként: teljes díj a győztesnek, nevezés, a mezőny ereje és létszáma, indulások, napi pályabérlet, jegybevétel telt házzal
export const GAL = [
  { n: 'Vidéki futamnap', purse: 1.8e6, fee: 120e3, str: 53, field: 6, ent: 1, rent: 70e3, gate: 1.1e6 },
  { n: 'Országos galoppnap', purse: 5e6, fee: 380e3, str: 71, field: 7, ent: 2, rent: 200e3, gate: 3e6 },
  { n: 'Nemzetközi galoppnap', purse: 13e6, fee: 1.1e6, str: 86, field: 8, ent: 3, rent: 480e3, gate: 7.5e6 },
];
export const GDIST = [{ n: 'Sprint', m: 800, k: -1 }, { n: 'Középtáv', m: 1100, k: 0 }, { n: 'Hosszú táv', m: 1500, k: 1 }]; // k: +1 az állóképességnek, −1 a ruganyosságnak kedvez
// Ügetőnapok szintenként, ugyanezen a pályán; a távok úgy vannak kimérve, hogy a rajt után legyen egy egyenes a besoroláshoz
export const UGT = [
  { n: 'Vidéki ügetőnap', purse: 1.5e6, fee: 100e3, str: 50, field: 6, ent: 1, gate: 900e3 },
  { n: 'Országos ügetőnap', purse: 4.2e6, fee: 320e3, str: 68, field: 7, ent: 2, gate: 2.4e6 },
  { n: 'Nemzetközi ügetőnap', purse: 11e6, fee: 900e3, str: 83, field: 7, ent: 3, gate: 6e6 },
];
export const UDIST = [{ n: 'Rövid táv', m: 950, k: -1 }, { n: 'Középtáv', m: 1350, k: 0 }, { n: 'Hosszú táv', m: 1750, k: 1 }]; // k: +1 az állóképességnek, −1 a tiszta mozgásnak kedvez
export const UTRAIN = [0, 4, 7, 12]; // hány ló ügethet egy reggel
// Fogadás: a választható tétek szintenként, és a futam.js mezőnyeihez illesztett esélysúlyok távonként: erő, rajthely, rajthely², stílus, stílus², a 2. és a 3. hely simítása
export const BETS = [[20e3, 100e3, 250e3], [50e3, 250e3, 1e6], [100e3, 500e3, 2.5e6]];
export const BETW = {
  g: [[1.08, -.69, .36, -.64, -7.61, .57, .36], [1.22, -.58, .44, -.28, -9.2, .61, .45], [1.35, -.55, .5, -.2, -9.55, .64, .5]],
  u: [[1.85, -2.3, 0, -2.2, -6.61, .68, .48], [1.8, -1.22, .56, -1.41, -7.34, .62, .42], [1.71, -.7, .67, -1.05, -6.48, .64, .42]],
};
export const GTRAIN = [0, 4, 8, 14], HTRAIN = [0, 4, 8, 12]; // hány ló edzhet egy reggel
// Akadályhajtó versenyek szintenként
export const HAJT = [
  { n: 'Tavaszköszöntő akadályhajtás', purse: 1.2e6, fee: 80e3, str: 44, gates: 8, ent: 1, gate: .6e6 },
  { n: 'Országos fogathajtó kupa', purse: 3.4e6, fee: 260e3, str: 62, gates: 10, ent: 1, gate: 1.7e6 },
  { n: 'Nemzetközi fogatverseny', purse: 9e6, fee: 800e3, str: 80, gates: 12, ent: 2, gate: 4.2e6 },
];
// Hordókerülő versenyek a western arénában, szintenként
export const WESD = [
  { n: 'Falusi hordókerülés', purse: 450e3, fee: 30e3, str: 37, field: 6, ent: 1, gate: 240e3 },
  { n: 'Országos western nap', purse: 2.2e6, fee: 160e3, str: 57, field: 7, ent: 2, gate: 1.2e6 },
  { n: 'Nemzetközi rodeóhétvége', purse: 7e6, fee: 650e3, str: 77, field: 8, ent: 3, gate: 3.6e6 },
];
export const WTRAIN = [0, 4, 8, 12]; // hány ló edzhet hajnalban a hordók között
// fajták hajlama: vágta, illetve hám
export const GALW = { teliver: 26, kisber: 20, quarter: 16, gidran: 14, shagya: 14, furioso: 8, sport: 7, osztrak: 5, conne: 2, akhal: 17, paint: 13, appa: 10, musztang: 6, criollo: 5, morgan: 4, ugeto: 3 };
export const FOGW = { lipicai: 17, noniusz: 15, friz: 14, mura: 13, hafling: 11, furioso: 9, hucul: 8, quarter: 5, sport: 4, osztrak: 4, gidran: 3, conne: 4, shagya: 2, teliver: -8, shire: 15, morgan: 13, andaluz: 9, paint: 4, appa: 3, criollo: 3, musztang: -4, akhal: -6, ugeto: 12 };
// western hajlam: fordulékonyság, tehénérzék, józan fej
export const WESW = { quarter: 24, paint: 22, appa: 20, criollo: 19, musztang: 17, morgan: 12, andaluz: 9, hucul: 8, gidran: 7, akhal: 6, furioso: 5, shagya: 5, kisber: 5, conne: 5, hafling: 4, sport: 3, lipicai: 3, teliver: 3, osztrak: 2, noniusz: 1, friz: -2, mura: -5, shire: -6, shetl: -8 };
// ügető hajlam: aki nagy tempóban is ügetésben marad
export const UGW = { ugeto: 30, morgan: 15, noniusz: 11, friz: 9, furioso: 8, hafling: 6, shagya: 6, sport: 6, kisber: 5, lipicai: 5, conne: 5, osztrak: 5, gidran: 5, akhal: 4, hucul: 4, andaluz: 3, teliver: 3, criollo: 2, appa: 2, quarter: 2, paint: 1, mura: -2, shire: -3, shetl: -8 };
// Szálló: szobák, szobaár éjszakánként, ennyi csapat vár egyszerre kocsikázásra
export const ROOMS = [0, 8, 18, 34, 60], ROOMP = [0, 14e3, 22e3, 34e3, 52e3], PARTY = [0, 2, 3, 4, 6];
// Kocsik: ülőhely, árszorzó, kényelem 0–1
export const CARR = {
  homok:  { n: 'Homokfutó', c: 0, seats: 4, pay: 1, st: .2, d: 'Könnyű, nyitott kocsi fonott ülésekkel. A szállóval jár.' },
  vadasz: { n: 'Vadászkocsi', c: 3.2e6, seats: 4, pay: 1.3, st: .45, d: 'Magas ülés, bőrkárpit, jó rugózás.' },
  hinto:  { n: 'Hintó', c: 11e6, seats: 4, pay: 1.8, st: .75, d: 'Lenyitható tetejű, úri fogat. Esküvőre is kérik.' },
  omni:   { n: 'Társaskocsi', c: 16e6, seats: 8, pay: 1.2, st: .5, d: 'Nyolc utas fér fel. Nagy csapatokat csak ez visz el.' },
  szan:   { n: 'Lovas szán', c: 6e6, seats: 4, pay: 2.1, st: .7, w: 1, d: 'Csak télen megy, csengőkkel és bundával.' },
  disz:   { n: 'Díszhintó', c: 48e6, seats: 4, pay: 3.2, st: 1, d: 'Üvegablakos, aranyozott díszkocsi. Ilyen kevés van az országban.' },
};
// Megállók: név, hely [x, z], épület, ha ahhoz kötött
export const SIGHT = {
  kapu:    { n: 'Faragott kapu', at: [0, 56] },
  golya:   { n: 'Gólyás rét', at: [59, 90.4] },
  patak:   { n: 'Patakparti kaszáló', at: [-16, 90.6] },
  tolgy:   { n: 'Öregtölgyes', at: [-62, 90.5] },
  kapolna: { n: 'Kápolna', at: [-106, 24] },
  falu:    { n: 'Kilátás a falura', at: [-97, -30] },
  kilato:  { n: 'Kilátó', at: [104, -62] },
  menes:   { n: 'Ridegménes', at: [-86, -68], b: 'rideg' },
  udvar:   { n: 'Ménesudvar', at: [60, -47], b: 'big' },
  futam:   { n: 'Galopp-pálya', at: [24, -98.5], b: 'galopp' },
  hajto:   { n: 'Hajtópálya', at: [-60, -98.5], b: 'fogat' },
};
export const TOUR = {
  tanya: { n: 'Tanyakör', s: ['udvar', 'kapu', 'golya', 'patak'] },
  ret:   { n: 'Rétek köre', s: ['golya', 'patak', 'tolgy'] },
  falu:  { n: 'Falusi kör', s: ['kapolna', 'falu', 'menes', 'hajto'] },
  erdo:  { n: 'Kilátó köre', s: ['kilato', 'futam', 'hajto', 'udvar'] },
};
// Nyeregalátétek: a főszín, b szegély, c minta színe; p minta: 0 sima, 1 csíkos, 2 kockás, 3 rombusz, 4 pöttyös, 5 háromszínű, 6 virágos, 7 bolyhos, 8 steppelt, 9 préri, 10 szerape, 11 tehénfoltos
/* ---------- 3.6: kártyák és ládák ---------- */
export const RITKA = ['Gyakori', 'Nem mindennapi', 'Ritka', 'Epikus', 'Legendás'], RITKAH = ['#8d9a86', '#3f9b4b', '#2f7fd1', '#9a48c9', '#e69a12'];
// hatások: x a szöveg, v az alapérték ritkaság szerint (szintenként a negyedével nő), m: ennél több nem lehet
export const KAEFF = {
  penz:    { i: 'coin',  x: '+{v}% bevétel minden órából', v: [3, 5, 8, 13, 20] },
  vendeg:  { i: 'people', x: '+{v}% vendég naponta', v: [4, 6, 9, 14, 20] },
  csillag: { i: 'star',  x: '+{v} pont a vendégek elégedettségéhez', v: [1.5, 2.5, 4, 6, 9] },
  borra:   { i: 'gift',  x: '+{v}% borravaló az ötcsillagos órák után', v: [6, 10, 15, 22, 32] },
  vip:     { i: 'crown', x: '{v}% eséllyel tehetős a vendég, és dupla árat fizet', v: [2, 4, 6, 10, 15] },
  hirnev:  { i: 'flag',  x: '+{v}% hírnév mindenért', v: [5, 8, 12, 18, 26] },
  ber:     { i: 'list',  x: '{v}%-kal kevesebb bér', v: [4, 7, 11, 17, 25], m: 60 },
  szena:   { i: 'hay',   x: '{v}%-kal kevesebb széna fogy', v: [6, 9, 14, 20, 30], m: 60 },
  epites:  { i: 'build', x: '{v}%-kal gyorsabb építkezés', v: [5, 8, 12, 18, 26], m: 60 },
  offline: { i: 'moon',  x: '+{v}% bevétel, amíg nem játszol', v: [8, 12, 18, 27, 40] },
  kupec:   { i: 'hands', x: '+{v}% a saját nevelésű lovak árára', v: [4, 6, 9, 14, 20] },
  kincs:   { i: 'patko', x: 'Esténként {v}% eséllyel talál egy arany patkót', v: [4, 7, 11, 17, 26], m: 90 },
  szallo:  { i: 'bed',   x: '+{v}% bevétel a vendégházból, a szállóból és a kocsikból', v: [5, 8, 12, 18, 26] },
  egeszseg:{ i: 'cross', x: '{v}%-kal ritkább betegség és olcsóbb állatorvos', v: [10, 16, 24, 36, 50], m: 90 },
  csutak:  { i: 'brush', x: '{v} lovat lecsutakol minden reggel', v: [2, 3, 5, 8, 12], int: 1 },
  ejjel:   { i: 'heart', x: '+{v} energia minden lónak éjszaka', v: [1, 2, 3, 5, 7] },
  csiko:   { i: 'horse', x: '+{v} pont a születő csikók adottságaihoz', v: [.6, 1, 1.5, 2.5, 4] },
  edzes:   { i: 'bolt',  x: '+{v}% fejlődés minden edzésen', v: [4, 7, 11, 16, 24] },
  pont:    { i: 'cup',   x: '+{v} erő minden versenyen', v: [.6, 1, 1.6, 2.5, 4] },
  dij:     { i: 'medal', x: '+{v}% versenydíj', v: [6, 10, 16, 24, 36] },
  west:    { i: 'kalap', x: '+{v}% western bevétel és western erő', v: [5, 8, 13, 20, 30] },
  termes:  { i: 'tractor', x: '+{v}% termés a saját kaszálóidról', v: [6, 9, 14, 20, 30] },
  falu:    { i: 'house', x: '+{v}% fizetség a falusi kérésekért és a szénaszerződésekért', v: [6, 9, 13, 19, 28], m: 80 },
  nyugi:   { i: 'fence', x: '{v}%-kal lassabban lesznek feszültek a lovak', v: [8, 12, 18, 26, 38], m: 75 },
  barat:   { i: 'saddle', x: '{v}%-kal gyorsabban mélyül a ló és a lovas barátsága', v: [10, 15, 22, 32, 45] },
  rendez:  { i: 'tent',  x: '+{v}% bevétel a rendezvényekből, a táborból és az ünnepekből', v: [6, 10, 15, 22, 32] },
  klub:    { i: 'door',  x: '+{v}% bevétel a bértartásból és a tagdíjakból', v: [6, 10, 15, 22, 32] },
  ido:     { i: 'rain',  x: '+{v}% vendég esőben, hóban és kánikulában', v: [10, 16, 24, 36, 52], m: 120 },
  pecset:  { i: 'mail',  x: '+{v} pecsét minden láda mellé', v: [1, 2, 2, 3, 4], int: 1 },
  tars:    { i: 'chat',  x: 'A csapattársai {v}%-kal erősebbek', v: [4, 6, 9, 14, 20], m: 50 }, // csak a saját csapatának, magát nem erősíti; lásd kaMulAt
};
export const CSAPAT = { vendeg: 'Vendégváró', istallo: 'Istálló', sport: 'Sport', gazda: 'Gazdaság', western: 'Western' };
// 61 lap. A négy fő csapatban egyformán 14 van: 4 gyakori, 3 nem mindennapi, 3 ritka, 2 epikus és 2 legendás; a westernben ritkaságonként egy. Minden hatást legalább két lap ad.
// kártyák: n név, j munkakör, r ritkaság, e hatások (a második fél erővel), t csapat, d jellemzés; l: a 3D-s alak
export const CARD = {
  bence:   { n: 'Bence', j: 'Lovászfiú', r: 0, e: ['csutak'], t: 'istallo', d: 'Mindig ő ér ki elsőnek az istállóba.', l: { k: 5141, h: 0x6b4226, top: 0x4f7a4a, hat: 'sapka' } },
  juli:    { n: 'Juli', j: 'Pénztáros', r: 0, e: ['penz'], t: 'vendeg', d: 'Fillérre stimmel nála a kassza.', l: { k: 5212, h: 0xa8642c, long: 1, top: 0xd9508a } },
  marci:   { n: 'Marci', j: 'Szórólapos', r: 0, e: ['vendeg'], t: 'vendeg', d: 'Nincs villanyoszlop, amit ki ne plakátolna.', l: { k: 5303, h: 0xd8b060, top: 0xf0a020, hat: 'sapka' } },
  rozi:    { n: 'Rozi néni', j: 'Szénagyűjtő', r: 0, e: ['szena'], t: 'gazda', d: 'Nála egy szál széna sem vész kárba.', l: { k: 5404, h: 0xb8b2a8, top: 0x7a4f9a, kendo: 0xd94a3a } },
  tomi:    { n: 'Tomi', j: 'Versenysegéd', r: 0, e: ['pont'], t: 'sport', d: 'Fejből tudja az összes rajtlistát.', l: { k: 5515, h: 0x2a1a12, top: 0x2f7fd1 } },
  erzsi:   { n: 'Erzsi néni', j: 'Büfés', r: 0, e: ['borra'], t: 'vendeg', d: 'A pogácsája után mindenki bőkezűbb.', l: { k: 5626, h: 0xd8d4cc, top: 0xd94a3a, apron: 1 } },
  pali:    { n: 'Pali bácsi', j: 'Éjjeliőr', r: 0, e: ['offline'], t: 'gazda', d: 'Amíg te alszol, ő nem.', l: { k: 5737, h: 0xd8d4cc, top: 0x39404f, hat: 'kalap', mou: 1 } },
  kata:    { n: 'Kata', j: 'Futószáras segéd', r: 0, e: ['edzes'], t: 'sport', d: 'Körbe-körbe, amíg jó nem lesz.', l: { k: 5848, h: 0x8a4a26, long: 1, top: 0x1f8ba0 } },
  gabi:    { n: 'Gabi', j: 'Takarító', r: 0, e: ['csillag'], t: 'vendeg', d: 'Még a homokot is egyenesre fésüli.', l: { k: 5959, h: 0xc8862a, top: 0x5fb3a8, kendo: 0xf2e6c8 } },
  dodi:    { n: 'Dodi', j: 'Béreslegény', r: 0, e: ['epites'], t: 'gazda', d: 'Két zsák cement az egyik, kettő a másik vállán.', l: { k: 5160, h: 0x3a2416, top: 0xb5532a } },
  dome:    { n: 'Döme', j: 'Hordógurító', r: 0, e: ['west'], t: 'western', d: 'Három hordót egyszerre görget, egyenesen.', l: { k: 5271, h: 0xa8642c, top: 0x8a4a26, hat: 'western' } },
  panni:   { n: 'Panni', j: 'Répahordó', r: 0, e: ['barat'], t: 'istallo', d: 'A zsebében mindig lapul egy répa.', l: { k: 5382, h: 0xc8862a, long: 1, top: 0xe5862a, hat: 'koszoru' } },
  feri:    { n: 'Feri', j: 'Karámőr', r: 0, e: ['nyugi'], t: 'istallo', d: 'Kinyitja a kaput, és a lovak már mennek is.', l: { k: 5493, h: 0x8a5a30, top: 0x5f8ad0, hat: 'szalma' } },
  jozsi:   { n: 'Józsi bácsi', j: 'Önkéntes', r: 0, e: ['ber'], t: 'istallo', d: 'Nyugdíjas, és csak a lovakért jön.', l: { k: 5504, h: 0xe4e2de, top: 0x7a4a2a, hat: 'sapka', beard: 1, mou: 1 } },
  fanni:   { n: 'Fanni', j: 'Tagtoborzó', r: 0, e: ['klub'], t: 'sport', d: 'Akivel kétszer beszél, az harmadszorra már tag.', l: { k: 5615, h: 0x6b2f1a, long: 1, top: 0xd94a3a, hat: 'bojt' } },
  soma:    { n: 'Soma', j: 'Hangosbemondó', r: 0, e: ['rendez'], t: 'sport', d: 'Mikrofon nélkül is elhallatszik a faluig.', l: { k: 5726, h: 0x2a1a12, top: 0xf0c020, hat: 'fules' } },
  matyi:   { n: 'Matyi', j: 'Traktoros', r: 0, e: ['termes'], t: 'gazda', d: 'Egyenesebb rendet vág, mint a vonalzó.', l: { k: 5837, h: 0xa8642c, top: 0x2f7a3a, hat: 'sapka' } },
  nora:    { n: 'Nóra', j: 'Recepciós', r: 1, e: ['csillag'], t: 'vendeg', d: 'Mindenkinek tudja a nevét, a lovakét is.', l: { k: 6112, h: 0x2a1a12, long: 1, top: 0xf2f0ea } },
  lili:    { n: 'Lili', j: 'Fotós', r: 1, e: ['hirnev'], t: 'vendeg', d: 'A képeit az egész ország megosztja.', l: { k: 6334, h: 0xd94a6a, top: 0x2b2b33, hat: 'sapka' } },
  misi:    { n: 'Misi', j: 'Lókupec', r: 1, e: ['kupec'], t: 'gazda', d: 'Egy kézfogással többet ér el, mint más egy hétig.', l: { k: 6445, h: 0x4a2a18, top: 0x7a2f2f, hat: 'kalap', mou: 1 } },
  anna:    { n: 'Anna', j: 'Lóápoló', r: 1, e: ['ejjel'], t: 'istallo', d: 'Este minden lónak suttog egy mesét.', l: { k: 6556, h: 0xd8b060, long: 1, top: 0x7aa98a } },
  gergo:   { n: 'Gergő', j: 'Pályaépítő', r: 1, e: ['pont'], t: 'sport', d: 'Centire tudja, hol lesz az elugrás.', l: { k: 6667, h: 0x6b4226, top: 0xf0c020, hat: 'sisak' } },
  bori:    { n: 'Bori', j: 'Könyvelő', r: 1, e: ['ber'], t: 'gazda', d: 'Olyan kedvezményt is talál, ami nincs is.', l: { k: 6778, h: 0x8a4a26, top: 0x4a5a8a } },
  klari:   { n: 'Klári', j: 'Csikónevelő', r: 1, e: ['csiko'], t: 'istallo', d: 'A csikók utána mennek, mint a kiskacsák.', l: { k: 6889, h: 0xc8862a, long: 1, top: 0xe58aa8, kendo: 0x5f8ad0 } },
  joe:     { n: 'Kulacsos Jani', j: 'Gulyás', r: 1, e: ['west'], t: 'western', d: 'Füttyszóra fordítja a fél gulyát.', l: { k: 6190, h: 0x3a2416, top: 0xa8432a, hat: 'western', kend: 0xf0b13a } },
  peti:    { n: 'Zoli', j: 'Londiner', r: 1, e: ['szallo'], t: 'vendeg', d: 'Hat bőrönd, két lépcső, egy mosoly.', l: { k: 6201, h: 0x2a1a12, top: 0xa82a3a, hat: 'sapka' } },
  hanna:   { n: 'Hanna', j: 'Patkógyűjtő', r: 1, e: ['kincs'], t: 'istallo', d: 'Amit a lovak elhagynak, azt ő megtalálja.', l: { k: 6312, h: 0xe0c080, long: 1, top: 0x6a5acd, kendo: 0xf0b13a } },
  zsuzsi:  { n: 'Zsuzsi', j: 'Sörényfonó', r: 1, e: ['dij'], t: 'sport', d: 'Húsz perc, huszonöt tökéletes copf.', l: { k: 6423, h: 0xc04a1e, long: 1, top: 0x3a9a8a, szem: 0xd9508a } },
  david:   { n: 'Dávid', j: 'Voltizsedző', r: 1, e: ['barat'], t: 'sport', d: 'A ló hátán állva issza meg a reggeli kakaóját.', l: { k: 6534, h: 0x3a2416, top: 0xa83a8a, hat: 'pant' } },
  teri:    { n: 'Teri', j: 'Postás', r: 1, e: ['pecset'], t: 'gazda', d: 'Mindenre üt egy pecsétet, ha lehet, kettőt is.', l: { k: 6645, h: 0x8a4a26, long: 1, top: 0x1f3f7a, hat: 'sapka', kend: 0xf2c414 } },
  dora:    { n: 'Dr. Fodor Dóra', j: 'Lódoktor', r: 2, e: ['egeszseg'], t: 'istallo', d: 'Már az istállóajtóból látja, mi a baj.', l: { k: 7112, h: 0x5a2e1a, long: 1, top: 0xf6f6f2 } },
  mate:    { n: 'Máté', j: 'Szponzorvadász', r: 2, e: ['dij'], t: 'sport', d: 'Minden kupa mellé szerez egy borítékot.', l: { k: 7223, h: 0x2a1a12, top: 0x24344f, tie: 1 } },
  hedvig:  { n: 'Hedvig', j: 'Ünnepszervező', r: 2, e: ['vendeg'], t: 'vendeg', d: 'Nála még a kedd is ünnepnap.', l: { k: 7334, h: 0xd8b060, long: 1, top: 0x7a3fa0 } },
  lajos:   { n: 'Lajos mester', j: 'Építésvezető', r: 2, e: ['epites'], t: 'gazda', d: 'Csak egyszer mér, de az úgy is marad.', l: { k: 7445, h: 0xb8b2a8, top: 0xe5862a, hat: 'sisak', mou: 1 } },
  emma:    { n: 'Emma', j: 'Lovasedző', r: 2, e: ['edzes'], t: 'sport', d: 'Halkan mondja, de a ló is vigyázzba áll.', l: { k: 7556, h: 0xa8642c, top: 0x1f6a5a, hat: 'kobak' } },
  tunde:   { n: 'Tünde', j: 'Kincskereső', r: 2, e: ['kincs'], t: 'gazda', d: 'Fémkeresővel megy a kúthoz is.', l: { k: 7667, h: 0xc04a1e, long: 1, top: 0x8a7a3a, hat: 'kalap' } },
  rita:    { n: 'Lasszós Rita', j: 'Rodeós', r: 2, e: ['west'], t: 'western', d: 'Amit egyszer kinézett, azt meg is fogja.', l: { k: 7778, h: 0x3a1a10, long: 1, top: 0x2a8a8f, hat: 'western', kend: 0xd94a3a } },
  agoston: { n: 'Ágoston', j: 'Főlovász', r: 2, e: ['csutak'], t: 'istallo', d: 'Negyven éve kel a kakas előtt.', l: { k: 7889, h: 0xd8d4cc, top: 0x3f5a34, hat: 'kalap', mou: 1 } },
  tibor:   { n: 'Tibor', j: 'Sztárséf', r: 2, e: ['borra'], t: 'vendeg', d: 'Három fogás, három tapsvihar.', l: { k: 7990, h: 0x2a1a12, top: 0xf6f6f2, hat: 'szakacs', mou: 1, kend: 0xd94a3a } },
  orsi:    { n: 'Orsi', j: 'Időjós', r: 2, e: ['ido'], t: 'vendeg', d: 'Ha ő mondja, esőben is kirándulóidő van.', l: { k: 7145, h: 0x5a2e1a, top: 0xf2c414, kendo: 0xf2c414, szem: 0x2b2b33 } },
  samu:    { n: 'Samu', j: 'Lómasszőr', r: 2, e: ['nyugi'], t: 'istallo', d: 'Tíz perc a keze alatt, és minden ló ellágyul.', l: { k: 7256, h: 0x4a2a18, top: 0x8fb8a0, beard: 1, mou: 1, hat: 'pant' } },
  irma:    { n: 'Irma', j: 'Klubelnök', r: 2, e: ['klub'], t: 'sport', d: 'Nála még senki sem felejtette el a tagdíjat.', l: { k: 7370, h: 0x2a1a12, long: 1, top: 0x1f5a6a, tie: 1, szem: 0xa82a3a } },
  ilona:   { n: 'Ilona', j: 'Falugondnok', r: 2, e: ['falu'], t: 'gazda', d: 'Minden kapuhoz van kulcsa, minden asztalnál van széke.', l: { k: 7478, h: 0x8a4a26, long: 1, top: 0xb04a5a, hat: 'szalma', apron: 1 } },
  viki:    { n: 'Várady Viktória', j: 'Menedzser', r: 3, e: ['penz', 'vip'], t: 'gazda', d: 'Két telefon, három naptár, nulla késés.', l: { k: 8112, h: 0x1e140e, long: 1, top: 0x2b2b3a, tie: 1 } },
  balint:  { n: 'Bálint kapitány', j: 'Versenykapitány', r: 3, e: ['pont', 'dij'], t: 'sport', d: 'Ahol ő vezényel, ott szól a himnusz.', l: { k: 8223, h: 0x6b4226, top: 0x8f1f2f, hat: 'kobak', gold: 1 } },
  szofia:  { n: 'Szofia', j: 'Lósuttogó', r: 3, e: ['ejjel', 'edzes'], t: 'istallo', d: 'Nem ért a lovakhoz. Ért lóul.', l: { k: 8334, h: 0xe8d8b0, long: 1, top: 0x6a8fb0, kend: 0xf2f0ea } },
  arpad:   { n: 'Árpád gróf', j: 'Vendéglátó', r: 3, e: ['szallo', 'csillag'], t: 'vendeg', d: 'A kastélya elúszott, a modora maradt.', l: { k: 8445, h: 0xb8b2a8, top: 0x3a2a5a, hat: 'cilinder', mou: 1, tie: 1 } },
  seriff:  { n: 'Jakab seriff', j: 'Seriff', r: 3, e: ['west', 'hirnev'], t: 'western', d: 'A falu legjobb embere, ha rend kell és hír.', l: { k: 8556, h: 0x4a2a18, top: 0x6b4a2c, hat: 'western', kend: 0x8f1f2f, star: 1, mou: 1 } },
  leona:   { n: 'Eleonóra', j: 'Háznagy', r: 3, e: ['tars', 'vip'], t: 'vendeg', d: 'Egy szemöldökmozdulat, és mindenki a helyén van.', l: { k: 8667, h: 0xd8d4cc, long: 1, top: 0x6a1f3a, tie: 1, szem: 0xe2b04a } },
  boldi:   { n: 'Boldizsár', j: 'Ménesmester', r: 3, e: ['tars', 'szena'], t: 'istallo', d: 'Kétszáz lovat ismer meg a járásáról, behunyt szemmel.', l: { k: 8779, h: 0x6b5a48, top: 0x24445f, hat: 'kalap', tie: 1, mou: 1, beard: 1 } },
  mirko:   { n: 'Mirkó', j: 'Vezetőedző', r: 3, e: ['tars', 'barat'], t: 'sport', d: 'Az öltözői beszédeire a lovak is felnyerítenek.', l: { k: 8890, h: 0x1e140e, top: 0xd9501f, hat: 'sapka', beard: 1, kend: 0xf6f2ea } },
  kalman:  { n: 'Kálmán', j: 'Intéző', r: 3, e: ['tars', 'termes'], t: 'gazda', d: 'Hajnalban már tudja, ki mit fog elfelejteni.', l: { k: 8903, h: 0xb8b2a8, top: 0x4a5a2c, hat: 'kalap', tie: 1, mou: 1, szem: 0x8f959c } },
  aranka:  { n: 'Arany Aranka', j: 'Igazgató', r: 4, e: ['penz', 'vendeg'], t: 'vendeg', d: 'Amihez hozzáér, abból haszon lesz.', l: { k: 9112, h: 0xe6b84a, long: 1, top: 0xe0a82a, gold: 1 } },
  csaba:   { n: 'Csaba vezér', j: 'Lovasbajnok', r: 4, e: ['pont', 'edzes'], t: 'sport', d: 'Háromszoros világbajnok, és még mindig gyakorol.', l: { k: 9223, h: 0x2a1a12, top: 0xf6f2ea, hat: 'kobak', gold: 1, mou: 1 } },
  ilka:    { n: 'Tündér Ilka', j: 'Méntelepvezető', r: 4, e: ['csiko', 'kupec'], t: 'istallo', d: 'A csikói már állni is ügetve tanulnak.', l: { k: 9334, h: 0xc04a1e, long: 1, top: 0x4fae7a, gold: 1 } },
  zoli:    { n: 'Peti', j: 'Patkolókovács', r: 4, e: ['egeszseg', 'pont'], t: 'istallo', d: 'Jó pata, jó ló. Ennyi a titka.', l: { k: 6223, h: 0x1e140e, top: 0x6b4a2c, apron: 1, mou: 1, gold: 1 } }, // a zoli és a peti kulcs a régi mentések miatt maradt a helyén, csak a nevük cserélt gazdát
  fulop:   { n: 'Fergeteges Fülöp', j: 'Porondmester', r: 4, e: ['rendez', 'ido'], t: 'vendeg', d: 'Ha ő konferál, jégesőben is telt ház van.', l: { k: 9556, h: 0x1e140e, top: 0xc2182b, hat: 'cilinder', tie: 1, mou: 1, gold: 1 } },
  virag:   { n: 'Villám Virág', j: 'Olimpikon', r: 4, e: ['dij', 'hirnev'], t: 'sport', d: 'Két arany a nyakában, egy kockacukor a zsebében.', l: { k: 9667, h: 0x8a4a26, long: 1, top: 0x1f4fa8, hat: 'kobak', gold: 1 } },
  matyas:  { n: 'Álruhás Mátyás', j: 'Igazságtevő', r: 4, e: ['falu', 'pecset'], t: 'gazda', d: 'Senki sem ismeri fel. A koronáját néha elfelejti levenni.', l: { k: 9778, h: 0x5a3a20, long: 1, top: 0x7a5a3a, hat: 'korona', kend: 0x8f1f2f, gold: 1 } },
  kelemen: { n: 'Kőműves Kelemen', j: 'Várépítő', r: 4, e: ['epites', 'offline'], t: 'gazda', d: 'Amit nappal felrak, az estére is állva marad.', l: { k: 9889, h: 0x6b4226, top: 0x8f959c, hat: 'sisak', apron: 1, beard: 1, mou: 1, gold: 1 } },
  vilma:   { n: 'Vadnyugati Vilma', j: 'Rodeókirálynő', r: 4, e: ['west', 'vendeg'], t: 'western', d: 'Ha ő lovagol, megtelik a lelátó.', l: { k: 9445, h: 0xe8d8b0, long: 1, top: 0xd9307a, hat: 'western', gold: 1, kend: 0xf6f2ea } },
};
export const KAN = [[2, 4, 8, 14], [2, 3, 6, 10], [1, 2, 4, 6], [1, 2, 3, 4], [1, 1, 2, 3]]; // ennyi azonos lap kell a következő szinthez
export const KAFT = [20e3, 50e3, 150e3, 500e3, 1.5e6], KAMUL = [1, 3, 8, 20]; // a szintlépés ára: ritkaság szorozva szinttel
export const KAMAX = 5, KAPE = [1, 3, 10, 30, 90], KAHIV = [10, 30, 100, 300, 900]; // fölös lap ennyi pecsétet ér; ennyiért hívható egy választott kártya
export const KAHELY = [[0, 3], [10, 4], [18, 5], [27, 6], [42, 7]]; // ennyi különböző kártyával ennyien dolgozhatnak egyszerre
export const OSSZ = [[3, 1.2], [5, 1.35]]; // összhang: ennyi azonos csapatbeli ennyiszer erősebb
export const PITY = [[3, 25], [4, 100]]; // ennyi lapon belül biztosan jön epikus, illetve legendás
// ládák: c lapok száma, o esélyek százalékban, min: az első lap legalább ilyen (egylapos ládánál az o már ezzel számol), g ár arany patkóban, p pecsét jár mellé
// g: ára arany patkóban; DOBOGO: melyik láda jár az 1., 2. és 3. helyért (n: a Budapest Nagydíjtól fölfelé, minden más verseny: '')
export const DOBOGO = { '': ['arany', 'ezust', 'fa'], n: ['bajnok', 'arany', 'ezust'] };
export const CHEST = {
  fa:     { n: 'Faláda', c: 1, o: [62, 26, 9.5, 2.2, .3], min: 0, g: 6, p: 1, d: 'Naponta egy ingyen van, és versenyen a harmadik helyért is jár.', h: [0xa9713c, 0x8a8f96] },
  ezust:  { n: 'Ezüstláda', c: 1, o: [0, 58, 31, 9, 2], min: 1, g: 15, p: 3, d: 'Versenyen a második helyért, a három napi küldetésért és fejezetekért jár.', h: [0x7f93a8, 0xe3e9ef] },
  arany:  { n: 'Aranyláda', c: 1, o: [0, 0, 68, 26, 6], min: 2, g: 40, p: 8, d: 'Versenygyőzelemért, feljutásért, teljesített mesterségért és fejezetekért jár.', h: [0xd9962a, 0xffe08a] },
  bajnok: { n: 'Bajnokláda', c: 2, o: [0, 30, 42, 22, 6], min: 3, g: 90, p: 15, d: 'A Budapest Nagydíj és a világkupák győztesének, meg a nagy fejezetek végén jár.', h: [0x6a2f8f, 0xffc52e] },
};

export const PADS = {
  pamut:   { n: 'Fehér versenyalátét', c: 14e3, a: 0xf3f0e8, b: 0xcfc8b8, t: 0xe6e1d4, p: 8 },
  kek:     { n: 'Királykék, arany szegéllyel', c: 22e3, a: 0x1f4fa8, b: 0xe2b04a, t: 0x2a60c0, p: 8 },
  bordo:   { n: 'Bordó, krém szegéllyel', c: 22e3, a: 0x7a1f33, b: 0xf0e2c6, t: 0x8e2a40, p: 8 },
  zold:    { n: 'Vadászzöld', c: 22e3, a: 0x1f5a3c, b: 0xd8c08a, t: 0x2a6c4a, p: 8 },
  potty:   { n: 'Pöttyös', c: 26e3, a: 0xe8638c, b: 0xffffff, t: 0xffffff, p: 4, e: 'kid', d: 'A gyerekek odavannak érte: +4 elégedettség Ovi Lovin és futószáron.' },
  csikos:  { n: 'Tengerészcsíkos', c: 28e3, a: 0xf3f0e8, b: 0x1c2f57, t: 0x1c2f57, p: 1 },
  kockas:  { n: 'Skót kockás', c: 30e3, a: 0xa32a2a, b: 0x1d2b1f, t: 0x1f3b2a, p: 2 },
  rombusz: { n: 'Rombuszmintás', c: 34e3, a: 0x5a2a6b, b: 0xffc52e, t: 0xd9b7e6, p: 3 },
  trikolor:{ n: 'Nemzeti színű', c: 48e3, a: 0xce2939, b: 0xf3f0e8, t: 0x477050, p: 5, e: 'rep', d: 'Versenyen 15 százalékkal több hírnév.' },
  gyapju:  { n: 'Báránybőr', c: 75e3, a: 0xf2ead8, b: 0xd9cdb2, t: 0xffffff, p: 7, e: 'en', d: 'Kíméli a hátát: órán 10 százalékkal kevesebb energiát veszít.' },
  terepa:  { n: 'Légáteresztő terepalátét', c: 85e3, a: 0x2f8f9c, b: 0x173c42, t: 0x4fb4c0, p: 1, e: 2, d: 'Terepedzés +6 százalék, terepversenyen +1 erő.' },
  matyo:   { n: 'Matyó hímzéses', c: 90e3, a: 0x1b181c, b: 0xd8433b, t: 0xe23b4a, p: 6, e: 'sat', d: 'Minden vendégnek tetszik: +3 elégedettség.' },
  gel:     { n: 'Zselés ugróalátét', c: 95e3, a: 0x2d6fb7, b: 0xffffff, t: 0x5a9ae0, p: 0, e: 0, d: 'Ugróedzés +6 százalék, díjugratásban +1 erő.' },
  tehen:   { n: 'Foltos tehénbőr', c: 46e3, a: 0xf0e9dc, b: 0x6b4226, t: 0x3a2418, p: 11 },
  szerape: { n: 'Csíkos szerape', c: 58e3, a: 0x1f8a8f, b: 0x3a1d14, t: 0xf0b13a, p: 10, e: 'sat', d: 'Minden vendégnek tetszik: +3 elégedettség.' },
  preri:   { n: 'Préri takaró', c: 88e3, a: 0xa8432a, b: 0x2b1a14, t: 0xf2dcae, p: 9, e: 'wes', d: 'Western edzés +6 százalék, hordókerülésen +1 erő.' },
  brokat:  { n: 'Díjlovas brokát', c: 130e3, a: 0x141a2e, b: 0xd9dde4, t: 0x2c3a63, p: 3, e: 1, d: 'Díjlovas edzés +6 százalék, díjlovaglásban +1 erő.' },
  arany:   { n: 'Aranyhímzéses', g: 25, a: 0x47214f, b: 0xffc52e, t: 0xffc52e, p: 6.4, e: 'all', d: 'Minden szakágban +1 erő, és +2 elégedettség.' },
};

// Mesterségek: hosszú célsorok, minden rendszerhez egy; [szöveg, mérő, cél, jutalom, arany patkó]
const cnt = o => Object.values(o).reduce((a, b) => a + b, 0), kn = s => Object.keys(s.ka?.c || {}).length, krar = (s, r) => Object.keys(s.ka?.c || {}).filter(k => CARD[k]?.r >= r).length, klv = s => Math.max(0, ...Object.values(s.ka?.c || {}).map(c => c.l));
export const TRACKS = {
  falu: { n: 'A falu barátja', i: 'house', s: [
    ['Teljesíts egy kérést a faluban', s => s.st.kerok, 1, 150e3, 2], ['Újíts fel valamit a faluban', s => fsum(s), 1, 400e3, 3], ['Teljesíts 5 kérést', s => s.st.kerok, 5, 600e3, 4], ['Végezz 4 felújítást', s => fsum(s), 4, 1.5e6, 6], ['Légy jó szomszéd', s => s.falu?.t || 0, 30, 2.4e6, 7], ['Teljesíts 20 kérést', s => s.st.kerok, 20, 4.5e6, 9], ['Végezz 12 felújítást', s => fsum(s), 12, 12e6, 14], ['Újítsd fel az egész falut', s => fsum(s), 18, 40e6, 25]] },
  palya: { n: 'Pályaépítő', i: 'jump', s: [
    ['Lovagold végig a saját pályádat', s => s.st.palok, 1, 120e3, 2], ['Maradj hibátlan a saját pályádon', s => s.st.palnul, 1, 240e3, 3], ['Építs négycsillagos pályát', s => s.st.palst, 4, 500e3, 4], ['Hívd ki egy barátod: próbáld ki a pályáját', s => s.st.palfr, 1, 800e3, 5], ['Verd meg egy barátod idejét', s => s.st.palwin, 1, 1.5e6, 7], ['Lovagolj végig 25 saját vagy baráti pályát', s => s.st.palok, 25, 3e6, 9], ['Verj meg 8 barátot', s => s.st.palwin, 8, 8e6, 15]] },
  abrak: { n: 'Etetőmester', i: 'zab', s: [
    ['Adj etetési tervet 2 lónak', s => s.horses.filter(h => h.fd?.some(Boolean)).length, 2, 60e3, 2], ['Legyen 3 jól táplált lovad', s => s.horses.filter(h => (h.fs || 0) > 69).length, 3, 150e3, 3], ['Ossz ki 100 jó adagot', s => s.st.fed, 100, 400e3, 4], ['Nevelj fel egy jól táplált csikót', s => s.st.fcsik, 1, 900e3, 5], ['Legyen 15 jól táplált lovad', s => s.horses.filter(h => (h.fs || 0) > 69).length, 15, 1.5e6, 7], ['Ossz ki 1500 jó adagot', s => s.st.fed, 1500, 3e6, 9], ['Legyen 60 jól táplált lovad', s => s.horses.filter(h => (h.fs || 0) > 69).length, 60, 9e6, 14], ['Ossz ki 10 000 jó adagot', s => s.st.fed, 1e4, 20e6, 20]] },
  kupec: { n: 'Lókupec', i: 'hammer', s: [
    ['Nézz végig egy árverést', s => s.st.auc, 1, 120e3, 2], ['Vegyél lovat az árverésen', s => s.st.aucbuy, 1, 240e3, 3], ['Adj el lovat az árverésen', s => s.st.aucsell, 1, 360e3, 3], ['Adj el egy lovat 5 millióért', s => s.st.aucmax / 1e6, 5, 900e3, 4], ['Adj el 5 lovat az árverésen', s => s.st.aucsell, 5, 1.8e6, 5], ['Adj el egy lovat 25 millióért', s => s.st.aucmax / 1e6, 25, 4e6, 7], ['Vegyél 6 lovat az árverésen', s => s.st.aucbuy, 6, 6e6, 8], ['Adj el egy lovat 100 millióért', s => s.st.aucmax / 1e6, 100, 15e6, 14]] },
  unnep: { n: 'Ünnepek gazdája', i: 'flag', s: [
    ['Tarts lovasünnepet', s => s.st.fests, 1, 500e3, 3], ['Vonulj fel a szüreten', s => s.st.harv, 1, 500e3, 3], ['Szerezz érmet a heti kihíváson', s => s.st.wmed, 1, 600e3, 4], ['Tarts nyári lovas tábort', s => s.st.camps, 1, 1.2e6, 5], ['Érj el 80 pontot egy lovasünnepen', s => s.st.festmax, 80, 2.4e6, 6], ['Táboroztass 40 gyereket', s => s.st.campkids, 40, 4e6, 7], ['Kapj öt csillagot a szülőktől', s => s.st.camp5, 1, 6e6, 9], ['Szerezz 5 heti aranyérmet', s => s.st.weekgold, 5, 12e6, 14]] },
  teny: { n: 'Tenyésztő', i: 'heart', s: [
    ['Szülessen 2 csikó', s => s.st.foals, 2, 120e3, 3], ['Legyen 3 szín a színkönyvben', s => Object.keys(s.szk || {}).length, 3, 240e3, 3], ['Alapíts vérvonalat', s => s.lines?.length || 0, 1, 600e3, 5], ['Szülessen 8 csikó', s => s.st.foals, 8, 1.2e6, 5], ['Legyen 7 szín a színkönyvben', s => Object.keys(s.szk || {}).length, 7, 2.4e6, 7], ['Legyen elismert vérvonalad', s => Math.max(0, ...(s.lines || []).map(l => l.x)), 60, 4.5e6, 9], ['Szülessen 25 csikó', s => s.st.foals, 25, 6e6, 10], ['Legyen 12 szín a színkönyvben', s => Object.keys(s.szk || {}).length, 12, 9e6, 14], ['Legyen legendás vérvonalad', s => Math.max(0, ...(s.lines || []).map(l => l.x)), 300, 24e6, 25]] },
  teraph: { n: 'Lovak doktora', i: 'cross', s: [
    ['Futószárazz meg 3 lovat', s => s.st.lunge, 3, 60e3, 2], ['Úsztass 3 alkalommal', s => s.st.swims, 3, 180e3, 3], ['Járj meg 40 kört a jártatógéppel', s => s.st.walked, 40, 360e3, 4], ['Tarts 10 lovasterápiát', s => s.st.ther, 10, 900e3, 5], ['Segíts célba 3 visszajárót', s => s.st.thok, 3, 1.8e6, 7], ['Legyen 2 terápiás lovad', s => s.horses.filter(h => h.thb).length, 2, 3e6, 8], ['Úsztass 25 alkalommal', s => s.st.swims, 25, 4.5e6, 9], ['Kapjon 300 ló meleget a szoláriumban', s => s.st.solar, 300, 6e6, 10], ['Segíts célba 25 visszajárót', s => s.st.thok, 25, 15e6, 20]] },
  gazda: { n: 'Gazda', i: 'hay', s: [
    ['Vegyél egy kaszálót', s => s.st.land, 1, 48e3, 2], ['Kaszálj le egy rétet a saját traktorodon', s => s.st.selfmow, 1, 72e3, 3], ['Takaríts be 100 adag saját szénát', s => s.st.ownhay, 100, 120e3, 3], ['Alapíts szövetkezetet', s => s.coop ? 1 : 0, 1, 240e3, 4], ['Legyen 3 kaszálód', s => s.land.filter(Boolean).length, 3, 360e3, 4], ['Teljesíts 2 szénaszerződést', s => s.st.szer, 2, 480e3, 4], ['Takaríts be 800 adag szénát', s => s.st.ownhay, 800, 680e3, 5], ['Szövetkezet 3. szint', s => s.coop?.lv || 0, 3, 1.4e6, 6], ['Legyen 20 tagja a szövetkezetnek', s => s.coop?.m || 0, 20, 1.8e6, 8], ['Teljesíts 15 szénaszerződést', s => s.st.szer, 15, 3e6, 9], ['Takaríts be 3000 adag szénát', s => s.st.ownhay, 3000, 3.6e6, 10], ['Legyen 50 tagja a szövetkezetnek', s => s.coop?.m || 0, 50, 12e6, 20]] },
  egyes: { n: 'Egyesületi elnök', i: 'flag', s: [
    ['Alapíts lovas egyesületet', s => s.assoc ? 1 : 0, 1, 120e3, 3], ['Kapj támogatást az évszak végén', s => s.st.grants, 1, 180e3, 3], ['Teljesíts egy pályázatot', s => s.st.tenders, 1, 240e3, 4], ['Rendezz saját rendezvényt', s => s.st.hosts, 1, 300e3, 4], ['Megyei tagegyesület', s => s.assoc?.lv || 0, 2, 450e3, 5], ['Teljesíts 5 pályázatot', s => s.st.tenders, 5, 1.1e6, 6], ['Régiós központ', s => s.assoc?.lv || 0, 3, 1.5e6, 8], ['Rendezz 8 rendezvényt', s => s.st.hosts, 8, 2.4e6, 8], ['Teljesíts 15 pályázatot', s => s.st.tenders, 15, 4.5e6, 12], ['Kapj összesen 200 millió támogatást', s => s.st.grantsum, 200e6, 15e6, 20]] },
  nyerges: { n: 'Nyerges', i: 'saddle', s: [
    ['Legyen 3 saját nyerged', s => cnt(s.sad), 3, 36e3, 2], ['Vegyél ugrónyerget', s => s.sad.ugro, 1, 60e3, 2], ['Vegyél díjlovas nyerget', s => s.sad.dij, 1, 72e3, 2], ['Adj alátétet 4 lónak', s => s.horses.filter(h => h.pad).length, 4, 90e3, 3], ['Legyen kézműves nyerged', s => Math.max(...Object.keys(SADDLE).map(k => s.sad[k] ? s.sadq[k] : 0)), 1, 300e3, 4], ['Legyen 10 saját nyerged', s => cnt(s.sad), 10, 450e3, 5], ['Gyűjts össze 8 féle alátétet', s => Object.keys(s.pads).filter(k => s.pads[k] > 0).length, 8, 680e3, 6], ['Legyen mesternyerged', s => Math.max(...Object.keys(SADDLE).map(k => s.sad[k] ? s.sadq[k] : 0)), 2, 1.2e6, 8], ['Legyen 24 saját nyerged', s => cnt(s.sad), 24, 2.4e6, 10], ['Gyűjts össze 15 féle alátétet', s => Object.keys(s.pads).filter(k => s.pads[k] > 0).length, 15, 4.5e6, 15], ['Legyen 40 saját nyerged', s => cnt(s.sad), 40, 9e6, 14], ['Legyen 100 saját nyerged', s => cnt(s.sad), 100, 30e6, 25]] },
  kocsis: { n: 'Fogathajtó', i: 'cart', s: [
    ['Vigyél el egy csapatot kocsikázni', s => s.st.drives, 1, 600e3, 3], ['Hajts 5 kocsikázást magad', s => s.st.owndr, 5, 1.2e6, 4], ['Kapj 5 ötcsillagos kocsikázást', s => s.st.dfive, 5, 1.8e6, 5], ['Vegyél hintót', s => s.carr.hinto || 0, 1, 2.4e6, 6], ['Vigyél el 40 csapatot', s => s.st.drives, 40, 4.5e6, 8], ['Nyerj egy akadályhajtást', s => s.st.hwins, 1, 6e6, 8], ['Lovas szálló 3. szint', s => s.b.hotel, 3, 12e6, 12], ['Nyerj 10 akadályhajtást', s => s.st.hwins, 10, 18e6, 15], ['Legyen meg mind a hat kocsi', s => Object.values(s.carr).filter(Boolean).length, 6, 24e6, 20], ['Vigyél el 200 csapatot', s => s.st.drives, 200, 36e6, 25]] },
  zsoke: { n: 'Zsoké', i: 'gallop', s: [
    ['Indulj egy galoppfutamon', s => s.st.gruns, 1, 1.5e6, 4], ['Végezz az első háromban', s => s.st.gpod, 1, 3e6, 5], ['Nyerj egy galoppfutamot', s => s.st.gwins, 1, 6e6, 8], ['Eddz egy lovat 70-es vágtára', s => Math.max(0, ...s.horses.map(h => h.gal || 0)), 70, 6e6, 8], ['Nyerj 5 futamot', s => s.st.gwins, 5, 12e6, 10], ['Galopp-pálya 3. szint', s => s.b.galopp, 3, 24e6, 15], ['Nyerj 20 futamot', s => s.st.gwins, 20, 36e6, 20], ['Eddz egy lovat 95-ös vágtára', s => Math.max(0, ...s.horses.map(h => h.gal || 0)), 95, 48e6, 25]] },
  ugeto: { n: 'Ügetőhajtó', i: 'szulky', s: [
    ['Indulj egy ügetőversenyen', s => s.st.uruns, 1, 1.2e6, 4], ['Végezz az első háromban ügetésben', s => s.st.upod, 1, 2.4e6, 5], ['Nyerj egy ügetőversenyt', s => s.st.uwins, 1, 5e6, 8], ['Eddz egy lovat 70-es ügetésre', s => Math.max(0, ...s.horses.map(h => h.uge || 0)), 70, 5e6, 8], ['Nyerj 5 ügetőversenyt', s => s.st.uwins, 5, 10e6, 10], ['Nyerj 20 ügetőversenyt', s => s.st.uwins, 20, 30e6, 20], ['Eddz egy lovat 95-ös ügetésre', s => Math.max(0, ...s.horses.map(h => h.uge || 0)), 95, 40e6, 25]] },
  cowboy: { n: 'Cowboy', i: 'kalap', s: [
    ['Vegyél western nyerget', s => s.sad.western || 0, 1, 90e3, 2], ['Építs western arénát', s => s.b.western, 1, 300e3, 3], ['Tarts 10 western foglalkozást', s => s.st.west, 10, 420e3, 4], ['Kerüld meg hibátlanul a hordókat', s => s.st.wclean, 1, 600e3, 4], ['Nyerj egy hordókerülést', s => s.st.wwins, 1, 1.5e6, 6], ['Legyen 4 western fajtájú lovad', s => s.horses.filter(h => h.own && WESW[h.b] > 11).length, 4, 2e6, 6], ['Eddz egy lovat 75-ös westernre', s => Math.max(0, ...s.horses.map(h => h.wes || 0)), 75, 4e6, 8], ['Tarts 150 western foglalkozást', s => s.st.west, 150, 6e6, 9], ['Nyerj 12 hordókerülést', s => s.st.wwins, 12, 18e6, 15]] },
  gyujto: { n: 'Kártyagyűjtő', i: 'kartya', s: [
    ['Nyiss ki 3 ládát', s => s.st.ladak, 3, 60e3, 2], ['Legyen 6 különböző kártyád', s => kn(s), 6, 180e3, 3], ['Legyen egy ritka munkatársad', s => krar(s, 2), 1, 360e3, 4], ['Fejlessz egy kártyát 3. szintre', s => klv(s), 3, 600e3, 4], ['Legyen 15 különböző kártyád', s => kn(s), 15, 1.5e6, 6], ['Legyen egy epikus munkatársad', s => krar(s, 3), 1, 2.4e6, 7], ['Nyiss ki 60 ládát', s => s.st.ladak, 60, 4.5e6, 9], ['Legyen egy legendás munkatársad', s => krar(s, 4), 1, 9e6, 12], ['Legyen 30 különböző kártyád', s => kn(s), 30, 18e6, 18], ['Legyen 50 különböző kártyád', s => kn(s), 50, 30e6, 25]] },
  istallo: { n: 'Istállómester', i: 'build', s: [
    ['Nézz be az istállóba', s => s.st.inside, 1, 18e3, 1], ['Almozz ki 5 boxot magad', s => s.st.muck, 5, 36e3, 2], ['Legyen 10 lovad és bérlovad', s => s.horses.length, 10, 150e3, 3], ['Almozz ki 30 boxot', s => s.st.muck, 30, 300e3, 4], ['Építs nagyistállót', s => s.b.barn, 1, 680e3, 6], ['Legyen 25 ló a tanyán', s => s.horses.length, 25, 1.4e6, 7], ['Legyen 45 ló a tanyán', s => s.horses.length, 45, 3e6, 10], ['Nagyistálló 4. szint', s => s.b.barn, 4, 9e6, 15], ['Legyen 80 ló a tanyán', s => s.horses.length, 80, 18e6, 20]] },
  rideg: { n: 'Csikós', i: 'horse', s: [
    ['Építs ridegszállást', s => s.b.rideg, 1, 36e3, 2], ['Tarts ridegen 3 lovat', s => s.horses.filter(h => h.out).length, 3, 90e3, 3], ['Teleltess át egy lovat kint', s => s.st.winter, 1, 240e3, 4], ['Nevelj fel egy csikót ridegen', s => s.st.wild, 1, 320e3, 5], ['Tarts ridegen 10 lovat', s => s.horses.filter(h => h.out).length, 10, 900e3, 6], ['Teleltess át 20 lovat', s => s.st.winter, 20, 1.5e6, 8], ['Tarts ridegen 24 lovat', s => s.horses.filter(h => h.out).length, 24, 3.6e6, 10], ['Teleltess át 100 lovat', s => s.st.winter, 100, 12e6, 18]] },
  berto: { n: 'Vendéglovak gazdája', i: 'heart', s: [
    ['Legyen 2 bérlovad', s => s.horses.filter(h => h.owner && !h.job).length, 2, 48e3, 2], ['Teljesíts egy kiképzési megbízást', s => s.st.jobs, 1, 120e3, 3], ['Szólj egy beteg bérló gazdájának', s => s.st.told, 1, 60e3, 2], ['Legyen 6 bérlovad', s => s.horses.filter(h => h.owner && !h.job).length, 6, 320e3, 4], ['Teljesíts 5 megbízást', s => s.st.jobs, 5, 680e3, 6], ['Legyen 15 bérlovad', s => s.horses.filter(h => h.owner && !h.job).length, 15, 1.5e6, 8], ['Teljesíts 15 megbízást', s => s.st.jobs, 15, 3e6, 10], ['Legyen 40 bérlovad', s => s.horses.filter(h => h.owner && !h.job).length, 40, 12e6, 18]] },
  vendeg: { n: 'Vendéglátó', i: 'people', s: [
    ['Tarts 25 foglalkozást', s => s.st.lessons, 25, 48e3, 2], ['Kapj 15 ötcsillagos értékelést', s => s.st.five, 15, 120e3, 3], ['Tarts 100 foglalkozást', s => s.st.lessons, 100, 240e3, 4], ['Kapj 60 ötcsillagos értékelést', s => s.st.five, 60, 410e3, 5], ['Tarts 400 foglalkozást', s => s.st.lessons, 400, 1.4e6, 7], ['Kapj 300 ötcsillagos értékelést', s => s.st.five, 300, 2.1e6, 9], ['Tarts 1200 foglalkozást', s => s.st.lessons, 1200, 4.5e6, 12], ['Kapj 1000 ötcsillagos értékelést', s => s.st.five, 1000, 12e6, 18]] },
  verseny: { n: 'Versenylovas', i: 'cup', s: [
    ['Lovagolj le 3 versenyt magad', s => s.st.rides, 3, 90e3, 3], ['Tarts 10 kézi edzést', s => s.st.prac, 10, 180e3, 3], ['Lovagolj ki 5 alkalommal', s => s.st.tours, 5, 240e3, 4], ['Nyerj 5 versenyt', s => s.st.wins, 5, 540e3, 5], ['Lovagolj le 20 versenyt magad', s => s.st.rides, 20, 1.2e6, 7], ['Nyerj 25 versenyt', s => s.st.wins, 25, 3e6, 9], ['Szedj össze 50 elveszett patkót', s => s.st.shoes, 50, 3.6e6, 10], ['Nyerj 80 versenyt', s => s.st.wins, 80, 15e6, 18]] },
};

/* ================= 3.8: szénaszerződések ================= */
// cap: ekkora tárolótól rendelnek; q: mennyiség; k: h réti széna, l lucerna, n szenázs
export const VEVO = [
  { n: 'Kovács Lajos bácsi', x: 'Két lova van meg egy szamara, és elfogyott a szénájuk.', cap: 0, q: [6, 15], k: ['h'] },
  { n: 'Szőlőhegyi pónitanya', x: 'Tizenkét póni, mind folyton éhes.', cap: 90, q: [15, 40], k: ['h', 'l'] },
  { n: 'Nyárligeti lovarda', x: 'Idén kevés földjük termett.', cap: 220, q: [40, 110], k: ['h', 'l', 'n'] },
  { n: 'Gulyás testvérek tehenészete', x: 'Hatvan tehén, naponta kétszer fejnek.', cap: 500, q: [90, 240], k: ['h', 'n', 'l'] },
  { n: 'Hetedhét vadaspark', x: 'Szarvasoknak, bölényeknek és egy öreg tevének kell.', cap: 900, q: [150, 420], k: ['h', 'l'] },
  { n: 'Városi lovasrendőrök', x: 'Csak jó minőséget vesznek, de pontosan fizetnek.', cap: 1500, q: [250, 700], k: ['h', 'n'] },
  { n: 'Kővári versenyistálló', x: 'Erős takarmány kell a versenylovaiknak.', cap: 2900, q: [450, 1200], k: ['n', 'l', 'h'] },
  { n: 'Pusztai ménes', x: 'Kétszáz ló él náluk a pusztán.', cap: 5200, q: [900, 2200], k: ['h', 'l'] },
  { n: 'Nagyvárosi állatkert', x: 'Elefántok, zsiráfok, zebrák. Sokat esznek.', cap: 8500, q: [1500, 3800], k: ['h', 'l', 'n'] },
  { n: 'Királyréti ménesbirtok', x: 'Az ország legrégebbi ménese. Nagy tételben vásárolnak.', cap: 13300, q: [2600, 6000], k: ['h', 'n', 'l'] },
];
export const VFALU = { n: 'A falu gazdái', x: 'Az aszály elvitte a szénájukat. Keveset tudnak fizetni, de nem felejtik el, ha segítesz.' };

/* ================= 3.2: etetési terv, saját pálya, a falu, a tanya titka ================= */
// takarmányok; c: egy adag alapára
export const FEED = {
  z: { n: 'Zab', i: 'zab', c: 900, d: 'Erőt ad. Annak kell, aki sokat dolgozik vagy versenyez.' },
  l: { n: 'Lucerna', i: 'luc', c: 1100, d: 'Csontot és izmot épít. Csikónak és vemhes kancának a legfontosabb.' },
  r: { n: 'Répa', i: 'repa', c: 500, d: 'Vitamin és jókedv. Az idős és a beteg lovaknak is jót tesz.' },
};
// kész tervek: [zab, lucerna, répa] naponta
export const FPLAN = {
  verseny: { n: 'Versenyló', q: [3, 1, 1], d: 'Lovassal edz, versenyre készül.' },
  munka: { n: 'Dolgozó ló', q: [2, 1, 1], d: 'Vendégek alatt vagy fogatban dolgozik.' },
  kanca: { n: 'Vemhes kanca', q: [1, 3, 1], d: 'Kettő helyett eszik, erősebb csikója lesz.' },
  csiko: { n: 'Csikó', q: [1, 2, 1], d: 'Nő a csontja, az izma, és magasabb lesz a plafonja.' },
  konnyu: { n: 'Könnyű', q: [1, 0, 1], d: 'Pihenő lónak és bérlónak bőven elég.' },
  kimelo: { n: 'Kímélő', q: [0, 1, 2], d: 'Idős vagy beteg lónak, könnyen emészthető.' },
};
// a falu, ami veled nő. cost: szintenként; t: ennyi bizalom kell hozzá; day: ennyi napig dolgoznak rajta
export const FALU = {
  ter: { n: 'Főtér', i: 'tree', cost: [600e3, 7e6, 40e6], t: [0, 22, 80], day: [2, 3, 5], d: ['Új burkolat, padok és virágágyások', 'Szökőkút és hársfák', 'Zenepavilon és díszkivilágítás'], up: 'Aki megáll a téren, az a lovardát is megnézi: naponta több vendéged lesz.' },
  isk: { n: 'Iskola', i: 'school', cost: [1.4e6, 10e6, 52e6], t: [4, 28, 90], day: [2, 4, 5], d: ['Új tető, meszelt falak, ép ablakok', 'Tornaterem és játszótér', 'Lovas tagozat és könyvtár'], up: 'Hatnaponta egy egész osztály jön hozzád lovasórára. Nyáron szünet van.' },
  malom: { n: 'Vízimalom', i: 'mill', cost: [800e3, 8e6, 45e6], t: [2, 25, 85], day: [3, 4, 5], d: ['Megjavított vízikerék, újra őröl', 'Magtár és zabroppantó', 'Pékség a malom mellett'], up: 'Olcsóbb lesz a zab, és a malom hasznából naponta neked is jut.' },
  piac: { n: 'Piactér', i: 'market', cost: [2.2e6, 13e6, 60e6], t: [8, 32, 95], day: [2, 4, 5], d: ['Fedett standok és kövezett placc', 'Piaccsarnok toronyórával', 'Kézművesudvar és kávézó'], up: 'Olcsóbb a répa és a lucerna, és többet adnak a szénádért.' },
  all: { n: 'Vasútállomás', i: 'train', cost: [3.5e6, 18e6, 80e6], t: [14, 40, 105], day: [3, 5, 6], d: ['Felújított peron és váróterem', 'Óránként jár a piros vonat', 'Nosztalgiajárat a lovardához'], up: 'Városi vendégek jönnek vonattal: többen vannak, és többet fizetnek.' },
  haz: { n: 'Művelődési ház', i: 'mask', cost: [2.8e6, 15e6, 70e6], t: [10, 36, 100], day: [3, 4, 6], d: ['Új parketta, függöny és színpad', 'Tánccsoport és rézfúvósok', 'Nagyterem kerengővel'], up: 'A lovasünnep, a felvonulás, a tábor és a rendezvények többet hoznak.' },
};
export const FRANG = [[0, 'Új szomszéd'], [10, 'Ismerős arc'], [30, 'Jó szomszéd'], [70, 'A falu barátja'], [140, 'Díszpolgár']];
// a falubeliek; look, haj, felső: az arcképükhöz
export const FNEP = {
  rozi: { n: 'Bodor Rozi néni', w: 'a legidősebb a faluban', look: 27, long: 1, hair: 0xe4e2de, top: 0x3b4a63 },
  bela: { n: 'Kocsis Béla', w: 'gazda', look: 41, hair: 0x6b5a48, top: 0x4c5a3a },
  gergo: { n: 'Molnár Gergő', w: 'a molnár', look: 12, hair: 0x3a2a1e, top: 0xe9e4da },
  eva: { n: 'Szalai Éva', w: 'tanító', look: 65, long: 1, hair: 0x7a4a2a, top: 0x7a1f33 },
  imre: { n: 'Dudás Imre', w: 'polgármester', look: 8, hair: 0x9a948c, top: 0x232c4a, jacket: 1 },
  laci: { n: 'Kovács Laci', w: 'a kovács', look: 33, hair: 0x1f1a18, top: 0x5b4030 },
  piros: { n: 'Virág Piros', w: 'a virágos', look: 83, long: 1, hair: 0x9c3f28, top: 0xe26a94 },
  zsofi: { n: 'Rácz Zsófi', w: 'óvónő', look: 49, long: 1, hair: 0xd8b070, top: 0x1f8ba0 },
};
// kérések. k: 'most' azonnal megoldható, 'ido' határidőig összegyűlik; n: rang szerinti mennyiség; t: bizalom; m: fizetség szorzója; kd: a haladás forrása
export const KER = {
  szena: { k: 'most', who: 'bela', n: 'Elfogyott a széna', x: 'Elszámoltam magam, és három napig nincs mit adnom a teheneknek. Kisegítenél {n} adag szénával?', q: [6, 10, 20, 40, 60], t: 3, m: .5, hay: 1 },
  zab: { k: 'most', who: 'gergo', n: 'Zab a malomnak', x: 'Üres a garat, a vevő meg holnap jön. Adnál kölcsön {n} adag zabot? Visszafizetem.', q: [6, 10, 20, 35, 50], t: 3, m: .5, feed: 'z', f: s => (s.fdk?.z || 0) > 0 || s.horses.some(h => h.fd?.[0]) },
  eskuvo: { k: 'most', who: 'piros', n: 'Fogat az esküvőre', x: 'Szombaton férjhez megy a húgom, és mindig arról álmodott, hogy két ló húzza a kocsiját. Kölcsönadnál két szépet?', c: 2, by: 'fogat', t: 5, m: 1.1 },
  oszt: { k: 'most', who: 'eva', n: 'Lovas környezetóra', x: 'Az osztályom a háziállatokról tanul. Átjönne hozzánk {n} nyugodt, tiszta ló, hogy a gyerekek megsimogathassák?', q: [1, 1, 2, 2, 3], by: 'nyugi', t: 4, m: .4 },
  szant: { k: 'most', who: 'rozi', n: 'Szántás a kertben', x: 'A traktor nem fér be a kapun, a derekam meg már nem engedi az ásást. Küldenél egy erős lovat az eke elé?', c: 1, by: 'eros', t: 4, m: .3 },
  poni: { k: 'most', who: 'zsofi', n: 'Póni az óvodába', x: 'A kis Marci holnap hatéves, és egyetlen dolgot kért: hogy póni jöjjön a születésnapjára.', c: 1, by: 'poni', t: 4, m: .5, f: s => s.horses.some(h => (BREEDS[h.b]?.s || 1) < .9 && h.own && h.age >= 3 && h.age < 26) },
  huszar: { k: 'most', who: 'imre', n: 'Szürke ló a megemlékezésre', x: 'A huszárok idén nálunk tartanak tiszteletadást, és kellene egy szürke ló a zászló mögé. Neked van a legszebb.', c: 1, by: 'szurke', t: 5, m: .7, f: s => s.horses.some(h => h.own && h.age >= 4 && h.age < 26 && /G/.test(h.g?.G || '')) },
  patko: { k: 'ido', who: 'laci', n: 'Régi patkók', x: 'Kapaszkodókat kovácsolok az iskolának, de kifogytam a vasból. Hoznál nekem {n} elveszett patkót a határból?', q: [2, 3, 4, 5, 5], day: 7, t: 4, m: .5, kd: s => s.st.shoes },
  kilov: { k: 'ido', who: 'imre', n: 'Turistaút lóháton', x: 'Pályázunk egy lovas túraútra. Lovagolnál ki {n} alkalommal, hogy lássuk, járható-e?', q: [1, 2, 2, 3, 3], day: 6, t: 4, m: .5, kd: s => s.st.tours },
  csillag: { k: 'ido', who: 'piros', n: 'Legyen jó híre a falunak', x: 'Nálam szoktak érdeklődni a vendégek, merre menjenek. Kapj {n} ötcsillagos értékelést, és mindenkit hozzád küldök!', q: [2, 4, 7, 10, 14], day: 5, t: 3, m: .5, kd: s => s.st.five },
  dobogo: { k: 'ido', who: 'laci', n: 'Neked szurkolunk', x: 'A kocsmában fogadtunk, hogy a következő versenyen dobogóra állsz. Ugye nem hagysz cserben minket?', c: 1, day: 9, t: 5, m: .8, kd: s => s.st.podium, f: s => s.league.tier === 0 || s.b.truck > 0 },
  gyerek: { k: 'ido', who: 'zsofi', n: 'Pónizás az ovisoknak', x: 'Megígértem az ovisoknak, hogy lóra ülhetnek. Tartanál {n} futószáras vagy óvodás foglalkozást?', q: [2, 3, 5, 7, 9], day: 6, t: 3, m: .4, kd: s => s.st.kids },
};
export const FISK = [0, 1, 2, 4], FALUG = { ter: [0, 1, 2, 4], all: [0, 1, 2, 3] }, FALUP = [0, .03, .06, .1], FALUE = [0, .1, .2, .35], FZAB = [0, .2, .35, .5], FPIAC = [0, .15, .25, .35], FSZENA = [0, .08, .16, .25];
// saját pálya: akadályfajták; lv: ekkora ugrópálya kell hozzá, d: nehézség
export const AKAD = [
  { n: 'Meredek', lv: 0, d: 1 }, { n: 'Keresztrúd', lv: 0, d: .4 }, { n: 'Oxer', lv: 0, d: 1.3 }, { n: 'Palánk', lv: 1, d: 1.1 }, { n: 'Sövény', lv: 1, d: .8 }, { n: 'Téglafal', lv: 2, d: 1.3 }, { n: 'Vizes', lv: 2, d: 1.5 }, { n: 'Hármas', lv: 3, d: 1.7 },
];
export const AKADN = [6, 8, 10, 12], AKADH = [.65, .9, 1.15]; // ennyi akadály fér egy pályára az ugrópálya szintje szerint; magasságok méterben

/* ================= 3.15: csikónevelés, belovaglás, kedvenc ló, mentett lovak, visszatérő tanítványok ================= */
// a kézben nevelés három lépése; a végén ebből lesz a felnőtt ló természete
export const NEV = [
  { k: 'k', n: 'Kézhez szoktatás', d: 'Megvárod, hogy odamerjen jönni, és megsimogatod.', i: 'hands' },
  { k: 'f', n: 'Kötőfék', d: 'Megmutatod neki, aztán óvatosan ráadod.', i: 'halter' },
  { k: 'v', n: 'Vezetés', d: 'Laza szárral sétáltok, hogy melletted maradjon.', i: 'lead' },
];
// természet. s: óráknál kezdők alatt, g: edzés szorzója, p: versenyerő, c: nyugalom a harmadik születésnapon
export const TERM = {
  ragaszkodo: { n: 'Ragaszkodó', d: 'Keresi az embert. Kezdők és gyerekek alatt is megbízható.', s: 9, g: 1.03, p: 0, c: 10, t: 'g' },
  figyelmes: { n: 'Figyelmes', d: 'Minden apró jelre figyel, ezért gyorsabban tanul.', s: 4, g: 1.15, p: 1, c: 5, t: 'g' },
  bator: { n: 'Bátor', d: 'Nem ijed meg semmitől, terepen és versenyen ez sokat ér.', s: 2, g: 1.05, p: 3, c: 2, t: 'g' },
  kiegy: { n: 'Kiegyensúlyozott', d: 'Nyugodt, jó munkatárs.', s: 3, g: 1.04, p: 0, c: 6, t: '' },
  felenk: { n: 'Félénk', d: 'Kevés időt töltött emberrel, ezért óvatos. Türelemmel kinövi.', s: -9, g: .94, p: -2, c: -10, t: 'y' },
  onfeju: { n: 'Önfejű', d: 'Megszokta, hogy ő dönt. Ha megkedvel, jobb lesz.', s: -5, g: .9, p: -1, c: -5, t: 'y' },
};
// a belovaglás négy szakasza
export const BEL = [
  { n: 'Futószár', d: 'Körben dolgozik körülötted, és megtanulja a hangodat.', i: 'lead' },
  { n: 'Nyereg és kantár', d: 'Megszokja a hátán a nyerget és a hevedert.', i: 'saddle' },
  { n: 'Valaki a hátamon', d: 'Először csak ráhasalsz, aztán felülsz.', i: 'hands' },
  { n: 'Az első körök', d: 'Lépés, ügetés, megállás a homokon.', i: 'horse' },
];
// mentett lovak: honnan jöttek
export const MENT = [
  'Egy elhagyott tanya udvarán találták, hetek óta senki sem etette.',
  'A régi gazdája beteg lett, és nem maradt, aki gondját viselje.',
  'Rossz helyre került a vásárról. Hónapokig állt egy sötét fészerben.',
  'Az országút mellett kóborolt, a patái egészen elnőttek.',
  'Egy bezárt vurstliból hozták el, évekig körbe-körbe járt.',
];
// gazdajelöltek. f: melyik ló illik hozzájuk
export const GAZD = [
  { k: 'csalad', n: 'Kertész család', x: 'Két kisgyerek és nagy kert. Nyugodt, türelmes lovat szeretnének.', f: h => h.calm - 55 },
  { k: 'verseny', n: 'Bíró Anna, versenylovas', x: 'Fiatal lovas, aki sokat edz. Tehetséges társat keres.', f: h => (Math.max(...h.p) - 70) * 1.6 },
  { k: 'tanito', n: 'Nagy Ernő, nyugdíjas tanító', x: 'Csendes, idősebb lovat szeretne, akivel délutánonként sétálhat.', f: h => (h.age - 10) * 6 },
  { k: 'erdesz', n: 'Fekete Gábor, erdész', x: 'Naponta húsz kilométert jár a hegyen. Kitartó ló kell neki.', f: h => (h.p[2] - 66) * 1.6 },
  { k: 'terapia', n: 'Napsugár Ház', x: 'Mozgássérült gyerekekkel dolgoznak. Alacsonyabb, higgadt lovat várnak.', f: h => h.calm - 60 + ((BREEDS[h.b]?.s || 1) < .97 ? 18 : -14) },
];
// visszatérő tanítványok: szintek és emlékezetes pillanatok
export const TANL = ['Kezdő', 'Ügetni tanul', 'Vágtázik', 'Ugrik', 'Versenyre készül', 'Versenylovas'];
export const TANX = ['', 'először ügetett egyedül, és végig nevetett.', 'ma vágtázott először. Azt mondta, olyan volt, mint a repülés.', 'átugrotta az első keresztrudat!', 'leesett, leporolta magát, és azonnal visszaült.', 'megnyerte a házi versenyt, és a kokárdát a ló bokszára akasztotta.'];
export const TANN = ['Panni', 'Bence', 'Lili', 'Marci', 'Zsófi', 'Dani', 'Jázmin', 'Áron', 'Nóri', 'Máté', 'Kata', 'Soma', 'Boglárka', 'Zalán', 'Emma', 'Misi'];
export const TANW = ['Egész héten a lovakról beszél.', 'Az ablakból nézi a lovaidat, amikor iskolába megy.', 'A nagypapája huszár volt, ő is lovagolni szeretne.', 'Kicsit fél a lovaktól, de mindennél jobban szeretne felülni.', 'Összegyűjtötte a zsebpénzét az első órára.'];

/* ================= 3.15: téli bunda, állatok, kert, sétány, vihar, tereprendezés, kunyhó ================= */
export const NYIRC = 9e3, TAKC = 14e3;
export const KUTYA = [
  { n: 'Puli', d: 'Fürge terelő. Viharban magától behoz két lovat.', c: 60e3 },
  { n: 'Magyar vizsla', d: 'Kitűnő szimat: kilovagláskor megmutatja az elveszett patkókat.', c: 60e3 },
  { n: 'Kuvasz', d: 'Éjjel őrzi a tanyát, nyugodtabban alszanak mellette a lovak.', c: 60e3 },
];
export const MACSKA = ['Vörös cirmos', 'Fekete-fehér', 'Szürke cirmos'], MACSKAC = 20e3, OLC = 90e3, TYUKC = 4e3, TYUKMAX = 12;
export const AGYAS = [0, 4, 6, 8], FAK = [0, 2, 4, 6], REPA = 12, ALMAMAX = 24, VETC = 2e3; // ágyások, almafák, egy ágyás termése, egy fa legfeljebb ennyi almát tart, vetőmag
export const SETH = [0, 3, 6, 10], TABLAC = 150e3, SZOBORC = 1.2e6;
export const TERU = { fold: { n: 'Földút', c: 3e3, w: 2.4, d: 'Kitaposott ösvény.' }, kavics: { n: 'Kavicsos út', c: 8e3, w: 2.6, d: 'Világos, rendezett út.' }, ko: { n: 'Köves út', c: 18e3, w: 3, d: 'Tartós, kövezett út.' } };
export const TERK = { karam: { n: 'Karámkerítés', c: 6e3, d: 'Barna fa, két korláttal.' }, feher: { n: 'Fehér kerítés', c: 11e3, d: 'Festett deszka, mint a ménesekben.' }, rozsa: { n: 'Élősövény', c: 14e3, d: 'Nyírt sövény, tavasszal virágzik.' } };
export const TERMAX = 40; // ennyi vonal lehet egyszerre
// az esti teendők a kunyhónál
export const KUNYT = { alma: { n: 'Alma', i: 'apple' }, csut: { n: 'Csutakolás', i: 'brush' }, mese: { n: 'Halk mese', i: 'konyv' }, szal: { n: 'Szalonnasütés', i: 'fire' }, csill: { n: 'Csillagnézés', i: 'star' } };
export const KUNYX = [
  'Hullócsillagok jöttek egymás után. Mindketten felfelé néztetek.',
  'Hajnalban három őz állt meg a tisztáson, egészen közel.',
  'Eső kopogott a tetőn, a tűz halkan pattogott mellettetek.',
  'Egy bagoly huhogott a tölgyön, a ló végig hegyezte a fülét.',
  'A patakból pára szállt fel, és reggelre minden csillogott.',
];

/* ================= 3.15: új versenyszámok ================= */
// b: milyen épület kell hozzá és hányas szinten; day: az évszak melyik napjain; w: a három képesség és a nyugalom súlya; en: mennyit fáraszt
export const SPORT = {
  ugyes: { n: 'Ügyességi verseny', i: 'hid', b: 'ugyes', lv: 1, day: [2, 8], w: [.06, .34, .12], c: .42, en: 22, team: 1, d: 'Híd, kapu, hordó és szűk fordulók. Kezdő ló is nevezhet.' },
  tav: { n: 'Távlovaglás', i: 'map', b: 'trail', lv: 1, day: [3, 9], w: [.04, .06, .7], c: .14, en: 40, team: 1, d: 'Hosszú út a határban. A beosztás, az itatás és az állatorvosi kapu dönt.' },
  ijasz: { n: 'Lovasíjászat', i: 'ij', b: 'sand', lv: 1, day: [5, 11], w: [.14, .26, .26], c: .28, en: 26, team: 1, d: 'Kilencven méter vágta, három céltábla. Ott kell eltalálnod, ahol elszáguldasz mellette.' },
  polo: { n: 'Lovaspóló', i: 'polo', b: 'club', lv: 2, day: [7, 12], w: [.24, .24, .4], c: .06, en: 34, team: 4, d: 'Négy ló, négy lovas, két gyors félidő. Passzolj, és üss gólt.' },
  ejjel: { n: 'Éjszakai díjugratás', i: 'moon', b: 'jump', lv: 2, day: [6, 10], w: [.72, .08, .12], c: .04, en: 36, team: 1, d: 'Reflektorok, zene és telt ház. Este indul, a nézők minden ugrást megtapsolnak.' },
};
// Lovastúrák: hossz méterben, az előrevihető csillag, erőigény, mekkora csapat kell legalább, és egy vendég díja
export const TURA = {
  erdo: { n: 'Erdei kör', m: 500, rep: 0, en: 15, lo: 2, pay: 7e3, d: 'Kényelmes kör az erdőben, tóval és gázlóval. Az egyik egyenesen vágta jön az ágak között.' },
  volgy: { n: 'Patakvölgy', m: 700, rep: 90, en: 21, lo: 2, pay: 11e3, d: 'Fel a völgyben a vízesésig, két gázlón át. Az öreg malomnál meg lehet állni.' },
  hegy: { n: 'Hegyi szerpentin', m: 1000, rep: 220, en: 28, lo: 2, pay: 17e3, d: 'Hajtűkanyarok a hegyoldalban, köves út és messzire látó kilátó.' },
  gerinc: { n: 'Nagy gerinctúra', m: 1290, rep: 400, en: 36, lo: 3, pay: 26e3, d: 'A leghosszabb út: várrom, gerinc, csúcs, két gázló és két vágta. Kipihent lovak kellenek hozzá.' },
};
// a túrafüzet pecsétjei: amit le lehet fényképezni útközben
export const TURAF = { to: 'Erdei tó', oz: 'Őzek', vizeses: 'Vízesés', malom: 'Vízimalom', forras: 'Hegyi forrás', kilato: 'Kilátó', var: 'Várrom', csucs: 'A csúcs' };
export const TURAN = [['Anna', 11], ['Gábor', 24], ['Sára', 37], ['Peti', 5], ['Dóri', 48], ['Levente', 16], ['Mira', 59], ['Ákos', 62], ['Nelli', 71], ['Tamás', 33], ['Kinga', 85], ['Misi', 90]];
export const SPT = [
  { n: 'Falusi kupa', purse: 220e3, fee: 12e3, str: 24, rep: 0 },
  { n: 'Megyei kupa', purse: 800e3, fee: 50e3, str: 38, rep: 140 },
  { n: 'Országos kupa', purse: 2.6e6, fee: 180e3, str: 52, rep: 340 },
  { n: 'Nemzetközi kupa', purse: 7e6, fee: 520e3, str: 66, rep: 560 },
  { n: 'Nagydíj', purse: 16e6, fee: 1.2e6, str: 79, rep: 760 },
];
export const SPF = { ugyes: 7, tav: 7, ijasz: 7, polo: 1, ejjel: 9 }; // ellenfelek száma
export const POLOC = ['Tiszamenti Póló', 'Kékfestő Lovasklub', 'Hortobágyi Csapat', 'Dunakanyar Póló', 'Bakonyi Betyárok', 'Alföldi Vágták'];
