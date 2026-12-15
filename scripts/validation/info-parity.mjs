// Abgleich der Hintergrundinformationen (a–f, Mit-KI-Beschreibung) zwischen v0.4-HTML und JSON.
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'node-html-parser';

const dir = 'archive/v0.4';
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
let comps = 0, checks = 0; const problems = [];
const miss = (id, what, a, b) => problems.push(`${id}: ${what} | HTML: ${String(a).slice(0, 70)} | JSON: ${String(b).slice(0, 70)}`);

for (const file of readdirSync(dir).filter((f) => f.endsWith('.html')).sort()) {
  const root = parse(readFileSync(`${dir}/${file}`, 'utf8'));
  const area = JSON.parse(readFileSync(`src/data/competencies/F${file.match(/_F(\d)_/)[1]}.json`, 'utf8'));
  const byId = new Map(area.competencies.map((c) => [c.id, c]));
  const eq = (id, what, a, b) => { checks++; if (norm(a) !== norm(b)) miss(id, what, a, b); };
  for (const sec of root.querySelectorAll('section.tk.ohne')) {
    const id = norm(sec.querySelector('.tkno').text);
    const c = byId.get(id); if (!c) { miss(id, 'Kompetenz fehlt im JSON', '', ''); continue; }
    comps++;
    const lab = (el) => norm(el.text.replace(el.querySelector('.lab')?.text ?? '', ''));
    eq(id, 'KMK-Wortlaut', lab(sec.querySelector('.wortlaut')), c.kmkWording);
    eq(id, 'a · Satz', lab(sec.querySelector('.satz')).replace(/^„|“$/g, ''), c.statement);
    const cell = (h) => sec.querySelectorAll('.cell').find((x) => x.querySelector('h4')?.text.trim().startsWith(h));
    const w = c.withoutAI;
    const b = cell('b ·'); eq(id, 'b · Erklärung', b.querySelector('p:not(.ex)').text, w.explanation); eq(id, 'f · Beispiel', b.querySelector('p.ex').text, w.example);
    const cc = cell('c ·').querySelectorAll('li'); eq(id, 'c · Anzahl', cc.length, w.concepts.length);
    cc.forEach((li, i) => eq(id, `c · ${i}`, li.text, `${w.concepts[i]?.term}: ${w.concepts[i]?.text}`));
    const d = cell('d ·').querySelectorAll('li'); eq(id, 'd · Anzahl', d.length, w.indicators.length);
    d.forEach((li, i) => eq(id, `d · ${i}`, li.text, w.indicators[i] ?? ''));
    const e = cell('e ·').querySelectorAll('li'); eq(id, 'e · Anzahl', e.length, w.pitfalls.length);
    e.forEach((li, i) => eq(id, `e · ${i}`, li.text, `${w.pitfalls[i]?.term}: ${w.pitfalls[i]?.text}`));
  }
  for (const sec of root.querySelectorAll('section.tk.mitki')) {
    const id = norm(sec.querySelector('.tkno').text); const c = byId.get(id); if (!c) continue;
    const m = c.withAI;
    const cells = sec.querySelectorAll('.kigrid > .cell');
    eq(id, 'Mit KI · Erklärung', cells[0].querySelector('p:not(.ex)').text, m.explanation);
    eq(id, 'Mit KI · Beispiel', cells[0].querySelector('p.ex').text, m.example);
    const ind = cells[1].querySelectorAll('li'); eq(id, 'Mit KI · Indikatoren Anzahl', ind.length, m.indicators.length);
    ind.forEach((li, i) => eq(id, `Mit KI · Indikator ${i}`, li.text, m.indicators[i] ?? ''));
  }
}
console.log(`Hintergrundinfo: ${comps} Kompetenzen, ${checks} Einzelvergleiche, Abweichungen: ${problems.length}`);
if (problems.length) { problems.slice(0, 20).forEach((p) => console.log(' - ' + p)); process.exit(1); }
