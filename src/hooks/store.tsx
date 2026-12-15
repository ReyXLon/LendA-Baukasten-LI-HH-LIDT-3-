import { createContext, useContext, useEffect, useMemo, useState, useCallback, type ReactNode } from 'react';
import type { UserState, Filters, FeedbackEntry, FeedbackTarget, Prefs, FeedbackStatus } from '../types';
import { loadState, saveState, loadFeedback, saveFeedback, defaultState, clearAllLocalData, mergeWorkspace, type Workspace } from '../services/storage';
import { emptyFilters } from '../services/filters';

interface Store {
  state: UserState;
  setFilters: (f: Filters | ((f: Filters) => Filters)) => void;
  resetFilters: () => void;
  setPrefs: (p: Partial<Prefs>) => void;
  setLast: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setNote: (id: string, text: string) => void;
  feedback: FeedbackEntry[];
  addFeedback: (e: FeedbackEntry) => void;
  updateFeedback: (id: string, patch: Partial<FeedbackEntry>) => void;
  removeFeedback: (id: string) => void;
  setFeedbackStatus: (ids: string[], status: FeedbackStatus) => void;
  dialogTarget: FeedbackTarget | null;
  editingFeedback: FeedbackEntry | null;
  openFeedback: (t: FeedbackTarget) => void;
  editFeedback: (e: FeedbackEntry) => void;
  closeFeedback: () => void;
  resetSettings: () => void;
  deleteAll: () => void;
  importWorkspace: (ws: Workspace, mode: 'merge' | 'replace') => void;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('Store fehlt'); return s; };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(loadState);
  const [feedback, setFeedback] = useState<FeedbackEntry[]>(loadFeedback);
  const [dialogTarget, setDialogTarget] = useState<FeedbackTarget | null>(null);
  const [editingFeedback, setEditing] = useState<FeedbackEntry | null>(null);

  useEffect(() => saveState(state), [state]);
  useEffect(() => saveFeedback(feedback), [feedback]);

  const setFilters = useCallback((f: Filters | ((f: Filters) => Filters)) =>
    setState((s) => ({ ...s, filters: typeof f === 'function' ? f(s.filters) : f })), []);

  const value = useMemo<Store>(() => ({
    state, feedback, dialogTarget, editingFeedback,
    setFilters,
    resetFilters: () => setFilters(emptyFilters()),
    setPrefs: (p) => setState((s) => ({ ...s, prefs: { ...s.prefs, ...p } })),
    setLast: (id) => setState((s) => (s.lastCompetency === id ? s : { ...s, lastCompetency: id })),
    toggleFavorite: (id) => setState((s) => ({ ...s, favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id] })),
    setNote: (id, text) => setState((s) => {
      const notes = { ...s.notes };
      if (text.trim()) notes[id] = text; else delete notes[id];
      return { ...s, notes };
    }),
    addFeedback: (e) => setFeedback((l) => [e, ...l]),
    updateFeedback: (id, patch) => setFeedback((l) => l.map((e) => (e.feedbackId === id ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e))),
    removeFeedback: (id) => setFeedback((l) => l.filter((e) => e.feedbackId !== id)),
    setFeedbackStatus: (ids, status) => setFeedback((l) => l.map((e) => (ids.includes(e.feedbackId) ? { ...e, status } : e))),
    openFeedback: (t) => { setEditing(null); setDialogTarget(t); },
    editFeedback: (e) => { setEditing(e); setDialogTarget({ competencyId: e.competencyId, elementId: e.elementId, elementType: e.elementType, elementLabel: e.elementLabel, subject: e.subject, gradeBand: e.gradeBand, aiMode: e.aiMode, preview: e.contentSnapshot }); },
    closeFeedback: () => { setDialogTarget(null); setEditing(null); },
    resetSettings: () => setState((s) => ({ ...defaultState(), favorites: s.favorites, notes: s.notes })),
    deleteAll: () => { clearAllLocalData(); setState(defaultState()); setFeedback([]); },
    importWorkspace: (ws, mode) => {
      if (mode === 'replace') { setState(ws.state); setFeedback(ws.feedback); return; }
      const m = mergeWorkspace(state, feedback, ws);
      setState(m.state); setFeedback(m.feedback);
    },
  }), [state, feedback, dialogTarget, editingFeedback, setFilters]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
