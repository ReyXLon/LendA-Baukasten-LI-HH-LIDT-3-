// Systematische redaktionelle und technische Prüfung der Pilotkompetenzen. Automatisierte Prüfung, keine Fachprüfung.
// Aufruf: node scripts/quality/evaluate-pilots.mjs  → docs/qualitaet/pilot-evaluation.md
import { readFileSync, writeFileSync } from 'node:fs';
const comps = [1, 2, 3, 4, 5, 6].flatMap((i) => JSON.parse(readFileSync(`src/data/competencies/F${i}.json`, 'utf8')).competencies);
const P = JSON.parse(readFileSync('src/data/quality/pilots.json', 'utf8')).pilots;
const O = JSON.parse(readFileSync('src/data/quality/overrides.json', 'utf8'));
const S = JSON.parse(readFileSync('src/data/quality/sources.json', 'utf8'));
const rows = []; const find = [];
for (const [id, p] of Object.entries(P)) {
  const c = comps.find((x) => x.id === id); const a = c.assessment;
  const r = { id, title: c.title };
  r.wortlaut = O.provenance[id]?.verification === 'verified' ? 'ja' : 'nein';
  r.afbOrder = a.components.map((x) => x.afb).join('') === 'IIIIII' ? 'ok' : 'abweichend';
  const lv = p.eignung.variants; r.eignung = ['ka-papier', 'ka-hybrid', 'kel-hybrid'].map((v) => lv[v].level).join('/');
  const kelAmpel = a.kel.ampel, live = p.ki.contexts.mitLive.light;
  r.ampel = `v0.4 KEL ${kelAmpel}, Mit KI ${c.withAI.ampel}; Live-KI-Prüfung ${live}`;
  if (kelAmpel === 'GRÜN' && live !== 'GRÜN') find.push(`${id}: Ampel für KEL mit Live-KI von GRÜN (v0.4, pauschal) auf ${live} (Kontext Prüfung mit Live-KI) angepasst, weil die Prüfhandlung bei individueller KI-Nutzung nur mit Dokumentation und Eigenleistungsnachweis belegbar ist.`);
  if (['GRÜN', 'GELB', 'ROT'].indexOf(kelAmpel) > ['GRÜN', 'GELB', 'ROT'].indexOf(live)) find.push(`${id}: Kontextampel Live-KI grüner als v0.4-KEL-Ampel.`);
  r.quellen = [...p.alignment.sources, ...p.eignung.sources, ...p.ki.sources].every((s) => S[s.id]) ? 'ok' : 'unbekannt';
  const rb = p.rubrics[0].levels; r.raster = new Set(rb).size === 4 && rb.every((x, i) => i === 0 || x.length >= rb[i - 1].length * 0.6) ? 'ok' : 'prüfen';
  const textlen = rb.map((x) => x.length).join('/'); r.rasterLaenge = textlen;
  r.kontexte = Object.values(p.ki.contexts).filter((x) => x.applicable !== false).length + '/6';
  r.offen = p.alignment.openQuestions.length;
  rows.push(r);
}
const md = `# Evaluation der Pilotkompetenzen (automatisiert und redaktionell)

Erzeugt mit \`node scripts/quality/evaluate-pilots.mjs\`. Das ist eine strukturelle und redaktionelle Prüfung durch KI-Unterstützung. Sie ersetzt keine fachliche Prüfung und keine institutionelle Freigabe. Beides steht aus.

| Kompetenz | Wortlaut am Original geprüft | AFB-Reihenfolge | Eignung (Papier/hybrid/KEL) | KI-Kontexte | Quellen | Raster | offene Prüffragen |
|---|---|---|---|---|---|---|---|
${rows.map((r) => `| ${r.id} ${r.title} | ${r.wortlaut} | ${r.afbOrder} | ${r.eignung} | ${r.kontexte} | ${r.quellen} | ${r.raster} | ${r.offen} |`).join('\n')}

## Änderungen der KI-Ampel durch Kontextbezug

${find.join('\n') || 'Keine.'}

Ampelstand je Pilot: ${rows.map((r) => `${r.id}: ${r.ampel}`).join('; ')}.

## Redaktionelle Befunde

- **AFB-Konsistenz:** 2.2.2 AFB II (Angaben zu Text und Bild machen) und 4.2.1 AFB II (Dateien sichern und Wiederherstellung testen) sind überwiegend Anwendung eines bekannten Verfahrens und liegen an der Grenze zu AFB I. Praktische Handlungsaufträge lassen sich nur eingeschränkt nach Operatoren einordnen. Als offene Prüffrage vermerkt.
- **AFB III gegenüber AFB II:** Bei 1.2.1 und 2.2.2 liegt der Unterschied überwiegend im neuen Material. Ergänzungen (Gewichtung widersprüchlicher Befunde, Begründung zur Nachprüfbarkeit) sind als Vorschlag vermerkt, aber nicht in den Baustein übernommen, weil Bausteintexte aus dem Heft v0.4 stammen.
- **Digitaler Anteil:** Alle Papierformate sind mit C eingestuft. Das ist eine Einschätzung nach Teil C Nr. 3 a (digitale Werkzeuge oder Medien ersetzen oder erweitern herkömmliche Formate), keine Aussage über die Eignung der Aufgabe selbst.
- **KEL 4.2.1:** Stufe D, weil die datenschutzkonforme Umsetzung einer mehrphasigen Sicherungsprüfung nicht aus den Quellen entscheidbar ist.
- **Datenschutz Live-KI:** Die Hamburger Leitlinien (Stand April 2024) halten fest, dass eine Nutzung von Diensten über persönliche Konten nicht verlangt werden kann, wenn sie nicht datenschutzkonform erfolgt. Die Pilotdaten verlangen deshalb schulisch bereitgestellte Systeme. Ob ein solches System an der jeweiligen Schule zugelassen ist, ist nicht aus den Quellen ableitbar.
- **Bewertungsraster:** Stufenbeschreibungen sind beobachtbar formuliert und enthalten die Angabe, was nicht bewertet wird. Eine Erprobung an echten Schülerarbeiten fehlt.
- **UI:** Panel einklappbar, bei 390 und 1440 px ohne Überlauf, keine Konsolenfehler.

## Verbleibende Unsicherheiten

Fachliche Richtigkeit der Stufenzuordnungen, Praxistauglichkeit der Raster und die Zuordnung zu Hamburger Bildungsplänen sind nicht durch Fachpersonen geprüft. Die BSFB-Gütekriterien sind nicht öffentlich auffindbar und werden nicht rekonstruiert.
`;
writeFileSync('docs/qualitaet/pilot-evaluation.md', md, 'utf8');
console.log(rows.length, 'Piloten ausgewertet,', find.length, 'Ampelhinweise');
