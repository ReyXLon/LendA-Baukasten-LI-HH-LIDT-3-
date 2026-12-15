// Abgleich des KMK-Wortlauts der Hefte (Feld kmkWording) mit dem Text des KMK-Beschlusses vom 16.10.2026.
// Quelle (lokal, nicht im Repository): Pfad per Argument oder quellen-lokal/kmk-raster.txt (pdftotext -enc UTF-8 -layout).
// Aufruf: node scripts/quality/wortlaut-abgleich.mjs [quelle.txt] [--write]   (--write schreibt Herkunft in src/data/quality/overrides.json)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const srcPath = process.argv.find((a) => a.endsWith('.txt')) || 'quellen-lokal/kmk-raster.txt';
const raw = readFileSync(srcPath, 'utf8');
const norm = (s) => s.toLowerCase().replace(/[„“"‚‘’'»«,.;:]/g, '').replace(/[-‐‑–]\s*/g, '').replace(/\s+/g, '').replace(/ä/g, 'ae');
// Einträge der Form "1.2.2. Text" mit Folgezeilen; Seitenzahlen (einzelne Ziffern allein) und Abschnittsüberschriften beenden einen Eintrag.
const lines = raw.split('\n').map((l) => l.trim());
const entries = {}; let cur = null;
for (const l of lines) {
  const m = l.match(/^(\d\.\d\.\d)\.?\s+(.*)$/);
  if (m) { cur = m[1]; entries[cur] = m[2]; continue; }
  if (/^\d\.\d\.?\s/.test(l) || /^\d\.\s/.test(l) || /^\d{1,3}$/.test(l) || l === '') { if (l === '' || /^\d/.test(l)) cur = l === '' ? null : null; continue; }
  if (cur) entries[cur] += ' ' + l;
}
// Seitenzahl der Fundstelle (Seiten durch Formfeed getrennt)
const pages = raw.split('\f'); const pageOf = (id) => { const i = pages.findIndex((p) => new RegExp(`^\\s*${id.replace(/\./g, '\\.')}\\.?\\s`, 'm').test(p)); return i < 0 ? null : i + 1; };
const comps = [1, 2, 3, 4, 5, 6].flatMap((i) => JSON.parse(readFileSync(`src/data/competencies/F${i}.json`, 'utf8')).competencies);
const res = comps.map((c) => {
  const e = entries[c.id]; const a = norm(c.kmkWording), b = e ? norm(e) : '';
  const exact = !!e && a === b;
  const contains = !!e && !exact && (b.includes(a) || a.includes(b));
  return { id: c.id, status: !e ? 'kein Eintrag in Quelle' : exact ? 'identisch' : contains ? 'Teilmenge/Obermenge' : 'abweichend', heft: c.kmkWording, quelle: e || '', page: e ? pageOf(c.id) : null };
});
const cnt = res.reduce((m, r) => (m[r.status] = (m[r.status] || 0) + 1, m), {});
console.log(JSON.stringify(cnt), '| Einträge in Quelle:', Object.keys(entries).length);
const doc = 'KMK-Kompetenzrahmen „Bildung in der digitalen Welt“, Aktualisierung im Kontext Künstlicher Intelligenz (2026), Beschluss der Bildungsministerkonferenz vom 16.10.2026 (lokale Datei „NEU_KMK Kompetenzen in der digitalen Welt_inklusive_KI-Kompetenzrahmen_Raster.pdf“)';
mkdirSync('docs/qualitaet', { recursive: true });
const md = `# Wortlaut-Abgleich Heft und KMK-Beschluss (AP1)

Erzeugt mit \`node scripts/quality/wortlaut-abgleich.mjs\`. Verglichen wird das Feld „KMK-Wortlaut“ je Kompetenz mit dem Text des Beschlusses vom 16.10.2026 (Quelle: ${doc}). Der Vergleich ignoriert Groß- und Kleinschreibung, Interpunktion, Silbentrennung am Zeilenende und Leerraum.

| Ergebnis | Anzahl |
|---|---|
${Object.entries(cnt).map(([k, v]) => `| ${k} | ${v} |`).join('\n')}

Nur „identisch“ gilt als am Original geprüft. Alle anderen bleiben „unverified“ und sind unten mit beiden Fassungen aufgeführt.

${res.filter((r) => r.status !== 'identisch').map((r) => `### ${r.id} · ${r.status}\n- Heft: ${r.heft}\n- Quelle: ${r.quelle || '–'}`).join('\n\n') || 'Keine Abweichungen.'}
`;
writeFileSync('docs/qualitaet/wortlaut-abgleich.md', md, 'utf8');
if (process.argv.includes('--write')) {
  const p = 'src/data/quality/overrides.json'; const o = JSON.parse(readFileSync(p, 'utf8'));
  for (const r of res) {
    if (r.status === 'identisch') {
      o.provenance[r.id] = { verification: 'verified', verificationNote: `Wortlaut stimmt mit ${doc.split(' (lokale')[0]}${r.page ? `, Seite ${r.page}` : ''} überein (maschineller Abgleich, Silbentrennung und Zeichensetzung ignoriert).` };
      o.status[r.id] = { ...(o.status[r.id] || {}), source: 'verified' };
    } else { delete o.provenance[r.id]; if (o.status[r.id]) { delete o.status[r.id].source; if (!Object.keys(o.status[r.id]).length) delete o.status[r.id]; } }
  }
  writeFileSync(p, JSON.stringify(o, null, 1) + '\n', 'utf8');
}
