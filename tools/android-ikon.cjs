// Az androidos app ikonjai és az indítókép a tools/ikon.svg rajzából. Futtatás: node tools/android-ikon.cjs (Playwright kell hozzá).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const RES = path.join(__dirname, '../android/app/src/main/res'), svg = fs.readFileSync(path.join(__dirname, 'ikon.svg'), 'utf8');
const defs = svg.slice(svg.indexOf('<defs>'), svg.indexOf('</defs>') + 7), body = svg.slice(svg.indexOf('</defs>') + 7, svg.lastIndexOf('</svg>')), cut = body.indexOf('<path d="M458 1044.3');
const HAT = body.slice(0, cut); let ELO = body.slice(cut); // háttér (sugarak) és előtér (patkó, ló)
// a nyak az eredeti rajzon az ikon alján ér véget; itt lejjebb is folytatódik, hogy mozgó ikonnál se látszódjon a vége
const G = '<g transform="translate(38 120) scale(.9)">'; if (ELO.split(G).length !== 2) throw new Error('megváltozott az ikon.svg'); ELO = ELO.replace(G, G + '<path d="M114 1370L112 1660L711 1660L632 1370Z" fill="url(#nk)" stroke="#35113c" stroke-width="32" stroke-linejoin="round"/>');
const wrap = (s, vb, n, more = '') => `<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${n}" height="${n}" style="display:block">${defs}${more}${s}</svg>`;
const RETEG = '-390 -340 1880 1880'; // a 108 dp-s réteg; ebből a középső 72 dp látszik
// egyszínű sziluett a „témázott ikonokhoz”: a sötét kontúr helyén rés marad
const parts = /<g fill="#35113c" stroke="#35113c" stroke-width="32"[^>]*>([\s\S]*?)<\/g>/.exec(ELO)[1], shoe = /<path d="(M458 1044\.3[^"]*)" fill="url\(#gold\)"/.exec(ELO)[1], P = [...parts.matchAll(/d="([^"]+)"/g)].map(m => m[1]);
const [fej, nyak, ful1, ful2] = P, NY2 = 'M114 1370L112 1660L711 1660L632 1370Z', nyI = ELO.indexOf(`<path d="${nyak}" fill="url(#nk)"`), S = [...ELO.matchAll(/<path d="([^"]+)" fill="url\(#mane\)"/g)].map(m => [m[1], m.index]);
const t = (d, w = 20) => `<path d="${d}" fill="#fff" stroke="#000" stroke-width="${w}" stroke-linejoin="round"/>`;
const MONO = `<mask id="m" maskUnits="userSpaceOnUse" x="-390" y="-340" width="1880" height="1880"><path d="${shoe}" fill="#fff"/>${G}
<g fill="#000" stroke="#000" stroke-width="64" stroke-linejoin="round">${P.map(d => `<path d="${d}"/>`).join('')}<path d="${NY2}"/></g>${S.filter(q => q[1] < nyI).map(q => t(q[0])).join('')}
${t(ful2, 14)}${t(nyak, 0)}${t(NY2, 0)}${t(fej, 0)}<path d="M706 250C690 420 700 600 778 812M660 768C740 772 850 740 960 690" fill="none" stroke="#000" stroke-width="26"/><ellipse cx="790" cy="484" rx="46" ry="50" fill="#000"/>
${S.filter(q => q[1] > nyI).map(q => t(q[0])).join('')}${t(ful1, 14)}</g></mask><rect x="-390" y="-340" width="1880" height="1880" fill="#fff" mask="url(#m)"/>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 1 });
  const shot = async (html, n, f) => { f = path.join(RES, f); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.setViewportSize({ width: n, height: n }); await p.setContent(html); await p.screenshot({ path: f, omitBackground: true }); };
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
    await shot(wrap(HAT, RETEG, 108 * k), 108 * k, `mipmap-${d}/ic_launcher_background.png`); await shot(wrap(ELO, RETEG, 108 * k), 108 * k, `mipmap-${d}/ic_launcher_foreground.png`); await shot(wrap(MONO, RETEG, 108 * k), 108 * k, `mipmap-${d}/ic_launcher_monochrome.png`);
    // Android 7: kész képek, lekerekítve és körben
    const c = r => `<clipPath id="kor"><rect x="-103" y="-53" width="1306" height="1306" rx="${r}"/></clipPath>`; for (const [f, r] of [['ic_launcher', 250], ['ic_launcher_round', 653]]) await shot(wrap(`<g clip-path="url(#kor)">${HAT}${ELO}</g>`, '-168 -118 1436 1436', 48 * k, c(r)), 48 * k, `mipmap-${d}/${f}.png`);
  }
  // indítókép: 288 dp, a középső 192 dp-s kör látszik belőle
  await shot(wrap(`<g clip-path="url(#kor)">${HAT}${ELO}</g>`, '-390 -340 1880 1880', 864, '<clipPath id="kor"><circle cx="550" cy="600" r="620"/></clipPath>'), 864, 'drawable-xxhdpi/indito.png');
  await b.close(); console.log('kész');
})();
