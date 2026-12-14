import type { Filters, GradeBand, ExampleCard, Competency } from '../types';

export const GRADE_BANDS: { id: GradeBand; label: string }[] = [
  { id: '5-6', label: '5–6' }, { id: '7-8', label: '7–8' }, { id: '9-10', label: '9–10' },
  { id: 'S1-S2', label: 'S1–S2' }, { id: 'S3-S4', label: 'S3–S4' },
];
export const FORMATS = [
  { id: 'ka-papier', label: 'KA auf Papier' },
  { id: 'ka-hybrid', label: 'KA hybrid' },
  { id: 'kel-hybrid', label: 'KEL hybrid' },
];
export const PARTS: { id: import('../types').Part; label: string }[] = [
  { id: 'info', label: 'Hintergrundinfo (KMK-Wortlaut, Erklärung, Indikatoren …)' }, { id: 'beispiele', label: 'Fachbeispiele' }, { id: 'vorbereitung', label: 'Vorbereitende Aktivitäten' },
  { id: 'bausteine', label: 'Prüfungsbausteine (AFB)' }, { id: 'pruefung', label: 'Prüfungsaufbau und KEL' },
];
export const AFB_LEVELS = ['I', 'II', 'III'] as const;

export const emptyFilters = (): Filters => ({ subjects: [], grades: [], modes: [], areas: [], formats: [], afb: [], parts: [] });

export function activeFilterCount(f: Filters): number {
  return f.subjects.length + f.grades.length + f.modes.length + f.areas.length + f.formats.length + f.afb.length + f.parts.length;
}

/** Fach und Jahrgang beziehen sich immer auf dieselbe Karte (UND); innerhalb einer Gruppe ODER. */
export function cardMatches(card: ExampleCard, f: Filters): boolean {
  if (f.subjects.length && !f.subjects.includes(card.subjectId)) return false;
  if (f.grades.length && !card.gradeBands.some((g) => f.grades.includes(g))) return false;
  return true;
}
export const modeAllowed = (f: Filters, mode: 'ohneki' | 'mitki') => f.modes.length === 0 || f.modes.includes(mode);
export const areaAllowed = (f: Filters, areaId: string) => f.areas.length === 0 || f.areas.includes(areaId);

export function matchingExampleCount(c: Competency, f: Filters): number {
  let n = 0;
  if (modeAllowed(f, 'ohneki')) n += c.withoutAI.examples.filter((e) => cardMatches(e, f)).length;
  if (modeAllowed(f, 'mitki')) n += c.withAI.examples.filter((e) => cardMatches(e, f)).length;
  return n;
}

export function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}
