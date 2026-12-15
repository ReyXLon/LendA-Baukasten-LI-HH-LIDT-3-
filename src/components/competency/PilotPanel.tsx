import type { Competency } from '../../types';
import type { AiContextId, AiRole, EignungLevel, VariantId } from '../../types/quality';
import { AI_CONTEXTS, pilotOf, sources, VARIANT_IDS } from '../../services/quality';
import { AmpelBadge } from '../common/Badges';

const LEVEL: Record<EignungLevel, string> = { A: 'Als LendA-Format konzipiert', B: 'Unter Bedingungen als LendA geeignet', C: 'Vorbereitender oder ergänzender Baustein', D: 'Eignung noch zu prüfen' };
const VARIANT: Record<VariantId, string> = { 'ka-papier': 'KA auf Papier', 'ka-hybrid': 'KA hybrid', 'kel-hybrid': 'KEL hybrid' };
const CTX: Record<AiContextId, string> = { unterricht: 'Kompetenzerwerb im Unterricht', uebung: 'Selbstständige Übung', ohneLive: 'Prüfung ohne Live-KI', mitLive: 'Prüfung mit Live-KI', vorgelegt: 'Prüfung mit vorgelegtem KI-Material', eigenleistung: 'Individueller Eigenleistungsnachweis' };
const ROLE: Record<AiRole, string> = { tutor: 'Tutor', sparring: 'Sparringspartner', feedback: 'Feedbackgeber', assistenz: 'Assistenzwerkzeug', kreativ: 'Kreativwerkzeug', analysegegenstand: 'Analysegegenstand', vorgelegtesMaterial: 'Vorgelegtes KI-Material', pruefungshilfsmittel: 'Zugelassenes Prüfungshilfsmittel', ersatz: 'Nicht zulässiger Ersatz der Eigenleistung' };

const Src = ({ refs }: { refs: { id: string; locator: string }[] }) => (
  <p className="pq-src">Quellenbezug: {refs.map((r) => `${sources[r.id]?.title.split(' (')[0] ?? r.id} (${sources[r.id]?.binding}), ${r.locator}`).join('; ')}</p>
);

/** Einklappbare Prüfqualität je Pilotkompetenz: Aussagekraft, LendA-Eignung, KI-Kontexte, Bewertungsraster. Redaktioneller Entwurf. */
export function PilotPanel({ c }: { c: Competency }) {
  const p = pilotOf(c.id);
  if (!p) return null;
  const { alignment: al, eignung: eg, ki, rubrics } = p;
  return (
    <details className="pq">
      <summary>Prüfqualität und Einordnung <span className="prov-chip">Redaktioneller Entwurf, nicht fachlich geprüft</span></summary>

      <h6 className="xb-label">Was sich mit dem Nachweis beurteilen lässt</h6>
      <p className="pq-p"><strong>Beurteilbar:</strong> {al.assessable}</p>
      <p className="pq-p"><strong>Nicht zuverlässig beurteilbar:</strong> {al.notAssessable}</p>
      <ul className="pq-list">{al.risks.map((r) => <li key={r}>{r}</li>)}</ul>
      <dl className="pq-afb">{(['I', 'II', 'III'] as const).map((k) => <div key={k}><dt>AFB {k}</dt><dd>{al.afb[k]}</dd></div>)}</dl>
      {al.openQuestions.map((q) => <p className="pq-open" key={q}>Offene Prüffrage: {q}</p>)}
      <Src refs={al.sources} />

      <h6 className="xb-label">LendA-Eignung je Format</h6>
      <p className="pq-p">Geprüfte digitale Kompetenz: {eg.digitalCompetence}. Einstufung ist eine didaktische Einschätzung, keine Freigabe.</p>
      <div className="pq-grid">{VARIANT_IDS.map((v) => { const e = eg.variants[v]; return (
        <div className="pq-card" key={v}>
          <div className="pq-card-h"><strong>{VARIANT[v]}</strong><span className={`pq-lvl pq-lvl-${e.level}`} title={LEVEL[e.level]}>{e.level}</span></div>
          <p className="pq-lvl-t">{LEVEL[e.level]}</p>
          <p>{e.reason}</p>
          <p><span className="pq-k">Digitaler Anteil</span>{e.digitalShare}</p>
          {e.conditions.length > 0 && <p><span className="pq-k">Rahmenbedingungen</span>{e.conditions.join('; ')}</p>}
          <p><span className="pq-k">Grenzen</span>{e.limits}</p>
        </div>); })}
      </div>
      <Src refs={eg.sources} />

      <h6 className="xb-label">KI-Nutzung nach Kontext</h6>
      <p className="pq-p">Didaktische Einschätzung. Sie ersetzt keine Zulassung: Zulassung, Datenschutz und Prüfungsorganisation entscheidet die Schule. Die Hamburger KI-Leitlinien (Stand April 2024) sind eine Handreichung mit Empfehlungen und keine Vorschrift.</p>
      <div className="pq-ctx">{AI_CONTEXTS.map((id) => { const k = ki.contexts[id]; return (
        <div className="pq-row" key={id}>
          <div className="pq-row-h"><strong>{CTX[id]}</strong>{k.applicable === false ? <span className="pq-na">nicht vorgesehen</span> : <AmpelBadge ampel={k.light} />}</div>
          {k.applicable !== false && <>
            {k.roles.length > 0 && <p className="pq-roles">{k.roles.map((r) => ROLE[r]).join(' · ')}</p>}
            <p><span className="pq-k">Erlaubt</span>{k.allowed}</p>
            <p><span className="pq-k">Nicht erlaubt</span>{k.notAllowed}</p>
            <p><span className="pq-k">Begründung</span>{k.reason}</p>
            {k.documentation && <p><span className="pq-k">Dokumentation</span>{k.documentation}</p>}
            {k.ownWork && <p><span className="pq-k">Eigenleistung</span>{k.ownWork}</p>}
            {k.comparability && <p><span className="pq-k">Vergleichbarkeit</span>{k.comparability}</p>}
            {k.tech && <p><span className="pq-k">Technik</span>{k.tech}</p>}
          </>}
          {k.applicable === false && <p>{k.reason}</p>}
        </div>); })}
        <div className="pq-row pq-red"><div className="pq-row-h"><strong>Ungeeignete Nutzung</strong><AmpelBadge ampel="ROT" /></div><p>{ki.redCase.description}</p><p><span className="pq-k">Begründung</span>{ki.redCase.why}</p></div>
      </div>
      <Src refs={ki.sources} />

      <h6 className="xb-label">Bewertungsraster {rubrics.length > 1 ? `(${rubrics.length} Kriterien, einzeln bewertbar)` : ''}</h6>
      {rubrics.map((ru) => (
        <div key={ru.id} className="pq-rub">
          <p className="pq-p"><strong>Kriterium:</strong> {ru.criterion}. Beschreibende Stufen, keine Notenstufen.</p>
          <ol className="pq-rubric" start={0}>{ru.levels.map((l, i) => <li key={i} value={i}><span className="pq-k">Stufe {i}</span>{l}</li>)}</ol>
          <p className="pq-p"><span className="pq-k">Nicht bewertet</span>{ru.notRated}</p>
          <p className="pq-p"><span className="pq-k">Verbunden mit</span>{ru.evidence.map((e) => c.assessment.components.find((x) => x.id === e)).filter(Boolean).map((x) => `AFB ${x!.afb}`).join(', ')}</p>
        </div>
      ))}
    </details>
  );
}
