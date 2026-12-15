// Führt ein Batch-Ergebnis (.v06-tmp/rev-*.json) in die Repository-Dateien zusammen.
// Eingabe: { "revisions": { id: {outcome, problem, reason, revised?, openChecks?} }, "curricular": { id: {status, reference?, note?} } }
// Aufruf: node scripts/quality/merge-revisions.mjs .v06-tmp/rev-1.json
import { readFileSync, writeFileSync } from 'node:fs';
const inp = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const rp = 'src/data/quality/example-revisions.json', op = 'src/data/quality/overrides.json';
const R = JSON.parse(readFileSync(rp, 'utf8')), O = JSON.parse(readFileSync(op, 'utf8'));
const sort = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b, 'de', { numeric: true })));
let n = 0;
for (const [id, r] of Object.entries(inp.revisions)) { R.revisions[id] = r; n++; }
for (const [id, c] of Object.entries(inp.curricular || {})) O.curricular[id] = c;
R.revisions = sort(R.revisions); O.curricular = sort(O.curricular);
writeFileSync(rp, JSON.stringify(R, null, 1) + '\n', 'utf8'); writeFileSync(op, JSON.stringify(O, null, 1) + '\n', 'utf8');
const all = Object.values(R.revisions);
console.log(`+${n} Einträge; gesamt ${all.length}, davon überarbeitet ${all.filter((x) => x.outcome === 'revised').length}, unverändert ${all.filter((x) => x.outcome === 'kept').length}; curricular ${Object.keys(O.curricular).length}`);
