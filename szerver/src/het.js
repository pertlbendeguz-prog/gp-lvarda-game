// A heti kihívás szabályai a szerveren. A hét kulcsa és feladata ugyanúgy jön ki, mint a játékban (www/js/esemeny.js, www/js/data.js).
const NAP = 864e5, FEL = ['ugro', 'futam', 'terep', 'dij'], TAV = [800, 1100, 1500];
export function hetKulcs(t) { const n = new Date(t).getUTCDay() || 7, d = Math.floor(t / NAP) * NAP + (4 - n) * NAP, y = new Date(d).getUTCFullYear(); return y + '-' + String(Math.ceil(((d - Date.UTC(y, 0, 1)) / NAP + 1) / 7)).padStart(2, '0'); }
const mag = k => { let h = 2166136261; for (const c of 'lovarda' + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 2147483000 + 1; };
// t: helyi idő szerinti pillanat; ennél jobb eredmény (századokban) nem lehet valódi
export function hetMin(t) { const k = FEL[Math.floor((Math.floor(t / NAP) + 3) / 7) % 4]; return k === 'futam' ? Math.round((TAV[mag(hetKulcs(t)) % 3] * .06175 + .4) * 90) : { ugro: 1200, terep: 2000, dij: 100 }[k]; }
// a játékos órája akármelyik időzónában járhat, ezért a szomszéd napok hete is jó
export const hetOk = (k, v, t) => { const T = [-12, 0, 14].map(h => t + h * 36e5).find(x => hetKulcs(x) === k); return T != null && v >= hetMin(T) && v <= 2e5; };
