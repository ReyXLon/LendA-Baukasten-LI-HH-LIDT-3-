import { useMemo, useState } from 'react';
import { versionState } from '../../services/contentVersion';
import type { FeedbackEntry } from '../../types';
import { useStore } from '../../hooks/store';
import { STATUS_LABEL, toCsv, toJson, download, entryAsText, FileExportProvider, HttpFeedbackProvider, mailProvider, unconfiguredProviders } from '../../services/feedback';
import { Icon } from '../common/Badges';

export function FeedbackBasket() {
  const { feedback, removeFeedback, editFeedback, setFeedbackStatus, state } = useStore();
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const stamp = new Date().toISOString().slice(0, 10);

  const groups = useMemo(() => {
    const m = new Map<string, FeedbackEntry[]>();
    for (const e of feedback) { const k = `${e.competencyId} · ${e.competencyTitle}`; (m.get(k) ?? m.set(k, []).get(k)!).push(e); }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'de', { numeric: true }));
  }, [feedback]);

  const chosen = sel.size ? feedback.filter((e) => sel.has(e.feedbackId)) : feedback;
  const mail = mailProvider(state.prefs.mailTo);
  const noteScope = sel.size ? `${sel.size} ausgewählte` : 'alle';

  const doJson = async () => { const r = await FileExportProvider.submit(chosen); setFeedbackStatus(chosen.map((e) => e.feedbackId), r.status); setMsg({ kind: 'ok', text: r.message }); };
  const doCsv = () => { download(`lenda-feedback-${stamp}.csv`, 'text/csv;charset=utf-8', toCsv(chosen)); setFeedbackStatus(chosen.map((e) => e.feedbackId), 'exported'); setMsg({ kind: 'ok', text: 'CSV-Datei erzeugt (Formeln in Zellen sind entschärft). Es hat keine Übermittlung stattgefunden.' }); };
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const pending = chosen.filter((e) => e.status !== 'submitted');
  const doSend = async () => {
    if (!consent || !pending.length) return;
    setSending(true);
    const r = await HttpFeedbackProvider.submit(pending);
    setFeedbackStatus(pending.map((e) => e.feedbackId), r.status);
    setSending(false); if (r.ok) setConsent(false);
    setMsg({ kind: r.ok ? 'ok' : 'err', text: r.message });
  };
  const doMail = async () => { const r = await mail.submit(chosen); if (r.ok) setFeedbackStatus(chosen.map((e) => e.feedbackId), r.status); setMsg({ kind: r.ok ? 'info' : 'err', text: r.message }); };
  const copyOne = async (e: FeedbackEntry) => { try { await navigator.clipboard.writeText(entryAsText(e)); setMsg({ kind: 'ok', text: 'Rückmeldung kopiert.' }); } catch { setMsg({ kind: 'err', text: 'Kopieren nicht möglich.' }); } };

  return (
    <div>
      <div className="overview-head"><h1>Feedback-Sammelkorb</h1>
        <p style={{ margin: 0 }}>{feedback.length} Rückmeldung(en), nur lokal in diesem Browser gespeichert. Nichts wird automatisch übertragen.</p></div>
      {feedback.length > 0 && (
        <>
          <div className="toolbar no-print" aria-label="Export">
            <button className="btn small primary" onClick={doJson}>JSON exportieren ({noteScope})</button>
            <button className="btn small" onClick={doCsv}>CSV für Excel ({noteScope})</button>
            <button className="btn small" onClick={doMail} disabled={!mail.available()} title={mail.available() ? '' : 'Empfängeradresse in den Einstellungen festlegen'}>E-Mail vorbereiten</button>
            {HttpFeedbackProvider.available() && <button className="btn small primary" onClick={doSend} disabled={!consent || sending || pending.length === 0} aria-describedby="send-consent">{sending ? 'Wird übermittelt …' : `Zentral übermitteln (${pending.length})`}</button>}
            <button className="btn small" onClick={() => window.print()}><Icon name="print" /> Drucken</button>
            <button className="btn small ghost" onClick={() => setSel(new Set(sel.size === feedback.length ? [] : feedback.map((e) => e.feedbackId)))}>{sel.size === feedback.length ? 'Auswahl aufheben' : 'Alle auswählen'}</button>
          </div>
          {HttpFeedbackProvider.available() && (
            <label className="check no-print" id="send-consent"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />Ich willige ein, dass die {noteScope} Rückmeldung(en) an die zentrale Sammelstelle des Projekts gesendet werden. Es dürfen keine personenbezogenen Daten enthalten sein; bitte Texte vorher prüfen. Das Senden erfolgt nur auf diesen Klick.</label>
          )}
          {!mail.available() && <p className="filter-scope no-print">E-Mail-Übergabe: In den Einstellungen eine Empfängeradresse eintragen. Weitere Wege ({unconfiguredProviders.map((p) => p.id.replace('Provider', '')).join(', ')}) sind vorbereitet, aber nicht eingerichtet.</p>}
        </>
      )}
      {msg && <div className={`notice ${msg.kind}`} role="status">{msg.text}</div>}
      {feedback.length === 0 && <p className="empty">Noch keine Rückmeldungen. An Inhalten gibt es die Schaltfläche „Feedback“.</p>}
      {groups.map(([k, list]) => (
        <section className="fb-group" key={k} aria-label={k}>
          <h2>{k}</h2>
          {list.map((e) => (
            <article className="fb-item" key={e.feedbackId}>
              <div className="meta">
                <label className="check no-print" style={{ minHeight: 24 }}><input type="checkbox" checked={sel.has(e.feedbackId)} onChange={() => setSel((s) => { const n = new Set(s); if (n.has(e.feedbackId)) n.delete(e.feedbackId); else n.add(e.feedbackId); return n; })} /><span className="sr-only">Auswählen</span></label>
                <strong>{e.category}</strong><span>{e.elementLabel}</span>{e.subject && <span>Fach: {e.subject}</span>}{e.gradeBand && <span>Jg {e.gradeBand}</span>}
                <span className={`status ${e.status}`}>{STATUS_LABEL[e.status]}</span>
                <VersionBadge e={e} />
                <time dateTime={e.timestamp}>{new Date(e.timestamp).toLocaleString('de-DE')}</time>
              </div>
              <p style={{ margin: '4px 0' }}>{e.feedback}</p>
              {e.suggestion && <p style={{ margin: '4px 0' }}><strong>Vorschlag:</strong> {e.suggestion}</p>}
              {e.source && <p style={{ margin: '4px 0' }}><strong>Quelle:</strong> {e.source}</p>}
              <div className="toolbar no-print" style={{ margin: '8px 0 0' }}>
                <a className="btn small" href={e.deepLink.replace(/^.*#/, '#')}>Zur Stelle</a>
                <button className="btn small" onClick={() => editFeedback(e)}>Bearbeiten</button>
                <button className="btn small" onClick={() => copyOne(e)}>Kopieren</button>
                <button className="btn small danger" onClick={() => { if (window.confirm('Diese Rückmeldung löschen?')) removeFeedback(e.feedbackId); }}>Löschen</button>
              </div>
            </article>
          ))}
        </section>
      ))}
      <p className="filter-scope no-print">JSON-Export: <code>{toJson([]).length > 0 ? 'lenda-feedback' : ''}</code> mit feedbackId, competencyId, elementId, category, subject … zur späteren Auswertung nach Fach, Kompetenz und Kategorie.</p>
    </div>
  );
}

const VERSION_TEXT = {
  aktuell: ['Bezieht sich auf die aktuelle Inhaltsversion', 'ok'],
  veraltet: ['Inhalt wurde seitdem überarbeitet: Rückmeldung bezieht sich auf eine frühere Version', 'warn'],
  unbekannt: ['Inhaltsversion bei der Rückmeldung nicht erfasst', 'none'],
  entfallen: ['Inhalt existiert in dieser Fassung nicht mehr', 'warn'],
} as const;
function VersionBadge({ e }: { e: FeedbackEntry }) {
  const [t, k] = VERSION_TEXT[versionState(e)];
  return <span className={`fb-ver fb-ver-${k}`} title={e.contentVersion ? `Version ${e.contentVersion}` : undefined}>{t}</span>;
}
