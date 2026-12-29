// Lovarda Tycoon – adatok. Itt lehet a legkönnyebben hangolni a játékot.
export const DAY_START = 360, DAY_END = 1200, SEASON_DAYS = 12;
export const SEASONS = ['Tavasz', 'Nyár', 'Ősz', 'Tél'];
export const SLOT = 30;

// Fajták: [név, méret, zömökség, potenciál ugrás/díjlovaglás/állóképesség, nyugalom, ár-szorzó, színgének]
// Színgének: valószínűség, hogy egy allél domináns (E fekete, A agouti, C krém, G szürkülő, T tarka, R deres)
export const BREEDS = {
  sport:   { n: 'Magyar sportló',      s: 1.02, w: 1.0,  p: [68, 64, 60], calm: 52, x: 1.15, g: { E: .7, A: .7 } },
  osztrak: { n: 'Osztrák sportló',     s: 1.03, w: 1.0,  p: [72, 66, 58], calm: 58, x: 1.2,  g: { E: .7, A: .75 } },
  furioso: { n: 'Furioso-North Star',  s: 1.02, w: 1.03, p: [66, 62, 66], calm: 55, x: 1.1,  g: { E: .85, A: .7 } },
  gidran:  { n: 'Gidrán',              s: 1.0,  w: .98,  p: [70, 58, 70], calm: 42, x: 1.15, g: { E: 0, A: .5 } },
  kisber:  { n: 'Kisbéri félvér',      s: 1.02, w: .95,  p: [73, 62, 72], calm: 38, x: 1.3,  g: { E: .4, A: .6 } },
  noniusz: { n: 'Nóniusz',             s: 1.03, w: 1.12, p: [54, 58, 64], calm: 72, x: .9,   g: { E: .95, A: .35 } },
  shagya:  { n: 'Shagya arab',         s: .95,  w: .93,  p: [60, 66, 78], calm: 50, x: 1.25, g: { E: .5, A: .6, G: .6 } },
  lipicai: { n: 'Lipicai',             s: .97,  w: 1.08, p: [50, 80, 58], calm: 66, x: 1.35, g: { E: .7, A: .5, G: .8 } },
  hucul:   { n: 'Hucul',               s: .84,  w: 1.1,  p: [48, 46, 76], calm: 80, x: .65,  g: { E: .8, A: .8, T: .15 } },
  hafling: { n: 'Haflingi',            s: .87,  w: 1.12, p: [46, 54, 66], calm: 84, x: .75,  g: { E: 0, A: .5 }, flax: 1 },
  friz:    { n: 'Fríz',                s: 1.02, w: 1.1,  p: [44, 78, 54], calm: 70, x: 1.35, g: { E: 1, A: 0 }, hair: 1.6 },
  teliver: { n: 'Angol telivér',       s: 1.03, w: .9,   p: [74, 58, 82], calm: 26, x: 1.3,  g: { E: .6, A: .7 } },
  conne:   { n: 'Connemara póni',      s: .85,  w: 1.02, p: [66, 58, 62], calm: 74, x: .95,  g: { E: .6, A: .7, G: .3, C: .25 } },
  shetl:   { n: 'Shetlandi póni',      s: .62,  w: 1.2,  p: [34, 34, 52], calm: 78, x: .4,   g: { E: .5, A: .5, T: .35, R: .15 }, hair: 1.4 },
  mura:    { n: 'Muraközi',            s: 1.06, w: 1.28, p: [36, 46, 70], calm: 90, x: .8,   g: { E: .25, A: .5, R: .1 }, flax: 1 },
  quarter: { n: 'Quarter horse',       s: .95,  w: 1.1,  p: [52, 60, 64], calm: 76, x: 1.0,  g: { E: .5, A: .6, C: .3, R: .25, T: .15 } },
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
};

