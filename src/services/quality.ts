import type { Competency } from '../types';
import semanticJson from '../data/quality/semantic-links.json';
import type { SemanticFile, SemanticRef, SemanticExample, CurricularLevels, LevelStatus, CurricularRecord, Provenance, QualityOverrides, QualityStatus } from '../types/quality';
import overridesJson from '../data/quality/overrides.json';

export const overrides = overridesJson as unknown as QualityOverrides;
export const DEFAULT_STATUS: QualityStatus = { source: 'none', review: 'none', trial: 'none', release: 'draft' };

/** Status eines Inhalts (Kompetenz, Beispielkarte, Baustein). Ohne eingetragenen Nachweis immer Entwurf. */
export const statusOf = (id: string): QualityStatus => ({ ...DEFAULT_STATUS, ...(overrides.status[id] ?? {}) });

import kmkJson from '../data/quality/kmk-zuordnung.json';
import fundJson from '../data/quality/bp-fundstellen.json';
import { exampleById } from '../data';
const fund = (fundJson as unknown as { docs: Record<string, Record<string, { page: number; quote: string }>> }).docs;
const kmk = (kmkJson as unknown as { docs: Record<string, { listPage: number | null; codes: Record<string, number> }> }).docs;
export const bpDocIdOf = (subjectId: string, gradeOriginal: string) => `bp-${/^S/.test(gradeOriginal) ? 'gym-sek2' : 'gym-sek1'}-${subjectId}`;

/** Curriculare Einordnung eines Fachbeispiels. Eintrag in overrides.json hat Vorrang. Sonst abgeleitet aus der Aufstellung „dem Fach zugeordnete KMK-Kompetenzen“ im Bildungsplan, soweit der Plan sie ausweist. Standard: offen. */
export const curricularOf = (exampleId: string): CurricularRecord => {
  const o = overrides.curricular[exampleId];
  if (o) return { exampleId, ...o };
  const e = exampleById.get(exampleId);
  if (e) {
    const doc = bpDocIdOf(e.subjectId, e.gradeOriginal);
    const k = kmk[doc];
    if (k && k.listPage) {
      const code = e.competencyId, page = k.codes[code];
      if (page) return { exampleId, status: 'verified', basis: 'kmk-zuordnung', reference: { document: doc, locator: `PDF-Seite ${page}: Aufstellung der dem Fach zugeordneten KMK-Kompetenzen, Eintrag ${code}` } };
      return { exampleId, status: 'open', reference: null, note: `Der Bildungsplan führt die Kompetenz ${code} (Aufstellung auf PDF-Seite ${k.listPage}) nicht als dem Fach zugeordnet auf. Fachbezug prüfen.` };
    }
    const f = fund[doc]?.[e.competencyId];
    if (f) return { exampleId, status: 'verified', basis: 'einzelstelle', reference: { document: doc, locator: `PDF-Seite ${f.page}: „${f.quote}“` }, note: 'Der Plan nennt diese Teilkompetenz im Wortlaut des KMK-Rahmens. Ob das einzelne Beispiel fachlich dazu passt, ist noch zu prüfen.' };
  }
  return { exampleId, status: 'open', reference: null };
};

export const semantic = semanticJson as unknown as SemanticFile;
/** Semantisch begründete Zuordnung (v0.6.1) mit aufgelösten Referenzen, falls vorhanden. */
export const semanticOf = (exampleId: string): (SemanticExample & { refs: { digital: SemanticRef[]; fachlich: SemanticRef[]; gegenstand: SemanticRef[] } }) | null => {
  const x = semantic.examples[exampleId];
  if (!x) return null;
  const pick = (ids: string[]) => ids.map((i) => semantic.refs[i]);
  return { ...x, refs: { digital: pick(x.digital), fachlich: pick(x.fachlich), gegenstand: pick(x.gegenstand) } };
};

