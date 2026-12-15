// Deterministische Bestandsaufnahme der Inhaltsdaten (Zählungen, Lücken, Auffälligkeiten). Keine Inhalte werden verändert.
// Aufruf: node scripts/audit/inventory.mjs [--json]
import { readFileSync } from 'node:fs';
const areas = [1, 2, 3, 4, 5, 6].map((i) => JSON.parse(readFileSync(`src/data/competencies/F${i}.json`, 'utf8')));
const comps = areas.flatMap((a) => a.competencies);
const out = { areas: {}, totals: {}, subjects: {}, grades: {}, levels: {}, review: {}, flags: {} };
const cards = [];
for (const a of areas) {
  const n = a.competencies.length; let ex = 0;
  for (const c of a.competencies) for (const [mode, list] of [['ohneki', c.withoutAI.examples], ['mitki', c.withAI.examples]]) for (const e of list) { ex++; cards.push({ c: c.id, mode, ...e }); }
  out.areas[a.id] = { competencies: n, groups: a.groups.length, examples: ex };
}
const by = (arr, f) => arr.reduce((m, x) => { const k = f(x); m[k] = (m[k] || 0) + 1; return m; }, {});
out.totals = { areas: areas.length, competencies: comps.length, contentAreas: comps.length * 3, examples: cards.length, variants: comps.reduce((s, c) => s + c.assessment.variants.length, 0), afb: comps.reduce((s, c) => s + c.assessment.components.length, 0), preparation: comps.reduce((s, c) => s + c.assessment.preparation.length, 0) };
out.subjects = by(cards, (e) => e.subject);
out.grades = by(cards, (e) => (e.gradeBands.length ? e.gradeBands.join('+') : 'nicht normalisiert'));
out.levels = by(cards, (e) => String(e.level));
out.review = by(comps, (c) => c.metadata.reviewStatus);
const f = out.flags;
f.cardsWithoutGradeBand = cards.filter((e) => !e.gradeBands.length).map((e) => e.id);
f.cardsWithoutLevel = cards.filter((e) => e.level == null).length;
f.emptyTopicOrAction = cards.filter((e) => !e.topic?.trim() || !e.action?.trim()).map((e) => e.id);
f.duplicateIds = Object.entries(by(cards, (e) => e.id)).filter(([, n]) => n > 1).map(([k]) => k);
f.duplicateActionsInCompetency = Object.entries(by(cards, (e) => `${e.c}|${e.mode}|${e.action.trim()}`)).filter(([, n]) => n > 1).length;
f.shortActions = cards.filter((e) => e.action.trim().length < 40).length;
f.gradeOriginalVariants = Object.keys(by(cards, (e) => e.gradeOriginal)).length;
f.competenciesWithoutAmpel = comps.filter((c) => !c.withAI.ampel).map((c) => c.id);
f.kelWithoutProcessDocuments = comps.filter((c) => !c.assessment.kel.processDocuments).length;
f.cardsPerCompetency = { min: Math.min(...comps.map((c) => c.withoutAI.examples.length + c.withAI.examples.length)), max: Math.max(...comps.map((c) => c.withoutAI.examples.length + c.withAI.examples.length)) };
const sig = (e) => `${e.subjectId}|${e.gradeOriginal}`;
f.subjectsPerCompetencyMode = (() => { const m = {}; for (const e of cards) { const k = `${e.c}|${e.mode}`; (m[k] ||= new Set()).add(e.subjectId); } const v = Object.values(m).map((s) => s.size); return { min: Math.min(...v), max: Math.max(...v) }; })();
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1)); else {
  console.log('Summen:', JSON.stringify(out.totals)); console.log('Bereiche:', JSON.stringify(out.areas)); console.log('Fächer:', JSON.stringify(out.subjects));
  console.log('Jahrgang:', JSON.stringify(out.grades)); console.log('Niveau:', JSON.stringify(out.levels)); console.log('Review:', JSON.stringify(out.review));
  const { cardsWithoutGradeBand, emptyTopicOrAction, duplicateIds, competenciesWithoutAmpel, ...rest } = f;
  console.log('Auffälligkeiten:', JSON.stringify({ ...rest, cardsWithoutGradeBand: cardsWithoutGradeBand.length, emptyTopicOrAction: emptyTopicOrAction.length, duplicateIds: duplicateIds.length, competenciesWithoutAmpel: competenciesWithoutAmpel.length }));
}
