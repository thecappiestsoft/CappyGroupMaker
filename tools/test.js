/* node tools/test.js – wielkości grup, reguły, nowe składy, poziomy, role, wyrównanie */
'use strict';
const G = require('../js/grupy.js'); let ile = 0, bad = 0; const ok = (c, n) => { ile++; if (!c) { bad++; console.log('BŁĄD ' + n); } };
const U = n => Array.from({ length: n }, (_, i) => 's' + (i + 1)), cale = (gr, u) => gr.flat().length === u.length && new Set(gr.flat()).size === u.length;
for (let n = 1; n <= 40; n++) for (let k = 1; k <= 12; k++) for (const t of ['rozmiar', 'liczba']) { const r = G.rozmiary(n, t, k); ok(r.reduce((a, b) => a + b, 0) === n && Math.max(...r) - Math.min(...r) <= 1 && Math.min(...r) > 0, `rozmiary ${n} ${t} ${k}: ${r}`); }
ok(!G.rozmiary(0, 'rozmiar', 4).length, 'pusta klasa');
/* 5 losowań „nowe składy”: 24 osoby po 4 i żadna para częściej niż dwa razy (jedno powtórzenie) */
for (let z = 1; z <= 12; z++) { const u = U(24), h = []; for (let i = 0; i < 5; i++) { const gr = G.podziel(u, { rozmiary: G.rozmiary(24, 'rozmiar', 4), pary: G.pary(h), ziarno: z * 100 + i }); ok(cale(gr, u), 'komplet osób'); h.push({ groups: gr.map(m => ({ members: m })) }); } const p = Object.values(G.pary(h)); ok(Math.max(...p) <= 2, 'powtórzenia: ' + Math.max(...p)); ok(p.filter(x => x > 1).length <= 12, 'powtórzonych par: ' + p.filter(x => x > 1).length); }
/* reguły */
const A = (a, b) => ({ type: 'apart', a, b }), R = (a, b) => ({ type: 'together', a, b });
for (let z = 1; z <= 60; z++) { const u = U(22), reg = [A('s1', 's2'), A('s2', 's3'), A('s1', 's3'), A('s4', 's5'), R('s6', 's7'), R('s7', 's8')], gr = G.podziel(u, { rozmiary: G.rozmiary(22, 'rozmiar', 4), reguly: reg, ziarno: z }); ok(cale(gr, u) && !G.zlamane(gr.map(m => ({ members: m })), reg).length, 'reguły ' + z); }
ok(G.sprzeczne(U(9), [R('s1', 's2'), R('s2', 's3'), A('s1', 's3')], [3, 3, 3])[0].co === 'para', 'sprzeczna para'); ok(G.sprzeczne(U(9), [R('s1', 's2'), R('s2', 's3'), R('s3', 's4')], [3, 3, 3])[0].co === 'grupa', 'za duża grupa razem'); ok(!G.sprzeczne(U(9), [A('s1', 'brak')], [9]).length, 'reguła z nieobecną osobą się nie liczy');
/* poziomy: w każdej grupie ktoś z 3, średnie blisko siebie */
for (let z = 1; z <= 20; z++) { const u = U(24), lv = {}; u.forEach((x, i) => { lv[x] = i % 3 + 1; }); const gr = G.podziel(u, { rozmiary: G.rozmiary(24, 'rozmiar', 4), poziomy: lv, ziarno: z }), sr = gr.map(m => m.reduce((a, x) => a + lv[x], 0) / m.length); ok(Math.max(...sr) - Math.min(...sr) <= .5 && gr.every(m => m.some(x => lv[x] === 3)), 'poziomy ' + sr); }
{ const u = U(20), pl = {}; u.forEach((x, i) => { pl[x] = i < 10 ? 'f' : 'm'; }); const gr = G.podziel(u, { rozmiary: G.rozmiary(20, 'rozmiar', 4), plec: pl, ziarno: 3 }); ok(gr.every(m => m.filter(x => pl[x] === 'f').length === 2), 'po równo'); }
{ const gr = G.podziel(U(12), { rozmiary: [4, 4, 4], blok: { s1: 2, s2: 2 }, ziarno: 5 }); ok(gr[2].includes('s1') && gr[2].includes('s2'), 'kłódka trzyma w grupie'); }
/* role: w 4 losowaniach co najmniej 3 różne */
for (let z = 1; z <= 25; z++) { const u = U(24), rol = ['a', 'b', 'c', 'd'], h = [], mial = {}; for (let i = 0; i < 4; i++) { const gr = G.podziel(u, { rozmiary: G.rozmiary(24, 'rozmiar', 4), pary: G.pary(h), ziarno: z * 50 + i }).map((m, j) => ({ members: m, roles: G.role(m, rol, h, z * 7 + i * 13 + j) })); gr.forEach(q => { ok(Object.keys(q.roles).length === 4 && new Set(Object.values(q.roles)).size === 4, 'cztery role'); Object.entries(q.roles).forEach(([m, x]) => { (mial[m] = mial[m] || new Set()).add(x); }); }); h.push({ groups: gr }); } const zle = u.filter(x => mial[x].size < 3); ok(!zle.length, 'różne role, seria ' + z + ': za mało u ' + zle.length); }
ok(Object.keys(G.role(['s1', 's2'], ['a', 'b', 'c'], [], 1)).length === 2 && Object.keys(G.role(['s1', 's2', 's3'], ['a'], [], 1)).length === 1, 'ról więcej lub mniej niż osób');
{ const w = G.wyrownaj([['s1'], ['s2', 's3', 's4', 's5'], ['s6', 's7', 's8']], ['s9'], U(9), { reguly: [A('s1', 's9')] }); ok(w.every(m => m.length === 3) && !G.zlamane(w.map(m => ({ members: m })), [A('s1', 's9')]).length, 'wyrównanie po zmianie obecności ' + JSON.stringify(w)); }
ok(new Set(G.nazwy(14, 'planety', [], 'pl', G.los(1))).size === 14 && G.nazwy(2, 'wlasne', ['Ala'], 'en')[1] === 'Group 2', 'nazwy');
console.log(bad ? `BŁĘDY: ${bad} z ${ile}` : `Wszystko w porządku (${ile})`); process.exit(bad ? 1 : 0);
