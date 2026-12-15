import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { FeedbackEntry } from '../../types';
import { competencyById, CONTENT_REVISION } from '../../data';
import { contentVersionOf } from '../../services/contentVersion';
import { absoluteLink } from '../../services/router';
import { CATEGORIES } from '../../services/feedback';
import { parseWorkspace, exportWorkspace } from '../../services/storage';
import { download } from '../../services/feedback';
import { useStore } from '../../hooks/store';
import { uid } from '../../utils/text';
import { Icon } from '../common/Badges';

export function Modal({ title, onClose, children, foot, labelId }: { title: string; onClose: () => void; children: ReactNode; foot?: ReactNode; labelId: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} aria-labelledby={labelId} onClose={() => { if (ref.current && !ref.current.open) onClose(); }}>
      <div className="dlg-head"><h2 id={labelId}>{title}</h2><button className="icon-btn" aria-label="Schließen" onClick={() => ref.current?.close()}><Icon name="close" /></button></div>
      {children}
      {foot && <div className="dlg-foot">{foot}</div>}
    </dialog>
  );
}

export function FeedbackDialog() {
  const { dialogTarget: t, editingFeedback: edit, closeFeedback, addFeedback, updateFeedback } = useStore();
  const [category, setCategory] = useState(edit?.category ?? '');
  const [feedback, setFeedback] = useState(edit?.feedback ?? '');
  const [suggestion, setSuggestion] = useState(edit?.suggestion ?? '');
  const [source, setSource] = useState(edit?.source ?? '');
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState(0);
  if (!t) return null;
  const c = competencyById.get(t.competencyId)!;

  const save = (another: boolean) => {
    if (!category) return setErr('Bitte eine Kategorie wählen.');
    if (!feedback.trim()) return setErr('Bitte ein Feedback eintragen.');
    setErr('');
    if (edit) { updateFeedback(edit.feedbackId, { category, feedback, suggestion, source }); closeFeedback(); return; }
    const now = new Date().toISOString();
    const entry: FeedbackEntry = {
      feedbackId: uid(), schemaVersion: 1, applicationVersion: __APP_VERSION__, contentRevision: CONTENT_REVISION,
      competencyId: c.id, competencyTitle: c.title, elementId: t.elementId, elementType: t.elementType, elementLabel: t.elementLabel,
      subject: t.subject ?? null, gradeBand: t.gradeBand ?? null, aiMode: t.aiMode ?? null,
      category, feedback: feedback.trim(), suggestion: suggestion.trim(), source: source.trim(),
      timestamp: now, updatedAt: now, deepLink: absoluteLink({ kind: 'competency', id: c.id, tab: t.elementId.includes('-mitki-') ? 'mit-ki' : t.elementId.includes('-lenda-') ? 'lenda' : 'ohne-ki', example: t.elementId === c.id ? undefined : t.elementId }),
      contentSnapshot: t.preview, status: 'local', contentVersion: contentVersionOf(c.id, t.elementId, t.elementType) ?? undefined, processingStatus: 'neu',
    };
    addFeedback(entry);
    if (another) { setFeedback(''); setSuggestion(''); setSource(''); setSaved((n) => n + 1); } else closeFeedback();
  };

  return (
    <Modal title={edit ? 'Rückmeldung bearbeiten' : 'Feedback zu diesem Inhalt'} labelId="fb-title" onClose={closeFeedback}
      foot={<>
        <button className="btn" onClick={closeFeedback}>Abbrechen</button>
        {!edit && <button className="btn" onClick={() => save(true)}>Speichern und weitere erfassen</button>}
        <button className="btn primary" onClick={() => save(false)}>{edit ? 'Änderung speichern' : 'Im Sammelkorb speichern'}</button>
      </>}>
      <form onSubmit={(e) => { e.preventDefault(); save(false); }}>
        <div className="context" aria-label="Kontext der Rückmeldung">
          <dl>
            <dt>Kompetenz</dt><dd>{c.id} · {c.title}</dd>
            <dt>Abschnitt</dt><dd>{t.elementLabel}</dd>
            {t.subject && <><dt>Fach</dt><dd>{t.subject}</dd></>}
            {t.gradeBand && <><dt>Jahrgang</dt><dd>{t.gradeBand}</dd></>}
            {t.aiMode && <><dt>KI-Modus</dt><dd>{t.aiMode}</dd></>}
            <dt>Inhalts-ID</dt><dd>{t.elementId}</dd>
            <dt>Inhaltsversion</dt><dd>{contentVersionOf(c.id, t.elementId, t.elementType) ?? 'nicht erfasst'}</dd>
          </dl>
          <blockquote>{t.preview}</blockquote>
        </div>
        <div className="notice">Bitte keine personenbezogenen Daten von Schülerinnen und Schülern eintragen. Angaben zur eigenen Person sind nicht nötig.</div>
        {saved > 0 && <div className="notice ok" role="status">{saved} Rückmeldung(en) im Sammelkorb gespeichert. Du kannst die nächste erfassen.</div>}
        <div className="field"><label htmlFor="fb-cat">Kategorie <span aria-hidden="true">*</span></label>
          <select id="fb-cat" value={category} onChange={(e) => setCategory(e.target.value)} required aria-invalid={!!err && !category}>
            <option value="">Bitte wählen …</option>{CATEGORIES.map((x, i) => <option key={x} value={x}>{i + 1}. {x}</option>)}</select></div>
        <div className="field"><label htmlFor="fb-text">Feedback <span aria-hidden="true">*</span></label><textarea id="fb-text" value={feedback} onChange={(e) => setFeedback(e.target.value)} required aria-invalid={!!err && !feedback.trim()} /></div>
        <div className="field"><label htmlFor="fb-sug">Konkreter Verbesserungsvorschlag (optional)</label><textarea id="fb-sug" value={suggestion} onChange={(e) => setSuggestion(e.target.value)} /></div>
        <div className="field"><label htmlFor="fb-src">Weiterführende Quelle oder URL (optional)</label><input id="fb-src" type="text" value={source} onChange={(e) => setSource(e.target.value)} /></div>
        {err && <div className="notice err" role="alert">{err}</div>}
        <p className="help" style={{ fontSize: 13, color: 'var(--mute)' }}>Die Rückmeldung wird zunächst nur lokal in diesem Browser gespeichert. Es erfolgt keine automatische Übermittlung.</p>
      </form>
    </Modal>
  );
}

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { state, setPrefs, resetFilters, resetSettings, deleteAll, feedback, importWorkspace } = useStore();
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [pending, setPending] = useState<ReturnType<typeof parseWorkspace> | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  useEffect(() => { document.documentElement.dataset.text = state.prefs.textSize; document.documentElement.dataset.motion = state.prefs.reducedMotion ? 'reduce' : ''; }, [state.prefs]);

  return (
    <Modal title="Einstellungen und Arbeitsstand" labelId="set-title" onClose={onClose} foot={<button className="btn primary" onClick={onClose}>Fertig</button>}>
      <div className="dlg-body">
        <div className="notice info">Alle Einstellungen, Notizen und Rückmeldungen werden nur in diesem Browser und für diese Adresse (Domain) gespeichert. In einem anderen Browser oder auf einer anderen Domain sind sie nicht vorhanden. Zum Übertragen den Arbeitsstand exportieren und importieren.</div>
        <h3>Darstellung</h3>
        <label className="check"><input type="checkbox" checked={state.prefs.textSize === 'large'} onChange={(e) => setPrefs({ textSize: e.target.checked ? 'large' : 'normal' })} />Größere Schrift</label>
        <label className="check"><input type="checkbox" checked={state.prefs.reducedMotion} onChange={(e) => setPrefs({ reducedMotion: e.target.checked })} />Bewegung reduzieren</label>
        <h3 style={{ marginTop: 20 }}>Rückmeldungen per E-Mail</h3>
        <div className="field"><label htmlFor="mailto">Empfängeradresse (selbst festlegen)</label>
          <input id="mailto" type="email" value={state.prefs.mailTo} onChange={(e) => setPrefs({ mailTo: e.target.value })} placeholder="z. B. Adresse des Projektteams" />
          <span className="help">Es ist keine Adresse voreingestellt. Ohne Adresse steht die E-Mail-Übergabe nicht zur Verfügung.</span></div>
        <h3>Meine Auswahl</h3>
        <p>Filter, Favoriten und zuletzt geöffnete Kompetenz werden automatisch gespeichert.</p>
        <div className="toolbar">
          <button className="btn small" onClick={() => { resetFilters(); setMsg({ kind: 'ok', text: 'Filter zurückgesetzt.' }); }}>Filter zurücksetzen</button>
          <button className="btn small" onClick={() => { resetSettings(); setMsg({ kind: 'ok', text: 'Einstellungen zurückgesetzt (Favoriten und Notizen bleiben).' }); }}>Einstellungen zurücksetzen</button>
        </div>
        <h3>Arbeitsstand</h3>
        <div className="toolbar">
          <button className="btn small" onClick={() => { download(`lenda-arbeitsstand-${new Date().toISOString().slice(0, 10)}.json`, 'application/json', JSON.stringify(exportWorkspace(state, feedback), null, 2)); setMsg({ kind: 'ok', text: 'Arbeitsstand exportiert.' }); }}>Arbeitsstand exportieren</button>
          <label className="btn small" style={{ cursor: 'pointer' }}>Arbeitsstand importieren
            <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) setPending(parseWorkspace(await file.text())); }} /></label>
        </div>
        {pending && !pending.ok && <div className="notice err" role="alert">{pending.error}</div>}
        {pending?.ok && (
          <div className="notice" role="alert">
            Datei enthält {pending.ws.state.favorites.length} Favoriten, {Object.keys(pending.ws.state.notes).length} Notizen und {pending.ws.feedback.length} Rückmeldungen. Wie soll importiert werden?
            <div className="toolbar" style={{ marginTop: 8 }}>
              <button className="btn small primary" onClick={() => { importWorkspace(pending.ws, 'merge'); setPending(null); setMsg({ kind: 'ok', text: 'Zusammengeführt. Vorhandene Daten wurden nicht überschrieben.' }); }}>Zusammenführen (empfohlen)</button>
              <button className="btn small danger" onClick={() => { importWorkspace(pending.ws, 'replace'); setPending(null); setMsg({ kind: 'ok', text: 'Arbeitsstand ersetzt.' }); }}>Alles ersetzen</button>
              <button className="btn small" onClick={() => setPending(null)}>Abbrechen</button>
            </div>
          </div>
        )}
        <h3>Daten löschen</h3>
        {!confirmDel ? <button className="btn small danger" onClick={() => setConfirmDel(true)}>Sämtliche lokalen Daten löschen …</button> : (
          <div className="notice err" role="alert">Einstellungen, Favoriten, Notizen und alle Rückmeldungen auf diesem Gerät werden unwiderruflich gelöscht. Exportiere vorher den Arbeitsstand, falls du ihn behalten möchtest.
            <div className="toolbar" style={{ marginTop: 8 }}><button className="btn small danger" onClick={() => { deleteAll(); setConfirmDel(false); setMsg({ kind: 'ok', text: 'Alle lokalen Daten gelöscht.' }); }}>Endgültig löschen</button><button className="btn small" onClick={() => setConfirmDel(false)}>Abbrechen</button></div></div>
        )}
        {msg && <div className={`notice ${msg.kind}`} role="status" style={{ marginTop: 12 }}>{msg.text}</div>}
      </div>
    </Modal>
  );
}