// Épületek: ár szintenként, szükséges hírnév szintenként
export const BUILD = {
  stable: { n: 'Istálló', cost: [0, 380e3, 1.3e6, 4.2e6, 12e6], rep: [0, 0, 140, 340, 600], d: ['3 box', '6 box', '10 box', '14 box', '20 box'], up: 'Több ló fér el, és jobban pihennek éjjel.' },
  hay:    { n: 'Szénatároló', cost: [0, 160e3, 700e3, 2e6], rep: [0, 0, 180, 420], d: ['30 adag', '90 adag', '220 adag', '500 adag'], up: 'Nyáron olcsón bevásárolhatsz télre.' },
  round:  { n: 'Futószárkör', cost: [0, 220e3], rep: [0, 40], d: ['Egy kör', 'Nagyobb, kerített kör'], up: 'Több kezdő vendég, jobb élmény.' },
  paddock:{ n: 'Karámok', cost: [0, 200e3, 650e3, 1.8e6], rep: [0, 0, 160, 380], d: ['1 karám', '2 karám', '3 karám', 'Legelő itatóval'], up: 'A lovak jobb kedvűek és gyorsabban regenerálódnak.' },
  sand:   { n: 'Homokos pálya', cost: [180e3, 620e3, 3.4e6], rep: [0, 130, 360], d: ['Alap pálya', 'Tükrös díjlovas négyszög', 'Versenytalaj'], up: 'Oktatás és díjlovas edzés.' },
  club:   { n: 'Klubház', cost: [260e3, 1.1e6, 5e6], rep: [30, 200, 460], d: ['Büfé és öltöző', 'Terasz és közösségi tér', 'Panorámás klub'], up: 'Több lovas tag, napi büfébevétel.' },
  jump:   { n: 'Ugrópálya', cost: [450e3, 1.6e6, 6e6], rep: [90, 260, 520], d: ['Alap akadályok', 'Teljes parkúr', 'Nemzetközi parkúr'], up: 'Ugróedzés, gyorsabb ugrófejlődés.' },
  trail:  { n: 'Tereppálya', cost: [380e3, 1.4e6], rep: [70, 300], d: ['Erdei kör', 'Vízi akadályos terep'], up: 'Tereptúra, állóképesség.' },
  tack:   { n: 'Nyergesműhely', cost: [300e3, 1.2e6], rep: [80, 320], d: ['Saját szerszámok', 'Méretre készült nyergek'], up: 'Elégedettebb vendégek, tisztább lovak.' },
  foal:   { n: 'Csikólegelő', cost: [600e3, 3.5e6], rep: [150, 400], d: ['Fedeztetés és ellés', 'Csikóiskola'], up: 'Saját csikók. A legjobb lovakat csak tenyészteni lehet.' },
  vet:    { n: 'Állatorvosi szoba', cost: [420e3, 1.5e6], rep: [140, 380], d: ['Rendelő', 'Rehabilitáció'], up: 'Ritkább betegség, gyors gyógyulás.' },
  truck:  { n: 'Lószállító', cost: [350e3, 1.6e6, 6.5e6], rep: [60, 280, 540], d: ['Utánfutó, 1 indulás', 'Kamion, 2 indulás', 'Versenykamion, 3 indulás'], up: 'Enélkül csak a helyi versenyen indulhatsz.' },
  hall:   { n: 'Fedeles lovarda', cost: [4.5e6, 16e6], rep: [320, 640], d: ['Fedett pálya', 'Lelátós csarnok'], up: 'Esőben és télen is teljes a nap.' },
};
export const BOXES = [3, 6, 10, 14, 20], HAYCAP = [30, 90, 220, 500];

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
};

export const STAFF = {
  groom: { n: 'Lovász', wage: 15000, max: 5, d: 'Naponta 5 lovat ápol, etet és almoz.' },
  instr: { n: 'Oktató', wage: 24000, max: 4, d: 'Párhuzamos órák: több vendég fér a napba, gyorsabb edzés.' },
  boss:  { n: 'Istállóvezető', wage: 34000, max: 1, d: 'Reggel beosztja a vendégeket, és rendel szénát, ha fogy.' },
};

