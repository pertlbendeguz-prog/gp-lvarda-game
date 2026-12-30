// Nyelvválasztás. A játék magyarul íródik; angolul a képernyőre kerülő szöveget futás közben fordítja le a szótár (en.js).
// A szótár kulcsa a magyar szöveg, a változó részek helyén {} áll ({#}: csak szám). Az angol oldalon {} sorban, {1} a megadott helyről vesz át; [s] vagy [egy|több] az előtte álló számhoz igazodik.
let W = null, P = [], NM = new Set(), bad = 0; // bad: ennyi darab maradt fordítás nélkül
const C = new Map(), KEY = 'lovarda2_set', get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
function keep(l) { const s = get(); s.lang = l; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
const old = () => { try { return Object.keys(localStorage).some(k => /^lovarda/i.test(k) && k !== KEY); } catch { return true; } };
// aki már játszik, marad a magyarnál; az új játékosnál a telefon nyelve dönt
export const lang = get().lang || (old() || (navigator.languages || [navigator.language || 'hu']).some(l => /^hu/i.test(l)) ? 'hu' : 'en');
export const EN = lang === 'en'; if (!get().lang) keep(lang);
const low = s => s[0].toLowerCase() + s.slice(1), up = s => s[0].toUpperCase() + s.slice(1), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// számok angolosan: tizedespont, ezres vessző
export const num = s => s.replace(/(\d)[\u00a0 ](?=\d{3}(?!\d))/g, '$1,').replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2').replace(/(\d)([\u00a0 ])Mrd\b/g, '$1$2bn').replace(/(\d)([\u00a0 ])mp\b/g, '$1$2s');
const ord = n => n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
function fill(e, G) { let i = 0, n = null; return e.replace(/\{(o?)(\d*)\}|\[([^\]|]*)(?:\|([^\]]*))?\]/g, (m, o, k, a, b) => { if (a === undefined) { const v = G[k === '' ? i++ : +k] ?? ''; if (o) return v + ord(+v); const q = v.replace(/[\u00a0,\s]/g, ''); if (/^[+−-]?\d+([.]\d+)?$/.test(q)) n = parseFloat(q); else if (v.trim()) n = null; return v; } return b === undefined ? n === 1 ? '' : a : n === 1 ? a : b; }).replace(/ {2,}/g, ' '); }
function word(q) { let r = W.get(q); if (r !== undefined) return r; const a = q[0], l = a.toLowerCase(); if (a !== l) { r = W.get(low(q)); if (r) return up(r); } else if (a !== a.toUpperCase()) { r = W.get(up(q)); if (r) return low(r); } return null; }
function whole(q, d) { if (NM.has(q)) return q; const w = word(q); if (w != null) return w; for (const p of P) { if (p.w && !q.includes(p.w)) continue; const m = p.r.exec(q); if (m && m.every((x, i) => !i || (i > 1 || p.f || !/^[,.;:)]/.test(x)) && (p.n > 12 || p.k[i - 1] || !/[,.;:] |[,;:]$/.test(x)))) return fill(p.e, m.slice(1).map(x => x ? core(x, d + 1) : '')); } return null; }
// a részekből álló szöveget a leghosszabb ismert darabokra bontja
// mondathatár (visszatekintő minta nélkül, mert azt a régebbi iPhone-ok nem ismerik)
const SENT = q => q.replace(/([.!?…”])(\s+)(?=[^a-zá-ű])/g, '$1\u0001$2\u0001').split('\u0001');
function parts(q, re, d) { const L = re ? q.split(re) : SENT(q); if (L.length < 3) return null; let out = '', any = false; const z = bad; for (let i = 0; i < L.length;) { let hit = null, j = L.length % 2 ? L.length : L.length - 1; for (; j > i; j -= 2) { if (j - i === L.length) continue; const s = L.slice(i, j).join(''); if (!s.trim()) { hit = s; break; } hit = whole(s, d); if (hit != null) { any = true; break; } } if (hit == null) { j = i + 1; const t = core(L[i], d + 1); if (t !== L[i]) any = true; hit = t; } out += hit + (L[j] ?? ''); i = j + 1; } const b = bad - z; bad = z; return any ? [out, b] : null; }
function core(s, d = 0) {
  if (!/[A-Za-zÁ-ű]/.test(s)) return num(s); const c = C.get(s), z0 = bad; if (c) { bad += c[1]; return c[0]; } const a = s.match(/^[\s]*/)[0], z = s.slice(a.length).match(/[\s]*$/)[0], q = s.slice(a.length, s.length - z.length); let r = whole(q, d);
  if (r == null && d < 5) { const m = /^([,.;:!?()–+·★ ]+)(.+)$/s.exec(q); if (m) { const t = core(m[2], d + 1); if (t !== m[2]) r = m[1] + t; } } if (r == null && d < 5) { const m = /^(.+?)([,.;:!?() ]+)$/s.exec(q); if (m && !NM.has(m[1])) { const t = whole(m[1], d + 1); if (t != null) r = t + m[2]; } }
  if (r == null) bad = z0; if (r == null && d < 5) { let b = null; for (const re of [null, /(,\s+)/, /(:\s+)/, /(\s+és\s+)/]) { const t = parts(q, re, d); if (t && (!b || t[1] < b[1])) b = t; if (b && !b[1]) break; } if (b) { r = b[0].replace(/ és /g, ' and '); bad += b[1]; } }
  if (r == null && d < 5) { const m = /^(.*?[^\d\s.,+−-]) ([+−-]?\d[\d\s.,/]*%?)$/s.exec(q); if (m) { const t = whole(m[1], d + 1); if (t != null) r = t + ' ' + num(m[2]); } }
  if (r == null) { bad = z0; if (!NM.has(q) && !/^[^A-Za-zÁ-ű]*(Ft|M|m|km|k)$/.test(q)) bad++; r = num(q); } if (/^[,.;:]/.test(q) && /^[\w“(]/.test(r)) r = ' ' + r; const o = (/^[,.;:]/.test(r) ? '' : a) + r + z; if (C.size > 9000) C.clear(); C.set(s, [o, bad - z0]); return o;
}
export const tr = s => !W || !s ? s : core(String(s));
// magyarul számmal, angolul szóval kezdődő sor (3 nap múlva, in 3 days): a sor elején nagybetű kell
const first = (t, v, r) => { if (!/^\d/.test(v) || !/^[a-z]/.test(r) || t.previousSibling) return r; for (let p = t.parentNode; p && /^(B|I|SPAN|EM|SMALL)$/.test(p.nodeName); p = p.parentNode) { if (p.previousSibling && /^(B|I|EM)$/.test(p.nodeName)) return r; if (p.nodeName === 'SPAN') break; } return up(r); };
// data-en: ahol ugyanaz a magyar szó mást jelent angolul (Ugrás: képesség, illetve gomb)
const AT = ['aria-label', 'placeholder', 'title', 'alt'], done = new WeakMap();
function text(t) { const v = t.nodeValue; if (!v || done.get(t) === v || !/[A-Za-zÁ-ű]/.test(v) && !/\d[\u00a0,]\d/.test(v)) return; const p = t.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || p?.id === 'wmy') return; const w = p?.dataset?.en || p?.classList?.contains('tag') && word(v.trim()), r = first(t, v, w || core(v.replace(/[\n\t ]+/g, ' '))); done.set(t, r); if (r !== v) t.nodeValue = r; }
function attr(e) { for (const a of AT) if (e.hasAttribute?.(a)) { const v = e.getAttribute(a), o = done.get(e) || {}; if (o[a] === v) continue; const r = core(v); o[a] = r; done.set(e, o); if (r !== v) e.setAttribute(a, r); } }
function walk(n) { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return; attr(n); const w = document.createTreeWalker(n, 5); let q; while (q = w.nextNode()) q.nodeType === 3 ? text(q) : attr(q); }
export async function boot() {
  if (!EN) return; const m = await import('./en.js'); W = new Map(); for (const n of m.names) NM.add(n); for (const [h, e] of Object.entries(m.default)) { if (!/\{#?\}/.test(h)) { W.set(h, e); continue; } const p = h.split(/\{#?\}/), t = h.match(/\{#?\}/g), last = p.length - 1; P.push({ n: p.join('').length, t: t.filter(x => x === '{#}').length, f: p[0], k: p.slice(0, -1).map(x => /: $/.test(x)), w: p.reduce((a, b) => b.length > a.length ? b : a, ''), r: new RegExp('^' + p.map((x, i) => esc(x) + (i < last ? t[i] === '{#}' ? '([+−-]?\\d[\\d\\s.,]*?)' : i === last - 1 && !p[last] ? '([\\s\\S]*)' : '([\\s\\S]*?)' : '')).join('') + '$'), e }); } P.sort((a, b) => b.n - a.n || b.t - a.t);
  document.documentElement.lang = 'en'; walk(document.body); new MutationObserver(L => { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attr(m.target); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: AT });
}
