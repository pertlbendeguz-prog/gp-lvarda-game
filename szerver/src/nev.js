// A saját becenév szabályai. A név mindenkinek látszik a ranglistán, és gyerekek is játszanak, ezért szűrjük.
const sima = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), JEL = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b' };
// TO: a szó belsejében sem állhat, SZO: csak önálló szóként rossz (szar, de szarvas jó)
const TO = 'fasz|picsa|kurva|kurvany|geci|baszd|baszo|baszni|baszik|megbasz|buzi|ribanc|kocsog|szopd|szopj|szopni|nyomore|nigger|nigga|niger|fuck|bitch|cunt|whore|slut|porn|szex|penis|vagina|hitler|naci|nazi|faggot|retard|asshole|motherf|dildo|pedof|adminisztr|moderator|fejleszto|cloudflare'.split('|');
const SZO = new Set('szar|szaros|segg|seggfej|pina|punci|basz|bazdmeg|bazmeg|hulye|cigany|zsido|csocs|dick|cock|pussy|shit|shitty|sex|sexy|rape|fag|anal|anus|tits|boobs|cum|kys|ss|admin|dev'.split('|'));
const egyszer = s => s.replace(/(.)\1+/g, '$1'), rossz = w => TO.some(t => w.includes(t) || egyszer(w).includes(egyszer(t))) || SZO.has(w) || SZO.has(w.replace(/(.)\1{2,}/g, '$1'));
export const nevKulcs = s => sima(s).replace(/[^\p{L}\d]/gu, '');
// vissza: [név, hiba]
export function nevNez(v) {
  if (typeof v !== 'string' || v.length > 60) return ['', 'nevrossz']; const s = v.normalize('NFC').replace(/\s+/g, ' ').trim();
  if ([...s].length < 3 || [...s].length > 16 || !/^\p{Script=Latin}[\p{Script=Latin}\d -]*$/u.test(s) || /\p{M}/u.test(s) || (s.match(/\d/g) || []).length > 4 || nevKulcs(s).length < 3) return ['', 'nevrossz'];
  const L = sima(s).split(/[ -]+/).filter(Boolean), ki = []; let r = ''; for (const w of [...L, '']) if (w && w.length < 3) r += w; else { if (r) ki.push(r); r = ''; if (w) ki.push(w); } // az „f a s z” is egy szó
  return ki.some(w => rossz(w.replace(/\d/g, '')) || rossz(w.replace(/\d/g, c => JEL[c] || ''))) ? ['', 'nevtilos'] : [s, ''];
}
