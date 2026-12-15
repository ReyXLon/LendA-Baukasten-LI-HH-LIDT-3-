// Sucht je Bildungsplan (lokale Textextraktion, git-ignoriert) die Seiten, auf denen eine KMK-Teilkompetenz im Wortlaut des
// KMK-Rahmens (2016) genannt wird. Erfasst wird nur, was im Plantext gefunden wurde: Seite und wörtlicher Ausschnitt.
// Dokumente mit vollständiger Zuordnungsliste (kmk-zuordnung.json) bleiben unberührt.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const index = JSON.parse(readFileSync('src/data/quality/curriculum-index.json', 'utf8')).documents;
const kmk = JSON.parse(readFileSync('src/data/quality/kmk-zuordnung.json', 'utf8')).docs;
const STEM = {
  sek1: { informatik: 'informatik', englisch: 'englisch-gym-seki-2022', deutsch: 'deutsch-gym-seki-2022', mathematik: 'mathematik-gym-seki-2022', physik: 'physik', philosophie: 'philosophie', 'pgw-aub': 'politik-gesellschaft-wirtschaft', religion: 'religion-gym-seki-2022', kunst: 'bildende-kunst', musik: 'musik', geschichte: 'geschichte', geographie: 'geographie', biologie: 'biologie', chemie: 'chemie' },
  sek2: { informatik: 'informatik', englisch: 'fsp-englisch', deutsch: 'deutsch', mathematik: 'mathematik', physik: 'physik', philosophie: 'philosophie', 'pgw-aub': 'p-g-w', religion: 'religion', kunst: 'bildendekunst', musik: 'musik', geschichte: 'geschichte', geographie: 'geographie', biologie: 'biologie', chemie: 'chemie', seminar: 'seminar' },
};
// Muster nach dem Wortlaut der KMK-Teilkompetenz (Aufstellung im Physik-Plan, Sek I, PDF-Seiten 16–17)
const PAT = {
  '1.1.1': /such-?\s?interessen/i, '1.1.2': /suchstrategien/i, '1.1.3': /in verschiedenen digitalen umgebungen (zu )?such/i, '1.1.4': /relevante quellen/i,
  '1.2.1': /informationen und daten (analysieren|kritisch)/i, '1.2.2': /informationsquellen (analysieren|kritisch)/i,
  '1.3.2': /informationen und daten zusammenfassen/i,
  '2.1.1': /mithilfe verschiedener digitaler kommunikationsm/i, '2.1.2': /digitale kommunikationsmöglichkeiten zielgerichtet/i,
  '2.2.1': /dateien, informationen und links/i, '2.2.2': /referenzierungspraxis/i,
  '2.3.1': /werkzeuge für die zusammenarbeit bei der zusammenführung/i, '2.3.2': /werkzeuge bei der gemeinsamen erarbeitung von dokumenten/i,
  '3.1.2': /eine produktion planen/i, '3.3.1': /bedeutung von urheberrecht und geistigem eigentum/i, '3.3.2': /urheber- und nutzungsrechte/i,
  '4.1.1': /risiken und gefahren in digitalen umgebungen/i, '4.4.1': /umweltauswirkungen digitaler technologien/i,
  '5.1.2': /technische probleme identifizieren/i, '5.2.1': /vielzahl von digitalen werkzeugen/i, '5.4.1': /effektive digitale lernmöglichkeiten/i,
  '5.5.1': /funktionsweisen und grundlegende prinzipien der digitalen welt/i, '5.5.2': /algorithmische strukturen/i, '5.5.3': /algorithmische sequenz/i,
  '6.1.1': /gestaltungsmittel von digitalen medienangeboten/i, '6.1.2': /interessengeleitete setzung/i, '6.1.3': /wirkungen von medien in der digitalen welt/i,
  '6.2.1': /vielfalt der digitalen medienlandschaft/i,
};
const norm = (s) => s.replace(/-\s*\n\s*/g, '').replace(/\s+/g, ' ');
const out = { schemaVersion: 1, generatedBy: 'scripts/quality/extract-bp-fundstellen.mjs', note: 'Seite und wörtlicher Ausschnitt aus dem Bildungsplan, wo der Wortlaut der KMK-Teilkompetenz (2016) im Plantext gefunden wurde. Nichts ergänzt.', docs: {} };
let n = 0;
for (const d of index) {
  if (kmk[d.id]?.listPage) continue;
  const lvl = d.id.startsWith('bp-gym-sek1-') ? 'sek1' : 'sek2';
  const sid = d.id.replace(/^bp-gym-sek[12]-/, '');
  const stem = STEM[lvl][sid];
  const f = `quellen-lokal/bp/${lvl === 'sek1' ? 'gym-' : 'so-'}${stem}.txt`;
  if (!stem || !existsSync(f)) { console.warn('fehlt', d.id); continue; }
  const pages = readFileSync(f, 'utf8').split('\f').map(norm);
  const codes = {};
  for (const [c, re] of Object.entries(PAT)) {
    for (let i = 0; i < pages.length; i++) {
      const m = re.exec(pages[i]); if (!m) continue;
      let a = Math.max(0, m.index - 70), b = Math.min(pages[i].length, m.index + m[0].length + 90);
      if (a > 0) a = pages[i].indexOf(' ', a) + 1 || a; if (b < pages[i].length) { const k = pages[i].lastIndexOf(' ', b); if (k > m.index) b = k; }
      codes[c] = { page: i + 1, quote: pages[i].slice(a, b).trim() }; n++; break;
    }
  }
  out.docs[d.id] = codes;
}
writeFileSync('src/data/quality/bp-fundstellen.json', JSON.stringify(out, null, 1) + '\n');
console.log('Fundstellen:', n);
for (const [k, v] of Object.entries(out.docs)) console.log(k, Object.keys(v).length);
