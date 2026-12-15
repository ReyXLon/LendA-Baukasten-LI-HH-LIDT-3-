// Strukturprüfung der migrierten Daten (fehlende, doppelte, beschädigte Datensätze)
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIR = join(ROOT, 'src', 'data', 'competencies');
const EXPECTED = { F1: 9, F2: 13, F3: 9, F4: 11, F5: 15, F6: 8 };
const errors = [];
const warn = [];
const noPD = [];
const ids = new Set();
const add = (id, where) => { if (ids.has(id)) errors.push(`doppelte ID ${id} (${where})`); ids.add(id); };
let comps = 0, cards = 0;

const areas = readdirSync(DIR).filter((f) => /^F\d\.json$/.test(f)).sort();
if (!areas.length) errors.push('keine Bereichsdateien gefunden – zuerst npm run migrate');
for (const f of areas) {
  const a = JSON.parse(readFileSync(join(DIR, f), 'utf8'));
  if (EXPECTED[a.id] !== a.competencies.length) errors.push(`${a.id}: ${a.competencies.length} statt ${EXPECTED[a.id]} Unterkompetenzen`);
  for (const g of a.groups) if (!g.competencyIds.length) errors.push(`${a.id}: Gruppe ${g.id} ohne Unterkompetenzen`);
  for (const c of a.competencies) {
    comps++;
    add(c.id, 'Kompetenz');
    for (const k of ['title', 'kmkWording', 'statement']) if (!c[k]) errors.push(`${c.id}: ${k} leer`);
    const w = c.withoutAI, m = c.withAI, p = c.assessment;
    for (const [lab, page] of [['ohneKI', w], ['mitKI', m]]) {
      if (page.examples.length !== 15) errors.push(`${c.id}: ${lab} ${page.examples.length} statt 15 Karten`);
      if (!page.explanation || !page.example) errors.push(`${c.id}: ${lab} Erklärung/Beispiel fehlt`);
      if (!page.indicators.length) errors.push(`${c.id}: ${lab} ohne Indikatoren`);
      for (const e of page.examples) {
        cards++;
        add(e.id, 'Karte');
        if (!e.subject || !e.topic || !e.action || !e.gradeOriginal) errors.push(`${e.id}: Karte unvollständig`);
        if (!e.gradeBands.length) warn.push(`${e.id}: Jahrgang „${e.gradeOriginal}“ nicht normalisierbar`);
      }
    }
    if (!w.concepts.length || !w.pitfalls.length || !w.can.length) errors.push(`${c.id}: Begriffe/Stolpersteine/Können fehlen`);
    if (!m.ampel) errors.push(`${c.id}: Ampel (mit KI) fehlt`);
    if (!p.crossSubject || !p.visible.result) errors.push(`${c.id}: Prüfseite Kopf fehlt`);
    if (p.components.length !== 3) errors.push(`${c.id}: ${p.components.length} statt 3 AFB-Bausteine`);
    if (p.preparation.length !== 3) errors.push(`${c.id}: ${p.preparation.length} statt 3 Vorbereitungen`);
    if (p.variants.length !== 3) errors.push(`${c.id}: ${p.variants.length} statt 3 Varianten`);
    if (!p.formatChoice) errors.push(`${c.id}: Formatwahl fehlt`);
    if (!p.kel || p.kel.products.length !== 3 || p.kel.aiRules.length !== 5) errors.push(`${c.id}: KEL unvollständig`);
    if (!p.kel?.processDocuments) noPD.push(c.id);
    if (!p.trainingQuestion) errors.push(`${c.id}: Leitfrage fehlt`);
    for (const x of [...p.components, ...p.preparation, ...p.variants, p.kel].filter(Boolean)) add(x.id, 'LendA-Baustein');
  }
}
console.log(`${comps} Unterkompetenzen, ${cards} Fachbeispielkarten, ${ids.size} eindeutige IDs`);
if (comps !== 65) errors.push(`erwartet 65 Unterkompetenzen, gefunden ${comps}`);
if (cards !== 1950) errors.push(`erwartet 1950 Karten, gefunden ${cards}`);
if (noPD.length) console.log(`Quellabweichung v0.4: ${noPD.length} KEL-Boxen ohne Zeile „Prozessdokumente“ (im HTML nicht vorhanden, nicht ergänzt)`);
if (warn.length) console.log(`Hinweise (${warn.length}):\n` + warn.slice(0, 10).join('\n'));
if (errors.length) { console.error(`FEHLER (${errors.length}):\n` + errors.slice(0, 40).join('\n')); process.exit(1); }
console.log('Validierung bestanden.');
