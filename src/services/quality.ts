import type { Competency } from '../types';
import type { CurricularRecord, Provenance, QualityOverrides, QualityStatus } from '../types/quality';
import overridesJson from '../data/quality/overrides.json';

export const overrides = overridesJson as unknown as QualityOverrides;
export const DEFAULT_STATUS: QualityStatus = { source: 'none', review: 'none', trial: 'none', release: 'draft' };

/** Status eines Inhalts (Kompetenz, Beispielkarte, Baustein). Ohne eingetragenen Nachweis immer Entwurf. */
export const statusOf = (id: string): QualityStatus => ({ ...DEFAULT_STATUS, ...(overrides.status[id] ?? {}) });

export const curricularOf = (exampleId: string): CurricularRecord => {
  const o = overrides.curricular[exampleId];
  return o ? { exampleId, ...o } : { exampleId, status: 'open', reference: null };
};

export const provenanceOf = (c: Competency): Provenance => {
  const o = overrides.provenance[c.id];
  const verified = o?.verification === 'verified';
  return {
    competencyId: c.id,
    originalWording: c.kmkWording,
    editorialConcretization: c.statement,
    verification: verified ? 'verified' : 'unverified',
    verificationNote: o?.verificationNote ?? 'Wortlaut wie im v0.4-Heft angegeben, noch nicht gegen das Originaldokument geprüft.',
  };
};

/** Regeln für Einträge. Liefert Fehlermeldungen (leer = gültig). */
export function validateQuality(o: QualityOverrides, exampleIds: Set<string>, contentIds: Set<string>): string[] {
  const err: string[] = [];
  for (const [id, s] of Object.entries(o.status)) {
    const st = { ...DEFAULT_STATUS, ...s };
    if (!contentIds.has(id)) err.push(`Status für unbekannte ID ${id}`);
    if (st.release === 'approved' && (st.review !== 'subject' || st.source !== 'verified')) err.push(`${id}: Freigabe nur mit Quelle „verified“ und fachlicher Prüfung`);
    if (st.trial === 'tested' && st.review === 'none') err.push(`${id}: Erprobung ohne vorherige Prüfung`);
  }
  for (const [id, r] of Object.entries(o.curricular)) {
    if (!exampleIds.has(id)) err.push(`Curriculare Einordnung für unbekanntes Beispiel ${id}`);
    if (r.status === 'verified' && (!r.reference || !r.reference.document.trim() || !r.reference.locator.trim())) err.push(`${id}: „verified“ braucht Dokument und Fundstelle`);
    if (r.status !== 'verified' && r.reference) err.push(`${id}: Fundstelle nur bei „verified“`);
  }
  for (const id of Object.keys(o.provenance)) if (!contentIds.has(id)) err.push(`Herkunft für unbekannte Kompetenz ${id}`);
  return err;
}
