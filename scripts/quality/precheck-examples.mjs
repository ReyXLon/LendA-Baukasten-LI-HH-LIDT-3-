// AP5: deterministische Vorprüfung der 1.950 Fachbeispiele (keine Inhaltsänderung, keine fachliche Bewertung).
// Zwei Indikatoren, beide aus dem Korpus selbst abgeleitet (kein externes Wörterbuch):
//  1. Fachaustausch-Test: Ähnlichkeit einer Karte zu den Karten ANDERER Fächer derselben Kompetenz und desselben Modus (Jaccard auf Inhaltswörtern).
//     Hohe Ähnlichkeit = Fach ließe sich austauschen, ohne dass der Text bricht.
//  2. Fachspezifität: Anteil der Wörter, die im Korpus fast nur in diesem Fach vorkommen (Log-Odds). Wenig Fachvokabular = generisch.
// Aufruf: node scripts/quality/precheck-examples.mjs   → schreibt docs/qualitaet/vorpruefung-beispiele.{csv,md}
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const comps = [1, 2, 3, 4, 5, 6].flatMap((i) => JSON.parse(readFileSync(`src/data/competencies/F${i}.json`, 'utf8')).competencies);
const STOP = new Set('und oder der die das den dem des ein eine einen einem einer eines mit ohne von vom zu zur zum im in am an auf aus bei für über unter nach vor als wie wird werden wurde ist sind sein haben hat auch nicht nur noch sich sie er es wir ihr ihre ihren ihrem ihrer dass daß um zwischen dabei dazu damit daraus dafür dann dies diese diesen dieser dieses so aber wenn bis durch gegen'.split(' '));
const tok = (t) => t.toLowerCase().replace(/[^a-zäöüß0-9\- ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(en|er|e|n|s)$/, ''));
const cards = [];
for (const c of comps) for (const [mode, list] of [['ohneki', c.withoutAI.examples], ['mitki', c.withAI.examples]]) for (const e of list) cards.push({ id: e.id, c: c.id, mode, subject: e.subject, grade: e.gradeOriginal, text: `${e.topic}. ${e.action}`, toks: new Set(tok(`${e.topic} ${e.action}`)) });
// Fachvokabular: Log-Odds eines Wortes für ein Fach gegenüber allen anderen (mit Glättung)
const subjects = [...new Set(cards.map((x) => x.subject))];
const cnt = {}, tot = {}; for (const s of subjects) { cnt[s] = new Map(); tot[s] = 0; }
for (const x of cards) for (const w of x.toks) { cnt[x.subject].set(w, (cnt[x.subject].get(w) || 0) + 1); tot[x.subject]++; }
const all = new Map(); for (const s of subjects) for (const [w, n] of cnt[s]) all.set(w, (all.get(w) || 0) + n);
const T = Object.values(tot).reduce((a, b) => a + b, 0);
const distinct = (s, w) => { const a = (cnt[s].get(w) || 0), b = (all.get(w) || 0) - a; if (a < 3) return false; const lo = Math.log((a + 0.5) / (tot[s] + 1)) - Math.log((b + 0.5) / (T - tot[s] + 1)); return lo > 1.5; };
const jac = (a, b) => { let i = 0; for (const w of a) if (b.has(w)) i++; return i / (a.size + b.size - i || 1); };
const groups = {}; for (const x of cards) (groups[`${x.c}|${x.mode}`] ||= []).push(x);
const rows = cards.map((x) => {
  const peers = groups[`${x.c}|${x.mode}`].filter((y) => y.subject !== x.subject);
  let max = 0, who = ''; for (const y of peers) { const j = jac(x.toks, y.toks); if (j > max) { max = j; who = y.subject; } }
  const d = [...x.toks].filter((w) => distinct(x.subject, w)).length;
  const share = x.toks.size ? d / x.toks.size : 0;
  // Priorität: hoher Austausch-Wert und geringe Fachspezifität
  const prio = Math.round((0.6 * max + 0.4 * (1 - Math.min(1, share * 2.5))) * 100);
  return { id: x.id, kompetenz: x.c, modus: x.mode, fach: x.subject, jahrgang: x.grade, austausch: +max.toFixed(2), aehnlichstes_fach: who, fachwoerter: d, fachanteil: +share.toFixed(2), prioritaet: prio };
});
rows.sort((a, b) => b.prioritaet - a.prioritaet || a.id.localeCompare(b.id));
mkdirSync('docs/qualitaet', { recursive: true });
const head = Object.keys(rows[0]);
writeFileSync('docs/qualitaet/vorpruefung-beispiele.csv', [head.join(';'), ...rows.map((r) => head.map((k) => String(r[k])).join(';'))].join('\n') + '\n', 'utf8');
const q = (arr, p) => arr[Math.floor(arr.length * p)];
const ex = rows.map((r) => r.austausch).sort((a, b) => a - b), sh = rows.map((r) => r.fachanteil).sort((a, b) => a - b);
const bySubj = {}; for (const r of rows) { const s = (bySubj[r.fach] ||= { n: 0, p: 0, hoch: 0 }); s.n++; s.p += r.prioritaet; if (r.prioritaet >= 60) s.hoch++; }
const hoch = rows.filter((r) => r.prioritaet >= 60).length;
const md = `# Vorprüfung der Fachbeispiele (AP5, Entwurf)

Erzeugt mit \`node scripts/quality/precheck-examples.mjs\`. Rein statistisch, ohne fachliche Bewertung: **Hinweise zur Priorisierung einer späteren fachlichen Prüfung**, kein Urteil über Qualität. Alle 1.950 Karten sind geprüft, nichts wurde verändert.

**Indikatoren.** Austausch: Ähnlichkeit zu Karten anderer Fächer derselben Kompetenz und desselben Modus (0 bis 1, hoch = Fach ließe sich austauschen). Fachanteil: Anteil der Wörter, die im Korpus vor allem in diesem Fach auftreten (niedrig = generisch). Priorität 0 bis 100 kombiniert beides.

| Kennzahl | Wert |
|---|---|
| Karten | ${rows.length} |
| Austausch-Ähnlichkeit, Median / 90. Perzentil / Max | ${q(ex, 0.5)} / ${q(ex, 0.9)} / ${ex.at(-1)} |
| Fachanteil, Median / 10. Perzentil / Min | ${q(sh, 0.5)} / ${q(sh, 0.1)} / ${sh[0]} |
| Karten mit Priorität ≥ 60 | ${hoch} |

## Verteilung nach Fach (Karten, mittlere Priorität, Anzahl ≥ 60)

| Fach | Karten | Ø Priorität | ≥ 60 |
|---|---|---|---|
${Object.entries(bySubj).sort((a, b) => b[1].p / b[1].n - a[1].p / a[1].n).map(([s, v]) => `| ${s} | ${v.n} | ${(v.p / v.n).toFixed(1)} | ${v.hoch} |`).join('\n')}

## Die 30 Karten mit der höchsten Priorität

| Karte | Fach | Austausch | ähnlichstes Fach | Fachanteil | Priorität |
|---|---|---|---|---|---|
${rows.slice(0, 30).map((r) => `| ${r.id} | ${r.fach} | ${r.austausch} | ${r.aehnlichstes_fach} | ${r.fachanteil} | ${r.prioritaet} |`).join('\n')}

Vollständige Liste: \`docs/qualitaet/vorpruefung-beispiele.csv\` (Trennzeichen Semikolon).
Grenzen: Wortbasiertes Verfahren ohne Fachlexikon. Gemeinsame Fachbegriffe verschiedener Fächer (z. B. Quellenarbeit) erhöhen den Austauschwert, ohne dass ein Fehler vorliegt. Die Liste ordnet nur die Reihenfolge einer Durchsicht.
`;
writeFileSync('docs/qualitaet/vorpruefung-beispiele.md', md, 'utf8');
console.log('Karten', rows.length, '| Prio>=60:', hoch, '| Austausch Median/P90/Max', q(ex, 0.5), q(ex, 0.9), ex.at(-1), '| Fachanteil Median', q(sh, 0.5));
console.log(Object.entries(bySubj).map(([s, v]) => `${s}:${(v.p / v.n).toFixed(0)}`).join(' '));
