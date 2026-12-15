/** Qualitätsmodell (Entwurf). Vier unabhängige Dimensionen je Inhalt; alles bleibt Entwurf, solange kein Nachweis vorliegt. */
export type SourceDim = 'none' | 'secondary' | 'verified';          // Quelle: keine / Sekundärfassung (z. B. Heft, Abschrift) / am Original geprüft
export type ReviewDim = 'none' | 'ai-precheck' | 'editorial' | 'subject'; // Prüfung (KI-Vorprüfung ist keine fachliche Freigabe)
export type TrialDim = 'none' | 'planned' | 'tested';               // Erprobung
export type ReleaseDim = 'draft' | 'approved';                      // Freigabe
export interface QualityStatus { source: SourceDim; review: ReviewDim; trial: TrialDim; release: ReleaseDim }

/** Curriculare Einordnung je Fachbeispiel. `verified` nur mit Fundstelle im Originaldokument. */
export type CurricularStatus = 'verified' | 'plausible' | 'open';
export interface CurricularRecord {
  exampleId: string;
  status: CurricularStatus;
  /** Pflicht bei `verified`: Dokument und Fundstelle. Niemals erfinden. */
  reference: { document: string; locator: string } | null;
  note?: string;
  /** Art des Belegs: Zuordnung der KMK-Kompetenz zum Fach in der Aufstellung des Bildungsplans, oder eine Einzelstelle (Themenfeld, Kompetenzformulierung). */
  basis?: 'kmk-zuordnung' | 'einzelstelle' | 'redaktionell';
  /** Optional, rückwärtskompatibel: fachlicher Kompetenzbezug und Gegenstandsbezug, nur mit menschlicher Prüfung zu setzen. */
  fachlich?: LevelStatus;
  gegenstand?: LevelStatus;
}

/** v0.6.1: `explicit` = der Plan nennt die digitale Kompetenz oder den KMK-Bereich ausdrücklich; `semantic` = semantisch begründet, Fundstelle am Original, menschliche Prüfung offen. */
/** Drei Bezugsebenen (A2), nicht voneinander abgeleitet. `verified` = am Original belegt, `to-check` = Bezug noch zu prüfen, `unavailable` = Referenz nicht verfügbar, `open` = Bezug noch offen. */
export type LevelStatus = 'verified' | 'explicit' | 'semantic' | 'plausible' | 'to-check' | 'unavailable' | 'open';
export interface CurricularLevels { digital: LevelStatus; fachlich: LevelStatus; gegenstand: LevelStatus }

export interface Provenance {
  competencyId: string;
  /** Wortlaut wie im v0.4-Heft angegeben (Abschrift). */
  originalWording: string;
  /** Redaktionelle Konkretisierung des LendA-Projekts (Satz „a · In einem Satz“). */
  editorialConcretization: string;
  /** Stand der Verifizierung des Wortlauts gegen das Originaldokument. */
  verification: 'unverified' | 'verified';
  verificationNote: string;
}

export interface QualityOverrides {
  schemaVersion: 1;
  status: Record<string, Partial<QualityStatus>>;
  curricular: Record<string, Omit<CurricularRecord, 'exampleId'>>;
  provenance: Record<string, { verification: 'unverified' | 'verified'; verificationNote?: string }>;
}

/* ---- Pilotstrukturen (Entwurf): Alignment, LendA-Eignung, KI-Kontexte, Bewertungsraster ---- */
export interface SourceRef { id: string; locator: string }
export interface SourceDoc { title: string; version: string; scope: string; binding: string; url?: string | null }
export type EignungLevel = 'A' | 'B' | 'C' | 'D'; // A als LendA-Format konzipiert, B unter Bedingungen geeignet, C vorbereitend/ergänzend, D noch zu prüfen
export type VariantId = 'ka-papier' | 'ka-hybrid' | 'kel-hybrid';
export type AiRole = 'tutor' | 'sparring' | 'feedback' | 'assistenz' | 'kreativ' | 'analysegegenstand' | 'vorgelegtesMaterial' | 'pruefungshilfsmittel' | 'ersatz';
export type AiContextId = 'unterricht' | 'uebung' | 'ohneLive' | 'mitLive' | 'vorgelegt' | 'eigenleistung';
export type Light = 'GRÜN' | 'GELB' | 'ROT';
export interface Alignment { assessable: string; notAssessable: string; risks: string[]; afb: { I: string; II: string; III: string }; openQuestions: string[]; sources: SourceRef[] }
export interface EignungVariant { level: EignungLevel; reason: string; digitalShare: string; conditions: string[]; limits: string }
export interface Eignung { digitalCompetence: string; variants: Record<VariantId, EignungVariant>; sources: SourceRef[] }
export interface AiContext { applicable?: boolean; light: Light | null; roles: AiRole[]; allowed: string; notAllowed: string; reason: string; documentation?: string; ownWork?: string; comparability?: string; tech?: string }
export interface KiRules { contexts: Record<AiContextId, AiContext>; redCase: { description: string; why: string }; sources: SourceRef[] }
export interface Rubric { id: string; criterion: string; levels: [string, string, string, string]; evidence: string[]; notRated: string }
export interface PilotEntry { alignment: Alignment; eignung: Eignung; ki: KiRules; rubrics: Rubric[] }
export interface PilotFile { schemaVersion: 1; pilots: Record<string, PilotEntry> }

/* ---- v0.6.1: semantisch begründete Zuordnungen (semantic-links.json) ---- */
export interface SemanticRef { doc: string; dim: 'digital' | 'fachlich' | 'gegenstand'; quote: string; label: string; explicit: boolean; page: number }
export interface SemanticExample { digital: string[]; fachlich: string[]; gegenstand: string[]; confidence: 'hoch' | 'mittel' | 'niedrig'; rationale: string }
export interface SemanticFile { schemaVersion: 1; documents: Record<string, { id: string; title: string; publisher: string; stand: string; scope: string; url: string }>; refs: Record<string, SemanticRef>; examples: Record<string, SemanticExample> }