/** Drei Bezugsebenen. Digitaler Bezug: am Wortlaut belegt, im Plan ausdrücklich genannt oder semantisch begründet. Fachlicher Bezug und Gegenstandsbezug werden nie aus dem digitalen Bezug abgeleitet, sondern nur über eine eigene Fundstelle (semantic-links.json) oder einen Eintrag nach menschlicher Prüfung gesetzt; sonst „noch zu prüfen“ bzw. „offen“. Fach „PGW / AuB“: Gymnasium nur PGW; der AuB-Anteil stützt sich, wo vorhanden, auf den Stadtteilschulplan Berufliche Orientierung. */
export const curricularLevelsOf = (exampleId: string): CurricularLevels => {
  const r = curricularOf(exampleId);
  const sem = semanticOf(exampleId);
  let digital: LevelStatus = r.status === 'verified' ? 'verified' : r.status === 'plausible' ? 'plausible' : 'open';
  if (digital !== 'verified' && sem && sem.refs.digital.length) digital = sem.refs.digital.some((x) => x.explicit) ? 'explicit' : 'semantic';
  const fachlich: LevelStatus = r.fachlich ?? (sem && sem.refs.fachlich.length ? 'semantic' : r.status === 'verified' ? 'to-check' : 'open');
  const gegenstand: LevelStatus = r.gegenstand ?? (sem && sem.refs.gegenstand.length ? 'semantic' : 'open');
  return { digital, fachlich, gegenstand };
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

/* ---- Pilotdaten ---- */
import type { PilotFile, PilotEntry, SourceDoc, AiContextId, VariantId } from '../types/quality';
import pilotsJson from '../data/quality/pilots.json';
import sourcesJson from '../data/quality/sources.json';
export const pilotFile = pilotsJson as unknown as PilotFile;
export const sources = sourcesJson as unknown as Record<string, SourceDoc>;
export const pilotOf = (id: string): PilotEntry | undefined => pilotFile.pilots[id];

export const AI_CONTEXTS: AiContextId[] = ['unterricht', 'uebung', 'ohneLive', 'mitLive', 'vorgelegt', 'eigenleistung'];
export const VARIANT_IDS: VariantId[] = ['ka-papier', 'ka-hybrid', 'kel-hybrid'];

/** Strukturprüfung der Pilotdaten. Prüft Form und Verweise, keine fachliche Richtigkeit. */
export function validatePilots(f: PilotFile, comps: Competency[]): string[] {
  const err: string[] = [];
  const byId = new Map(comps.map((c) => [c.id, c]));
  const roles = new Set(['tutor', 'sparring', 'feedback', 'assistenz', 'kreativ', 'analysegegenstand', 'vorgelegtesMaterial', 'pruefungshilfsmittel', 'ersatz']);
  const refs = (id: string, r: { id: string; locator: string }[], where: string) => {
    if (!r.length) err.push(`${id}: ${where} ohne Quellenbezug`);
    for (const s of r) { if (!sources[s.id]) err.push(`${id}: ${where} unbekannte Quelle ${s.id}`); if (!s.locator.trim()) err.push(`${id}: ${where} Quelle ohne Fundstelle`); }
  };
  for (const [id, p] of Object.entries(f.pilots)) {
    const c = byId.get(id); if (!c) { err.push(`Pilot für unbekannte Kompetenz ${id}`); continue; }
    const al = p.alignment;
    for (const k of ['assessable', 'notAssessable'] as const) if (!al[k].trim()) err.push(`${id}: Alignment ${k} leer`);
    for (const k of ['I', 'II', 'III'] as const) if (!al.afb[k].trim()) err.push(`${id}: AFB-Begründung ${k} leer`);
    refs(id, al.sources, 'Alignment');
    for (const v of VARIANT_IDS) {
      const e = p.eignung.variants[v];
      if (!e) { err.push(`${id}: Eignung ${v} fehlt`); continue; }
      if (!['A', 'B', 'C', 'D'].includes(e.level)) err.push(`${id}: Eignung ${v} ungültige Stufe`);
      if (!e.reason.trim() || !e.limits.trim() || !e.digitalShare.trim()) err.push(`${id}: Eignung ${v} unvollständig`);
      if (e.level === 'B' && !e.conditions.length) err.push(`${id}: Eignung ${v} Stufe B braucht Bedingungen`);
      if (!c.assessment.variants.some((x) => x.id.endsWith(v))) err.push(`${id}: Variante ${v} existiert nicht im Baustein`);
    }
    refs(id, p.eignung.sources, 'Eignung');
    for (const cx of AI_CONTEXTS) {
      const k = p.ki.contexts[cx];
      if (!k) { err.push(`${id}: KI-Kontext ${cx} fehlt`); continue; }
      const applicable = k.applicable !== false;
      if (applicable && !['GRÜN', 'GELB', 'ROT'].includes(k.light ?? '')) err.push(`${id}: KI-Kontext ${cx} ohne Ampel`);
      if (!applicable && k.light !== null) err.push(`${id}: KI-Kontext ${cx} nicht anwendbar, aber mit Ampel`);
      if (applicable && (!k.reason.trim() || !k.allowed.trim() || !k.notAllowed.trim())) err.push(`${id}: KI-Kontext ${cx} unvollständig`);
      if (k.roles.some((r) => !roles.has(r))) err.push(`${id}: KI-Kontext ${cx} unbekannte Rolle`);
      if (cx === 'mitLive' && (!k.documentation || !k.ownWork)) err.push(`${id}: Live-KI braucht Dokumentation und Eigenleistungsnachweis`);
      if (cx === 'mitLive' && k.light === 'GRÜN') err.push(`${id}: Live-KI in der Prüfung nicht ohne Bedingungen „grün“`);
    }
    if (!p.ki.redCase.description.trim() || !p.ki.redCase.why.trim()) err.push(`${id}: Beispiel für ungeeignete Nutzung fehlt`);
    refs(id, p.ki.sources, 'KI-Regeln');
    if (!p.rubrics?.length) err.push(`${id}: mindestens ein Bewertungskriterium nötig`);
    const rids = new Set<string>();
    for (const r of p.rubrics ?? []) {
      if (!r.id || rids.has(r.id)) err.push(`${id}: Kriterium-ID fehlt oder doppelt`); rids.add(r.id);
      if (!r.criterion.trim()) err.push(`${id}/${r.id}: Kriterium ohne Bezeichnung`);
      if (r.levels.length !== 4 || r.levels.some((l) => !l.trim())) err.push(`${id}/${r.id}: Raster braucht vier Stufen`);
      if (new Set(r.levels).size !== 4) err.push(`${id}/${r.id}: Rasterstufen nicht unterscheidbar`);
      if (!r.notRated.trim()) err.push(`${id}/${r.id}: Raster ohne Angabe, was nicht bewertet wird`);
      if (!r.evidence.length) err.push(`${id}/${r.id}: Kriterium ohne Prüfbaustein`);
      for (const e of r.evidence) if (!c.assessment.components.some((x) => x.id === e)) err.push(`${id}/${r.id}: Raster verweist auf unbekannten Baustein ${e}`);
    }
  }
  return err;
}
