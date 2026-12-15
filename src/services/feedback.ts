import type { FeedbackEntry, FeedbackStatus } from '../types';

export const CATEGORIES = [
  'Fachliche Korrektur', 'Curriculare Zuordnung', 'Jahrgangsangemessenheit', 'Methodische Umsetzung', 'Prüfungsdidaktik',
  'Werkzeug oder App', 'KI-bezogene Rückmeldung', 'Verständlichkeit', 'Layout, Bedienung oder technischer Fehler',
  'Verbesserungsvorschlag', 'Positives Feedback', 'Sonstiges',
];
/** Frühere Kategorien (bis v0.5/Zwischenstand v0.6) werden in bereits gespeicherten Rückmeldungen unverändert angezeigt und beim Auswerten den neuen zugeordnet. */
export const LEGACY_CATEGORY: Record<string, string> = {
  'Bildungsplanbezug': 'Curriculare Zuordnung', 'Kompetenzzuordnung': 'Curriculare Zuordnung', 'Digitale Kompetenzzuordnung': 'Curriculare Zuordnung',
  'AFB-Zuordnung': 'Prüfungsdidaktik', 'Prüfungsanforderung': 'Prüfungsdidaktik', 'Bewertung und Nachweisbarkeit': 'Prüfungsdidaktik',
  'Praxistauglichkeit': 'Methodische Umsetzung', 'Layout und Bedienbarkeit': 'Layout, Bedienung oder technischer Fehler', 'Technischer Fehler': 'Layout, Bedienung oder technischer Fehler',
};
export const categoryOf = (c: string) => LEGACY_CATEGORY[c] ?? c;
export const STATUS_LABEL: Record<FeedbackStatus, string> = {
  local: 'lokal gespeichert',
  exported: 'exportiert',
  'mail-handed-over': 'an E-Mail-Programm übergeben',
  submitted: 'zentral übermittelt (bestätigt)',
  failed: 'Übermittlung fehlgeschlagen',
};

/** CSV: Formelinjektion verhindern (Excel/LibreOffice) und Semikolon-Trennung für deutsche Excel-Versionen. */
export function csvCell(v: unknown): string {
  let s = String(v ?? '').replace(/\r?\n/g, ' ↵ ');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}
const CSV_COLS: (keyof FeedbackEntry)[] = [
  'feedbackId', 'competencyId', 'competencyTitle', 'elementId', 'elementType', 'elementLabel', 'subject', 'gradeBand', 'aiMode',
  'category', 'feedback', 'suggestion', 'source', 'timestamp', 'deepLink', 'contentSnapshot', 'schemaVersion', 'applicationVersion', 'contentRevision', 'contentVersion', 'processingStatus', 'status',
];
export function toCsv(list: FeedbackEntry[]): string {
  const head = CSV_COLS.map(csvCell).join(';');
  const rows = list.map((e) => CSV_COLS.map((c) => csvCell(e[c])).join(';'));
  return '﻿' + [head, ...rows].join('\r\n');
}
export function toJson(list: FeedbackEntry[]): string {
  return JSON.stringify({ kind: 'lenda-feedback', schemaVersion: 1, exportedAt: new Date().toISOString(), entries: list }, null, 2);
}
export function entryAsText(e: FeedbackEntry): string {
  return [
    `Kompetenz ${e.competencyId} · ${e.competencyTitle}`,
    `Abschnitt: ${e.elementLabel}${e.subject ? ` · Fach: ${e.subject}` : ''}${e.gradeBand ? ` · Jahrgang: ${e.gradeBand}` : ''}${e.aiMode ? ` · ${e.aiMode}` : ''}`,
    `Kategorie: ${e.category}`, '', e.feedback,
    e.suggestion ? `\nVorschlag: ${e.suggestion}` : '', e.source ? `Quelle: ${e.source}` : '', `Link: ${e.deepLink}`,
  ].filter((x) => x !== '').join('\n');
}

