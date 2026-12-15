// Erzeugt Arbeitsblätter für die Überarbeitung priorisierter Fachbeispiele (lokal, nicht im Repository).
// Aufruf: node scripts/quality/example-batch.mjs <von> <bis>   (Rangplätze der Prioritätsliste, 1-basiert)  → .v06-tmp/batch-<von>-<bis>.md
// Je Karte: Original, Kompetenzbezug, ähnlichste Karte eines anderen Fachs, Kandidatenstellen aus dem Bildungsplan (Seite, Auszug).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const [from, to] = [+process.argv[2] || 1, +process.argv[3] || 30];
const comps = [1, 2, 3, 4, 5, 6].flatMap((i) => JSON.parse(readFileSync(`src/data/competencies/F${i}.json`, 'utf8')).competencies);
const idx = JSON.parse(readFileSync('src/data/quality/curriculum-index.json', 'utf8')).documents;
const csv = readFileSync('docs/qualitaet/vorpruefung-beispiele.csv', 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split(';'));
const list = csv.filter((r) => +r[9] >= 60).sort((a, b) => +b[9] - +a[9] || a[0].localeCompare(b[0]));
const STOP = new Set('und oder der die das den dem des ein eine einen einem einer eines mit von zu zur zum im in auf für aus an bei als auch nicht sind ist wird werden sich ihre ihr ihrer ihren durch dass wie nach über unter vor lernende ergebnis indem sie es'.split(' '));
const tok = (s) => (s.toLowerCase().match(/[a-zäöüß]{4,}/g) || []).filter((w) => !STOP.has(w));
const cache = {};
const pagesOf = (doc) => (cache[doc.id] ||= readFileSync(`quellen-lokal/bp/${doc.level === 'gym-sek1' ? 'gym-' : 'so-'}${doc._stem}.txt`, 'utf8').split('\f'));
const STEM = { 'gym-sek1': { informatik: 'informatik', englisch: 'englisch-gym-seki-2022', deutsch: 'deutsch-gym-seki-2022', mathematik: 'mathematik-gym-seki-2022', physik: 'physik', philosophie: 'philosophie', 'pgw-aub': 'politik-gesellschaft-wirtschaft', religion: 'religion-gym-seki-2022', kunst: 'bildende-kunst', musik: 'musik', geschichte: 'geschichte', geographie: 'geographie', biologie: 'biologie', chemie: 'chemie' },
  'gym-sek2': { informatik: 'informatik', englisch: 'fsp-englisch', deutsch: 'deutsch', mathematik: 'mathematik', physik: 'physik', philosophie: 'philosophie', 'pgw-aub': 'p-g-w', religion: 'religion', kunst: 'bildendekunst', musik: 'musik', geschichte: 'geschichte', geographie: 'geographie', biologie: 'biologie', chemie: 'chemie', seminar: 'seminar' } };
const clean = (s) => s.replace(/\s+/g, ' ').replace(/(\w)- (\w)/g, '$1$2').trim();
mkdirSync('.v06-tmp', { recursive: true });
let out = `# Batch ${from}-${to}\n\n`;
for (const row of list.slice(from - 1, to)) {
  const [id, cid, mode] = row; const c = comps.find((x) => x.id === cid);
  const ex = (mode === 'ohneki' ? c.withoutAI : c.withAI).examples.find((e) => e.id === id);
  const sek2 = /^S/.test(ex.gradeOriginal);
  const doc = idx.find((d) => d.subjectId === ex.subjectId && d.level === (sek2 ? 'gym-sek2' : 'gym-sek1')) || idx.find((d) => d.subjectId === ex.subjectId);
  const sim = (mode === 'ohneki' ? c.withoutAI : c.withAI).examples.find((e) => e.subject === row[6]);
  out += `## ${row[9]} | ${id} | ${ex.subject} | ${ex.gradeOriginal} | ${mode} | ähnlichstes Fach ${row[6]} (${row[5]})\n`;
  out += `Kompetenz ${cid} ${c.title}. Indikatoren: ${(mode === 'ohneki' ? c.withoutAI : c.withAI).indicators.join(' / ')}\n`;
  out += `ORIG topic: ${ex.topic}\nORIG action: ${ex.action}\n`;
  if (sim) out += `ÄHNLICH ${sim.subject}: ${sim.topic}. ${sim.action}\n`;
  if (doc) {
    doc._stem = STEM[doc.level][doc.subjectId]; const pages = pagesOf(doc);
    const from_ = doc.sections.fachlicheKompetenzen || 8, to_ = (doc.sections.inhalte || pages.length) + 6;
    const q = new Set(tok(`${ex.topic} ${ex.action}`)); const cands = [];
    for (let p = from_; p <= Math.min(to_, pages.length); p++) {
      const L = pages[p - 1].split('\n').map((x) => x.trim()).filter(Boolean);
      for (let i = 0; i < L.length; i++) { const w = clean(L.slice(i, i + 2).join(' ')); const s = tok(w).filter((t) => q.has(t)).length; if (s >= 2) cands.push({ s, p, w: w.slice(0, 190) }); }
    }
    cands.sort((a, b) => b.s - a.s); const seen = new Set();
    out += `BP ${doc.id} (${doc.stand}) D-Leitperspektive S.${doc.leitperspektiveD?.page ?? '-'}\n`;
    for (const x of cands) { if (seen.has(x.p) || seen.size >= 3) continue; seen.add(x.p); out += `  BP S.${x.p}: ${x.w}\n`; }
  }
  out += '\n';
}
writeFileSync(`.v06-tmp/batch-${from}-${to}.md`, out, 'utf8');
console.log('geschrieben', list.length, 'priorisiert gesamt;', out.length, 'Zeichen');
