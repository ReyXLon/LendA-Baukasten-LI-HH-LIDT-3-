export type Ampel = 'ROT' | 'GELB' | 'GRÜN';
export type AiMode = 'ohneki' | 'mitki';
export type GradeBand = '5-6' | '7-8' | '9-10' | 'S1-S2' | 'S3-S4';
export type ReviewStatus = 'draft' | 'editorial' | 'subject-reviewed' | 'classroom-tested' | 'approved';

export interface ExampleRevision { problem: string; reason: string; original: { topic: string; action: string } }
export interface ExampleCard {
  /** Gesetzt, wenn das Beispiel in v0.6 redaktionell überarbeitet wurde. Der Originaltext bleibt hier erhalten. */
  revision?: ExampleRevision;
  id: string;
  subject: string;
  subjectId: string;
  gradeOriginal: string;
  gradeBands: GradeBand[];
  level: number | null;
  levelTitle: string | null;
  topic: string;
  action: string;
}
export interface TermItem { term: string; text: string }
export interface ToolValue { name: string; why: string; how: string }
export interface WithoutAI {
  headline: string; explanation: string; example: string;
  concepts: TermItem[]; indicators: string[]; pitfalls: TermItem[];
  toolValue: ToolValue[]; can: string[]; examples: ExampleCard[];
}
export interface WithAI {
  headline: string; ampel: Ampel | null; explanation: string; example: string;
  indicators: string[]; examples: ExampleCard[];
}
export interface AfbComponent { id: string; afb: 'I' | 'II' | 'III'; task: string; evidence: string; revision?: { reason: string; original: { task: string; evidence: string } } }
export interface Preparation { id: string; number: number; title: string; duration: string; learners: string; method: string }
export interface Variant { id: string; title: string; fields: { label: string; text: string }[] }
export interface Kel {
  id: string; title: string; ampel: Ampel | null;
  products: { label: string; text: string }[];
  processDocuments: string | null;
  aiRules: { label: string; text: string }[];
}
export interface Assessment {
  crossSubject: string;
  visible: { result: string; features: string[] };
  components: AfbComponent[];
  preparation: Preparation[];
  variants: Variant[];
  formatChoice: string;
  kel: Kel;
  trainingQuestion: string;
}
export interface Competency {
  id: string; areaId: string; groupId: string; title: string;
  kmkWording: string; statement: string;
  withoutAI: WithoutAI; withAI: WithAI; assessment: Assessment;
  metadata: { reviewStatus: ReviewStatus; sourceFile: string; sourceVersion: string };
}
export interface Group { id: string; areaId: string; title: string; iconSvg: string; competencyIds: string[] }
export type Block = { type: 'p'; text: string } | { type: 'list'; ordered: boolean; items: string[] };
export interface Area {
  schemaVersion: number; id: string; number: number; name: string; orientation: string;
  sourceFile: string; sourceMeta: string[]; basis: string;
  glance: { intro: string; levelNote: string; newInUpdate: string[] };
  guide: { title: string; blocks: Block[] }[];
  closing: { title: string; blocks: Block[] }[];
  groups: Group[]; competencies: Competency[];
}

export type TabKey = 'ohne-ki' | 'mit-ki' | 'lenda' | 'alle';
export type Route =
  | { kind: 'home' }
  | { kind: 'area'; id: string }
  | { kind: 'group'; id: string }
  | { kind: 'competency'; id: string; tab: TabKey; example?: string }
  | { kind: 'baukasten'; view: 'voll' | 'beispiele' }
  | { kind: 'favorites' }
  | { kind: 'feedback' }
  | { kind: 'legal'; page: 'impressum' | 'datenschutz' }
  | { kind: 'search'; q: string }
  | { kind: 'notfound'; hash: string };

export interface Filters {
  subjects: string[];      // subjectId
  grades: GradeBand[];
  modes: AiMode[];         // leer = beide
  areas: string[];         // areaId, leer = alle
  formats: string[];       // ka-papier | ka-hybrid | kel-hybrid
  afb: ('I' | 'II' | 'III')[];
  parts: Part[];           // sichtbare Bausteine in der Gesamtansicht, leer = alle
}
export type Part = 'info' | 'ampel' | 'beispiele' | 'vorbereitung' | 'bausteine' | 'pruefung';

export type FeedbackStatus = 'local' | 'exported' | 'mail-handed-over' | 'submitted' | 'failed';
export interface FeedbackEntry {
  feedbackId: string; schemaVersion: number; applicationVersion: string; contentRevision: string;
  competencyId: string; competencyTitle: string; elementId: string; elementType: string; elementLabel: string;
  subject: string | null; gradeBand: string | null; aiMode: string | null;
  category: string; feedback: string; suggestion: string; source: string;
  timestamp: string; updatedAt: string; deepLink: string; contentSnapshot: string;
  status: FeedbackStatus;
  /** Version des konkreten Inhaltselements zum Zeitpunkt der Rückmeldung (v0.6). Fehlt bei älteren Rückmeldungen. */
  contentVersion?: string;
  /** Bearbeitungsstand durch die Redaktion, Standard „neu“. */
  processingStatus?: 'neu' | 'in-pruefung' | 'umgesetzt' | 'abgelehnt';
}
export interface FeedbackTarget {
  competencyId: string; elementId: string; elementType: string; elementLabel: string;
  subject?: string | null; gradeBand?: string | null; aiMode?: string | null; preview: string;
}
export interface Prefs { textSize: 'normal' | 'large'; reducedMotion: boolean; filterOpen: boolean; navOpen: boolean; mailTo: string }
export interface UserState {
  schemaVersion: number;
  filters: Filters; lastCompetency: string | null;
  favorites: string[]; notes: Record<string, string>;
  prefs: Prefs;
}
