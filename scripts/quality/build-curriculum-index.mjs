// Baut den curricularen Referenzindex (Dokumente der Hamburger Bildungspläne) aus lokal abgelegten Originaldateien.
// Quellen (öffentlich): hamburg.de, Bildungspläne Gymnasium Sek I und Studienstufe. PDFs liegen nur lokal in quellen-lokal/bp (git-ignoriert).
// Aufruf: node scripts/quality/build-curriculum-index.mjs   → src/data/quality/curriculum-index.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const D = 'quellen-lokal/bp/';
const BASE = 'https://www.hamburg.de/politik-und-verwaltung/behoerden/bsfb/veroeffentlichungen/bildungsplaene/';
const LEVELS = {
  'gym-sek1': { prefix: 'gym-', html: 'gym.html', page: 'gym-seki-122942', label: 'Gymnasium Sekundarstufe I', scope: 'Hamburg, Gymnasium, Sekundarstufe I (Jahrgangsstufen 5 bis 10)' },
  'gym-sek2': { prefix: 'so-', html: 'sek2.html', page: 'start-sek2-2022-123118', label: 'Gymnasiale Oberstufe (Studienstufe)', scope: 'Hamburg, gymnasiale Oberstufe (Studienstufe)' },
};
// subjectId der App → Dateistamm je Ebene
const MAP = {
  'gym-sek1': { informatik: 'informatik', englisch: 'englisch-gym-seki-2022', deutsch: 'deutsch-gym-seki-2022', mathematik: 'mathematik-gym-seki-2022', physik: 'physik', philosophie: 'philosophie', 'pgw-aub': 'politik-gesellschaft-wirtschaft', religion: 'religion-gym-seki-2022', kunst: 'bildende-kunst', musik: 'musik', geschichte: 'geschichte', geographie: 'geographie', biologie: 'biologie', chemie: 'chemie' },
  'gym-sek2': { informatik: 'informatik', englisch: 'fsp-englisch', deutsch: 'deutsch', mathematik: 'mathematik', physik: 'physik', philosophie: 'philosophie', 'pgw-aub': 'p-g-w', religion: 'religion', kunst: 'bildendekunst', musik: 'musik', geschichte: 'geschichte', geographie: 'geographie', biologie: 'biologie', chemie: 'chemie', seminar: 'seminar' },
};
const NAME = { informatik: 'Informatik', englisch: 'Englisch', deutsch: 'Deutsch', mathematik: 'Mathematik', physik: 'Physik', philosophie: 'Philosophie', 'pgw-aub': 'Politik/Gesellschaft/Wirtschaft (PGW)', religion: 'Religion', kunst: 'Bildende Kunst', musik: 'Musik', geschichte: 'Geschichte', geographie: 'Geographie', biologie: 'Biologie', chemie: 'Chemie', seminar: 'Seminar' };
const clean = (s) => s.replace(/\s+/g, ' ').replace(/(\w)- (\w)/g, '$1$2').trim();
const docs = [];
for (const [lv, cfg] of Object.entries(LEVELS)) {
  const html = readFileSync(D + cfg.html, 'utf8');
  for (const [subjectId, stem] of Object.entries(MAP[lv])) {
    const f = `${D}${cfg.prefix}${stem}.txt`;
    if (!existsSync(f)) continue;
    const pages = readFileSync(f, 'utf8').split('\f');
    const m = html.match(new RegExp(`//dokumente\\.hamburg\\.de/resource/blob/\\d+/[a-f0-9]+/${stem.replace(/[-]/g, '[-]')}-?[a-z0-9-]*data\\.pdf`));
    const pdf = m ? 'https:' + m[0] : null;
    const stand = (pages.slice(0, 3).join(' ').match(/Hamburg\s+(20\d\d)/) || [])[1] || null;
    // Leitperspektive D: erste Textseite (nach Inhaltsverzeichnis) mit der Überschrift
    let d = null;
    for (let i = 3; i < pages.length; i++) {
      const j = pages[i].search(/Leben und Lernen in einer digital[\s-]*gepr[äa]gten Welt\s*\(D\)/);
      if (j >= 0) { d = { page: i + 1, excerpt: clean(pages[i].slice(j).replace(/^[^\n]*\n/, '')).slice(0, 320) }; break; }
    }
    const toc = pages.slice(0, 4).join('\n');
    const pg = (re) => { const x = toc.match(re); return x ? +x[1] : null; };
    docs.push({
      id: `bp-${lv}-${subjectId}`, subjectId, level: lv, title: `Bildungsplan ${cfg.label}, ${NAME[subjectId]}`,
      publisher: 'Freie und Hansestadt Hamburg, Behörde für Schule und Berufsbildung', stand: stand ? `Hamburg ${stand}` : 'nicht ermittelt', scope: cfg.scope,
      url: BASE + cfg.page, pdfUrl: pdf, pageCount: pages.length - 1, retrieved: '2026-12-15',
      leitperspektiveD: d,
      sections: { fachlicheKompetenzen: pg(/Fachliche Kompetenzen\s*[….\s]*?(\d+)\s*\n/), inhalte: pg(/\n\s*(?:\d\.\d )?Inhalte[^\n]*?(\d+)\s*\n/) },
    });
  }
}
const extra = {
  'hh-schreiben-2024': { title: 'Schreiben „Leistungsnachweise mit digitalen Anteilen“ an die Schulleitungen der Stadtteilschulen und Gymnasien', publisher: 'Freie und Hansestadt Hamburg, Behörde für Schule und Berufsbildung, Amt für Bildung', stand: 'Hamburg, August 2024', scope: 'Hamburg, Stadtteilschulen und Gymnasien', url: 'https://www.hamburg.de/resource/blob/1057048/5e25be9cb46b600af54e5e2d17f5217b/leistungsnachweise-mit-digitalen-anteilen-data.pdf', kind: 'verbindliche Vorgabe (behördliches Schreiben, zitiert Teil C Nr. 3 a)' },
  'hh-ki-leitlinien': { title: 'Leitlinien für den Einsatz von KI-Systemen (Kompetenzstelle KI, Landesinstitut für Lehrerbildung und Schulentwicklung)', publisher: 'Landesinstitut für Lehrerbildung und Schulentwicklung Hamburg, mit Behörde für Schule und Berufsbildung', stand: 'Stand April 2024 (laut li.hamburg.de/ki)', scope: 'Hamburger Schulen', url: 'https://ki-portal.li-hamburg.de/#/', kind: 'Leitlinie mit Empfehlungen; Abschnitt „Rechtliche Aspekte“ gibt Rechtslage wieder, ist selbst keine Rechtsvorschrift' },
};
writeFileSync('src/data/quality/curriculum-index.json', JSON.stringify({ schemaVersion: 1, generatedBy: 'scripts/quality/build-curriculum-index.mjs', documents: docs, otherDocuments: extra }, null, 1) + '\n', 'utf8');
console.log(docs.length, 'Dokumente;', docs.filter((x) => !x.leitperspektiveD).length, 'ohne Leitperspektive D;', docs.filter((x) => !x.pdfUrl).length, 'ohne PDF-URL');
