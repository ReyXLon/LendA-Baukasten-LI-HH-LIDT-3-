// Liest aus den Hamburger Fachbildungsplänen die Aufstellung der KMK-Kompetenzen, die dem jeweiligen Fach zugeordnet sind.
// Die Pläne führen sie als Liste „1. Suchen, Verarbeiten und Aufbewahren … 6.x.y“ (PDF-Seite wird mitgespeichert).
// Aufruf: node scripts/quality/extract-kmk-zuordnung.mjs  → src/data/quality/kmk-zuordnung.json
import { readFileSync, writeFileSync } from 'node:fs';
const idx = JSON.parse(readFileSync('src/data/quality/curriculum-index.json', 'utf8')).documents;
const STEM = { 'gym-sek1': { informatik: 'informatik', englisch: 'englisch-gym-seki-2022', deutsch: 'deutsch-gym-seki-2022', mathematik: 'mathematik-gym-seki-2022', physik: 'physik', philosophie: 'philosophie', 'pgw-aub': 'politik-gesellschaft-wirtschaft', religion: 'religion-gym-seki-2022', kunst: 'bildende-kunst', musik: 'musik', geschichte: 'geschichte', geographie: 'geographie', biologie: 'biologie', chemie: 'chemie' },
  'gym-sek2': { informatik: 'informatik', englisch: 'fsp-englisch', deutsch: 'deutsch', mathematik: 'mathematik', physik: 'physik', philosophie: 'philosophie', 'pgw-aub': 'p-g-w', religion: 'religion', kunst: 'bildendekunst', musik: 'musik', geschichte: 'geschichte', geographie: 'geographie', biologie: 'biologie', chemie: 'chemie', seminar: 'seminar' } };
const out = {};
for (const d of idx) {
  const pages = readFileSync(`quellen-lokal/bp/${d.level === 'gym-sek1' ? 'gym-' : 'so-'}${STEM[d.level][d.subjectId]}.txt`, 'utf8').split('\f');
  const codes = {}; let first = null;
  // Listenseiten: ab der ersten Seite (nach dem Inhaltsverzeichnis) mit der Überschrift „Suchen, Verarbeiten und Aufbewahren“ gefolgt von Code-Zeilen
  for (let i = 3; i < pages.length; i++) {
    const t = pages[i];
    const hasHead = /\b1\.\s*Suchen, Verarbeiten und Aufbewahren/.test(t) && /\b1\.1\.\s*Suchen und Filtern/.test(t);
    const inList = first !== null && i + 1 <= first.last + 3;
    if (!hasHead && !inList) continue;
    const found = [...t.matchAll(/(?:^|\s)([1-6]\.[1-5]\.[1-5])\.?\s+[A-ZÄÖÜa-zäöü]/gm)].map((m) => m[1]);
    if (hasHead) { first = first ?? { page: i + 1, last: i + 1 }; }
    if (!found.length) { if (!hasHead) break; continue; }
    if (first) first.last = i + 1;
    for (const c of found) codes[c] ??= i + 1;
  }
  out[d.id] = { listPage: first?.page ?? null, codes };
}
writeFileSync('src/data/quality/kmk-zuordnung.json', JSON.stringify({ schemaVersion: 1, generatedBy: 'scripts/quality/extract-kmk-zuordnung.mjs', note: 'Dem Fach im Bildungsplan zugeordnete KMK-Teilkompetenzen mit PDF-Seite des Eintrags. Beruht auf der Textextraktion der Listen in den Plänen, Stichprobenprüfung durch Auszählung.', docs: out }, null, 1) + '\n', 'utf8');
for (const [k, v] of Object.entries(out)) console.log(k.padEnd(28), 'Seite', v.listPage, 'Codes', Object.keys(v.codes).length);
