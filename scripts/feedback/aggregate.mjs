// Aggregiert gesammelte Rückmeldungen nach Fach, Kompetenz, Kategorie, Modus und Elementtyp.
// Aufruf: node scripts/feedback/aggregate.mjs <Datei-oder-Ordner> [...] [--out feedback-auswertung]
// Eingaben: JSON-Export des Sammelkorbs ({entries:[…]} oder Array), Sammelstellen-Zeilen als .jsonl (ein Eintrag je Zeile).
// Doppelte feedbackId werden zusammengeführt. Ausgabe: auswertung.md und auswertung.csv (Ordner ist von Git ausgeschlossen).
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const args = process.argv.slice(2);
const oi = args.indexOf('--out'); const outDir = oi >= 0 ? args.splice(oi, 2)[1] : 'feedback-auswertung';
if (!args.length) { console.error('Aufruf: node scripts/feedback/aggregate.mjs <Datei-oder-Ordner> [...] [--out Ordner]'); process.exit(2); }

const files = [];
const walk = (p) => { const st = statSync(p); if (st.isDirectory()) readdirSync(p).forEach((f) => walk(join(p, f))); else if (['.json', '.jsonl'].includes(extname(p).toLowerCase())) files.push(p); };
args.forEach(walk);

const byId = new Map(); let bad = 0;
const take = (e) => { if (e && typeof e === 'object' && e.feedbackId && e.competencyId && e.category) { const old = byId.get(e.feedbackId); if (!old || String(e.updatedAt ?? e.timestamp ?? '') >= String(old.updatedAt ?? old.timestamp ?? '')) byId.set(e.feedbackId, e); } else bad++; };
for (const f of files) {
  const raw = readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
  try {
    if (extname(f).toLowerCase() === '.jsonl') raw.split(/\r?\n/).filter(Boolean).forEach((l) => { try { const j = JSON.parse(l); (j.entries ?? [j]).forEach(take); } catch { bad++; } });
    else { const j = JSON.parse(raw); (Array.isArray(j) ? j : j.entries ?? [j]).forEach(take); }
  } catch { console.error(`Übersprungen (kein gültiges JSON): ${f}`); }
}
const list = [...byId.values()];
const count = (key) => { const m = new Map(); for (const e of list) { const k = (typeof key === 'function' ? key(e) : e[key]) || '(ohne Angabe)'; m.set(k, (m.get(k) ?? 0) + 1); } return [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'de', { numeric: true })); };
const sections = [
  ['Nach Kategorie', count('category')], ['Nach Fach', count('subject')], ['Nach Kompetenz', count((e) => `${e.competencyId} ${e.competencyTitle ?? ''}`.trim())],
  ['Nach Modus', count('aiMode')], ['Nach Elementtyp', count('elementType')], ['Nach Jahrgang', count('gradeBand')],
];
const cross = new Map(); for (const e of list) { const k = `${e.competencyId}\t${e.category}`; cross.set(k, (cross.get(k) ?? 0) + 1); }
const md = [`# Auswertung Rückmeldungen`, '', `Quellen: ${files.length} Datei(en), ${list.length} eindeutige Rückmeldung(en)${bad ? `, ${bad} ungültige Zeile(n) ignoriert` : ''}.`, ''];
for (const [t, rows] of sections) { md.push(`## ${t}`, '', '| Wert | Anzahl |', '|---|---|', ...rows.map(([k, n]) => `| ${String(k).replace(/\|/g, '\\|')} | ${n} |`), ''); }
md.push('## Rückmeldungen je Kompetenz und Kategorie', '', '| Kompetenz | Kategorie | Anzahl |', '|---|---|---|', ...[...cross.entries()].sort().map(([k, n]) => { const [c, cat] = k.split('\t'); return `| ${c} | ${cat} | ${n} |`; }), '');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'auswertung.md'), md.join('\n'));
const q = (v) => `"${String(v ?? '').replace(/\r?\n/g, ' ↵ ').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
const cols = ['competencyId', 'competencyTitle', 'subject', 'gradeBand', 'aiMode', 'elementType', 'category', 'feedback', 'suggestion', 'source', 'timestamp', 'deepLink', 'feedbackId'];
writeFileSync(join(outDir, 'auswertung.csv'), '\uFEFF' + [cols.join(';'), ...list.map((e) => cols.map((c) => q(e[c])).join(';'))].join('\r\n'));
console.log(`${list.length} Rückmeldungen aus ${files.length} Datei(en) → ${join(outDir, 'auswertung.md')}, auswertung.csv`);
