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
}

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
