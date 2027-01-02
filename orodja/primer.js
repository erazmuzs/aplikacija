// Izmišljeni vnosi za predogled in slike. Nikoli ne vsebuje pravih podatkov.
try { if (!localStorage.getItem('kalorije-v1')) {
  const D = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; }, key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, it = (name, g, kcal, prot) => ({name, g, kcal, prot});
  const M = [['Ovseni kosmiči z banano', 620, 24, 2, []], ['Menza: piščanec z rižem', 780, 46, 0, []], ['Tunin sendvič', 540, 34, 10, [it('Toast', 100, 270, 8), it('Tuna v olju, odcejena', 80, 198, 29), it('Majoneza', 16, 680, 1)]], ['Testenine bolognese', 850, 42, 30, [it('Testenine, suhe', 150, 357, 12.5), it('Goveje meso, mleto 20 % maščobe, surovo', 120, 254, 17)]], ['Skyr z granolo', 410, 28, 2, [it('Skyr', 200, 63, 11), it('Granola', 60, 470, 10)]], ['Šejk z arašidovim maslom', 690, 38, 2, []]].map(([name, kcal, prot, min, items], i) => ({id: 'm' + i, name, kcal, prot, min, items, fav: true}));
  const entries = []; const add = (n, m, h) => { const d = D(n); d.setHours(h, 20, 0, 0); entries.push({id: `e${n}-${h}`, name: M[m].name, kcal: M[m].kcal, prot: M[m].prot, day: key(d), at: +d}); };
  for (let n = 40; n > 0; n--) { add(n, 0, 8); add(n, n % 3 ? 1 : 3, 13); add(n, 5, 16); if (n % 9 !== 3) add(n, n % 2 ? 3 : 1, 19); }
  add(0, 0, 8); add(0, 1, 12);
  localStorage.setItem('kalorije-v1', JSON.stringify({version: 2, goal: 2800, goalP: 130, goalSet: true, entries, meals: M, weights: [35, 28, 21, 14, 7, 0].map((n, i) => ({day: key(D(n)), kg: 70.2 + i * .25})), sets: [{id: 's', name: 'Dan na faksu', ids: ['m0', 'm1', 'm5']}], home: ['Skyr', 'Granola', 'Toast'], backupAt: key(D(5))}));
} } catch {}
