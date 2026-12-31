// A tanya titka: Pista bácsi régi levelei. Fejezetenként kiderül, mi lett a hajdani ménessel. Tiszta szabály és szöveg, nem nyúl a képernyőhöz.
import * as M from './sim.js';
// a két hely, amit lóháton kell megtalálni
export const MARK = { tolgy: { x: -118, z: -128, n: 'Vén tölgy' }, karam: { x: 26, z: -252, n: 'Régi karám' } };
export const harcos = S => S.horses.find(h => h.own && (h.id === 1 || /Harcos/.test(h.n)) && h.age > 15) || null;
const free = S => M.inBox(S) < M.boxes(S), beau = 50;

/* p: papír ('level', 'konyv', 'szo', 'kep'); dt: keltezés; tx: bekezdések; al: aláírás; ki: ki beszél a papír után; sz: amit mond; fel: feladat; go: [gomb, művelet] */
export const CH = [
  { n: 'Levél a padlásról', now: 1, p: 'level', dt: '1938. május 12.', be: 'Tetőt foltoztam az istálló padlásán, és a gerenda mögött találtam egy köteg levelet. Az apám nevére szólnak. Olvasd el te, nekem most nem megy.',
    tx: ['Kedves István!', 'Ma huszonhét csikó szaladt az anyja után a kapu előtti réten. Ekkora tavaszunk még sosem volt. A legszebb közöttük Napsugár, az aranyszínű kiskanca. Ilonka lányom adta a nevét, és azóta el sem mozdul mellőle.', 'Minden csikónk megkapja a csillagot a bal combjára, mint eddig. Aki ezt a csillagot látja, tudni fogja, honnan jött a ló.', 'A bélyegzővasat és a régi papírokat a vén tölgyhöz tettem, az erdő szélére. Ha egyszer baj lesz, te tudd, hol keresd.'], al: 'Kelemen Ágoston ménesmester',
    sz: 'Huszonhét csikó! És én egész életemben azt hittem, hogy itt mindig csak három box volt. Azt a tölgyet ismerem, a nyugati erdőszélen áll. Kilovagolnál érte?', fel: 'Lovagolj ki a vén tölgyhöz', tip: 'Egy ló lapján: Kilovagolok. A csillagos nyíl odavezet.', go: ['Lovat választok', 'open|horses|own'], open: S => S.day >= 4 && S.st.lessons > 2 && !(S.intro >= 0 && S.intro < 8 && S.day < 9), done: S => S.titok.f.tolgy, m: 1e5 },
  { n: 'A vén tölgy', now: 1, p: 'level', dt: '1944. október 3.', be: 'Megvan a doboz! Rozsdás, de kinyílt. Nézd, ez a bélyegzővas: csillag, karikában. És alatta még egy levél.', lel: 'vas',
    tx: ['István!', 'Közeledik a front, éjszakánként már idehallatszik az ágyúszó. Parancs jött, hogy a ménest holnapután vagonba kell rakni. Negyven lóból talán tíz érne célba.', 'Nem adom oda őket. Zsákkal kötjük be a patájukat, hogy ne kopogjon, és sötétedés után elindulunk. Napsugár megy elöl, kolomppal a nyakában, mert őt mindegyik követi.', 'Hogy hová, azt nem írom le. Ezt a levelet égesd el.'], al: 'Á.',
    sz: 'Apám nem égette el. És nekem sem szólt róla egy szót sem. Ha valaki emlékszik még arra az éjszakára, az Bodor Rozi néni. Ő a legidősebb a faluban, a főtéren szokott ülni.', fel: 'Kérdezd meg Rozi nénit a főtéren', tip: 'A faluban, a téren ül egy padon. Koppints rá, és beszélgethettek.', go: ['Megyek a faluba', 'falugo'], done: S => S.titok.f.rozi, m: 15e4 },
  { n: 'Rozi néni emlékszik', now: 1, p: 'szo', ki0: 'rozi', tx: ['Hatéves voltam. Az ablaknál álltam, mert nem tudtam aludni. Egyszer csak jött egy ló az utcán, aztán még egy, meg még egy. Rengeteg. És semmi hangjuk nem volt, csak a párájuk látszott.', 'Elöl egy aranyszínű kanca ment, és egy kislány ült a hátán. A patak felé mentek, be az erdőbe.', 'Reggel a nagyapám kiment a gázlóhoz, és egy ággal eltüntette a nyomokat. Soha senkinek nem beszéltünk róla. Te vagy az első.'],
    sz: 'Szóval átvitte őket a patakon! Odaát az erdőben áll még egy összedőlt karám, gyerekkoromban odáig sose mertünk elmenni.', fel: 'Kelj át a patakon, és keresd meg a régi karámot', tip: 'Kilovagláson, a gázlón túl, az erdőben.', go: ['Lovat választok', 'open|horses|own'], done: S => S.titok.f.karam, m: 2e5 },
  { n: 'A kolomp', p: 'level', dt: '1945. március 20.', be: 'A korhadt jászol alatt volt, zsákvászonba tekerve. Egy kolomp! És egy papír, alig olvasható.', lel: 'kolomp',
    tx: ['Ha valaki megtalálja ezt a kolompot: itt telelt ki tizenkilenc ló.', 'Nyolc hétig állt a hó. Már a fák kérgét rágták, amikor a molnár ránk talált. Nem kérdezett semmit, csak minden héten letett két zsák zabot a gázlónál.', 'Tegnapelőtt megszületett Napsugár csikója. Tiszta arany, mint az anyja. Ilonka azt mondja, mostantól már biztosan tavasz lesz.'], al: 'Kelemen Á.',
    sz: 'A molnár! Az csakis Gergő dédapja lehetett. Ha a malmot felújítanánk, talán előkerülne valami a régi holmik közül. Az öreg mindent felírt.', fel: 'Újíttasd fel a malmot a faluban', tip: 'A falu, Vízimalom.', go: ['Megyek a faluba', 'falugo'], done: S => M.faluB(S, 'malom') > 0, m: 3e5 },
  { n: 'A molnár könyve', p: 'konyv', be: 'Gergő hozta át reggel. A malom padlója alatt volt, viaszosvászonban.', who: 'gergo',
    tx: ['1944. november 9.|Két zsák zab az erdei vendégeknek. Nem kell fizetni.', '1945. február 2.|Két zsák zab és egy kis só. A kislány köszönte.', '1945. április 15.|Ágoston hazahozta őket. Az istálló fele leégett. Tizenkilenc lónak nem jut hely.', '1945. április 22.|Szétosztották a lovakat a faluban, hogy minden háznál legyen, aki szánt. Kocsiséknak kettő, Virágéknak egy, Kovácséknak egy.', '1949. augusztus 30.|Kelemenék elköltöztek. Ilonka csak az arany kancát vitte magával.'],
    sz: 'Érted? Nem vesztek el! Itt voltak végig, minden udvarban egy. Segíts az embereknek a faluban, és meglátod, előkerül egy-két régi fénykép.', fel: 'Teljesíts három kérést a faluban', tip: 'A falu, Kérések.', go: ['Megnézem a kéréseket', 'open|falu|ker'], at: S => S.st.kerok - S.titok.b, done: S => S.st.kerok - S.titok.b >= 3, m: 4e5 },
  { n: 'Három fénykép', p: 'kep', be: 'Nézd, mit hoztak! Kocsisék, a virágos Piros és a kovács. Mind a hármuknál ott volt a fiókban.',
    tx: ['Kocsisék, 1951', 'Virágék, 1958', 'Kovácsék, 1963'],
    sz: 'Állj csak meg. Ez a pej a Kocsisék képén! Tőlük vettem Harcost húsz éve. Kefélj át rajta alaposan a bal combján. Én addig megkeresem a szemüvegem.', sz2: 'Állj csak meg. Ez a pej a Kocsisék képén! Tőlük vettem annak idején Öreg Harcost. Volt egy folt a bal combján, én meg azt hittem, sebhely. Menj, ápold le valamelyik lovadat, addig megkeresem a szemüvegem.', fel: 'Keféld le Öreg Harcost', fel2: 'Ápold le valamelyik lovadat', tip: 'A ló lapján: Ápolás. Ha ma már megvolt, holnap.', go: ['Harcoshoz megyek', 'harcos'], done: S => S.titok.f.csillag, m: 5e5 },
  { n: 'Ilonka levele', p: 'level', dt: 'Ma reggel érkezett', be: 'Csillag, karikában. Húsz évig ott volt az orrom előtt. Az egyik kép hátuljára rá volt írva Ilonka címe, úgyhogy írtam neki. Ma jött a válasz.', be2: 'Az egyik kép hátuljára rá volt írva Ilonka címe, úgyhogy írtam neki. Ma jött a válasz.', lel: 'csillag',
    tx: ['Kedves Gazda!', 'Réka vagyok, a nagymamám, Kelemen Ilonka helyett írok, mert neki már remeg a keze. Kilencvennégy éves. Amikor felolvastam neki Pista bácsi levelét, sokáig nem szólt semmit. Aztán csak annyit mondott: tudtam.', 'Nálunk él az utolsó kanca Napsugár véréből. Ő is aranyszínű, és őt is Napsugárnak hívják. Nagymama azt szeretné, ha hazamenne.', 'Csak annyit kér, hogy szép legyen a hely, ahová érkezik, és legyen egy üres box, ami az övé.'], al: 'Réka',
    sz: 'Hallod ezt? Hazajön! Na, gyerünk, szedjük rendbe a tanyát.', fel: 'Készítsd elő a tanyát Napsugárnak', tip: beau + ' szépség és egy szabad box kell.', go: ['Díszeket nézek', 'open|build|d'], req: S => [[S.beauty >= beau, beau + ' szépség, most ' + S.beauty + ' van'], [free(S), free(S) ? 'Van szabad box' : 'Kell egy szabad box']], done: S => S.beauty >= beau && free(S), m: 8e5 },
  { n: 'Hazatérés', p: 'szo', ki0: 'pista', tx: ['Itt van a szállító az országút végén. Réka gyalog hozza be a kapun, azt mondja, a nagymamája így kérte.', 'Gyere, álljunk ki elé.'],
    sz: '', fel: 'Fogadd Napsugarat a kapunál', tip: '', go: ['Kimegyek a kapuhoz', 'hazafilm'], done: S => S.titok.f.itthon, m: 0 },
];
export const LAST_CH = CH.length;
export const ENDTX = ['Kedves Gazda!', 'Réka elmesélte, hogy Napsugár megállt a kapuban, és beleszagolt a levegőbe. Az anyja anyjának az anyja is így csinálta.', 'Az a csillag sosem a tulajdont jelentette. Azt jelentette, hogy van hová hazamenni.', 'Vigyázzon rájuk.'], ENDAL = 'Kelemen Ilonka';

