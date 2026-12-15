import type { Area, Competency, ExampleCard, Group, AiMode, AfbComponent } from '../types';

const modules = import.meta.glob('./competencies/F*.json', { eager: true, import: 'default' }) as Record<string, Area>;

import revisionsJson from './quality/example-revisions.json';
type RevFile = { revisions: Record<string, { outcome: 'revised' | 'kept'; problem: string; reason: string; revised?: { topic: string; action: string } }> };
const revisions = (revisionsJson as unknown as RevFile).revisions;
/** Überlagert überarbeitete Fachbeispiele. Die JSON-Dateien aus der Migration bleiben unverändert (v0.4-Parität). */
const applyRevision = (e: ExampleCard): ExampleCard => {
  const r = revisions[e.id];
  if (!r || r.outcome !== 'revised' || !r.revised) return e;
  return { ...e, topic: r.revised.topic, action: r.revised.action, revision: { problem: r.problem, reason: r.reason, original: { topic: e.topic, action: e.action } } };
};
import assessmentJson from './quality/assessment-revisions.json';
import pilotsJson from './quality/pilots.json';
const compRev = (assessmentJson as unknown as { components: Record<string, { task: string; evidence: string; reason: string }> }).components;
const applyComp = (x: AfbComponent): AfbComponent => {
  const r = compRev[x.id];
  return r ? { ...x, task: r.task, evidence: r.evidence, revision: { reason: r.reason, original: { task: x.task, evidence: x.evidence } } } : x;
};
const RANK: Record<string, number> = { GRÜN: 0, GELB: 1, ROT: 2 };
/** Ampel der KEL (Prüfung mit Live-KI) wird aus einer Quelle abgeleitet: bei Pilotkompetenzen aus dem Kontext „Prüfung mit Live-KI“ in pilots.json, sonst gedeckelt durch die Ampel „mit KI“ (die Prüfung mit Live-KI ist nie freier als die Lernhandlung mit KI). */
const derivedKelAmpel = (c: Competency): Competency['assessment']['kel']['ampel'] => {
  const kel = c.assessment.kel.ampel;
  const pilot = (pilotsJson as unknown as { pilots: Record<string, { ki: { contexts: { mitLive: { light: string | null } } } }> }).pilots[c.id];
  const live = pilot?.ki.contexts.mitLive.light ?? null;
  if (live) return live as typeof kel;
  const mit = c.withAI.ampel;
  if (kel && mit && RANK[mit] > RANK[kel]) return mit;
  return kel;
};
const patch = (a: Area): Area => ({ ...a, competencies: a.competencies.map((c) => ({ ...c, assessment: { ...c.assessment, components: c.assessment.components.map(applyComp), kel: { ...c.assessment.kel, ampel: derivedKelAmpel(c) } }, withoutAI: { ...c.withoutAI, examples: c.withoutAI.examples.map(applyRevision) }, withAI: { ...c.withAI, examples: c.withAI.examples.map(applyRevision) } })) });
export const areas: Area[] = Object.values(modules).sort((a, b) => a.number - b.number).map(patch);
export const competencies: Competency[] = areas.flatMap((a) => a.competencies);
export const groups: Group[] = areas.flatMap((a) => a.groups);

export const areaById = new Map(areas.map((a) => [a.id, a]));
export const areaByNumber = new Map(areas.map((a) => [String(a.number), a]));
export const groupById = new Map(groups.map((g) => [g.id, g]));
export const competencyById = new Map(competencies.map((c) => [c.id, c]));

export interface FlatExample extends ExampleCard { competencyId: string; mode: AiMode }
export const allExamples: FlatExample[] = competencies.flatMap((c) => [
  ...c.withoutAI.examples.map((e) => ({ ...e, competencyId: c.id, mode: 'ohneki' as const })),
  ...c.withAI.examples.map((e) => ({ ...e, competencyId: c.id, mode: 'mitki' as const })),
]);
export const exampleById = new Map(allExamples.map((e) => [e.id, e]));

/** Fächerliste dynamisch aus dem Datenbestand, in der Reihenfolge des ersten Auftretens. */
export const subjects: { id: string; label: string; count: number }[] = (() => {
  const m = new Map<string, { id: string; label: string; count: number }>();
  for (const e of allExamples) {
    const s = m.get(e.subjectId) ?? { id: e.subjectId, label: e.subject, count: 0 };
    s.count++;
    m.set(e.subjectId, s);
  }
  return [...m.values()];
})();

export const CONTENT_REVISION = 'v0.4';
