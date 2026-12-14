import type { UserState, FeedbackEntry, Filters } from '../types';
import { emptyFilters } from './filters';

export const SCHEMA_VERSION = 1;
const KEY = 'lenda.userstate';
const FB_KEY = 'lenda.feedback';

export const defaultState = (): UserState => ({
  schemaVersion: SCHEMA_VERSION,
  filters: emptyFilters(),
  lastCompetency: null,
  favorites: [],
  notes: {},
  prefs: { textSize: 'normal', reducedMotion: false, filterOpen: true, navOpen: true, mailTo: '' },
});

/** Migrationen zwischen Speicherversionen. Jede Funktion hebt von Version n auf n+1. */
const migrations: Record<number, (s: any) => any> = {
  // 1: (s) => ({ ...s, schemaVersion: 2, … })
};

export function migrateState(raw: any): UserState {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  let s = raw;
  let v = Number(s.schemaVersion) || 1;
  while (v < SCHEMA_VERSION && migrations[v]) { s = migrations[v](s); v = Number(s.schemaVersion); }
  const f: Partial<Filters> = s.filters ?? {};
  return {
    schemaVersion: SCHEMA_VERSION,
    filters: {
      subjects: arr(f.subjects), grades: arr(f.grades) as Filters['grades'], modes: arr(f.modes) as Filters['modes'],
      areas: arr(f.areas), formats: arr(f.formats), afb: arr(f.afb) as Filters['afb'], parts: arr(f.parts) as Filters['parts'],
    },
    lastCompetency: typeof s.lastCompetency === 'string' ? s.lastCompetency : null,
    favorites: arr(s.favorites),
    notes: s.notes && typeof s.notes === 'object' ? Object.fromEntries(Object.entries(s.notes).filter(([, v]) => typeof v === 'string')) as Record<string, string> : {},
    prefs: { ...base.prefs, ...(s.prefs && typeof s.prefs === 'object' ? s.prefs : {}) },
  };
}
const arr = (x: unknown): string[] => (Array.isArray(x) ? x.filter((i) => typeof i === 'string') : []);

export function loadState(): UserState {
  try { return migrateState(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return defaultState(); }
}
export function saveState(s: UserState): void {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* Speicher voll oder gesperrt */ }
}
export function loadFeedback(): FeedbackEntry[] {
  try {
    const v = JSON.parse(localStorage.getItem(FB_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter(isFeedback) : [];
  } catch { return []; }
}
export function saveFeedback(list: FeedbackEntry[]): void {
  try { localStorage.setItem(FB_KEY, JSON.stringify(list)); } catch { /* ignore */ }
}
export function clearAllLocalData(): void {
  localStorage.removeItem(KEY); localStorage.removeItem(FB_KEY);
}
export function isFeedback(x: any): x is FeedbackEntry {
  return x && typeof x.feedbackId === 'string' && typeof x.competencyId === 'string' && typeof x.feedback === 'string' && typeof x.category === 'string';
}

/* ----- Arbeitsstand-Export / Import (Gerätewechsel) ----- */
export interface Workspace { kind: 'lenda-arbeitsstand'; schemaVersion: number; exportedAt: string; state: UserState; feedback: FeedbackEntry[] }

export function exportWorkspace(state: UserState, feedback: FeedbackEntry[]): Workspace {
  return { kind: 'lenda-arbeitsstand', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), state, feedback };
}
export function parseWorkspace(text: string): { ok: true; ws: Workspace } | { ok: false; error: string } {
  let j: any;
  try { j = JSON.parse(text); } catch { return { ok: false, error: 'Die Datei ist kein gültiges JSON.' }; }
  if (!j || j.kind !== 'lenda-arbeitsstand') return { ok: false, error: 'Die Datei ist kein LendA-Arbeitsstand.' };
  if (typeof j.schemaVersion !== 'number' || j.schemaVersion > SCHEMA_VERSION) return { ok: false, error: 'Die Datei stammt aus einer neueren Version.' };
  return {
    ok: true,
    ws: { kind: 'lenda-arbeitsstand', schemaVersion: j.schemaVersion, exportedAt: String(j.exportedAt ?? ''), state: migrateState(j.state), feedback: Array.isArray(j.feedback) ? j.feedback.filter(isFeedback) : [] },
  };
}
/** Zusammenführen ohne stilles Überschreiben: vorhandene Daten behalten Vorrang bei Konflikten. */
export function mergeWorkspace(cur: UserState, curFb: FeedbackEntry[], ws: Workspace) {
  const notes = { ...ws.state.notes, ...cur.notes };
  const favorites = [...new Set([...cur.favorites, ...ws.state.favorites])];
  const ids = new Set(curFb.map((f) => f.feedbackId));
  const feedback = [...curFb, ...ws.feedback.filter((f) => !ids.has(f.feedbackId))];
  return { state: { ...cur, notes, favorites }, feedback };
}