export function upgradeTitok(S) { S.titok ??= { c: 0, st: 0, w: 0, b: 0, f: {} }; S.st.titok ??= 0; }
export const titokCh = S => CH[S.titok.c] || null;
export const titokText = (S, C, k) => (C[k + '2'] != null && !harcos(S) ? C[k + '2'] : C[k]) || '';
// st: 0 vár, 1 új fejezet, 2 fut a feladat
export function titokTick(S) {
  const T = S.titok, C = CH[T.c]; if (!C) return; if (T.st === 0) { if (S.phase === 'day' && (T.c ? S.day > T.w : C.open(S))) { T.st = 1; M.emit('titok', 1); } return; }
  if (T.st === 2 && C.done(S)) { T.c++; T.st = 0; T.w = C.now ? S.day - 1 : S.day; S.st.titok++; if (C.m) M.pay(S, C.m, 'Pista bácsi'); M.addGems(S, T.c === CH.length ? 25 : 3); M.note(S, 'A tanya titka: ' + C.n + ' – kész.', 'good'); M.emit('titok', 2); }
}
export function titokRead(S) { const T = S.titok; if (T.st !== 1) return false; T.st = 2; T.b = S.st.kerok; M.goals(S); return true; }
// amit kilovagláskor keresünk
export const titokMark = S => { const T = S.titok; if (T?.st !== 2) return null; const k = { 0: 'tolgy', 2: 'karam' }[T.c]; return k && !T.f[k] ? { k, ...MARK[k] } : null; };
export function titokFound(S, k) { const T = S.titok; if (T.f[k]) return false; T.f[k] = 1; M.goals(S); return true; }
export function titokBrush(S, h) { const T = S.titok; if (T?.c === 5 && T.st === 2 && !T.f.csillag) { const o = harcos(S); if (!o || o === h) { T.f.csillag = 1; T.star = o ? 1 : 0; M.emit('csillag', h); return true; } } return false; }
export const titokTodo = S => S.titok?.st === 1 ? 1 : 0;
export const roziWaits = S => S.titok?.c === 1 && S.titok.st === 2;
// Napsugár hazaér: a régi ménes utolsó kancája
export function makeSun(S) { return M.makeHorse(S, { n: 'Napsugár', b: 'osztrak', sex: 'k', age: 6, g: { E: 'nn', A: 'AA', C: 'Cn', G: 'nn', T: 'nn', R: 'nn' }, p: [92, 90, 93], v: [58, 56, 60], calm: 84, clean: 100, en: 96, x: { sock: 10, blaze: 1, mood: 96, hp: 100, star: 1, sun: 1, ten: 0 } }); }
export function titokHome(S) { const T = S.titok; if (T.f.itthon) return null; const h = makeSun(S); if (M.inBox(S) < M.boxes(S)) M.settle(S, h); else if (M.room(S)) M.settle(S, h); else return null; S.horses.push(h); M.K.put(S, h); T.f.itthon = 1; T.id = h.id; S.br += 8; M.addRep(S, 30); M.trust(S, 10); M.K.log(S, 'vett', h.id, 'Napsugár hazatért. A régi ménes utolsó kancája újra itthon van'); M.note(S, 'Napsugár hazatért.', 'good'); M.emit('horse', h); M.goals(S); return h; }
