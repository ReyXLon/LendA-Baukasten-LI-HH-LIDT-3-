// Löst die Referenzeinträge aus scripts/quality/authoring/semantic-links.src.json gegen die Plan-Texte auf.
// Jeder Wortlaut muss wörtlich (Whitespace und Silbentrennung normalisiert) im Plantext vorkommen, sonst Abbruch. Die Seite wird aus dem Text bestimmt (PDF-Seite).
// Quelltexte: quellen-lokal/bp/raw/<doc>.txt (pdftotext ohne -layout), lokal und nicht im Repository.
import { readFileSync, writeFileSync } from 'node:fs';
const src = JSON.parse(readFileSync('scripts/quality/authoring/semantic-links.src.json', 'utf8'));
const ex = JSON.parse(readFileSync(process.env.EXAMPLES, 'utf8')); // [{id,c,s,g}]
const norm = (s) => s.replace(/[„“”"‚‘’']/g, '').replace(/-\s*\n\s*/g, '').replace(/\s+/g, ' ').trim();
const txtName = { 'bp-gym-sek1-englisch': 'gym-englisch-gym-seki-2022', 'bp-gym-sek1-deutsch': 'gym-deutsch-gym-seki-2022', 'bp-gym-sek1-religion': 'gym-religion-gym-seki-2022', 'bp-gym-sek1-musik': 'gym-musik', 'bp-gym-sek1-pgw-aub': 'gym-politik-gesellschaft-wirtschaft', 'bp-gym-sek1-informatik': 'gym-informatik', 'bp-sts-berufl-orientierung': 'aub-berufl-orientierung' };
const pages = {};
const pagesOf = (doc) => (pages[doc] ??= readFileSync(`quellen-lokal/bp/raw/${txtName[doc]}.txt`, 'utf8').split('\f').map(norm));
const refs = {}; const errors = [];
for (const [id, r] of Object.entries(src.refs)) {
  const q = norm(r.quote);
  const hit = pagesOf(r.doc).findIndex((p) => p.includes(q));
  if (hit < 0) { errors.push(`${id}: Wortlaut nicht gefunden`); continue; }
  refs[id] = { ...r, quote: norm(r.quote), page: hit + 1 };
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const SEK1 = ['5/6', '7/8', '9/10'];
const byId = new Map(ex.map((e) => [e.id, e]));
const examples = {};
for (const L of src.links) {
  const grades = L.grades ?? SEK1;
  for (const c of L.competencies) for (const e of ex) {
    if (e.s !== L.subject || e.c !== c || !grades.includes(e.g)) continue;
    const mode = e.id.includes('-mitki-') ? 'mitki' : 'ohneki';
    if (L.only && !L.only.includes(mode)) continue;
    if (examples[e.id]) { console.error('Doppelte Zuordnung', e.id); process.exit(1); }
    for (const k of [...L.digital, ...L.fachlich, ...L.gegenstand]) if (!refs[k]) { console.error('Unbekannte Referenz', k); process.exit(1); }
    examples[e.id] = { digital: L.digital, fachlich: L.fachlich, gegenstand: L.gegenstand, confidence: L.confidence, rationale: L.rationale };
  }
}
const out = { schemaVersion: 1, generatedBy: 'scripts/quality/build-semantic-links.mjs', note: 'Semantisch begründete Zuordnungen mit wörtlich geprüfter Fundstelle (PDF-Seite). Redaktioneller Entwurf einer KI-gestützten Auswertung, menschliche Fachprüfung steht aus. Keine Freigabe.', documents: src.documents, refs, examples };
writeFileSync('src/data/quality/semantic-links.json', JSON.stringify(out, null, 1) + '\n', 'utf8');
console.log(Object.keys(refs).length, 'Referenzen,', Object.keys(examples).length, 'Beispiele zugeordnet');
