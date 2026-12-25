/* CappyGroupMaker – podział na grupy, role i macierz współpracy. Bez ekranu, działa też w Node. */
(function (g) {
  'use strict';
  const G = {}, los = z => () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const klucz = G.klucz = (a, b) => a < b ? a + '|' + b : b + '|' + a, mieszaj = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  G.mieszaj = mieszaj; G.los = los;
  /* wielkości grup różnią się najwyżej o 1 */
  G.rozmiary = (n, tryb, ile) => { if (n < 1) return []; const q = Math.max(1, Math.min(n, tryb === 'liczba' ? Math.round(ile) : Math.round(n / Math.max(1, ile)))), d = Math.floor(n / q); return Array.from({ length: q }, (_, i) => d + (i < n % q ? 1 : 0)); };
  /* ile razy para była razem: { 'a|b': n } */
  G.pary = hist => { const w = {}; hist.forEach(x => x.groups.forEach(q => { const m = q.members; for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const k = klucz(m[i], m[j]); w[k] = (w[k] || 0) + 1; } })); return w; };
  /* reguły, których nie da się pogodzić: [{co, para}] */
  G.sprzeczne = (osoby, reguly, roz) => {
    const jest = new Set(osoby), R = reguly.filter(r => jest.has(r.a) && jest.has(r.b)), oj = {}, zn = x => oj[x] == null ? x : (oj[x] = zn(oj[x])), w = []; R.filter(r => r.type === 'together').forEach(r => { const a = zn(r.a), b = zn(r.b); if (a !== b) oj[a] = b; });
    const maks = Math.max(0, ...roz), ile = {}; osoby.forEach(o => { const z = zn(o); ile[z] = (ile[z] || 0) + 1; }); R.filter(r => r.type === 'apart' && zn(r.a) === zn(r.b)).forEach(r => w.push({ co: 'para', r })); Object.values(ile).forEach(n => { if (n > maks && n > 1) w.push({ co: 'grupa', ile: n, maks }); });
    if (roz.length === 1 && R.some(r => r.type === 'apart')) w.push({ co: 'jedna' }); return w;
  };
  G.zlamane = (grupy, reguly) => { const gdzie = {}; grupy.forEach((q, i) => q.members.forEach(m => { gdzie[m] = i; })); return reguly.filter(r => gdzie[r.a] != null && gdzie[r.b] != null && (r.type === 'apart') === (gdzie[r.a] === gdzie[r.b])); };
  /* o: {rozmiary, reguly, pary, poziomy, plec, blok:{osoba:nr grupy}, ziarno, proby} – koszt jest sumą po grupach */
  const kosztownik = (osoby, o) => {
    const nie = {}, raz = {}, jest = new Set(osoby); (o.reguly || []).forEach(r => { if (!jest.has(r.a) || !jest.has(r.b)) return; if (r.type === 'apart') nie[klucz(r.a, r.b)] = 1; else { (raz[r.a] = raz[r.a] || []).push(r.b); (raz[r.b] = raz[r.b] || []).push(r.a); } });
    const P = o.pary || {}, lv = o.poziomy, sr = lv ? osoby.reduce((a, x) => a + (lv[x] || 2), 0) / osoby.length : 0, pl = o.plec, F = pl ? osoby.filter(x => pl[x] === 'f').length / osoby.length : 0, jestNie = Object.keys(nie).length, jestP = Object.keys(P).length, jestR = Object.keys(raz).length;
    return m => { let k = 0; const n = m.length; if (jestNie || jestP) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const q = klucz(m[i], m[j]); if (nie[q]) k += 1e4; const p = P[q]; if (p) k += 10 * p * p; } if (jestR) for (const a of m) if (raz[a]) for (const b of raz[a]) if (!m.includes(b)) k += 5e3; if (lv) { let s = 0, x3 = 0; for (const a of m) { s += lv[a] || 2; if (lv[a] === 3) x3++; } k += 60 * (s / n - sr) ** 2 * n + (x3 ? 0 : 3); } if (pl) { let f = 0; for (const a of m) if (pl[a] === 'f') f++; k += 12 * (f - F * n) ** 2; } return k; };
  };
  G.podziel = (osoby, o) => {
    const r = los(o.ziarno || 1), blok = o.blok || {}, roz = o.rozmiary, koszt = kosztownik(osoby, o); let naj = null, najK = Infinity;
    for (let pr = 0; pr < (o.proby || 4) && najK > 0; pr++) {
      const gr = roz.map(() => []), stale = new Set(); osoby.forEach(x => { const i = blok[x]; if (i != null && gr[i] && gr[i].length < roz[i]) { gr[i].push(x); stale.add(x); } });
      const res = mieszaj(osoby.filter(x => !stale.has(x)), r); gr.forEach((q, i) => { while (q.length < roz[i]) q.push(res.pop()); });
      const K = gr.map(koszt); let sum = K.reduce((a, b) => a + b, 0), lok = sum, lokG = gr.map(q => q.slice()); const N = o.kroki || 7000;
      if (gr.length > 1) for (let i = 0; i < N && lok > 0; i++) { const te = 40 * (1 - i / N) ** 2 + .05, a = Math.floor(r() * gr.length), b = (a + 1 + Math.floor(r() * (gr.length - 1))) % gr.length, x = Math.floor(r() * gr[a].length), y = Math.floor(r() * gr[b].length), A = gr[a][x], B = gr[b][y]; if (stale.has(A) || stale.has(B)) continue; gr[a][x] = B; gr[b][y] = A; const ka = koszt(gr[a]), kb = koszt(gr[b]), d = ka + kb - K[a] - K[b]; if (d <= 0 || r() < Math.exp(-d / te)) { K[a] = ka; K[b] = kb; sum += d; if (sum < lok - 1e-9) { lok = sum; lokG = gr.map(q => q.slice()); } } else { gr[a][x] = A; gr[b][y] = B; } }
      if (lok < najK - 1e-9) { najK = lok; naj = lokG; }
    }
    return naj || roz.map(() => []);
  };
  /* po zmianie obecności: osoby bez grupy do najmniejszych, a potem przenoszenie, aż różnica zniknie */
  G.wyrownaj = (grupy, bez, osoby, o) => {
    const koszt = kosztownik(osoby, o), gr = grupy.map(q => q.slice()), st = new Set(Object.keys(o.blok || {})); if (!gr.length) return gr; const min = () => Math.min(...gr.map(q => q.length));
    bez.forEach(x => { const m = min(); let n = -1, nk = Infinity; gr.forEach((q, i) => { const k = koszt([...q, x]) - (q.length ? koszt(q) : 0) + 500 * (q.length - m); if (k < nk) { nk = k; n = i; } }); gr[n].push(x); });
    for (let z = 0; z < 60; z++) { const mi = min(), ma = Math.max(...gr.map(q => q.length)); if (ma - mi < 2) break; let naj = null, nk = Infinity; gr.forEach((q, i) => { if (q.length !== ma) return; q.forEach(x => { if (st.has(x)) return; gr.forEach((w, j) => { if (w.length !== mi) return; const k = koszt(q.filter(v => v !== x)) + koszt([...w, x]) - koszt(q) - (w.length ? koszt(w) : 0); if (k < nk) { nk = k; naj = [i, j, x]; } }); }); }); if (!naj) break; gr[naj[0]] = gr[naj[0]].filter(v => v !== naj[2]); gr[naj[1]].push(naj[2]); }
    return gr;
  };
  /* role: pierwszeństwo ma osoba, która rolę pełniła najrzadziej, a potem najdawniej. hist od najstarszego. Zwraca {osoba: rola} */
  G.role = (grupa, role, hist, ziarno) => {
    const r = los(ziarno || 1), ile = {}, kiedy = {}, raz = {}; hist.forEach((h, i) => h.groups.forEach(q => Object.entries(q.roles || {}).forEach(([m, x]) => { const k = m + '\n' + x; ile[k] = (ile[k] || 0) + 1; kiedy[k] = i + 1; raz[m] = (raz[m] || 0) + 1; })));
    const c = (m, x) => { const k = m + '\n' + x; return 100 * (ile[k] || 0) ** 2 + (kiedy[k] ? 20 * kiedy[k] / hist.length : 0) + 3 * (raz[m] || 0); }, R = role.slice(0, grupa.length); let naj = null, nk = Infinity;
    /* zamiany od losowego startu; grupy są małe, więc to wystarcza */
    for (let p = 0; p < 12; p++) { const m = mieszaj(grupa, r); for (let z = 1; z;) { z = 0; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < m.length; j++) { const te = c(m[i], R[i]) + (R[j] ? c(m[j], R[j]) : 0), no = c(m[j], R[i]) + (R[j] ? c(m[i], R[j]) : 0); if (no < te - 1e-9) { [m[i], m[j]] = [m[j], m[i]]; z = 1; } } } const k = R.reduce((a, x, i) => a + c(m[i], x), 0); if (k < nk - 1e-9) { nk = k; naj = m; } }
    const w = {}; R.forEach((x, i) => { w[naj[i]] = x; }); return w;
  };
  /* stacje: w rundzie n grupa i pracuje przy stacji (i + n) mod liczba stacji */
  G.stacja = (i, runda, ile) => (i + runda) % ile;
  G.TEMATY = {
    zwierzeta: ['Zwierzęta|Animals', 'Wydry|Otters,Lisy|Foxes,Sowy|Owls,Delfiny|Dolphins,Jeże|Hedgehogs,Żółwie|Turtles,Pandy|Pandas,Rysie|Lynxes,Bobry|Beavers,Czaple|Herons,Foki|Seals,Pszczoły|Bees,Żubry|Bison,Sokoły|Falcons,Wiewiórki|Squirrels,Kapibary|Capybaras'],
    planety: ['Planety|Planets', 'Merkury|Mercury,Wenus|Venus,Ziemia|Earth,Mars|Mars,Jowisz|Jupiter,Saturn|Saturn,Uran|Uranus,Neptun|Neptune,Pluton|Pluto,Ceres|Ceres,Eris|Eris,Haumea|Haumea'],
    pierwiastki: ['Pierwiastki|Elements', 'Wodór|Hydrogen,Hel|Helium,Lit|Lithium,Węgiel|Carbon,Azot|Nitrogen,Tlen|Oxygen,Neon|Neon,Sód|Sodium,Magnez|Magnesium,Krzem|Silicon,Siarka|Sulfur,Wapń|Calcium,Żelazo|Iron,Miedź|Copper,Srebro|Silver,Złoto|Gold'],
    kolory: ['Kolory|Colours', 'Czerwoni|Red,Niebiescy|Blue,Zieloni|Green,Żółci|Yellow,Fioletowi|Purple,Pomarańczowi|Orange,Różowi|Pink,Turkusowi|Teal,Brązowi|Brown,Szarzy|Grey,Granatowi|Navy,Złoci|Gold'],
    numery: ['Numery|Numbers', '']
  };
  G.nazwy = (n, temat, wlasne, jez, r) => { let l = temat === 'wlasne' ? wlasne.slice() : (G.TEMATY[temat] || G.TEMATY.numery)[1].split(',').filter(Boolean).map(x => x.split('|')[jez === 'en' ? 1 : 0]); if (temat !== 'wlasne' && temat !== 'kolory' && r) l = mieszaj(l, r); return Array.from({ length: n }, (_, i) => l[i] || (jez === 'en' ? 'Group ' : 'Grupa ') + (i + 1)); };
  if (typeof module !== 'undefined' && module.exports) module.exports = G; else g.GR = G;
})(typeof window !== 'undefined' ? window : globalThis);
