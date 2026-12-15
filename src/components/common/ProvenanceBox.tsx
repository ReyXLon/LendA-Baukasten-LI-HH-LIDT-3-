import type { Competency } from '../../types';
import { provenanceOf, statusOf } from '../../services/quality';

const L = {
  source: { none: 'keine Quelle erfasst', secondary: 'Sekundärfassung', verified: 'Wortlaut am Original geprüft' },
  review: { none: 'ungeprüft', 'ai-precheck': 'KI-Vorprüfung', editorial: 'redaktionell geprüft', subject: 'fachlich geprüft' },
  trial: { none: 'nicht erprobt', planned: 'Erprobung geplant', tested: 'erprobt' },
  release: { draft: 'Entwurf', approved: 'freigegeben' },
} as const;

/** Zurückhaltende, einklappbare Herkunfts- und Statusangabe je Kompetenz. */
export function ProvenanceBox({ c }: { c: Competency }) {
  const p = provenanceOf(c); const s = statusOf(c.id);
  const page = p.verification === 'verified' ? /Seite (\d+)/.exec(p.verificationNote ?? '')?.[1] : undefined;
  return (
    <details className="prov">
      <summary>Herkunft und Status <span className="prov-chip">{L.release[s.release]}</span></summary>
      <dl className="prov-dl">
        <div><dt>Originalwortlaut</dt><dd>{p.originalWording}<span className="prov-note">{p.verification === 'verified' ? 'Am Original geprüft.' : p.verificationNote}</span></dd></div>
        <div><dt>Referenzdokument</dt><dd>KMK-Kompetenzrahmen „Bildung in der digitalen Welt“, Aktualisierung im Kontext Künstlicher Intelligenz, Beschluss der Bildungsministerkonferenz vom <time dateTime="2026-10-16">16.10.2026</time>{page ? `, Seite ${page}` : ''}.<span className="prov-note">{p.verification === 'verified' ? 'Seitenangabe aus dem maschinellen Wortlautabgleich mit dem Original.' : 'Wortlaut noch nicht am Original geprüft.'}</span></dd></div>
        <div><dt>Redaktionelle Konkretisierung</dt><dd>„{p.editorialConcretization}“<span className="prov-note">Formulierung des LendA-Projekts, kein Bestandteil des Originalwortlauts.</span></dd></div>
        <div><dt>Qualitätsstatus</dt><dd className="prov-chips">
          <span className="prov-chip" title="Quelle">Quelle: {L.source[s.source]}</span>
          <span className="prov-chip" title="Prüfung">Prüfung: {L.review[s.review]}</span>
          <span className="prov-chip" title="Erprobung">Erprobung: {L.trial[s.trial]}</span>
          <span className="prov-chip" title="Freigabe">Freigabe: {L.release[s.release]}</span>
          <span className="prov-note">Vier unabhängige Angaben. Eine KI-Vorprüfung ersetzt keine fachliche Freigabe.</span></dd></div>
      </dl>
    </details>
  );
}