export const TIERS = [
  { n: 'Falunapi kupa', fee: 8e3,  prize: 160e3, str: 26, fences: 6, h: .7,  need: 16 },
  { n: 'Megyei kör', fee: 25e3, prize: 420e3, str: 40, fences: 8, h: .9,  need: 24 },
  { n: 'Regionális bajnokság', fee: 60e3, prize: 1e6, str: 54, fences: 9, h: 1.05, need: 26 },
  { n: 'Országos bajnokság', fee: 140e3, prize: 1.8e6, str: 67, fences: 10, h: 1.2, need: 28 },
  { n: 'Nemzetközi kör', fee: 320e3, prize: 3.2e6, str: 79, fences: 11, h: 1.35, need: 30 },
  { n: 'Budapest Nagydíj', fee: 700e3, prize: 7e6, str: 88, fences: 12, h: 1.5, need: 999 },
];
export const DISC = [
  { k: 'ugras', n: 'Díjugratás', a: 0, d: 'Hibátlanul, időre. Az elugrás pillanata dönt.' },
  { k: 'dij', n: 'Díjlovaglás', a: 1, d: 'Ritmus és pontos segítségek, két hüvelykujjal.' },
  { k: 'terep', n: 'Terepverseny', a: 2, d: 'Hosszú pálya, tömör akadályok. Oszd be az erejét.' },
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

export const CHAPTERS = ['Kapunyitás', 'Híre megy', 'Kokárdák', 'Csikóévek', 'Az élvonal', 'A Nagydíj'];
// Célok: fejezet, szöveg, mérő, cél, jutalom, tipp
export const GOALS = [
  [0, 'Ápold le Öreg Harcost', s => s.st.care, 1, 20e3, 'Koppints a ló fölött a sárga kefére.'],
  [0, 'Oszd be az első vendéget', s => s.st.assigned, 1, 20e3, 'Napi terv: válassz lovat a vendéghez.'],
  [0, 'Tarts meg 4 foglalkozást', s => s.st.lessons, 4, 40e3, 'Minden vendég más lóval boldog. Nézd a csillagokat.'],
  [0, 'Építs homokos pályát', s => s.b.sand, 1, 60e3, 'Építés: innentől jöhet az oktatás.'],
  [0, 'Vegyél egy második lovat', s => s.horses.length, 2, 60e3, 'Lovak, Vásár fül. Egy nyugodt ló a kezdőknek aranyat ér.'],
  [0, 'Szerezz egy ötcsillagos értékelést', s => s.st.five, 1, 50e3, 'Kipihent, tiszta, a szintjéhez illő ló kell hozzá.'],
  [0, 'Indulj az első versenyen', s => s.st.shows, 1, 80e3, 'Verseny: a naptárban látod a következő napot.'],
  [1, 'Bővítsd az istállót 6 boxra', s => s.b.stable, 2, 100e3, 'Több ló, több vendég.'],
  [1, 'Vegyél fel egy lovászt', s => s.staff.groom, 1, 40e3, 'Emberek: ő ápol helyetted.'],
  [1, 'Fogadj be egy bérlovat', s => s.st.boarded, 1, 60e3, 'Lovak, Bértartás fül. Napi biztos bevétel.'],
  [1, 'Legyen 2 lovas tagod', s => s.riders.length, 2, 60e3, 'Emberek, Lovasok. Klubházzal több fér be.'],
  [1, 'Építsd fel a klubházat', s => s.b.club, 1, 100e3, ''],
  [1, 'Érj el 1 csillagnyi hírnevet', s => s.rep, 200, 120e3, 'Jó értékelések és versenyek hozzák.'],
  [1, 'Szerezz egy dobogós helyezést', s => s.st.podium, 1, 150e3, ''],
  [2, 'Építs ugrópályát', s => s.b.jump, 1, 150e3, ''],
  [2, 'Vásárolj lószállítót', s => s.b.truck, 1, 150e3, 'Enélkül csak a falunapi kupán indulhatsz.'],
  [2, 'Juss fel a Megyei körbe', s => s.league.tier, 1, 250e3, 'Gyűjts bajnoki pontot.'],
  [2, 'Eddz egy lovat 50 fölé bármiben', s => Math.max(0, ...s.horses.filter(h => h.trained).map(h => Math.max(...h.v))), 50, 150e3, 'Állíts be napi edzést a ló lapján.'],
  [2, 'Nyerj meg egy versenyt', s => s.st.wins, 1, 300e3, ''],
  [2, 'Díszítsd 40 pontra a tanyát', s => s.beauty, 40, 150e3, 'Építés, Díszek fül.'],
  [2, 'Juss fel a Regionális bajnokságba', s => s.league.tier, 2, 500e3, ''],
  [3, 'Építs csikólegelőt', s => s.b.foal, 1, 250e3, ''],
  [3, 'Szülessen meg az első csikó', s => s.st.foals, 1, 300e3, 'Egy kanca lapján válassz mént. Előre látod, milyen színű lehet.'],
  [3, 'Neveld fel: lépjen munkába egy saját csikó', s => s.st.grown, 1, 500e3, 'Három évesen lehet nyereg alá venni.'],
  [3, 'Legyen 10 ló a tanyán', s => s.horses.length, 10, 400e3, ''],
  [3, 'Összeszokott páros: 50-es kötődés', s => Math.max(0, ...s.horses.flatMap(h => Object.values(h.bond))), 50, 300e3, 'Ugyanaz a lovas eddze ugyanazt a lovat.'],
  [4, 'Juss fel az Országos bajnokságba', s => s.league.tier, 3, 1e6, ''],
  [4, 'Építs fedeles lovardát', s => s.b.hall, 1, 800e3, ''],
  [4, 'Állj dobogóra saját tenyésztésű lóval', s => s.st.homewin, 1, 1.2e6, ''],
  [4, 'Érj el 4 csillagnyi hírnevet', s => s.rep, 800, 1e6, ''],
  [4, 'Szerezz 12 kokárdát', s => s.ros.length, 12, 800e3, ''],
  [5, 'Juss be a Nemzetközi körbe', s => s.league.tier, 4, 2e6, ''],
  [5, 'Kvalifikálj a Budapest Nagydíjra', s => s.league.tier, 5, 3e6, ''],
  [5, 'Nyerd meg a Budapest Nagydíjat', s => s.st.gp, 1, 10e6, 'Innentől a mezőny minden győzelmed után erősebb.'],
];

// Döntéses események: [cím, szöveg, feltétel, [[gomb, hatásleírás, fn], ...]]
export const EVENTS = [
  ['Vihar tépte meg a kerítést', 'Az éjjel leszakadt két pálya a karám oldalán.', () => true, [['Rendes javítás', '60 000 Ft', s => { s.pay(-60e3, 'Javítás'); }], ['Összedrótozzuk', 'Ingyen, de a lovak nyugtalanok', s => { s.horses.forEach(h => h.mood -= 14); }]]],
  ['Iskolai csoport érkezne', 'A szomszéd falu iskolája kér egy ingyenes bemutatót a gyerekeknek.', () => true, [['Jöjjenek!', 'Hírnév nő, a lovak fáradnak', s => { s.addRep(16); s.horses.forEach(h => h.en -= 8); }], ['Most nem fér bele', 'Nem történik semmi', () => {}]]],
  ['Olcsó széna', 'A szomszéd gazdának maradt 25 adag szénája, féláron adja.', s => s.hay < s.hayCap - 10, [['Megveszem', '25 adag, 30 000 Ft', s => { s.pay(-30e3, 'Széna'); s.hay = Math.min(s.hayCap, s.hay + 25); }], ['Köszönöm, nem', '', () => {}]]],
  ['Filmforgatás', 'Egy stáb két napra kibérelné a tanyát. Jól fizetnek, de felfordulást hoznak.', s => s.rep > 150, [['Jöhetnek', '+280 000 Ft, a lovak kedve romlik', s => { s.pay(280e3, 'Filmforgatás'); s.horses.forEach(h => h.mood -= 18); }], ['Inkább nyugalom', 'A tagok hálásak', s => { s.riders.forEach(r => r.mood += 12); }]]],
  ['Elszabadult ló az úton', 'Egy idegen ló kóborol a kapu előtt.', () => true, [['Befogjuk és megkeressük a gazdáját', 'Hírnév nő', s => { s.addRep(12); s.horses.forEach(h => h.mood -= 3); }], ['Szólunk a polgárőrségnek', '', s => { s.addRep(2); }]]],
  ['Patkolókovács a faluban', 'Kedvezményt ad, ha az összes lovat egyszerre patkolja.', s => s.horses.length > 1, [['Mindet megpatkoltatom', '15 000 Ft lovanként, jobb kondíció', s => { s.pay(-15e3 * s.horses.length, 'Patkolás'); s.horses.forEach(h => { h.hp += 25; h.mood += 5; }); }], ['Majd legközelebb', '', () => {}]]],
  ['Újságíró telefonál', 'Cikket írna a tanyáról. Mire legyen kihegyezve?', s => s.rep > 60, [['A versenysikerekre', 'Hírnév a kokárdák szerint', s => { s.addRep(6 + s.ros.length * 2); }], ['A gyerekfoglalkozásokra', 'Holnap több vendég', s => { s.boost = 3; s.addRep(6); }]]],
  ['Kólika gyanú', '{ló} nyugtalan, kaparja az almot.', s => s.horses.length > 0, [['Állatorvos, azonnal', '70 000 Ft', s => { s.pay(-70e3, 'Állatorvos'); s.pick.hp += 10; }], ['Sétáltatjuk és figyeljük', 'Lehet, hogy elmúlik', s => { if (Math.random() < .5) { s.pick.sick = 4; s.pick.hp -= 30; s.note(s.pick.n + ' megbetegedett.'); } else s.note(s.pick.n + ' jobban van.'); }]]],
  ['Szponzori ajánlat', 'Egy takarmánybolt logót tenne a nyeregalátétekre.', s => s.league.tier > 0, [['Aláírom', '+200 000 Ft', s => { s.pay(200e3, 'Szponzor'); }], ['Szénában kérem', '60 adag széna', s => { s.hay = Math.min(s.hayCap, s.hay + 60); }]]],
  ['Edzőtábor', 'Egy neves edző egy délutánt tartana a lovasaidnak.', s => s.riders.length > 0, [['Meghívom', '120 000 Ft, minden lovas fejlődik', s => { s.pay(-120e3, 'Edzőtábor'); s.riders.forEach(r => { r.v = r.v.map(x => Math.min(100, x + 3)); r.mood += 8; }); }], ['Nincs rá keret', '', () => {}]]],
  ['Kiscicák a szénában', 'Három kiscica költözött a szénatárolóba.', s => !s.cats, [['Maradhatnak', 'Mindenki jobb kedvű', s => { s.cats = 1; s.horses.forEach(h => h.mood += 10); s.riders.forEach(r => r.mood += 10); }], ['Gazdát keresünk nekik', 'Hírnév nő', s => { s.cats = 2; s.addRep(8); }]]],
  ['Esküvői fotózás', 'Egy pár hófehér lovat keres a képekhez.', s => s.horses.some(h => h.g.G !== 'nn' && h.age > 5), [['Szívesen', '+150 000 Ft', s => { s.pay(150e3, 'Fotózás'); s.addRep(5); }], ['Ma nem', '', () => {}]]],
];