export function HelpDialog({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Hilfe" labelId="help-title" onClose={onClose} foot={<button className="btn primary" onClick={onClose}>Schließen</button>}>
      <div className="dlg-body">
        <div className="notice">LendA-Baukasten v0.6.1 ist ein Entwicklungsstand. Alle Inhalte sind Entwurf und fachlich noch nicht freigegeben. Fach- und Jahrgangsangaben sind didaktische Vorschläge.</div>
        <h3>Navigation</h3><p>Links stehen die Kompetenzbereiche, Gruppen und Unterkompetenzen. Jede Ebene hat eine eigene Übersicht und einen festen Link.</p>
        <h3>Reiter</h3><p>Jede Unterkompetenz hat die Reiter Ohne KI, Mit KI und LendA sowie eine zusammenhängende Leseansicht.</p>
        <h3>Filter</h3><p>Fächer und Jahrgänge wirken auf die Fachbeispielkarten. Mehrfachauswahl ist möglich. Innerhalb einer Gruppe gilt ODER, zwischen Gruppen UND.</p>
        <h3>Suche</h3><p>Die Suche läuft lokal im Browser: Kompetenznummern (z. B. 1.2.2), Titel, Fachbeispiele, Methoden und LendA-Hinweise. Wortteile und kleine Tippfehler werden toleriert.</p>
        <h3>Feedback</h3><p>An vielen Stellen steht eine Feedback-Schaltfläche. Rückmeldungen landen zunächst nur lokal im Sammelkorb und werden erst nach bewusster Aktion exportiert oder per E-Mail übergeben.</p>
        <h3>Tastatur</h3><p>Alle Funktionen sind per Tab, Enter, Leertaste und Pfeiltasten (Reiter) erreichbar. Mit Escape werden Dialoge geschlossen.</p>
      </div>
    </Modal>
  );
}
