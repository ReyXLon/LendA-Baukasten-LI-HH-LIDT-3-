/** Eingeklappte Unterkompetenzen der Baukasten-Ansicht. Nur in sessionStorage (kein Teil von Arbeitsstand-Export oder Datenschutzspeicher), bleibt beim Filtern und Ansichtswechsel erhalten. */
const KEY = 'lenda-baukasten.collapsed.v1';

export const loadCollapsed = (): Set<string> => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  } catch { return new Set(); }
};
export const saveCollapsed = (s: Set<string>): void => {
  try { sessionStorage.setItem(KEY, JSON.stringify([...s])); } catch { /* Speicher gesperrt */ }
};
/** Liefert eine neue Menge; die übergebene bleibt unverändert. */
export const toggleCollapsed = (s: Set<string>, id: string): Set<string> => {
  const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n;
};
export const setAllCollapsed = (s: Set<string>, ids: string[], collapsed: boolean): Set<string> => {
  const n = new Set(s); for (const id of ids) { if (collapsed) n.add(id); else n.delete(id); } return n;
};
