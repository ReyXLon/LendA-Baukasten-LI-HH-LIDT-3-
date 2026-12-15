import type { Area, Competency, ExampleCard, Group, AiMode } from '../types';

const modules = import.meta.glob('./competencies/F*.json', { eager: true, import: 'default' }) as Record<string, Area>;

export const areas: Area[] = Object.values(modules).sort((a, b) => a.number - b.number);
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
