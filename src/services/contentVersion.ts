import type { FeedbackEntry } from '../types';
import { competencyById, allExamples, CONTENT_REVISION } from '../data';

/** FNV-1a, 32 Bit, als 8 Hex-Zeichen. Nur zur Erkennung von Änderungen, keine Sicherheitsfunktion. */
export function hash8(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

/** Maßgebliche Quelldaten eines Inhaltselements. null, wenn das Element nicht (mehr) existiert. */
export function resolveContent(competencyId: string, elementId: string, elementType: string): unknown | null {
  const c = competencyById.get(competencyId);
  if (!c) return null;
  const a = c.assessment;
  switch (elementType) {
    case 'kompetenz': return { w: c.kmkWording, s: c.statement };
    case 'kompetenzbeschreibung': { const w = c.withoutAI; return { h: w.headline, e: w.explanation, x: w.example, k: w.concepts }; }
    case 'ki-beispiel': { const m = c.withAI; return { h: m.headline, e: m.explanation, x: m.example, a: m.ampel }; }
    case 'indikatoren': return elementId.includes('-mitki-') ? c.withAI.indicators : c.withoutAI.indicators;
    case 'stolpersteine': return c.withoutAI.pitfalls;
    case 'lernende-koennen': return c.withoutAI.can;
    case 'werkzeug': return c.withoutAI.toolValue;
    case 'bewertung': return a.visible;
    case 'kel-variante': return elementId === a.kel.id ? a.kel : (a.variants.find((v) => v.id === elementId) ?? null);
    case 'ka-variante': return a.variants.find((v) => v.id === elementId) ?? null;
    case 'unterrichtsaktivitaet': return a.preparation.find((p) => p.id === elementId) ?? null;
    case 'afb-aufgabe': return a.components.find((x) => x.id === elementId) ?? null;
    case 'fachbeispiel': case 'fachbeispiel-ki': return allExamples.find((e) => e.id === elementId) ?? null;
    default: return null;
  }
}

/** Inhaltsversion: Stand der Inhaltsreihe plus Kurzprüfsumme des Elements. Ändert sich mit jeder inhaltlichen Überarbeitung. */
export function contentVersionOf(competencyId: string, elementId: string, elementType: string): string | null {
  const x = resolveContent(competencyId, elementId, elementType);
  return x == null ? null : `${CONTENT_REVISION}-${hash8(JSON.stringify(x))}`;
}

export type VersionState = 'aktuell' | 'veraltet' | 'unbekannt' | 'entfallen';
/** Bezieht sich die Rückmeldung auf die aktuell angezeigte Inhaltsversion? */
export function versionState(e: FeedbackEntry): VersionState {
  if (!e.contentVersion) return 'unbekannt';
  const cur = contentVersionOf(e.competencyId, e.elementId, e.elementType);
  if (cur == null) return 'entfallen';
  return cur === e.contentVersion ? 'aktuell' : 'veraltet';
}
