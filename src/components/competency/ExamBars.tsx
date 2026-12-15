import type { ReactNode } from 'react';
import type { Assessment, Kel, Variant, Preparation } from '../../types';
import { AmpelBadge } from '../common/Badges';
import { FORMAT_HELP, FORMAT_SHORT, PREP_HELP, REVIEW_NOTE, type FormatKey } from '../../data/umsetzungshilfe';

const keyOf = (v: Variant): FormatKey => (v.id.endsWith('kel-hybrid') ? 'kel-hybrid' : v.id.endsWith('ka-hybrid') ? 'ka-hybrid' : 'ka-papier');
const field = (v: Variant, label: string) => v.fields.find((f) => f.label === label);
const LEFT = ['Material', 'Zugriff', 'Abfolge'];
const RIGHT = ['Medium', 'Nachweis'];

function Rows({ v, labels }: { v: Variant; labels: string[] }) {
  return <dl className="xb-dl">{labels.map((l) => { const f = field(v, l); return f ? <div key={l}><dt>{l}</dt><dd>{f.text}</dd></div> : null; })}</dl>;
}

export function Umsetzungshilfe({ k, title = 'Umsetzungshilfe' }: { k: FormatKey; title?: string }) {
  const h = FORMAT_HELP[k];
  const cols: [string, string[]][] = [['Vorbereiten', h.vorbereiten], ['Durchführen', h.durchfuehren], ['Bewerten', h.bewerten]];
  return (
    <details className="xb-help" open>
      <summary><span className="xb-draft">Entwurf</span>{title}: so setzt du dieses Format um</summary>
      <p className="xb-lead">{h.lead}</p>
      <div className="xb-steps">
        {cols.map(([t, items], i) => <div key={t}><h6 className="xb-label"><span className="num">{i + 1}</span>{t}</h6><ul>{items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
      </div>
      <p className="xb-note">{REVIEW_NOTE}</p>
    </details>
  );
}

export function KelBlock({ kel }: { kel: Kel }) {
  return (
    <div className="xb-kel">
      <div className="xb-kel-head">Lernprodukte und KI-Regeln · {kel.title} <AmpelBadge ampel={kel.ampel} /></div>
      <div className="xb-split">
        <div><h6 className="xb-label">Lernprodukte</h6><dl className="xb-dl">{kel.products.map((p) => <div key={p.label}><dt>{p.label}</dt><dd>{p.text}</dd></div>)}</dl>
          {kel.processDocuments && <p className="xb-pd"><strong>Prozessdokumente, summativ bewertet:</strong> {kel.processDocuments}</p>}</div>
        <div><h6 className="xb-label">KI-Regeln</h6><dl className="xb-dl">{kel.aiRules.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.text}</dd></div>)}</dl></div>
      </div>
    </div>
  );
}

/** Prüfungsaufbau: je Format ein Querbalken. Links Vorbereitung/Durchführung (Material, Zugriff, Abfolge), rechts Dokumentation/Bewertung (Medium, Nachweis). */
export function VariantBars({ vars, kel, withHelp = true, decorate, after }: {
  vars: Variant[]; kel?: Kel | null; withHelp?: boolean; decorate?: (id: string) => string; after?: (v: Variant) => ReactNode;
}) {
  return (
    <div className="xb-list">
      {vars.map((v) => {
        const k = keyOf(v); const s = FORMAT_SHORT[k];
        return (
          <article key={v.id} id={v.id} className={`xb xb-${k}${decorate ? decorate(v.id) : ''}`} aria-label={v.title}>
            <header className="xb-head"><span className="xb-tag">{s.tag}</span><h5 className="xb-title">{v.title}</h5><span className="xb-sub">{s.sub}</span>{after && <span className="xb-after">{after(v)}</span>}</header>
            <div className="xb-split">
              <div><h6 className="xb-label">Material, Zugriff, Abfolge</h6><Rows v={v} labels={LEFT} /></div>
              <div><h6 className="xb-label">Medium und Nachweis</h6><Rows v={v} labels={RIGHT} /></div>
            </div>
            {k === 'kel-hybrid' && kel && <KelBlock kel={kel} />}
            {withHelp && <Umsetzungshilfe k={k} />}
          </article>
        );
      })}
    </div>
  );
}

export function FormatChoice({ text }: { text: string }) {
  return <div className="xb-choice"><span className="xb-choice-h">Formatwahl</span><p>{text}</p></div>;
}

/** Vorbereitende Unterrichtsaktivitäten als gestapelte Balken: links Titel und Dauer, rechts Lernende und Methodik (Originaltext), darunter Hinweis. */
export function PrepBars({ prep, decorate, after, withHelp = true }: { prep: Preparation[]; decorate?: (id: string) => string; after?: (p: Preparation) => ReactNode; withHelp?: boolean }) {
  return (
    <div className="xb-list">
      {prep.map((p) => {
        const h = PREP_HELP[Math.min(3, Math.max(1, p.number)) as 1 | 2 | 3];
        return (
          <article key={p.id} id={p.id} className={`xb xb-prep${decorate ? decorate(p.id) : ''}`} aria-label={`Aktivität ${p.number}: ${p.title}`}>
            <div className="xb-split xb-prep-split">
              <div className="xb-prep-head"><span className="num">{p.number}</span><div><h5 className="xb-title">{p.title}</h5><span className="xb-sub">{p.duration}</span>{withHelp && <span className="xb-phase">{h.phase}</span>}</div>{after && <span className="xb-after">{after(p)}</span>}</div>
              <dl className="xb-dl"><div><dt>Lernende</dt><dd>{p.learners}</dd></div><div><dt>Methodik</dt><dd>{p.method}</dd></div></dl>
            </div>
            {withHelp && <details className="xb-help"><summary><span className="xb-draft">Entwurf</span>Umsetzungshilfe zu dieser Aktivität</summary><ul>{h.tipp.map((x) => <li key={x}>{x}</li>)}</ul><p className="xb-note">{REVIEW_NOTE}</p></details>}
          </article>
        );
      })}
    </div>
  );
}

export function VisibleBlock({ a }: { a: Assessment }) {
  return (
    <div className="xb-split xb-info">
      <div><h6 className="xb-label">Woran sichtbar</h6><p>{a.visible.result}</p><ul>{a.visible.features.map((x) => <li key={x}>{x}</li>)}</ul></div>
      <div><h6 className="xb-label">Fächerübergreifend</h6><p>{a.crossSubject}</p><h6 className="xb-label">Leitfrage für die Fortbildung</h6><p>{a.trainingQuestion}</p></div>
    </div>
  );
}
