// Inhaltsparität v0.4-HTML -> JSON: jeder Textbaustein der Inhaltsseiten muss im Datenbestand vorkommen.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'archive', 'v0.4');
const DIR = join(ROOT, 'src', 'data', 'competencies');
const norm = (s) => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
// Konstante Beschriftungen/Lesehilfen der Seitenvorlage (kein Inhalt, wandern in die UI-Texte)
const UI = 'h4, h5, dt, .lab, .lbl, .ptag, .psh, .astit, .asbody, .hint, .sub, .kelchip, .vct, .num, .afbchip, .tmchip, .tmtit, .spiralblock, .ampc, .kpd b, .leit2 span, .fw b, .tmrow p b, .tkhead .ico';
let missing = 0, checked = 0, htmlCards = 0, htmlSections = 0;

for (const f of readdirSync(SRC).filter((x) => x.endsWith('_v_0.4.html')).sort()) {
  const key = f.match(/_F(\d)_/)[1];
  const blob = norm(readFileSync(join(DIR, `F${key}.json`), 'utf8').replace(/\\"/g, '"'));
  const root = parse(readFileSync(join(SRC, f), 'utf8'));
  htmlSections += root.querySelectorAll('section.tk').length;
  htmlCards += root.querySelectorAll('.cardsec .card').length;
  // Alle Blatt-Textknoten innerhalb der Kompetenzseiten
  for (const sec of root.querySelectorAll('section.tk')) {
    const walk = (n) => {
      for (const c of n.childNodes) {
        if (c.nodeType === 1 && c.matches(UI)) continue;
        if (c.nodeType === 3) {
          const t = norm(c.text).replace(/^KEL konkret · LendA Klausurersatzleistung · /, '').replace(/:$/, '').replace(/^„(.*)“$/, '$1');
          if (t.length < 3) continue;
          checked++;
          if (!blob.includes(t)) { missing++; if (missing <= 25) console.log(`FEHLT in F${key}: „${t.slice(0, 90)}“`); }
        } else walk(c);
      }
    };
    walk(sec);
  }
}
console.log(`HTML: ${htmlSections} Seiten (Soll 195), ${htmlCards} Karten (Soll 1950)`);
console.log(`Textknoten geprüft: ${checked}, nicht gefunden: ${missing}`);
if (htmlSections !== 195 || htmlCards !== 1950 || missing) process.exit(1);
console.log('Parität bestanden.');