export function download(name: string, mime: string, data: string) {
  const url = URL.createObjectURL(new Blob([data], { type: mime }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ----- Austauschbare Übermittlung ----- */
export interface SubmitResult { ok: boolean; status: FeedbackStatus; message: string }
export interface FeedbackProvider {
  id: string; label: string;
  /** false = nicht eingerichtet; die Oberfläche bietet den Weg dann nicht an. */
  available(): boolean;
  submit(entries: FeedbackEntry[]): Promise<SubmitResult>;
}

export const FileExportProvider: FeedbackProvider = {
  id: 'file', label: 'Als Datei exportieren (JSON)', available: () => true,
  async submit(entries) {
    download(`lenda-feedback-${new Date().toISOString().slice(0, 10)}.json`, 'application/json', toJson(entries));
    return { ok: true, status: 'exported', message: 'Datei wurde erzeugt. Eine Übermittlung hat nicht stattgefunden.' };
  },
};

export function mailProvider(to: string): FeedbackProvider {
  return {
    id: 'mail', label: 'E-Mail vorbereiten', available: () => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to),
    async submit(entries) {
      const body = entries.map(entryAsText).join('\n\n----------\n\n');
      const url = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(`LendA-Baukasten v0.6.1 Rückmeldungen (${entries.length})`)}&body=${encodeURIComponent(body)}`;
      if (url.length > 1800) return { ok: false, status: 'local', message: 'Zu viele Rückmeldungen für eine E-Mail. Bitte als JSON-Datei exportieren und anhängen.' };
      window.location.href = url;
      return { ok: true, status: 'mail-handed-over', message: 'An das E-Mail-Programm übergeben. Ob die Nachricht versendet wurde, ist nicht bekannt.' };
    },
  };
}

/** Gültiger Endpunkt: https, oder http nur für lokale Entwicklung. Leer = nicht eingerichtet. */
export function validEndpoint(u: string | undefined): string | null {
  if (!u) return null;
  try {
    const url = new URL(u);
    if (url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) return url.toString();
  } catch { /* ungültig */ }
  return null;
}

/**
 * Zentrale Sammelstelle über einen konfigurierbaren HTTP-Endpunkt (VITE_FEEDBACK_ENDPOINT, beim Build gesetzt).
 * Kein Token, kein Standardwert. Gesendet wird nur nach bewusster Aktion mit Einwilligung (Oberfläche).
 * Erfolg gilt ausschließlich bei HTTP 2xx UND Antwort {"ok":true}; sonst bleibt der Eintrag lokal (Status „fehlgeschlagen“).
 * Content-Type text/plain vermeidet einen CORS-Preflight (nötig z. B. für Google Apps Script).
 */
export function httpProvider(endpointRaw: string | undefined, timeoutMs = 15000): FeedbackProvider {
  const endpoint = validEndpoint(endpointRaw);
  return {
    id: 'http', label: 'Zentral übermitteln', available: () => endpoint !== null,
    async submit(entries) {
      if (!endpoint) return { ok: false, status: 'failed', message: 'Keine Sammelstelle eingerichtet.' };
      const payload = JSON.stringify({ kind: 'lenda-feedback', schemaVersion: 1, sentAt: new Date().toISOString(), entries: entries.map((e) => ({ ...e, status: 'local' })) });
      const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), timeoutMs);
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: payload, mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctl.signal });
        if (!res.ok) return { ok: false, status: 'failed', message: `Die Sammelstelle hat die Übermittlung abgelehnt (HTTP ${res.status}). Die Rückmeldungen bleiben lokal gespeichert.` };
        let body: { ok?: unknown } | null = null;
        try { body = await res.json(); } catch { /* keine JSON-Antwort */ }
        if (!body || body.ok !== true) return { ok: false, status: 'failed', message: 'Die Sammelstelle hat den Empfang nicht bestätigt. Die Rückmeldungen bleiben lokal gespeichert.' };
        return { ok: true, status: 'submitted', message: `${entries.length} Rückmeldung(en) von der Sammelstelle bestätigt.` };
      } catch (err) {
        const aborted = err instanceof DOMException && err.name === 'AbortError';
        return { ok: false, status: 'failed', message: aborted ? 'Zeitüberschreitung: keine Antwort der Sammelstelle. Die Rückmeldungen bleiben lokal gespeichert.' : 'Die Sammelstelle ist nicht erreichbar. Die Rückmeldungen bleiben lokal gespeichert.' };
      } finally { clearTimeout(timer); }
    },
  };
}
export const HttpFeedbackProvider = httpProvider(import.meta.env.VITE_FEEDBACK_ENDPOINT);

/** Platzhalter für spätere Wege. Bewusst nicht eingerichtet: keine Empfänger, Endpunkte oder Tokens im Repository. */
export const unconfiguredProviders: FeedbackProvider[] = ['GitHubIssueProvider', 'InstitutionalFormProvider'].map((id) => ({
  id, label: id, available: () => false,
  async submit() { return { ok: false, status: 'failed' as const, message: `${id} ist nicht eingerichtet.` }; },
}));
