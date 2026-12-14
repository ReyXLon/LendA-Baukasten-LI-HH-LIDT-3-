import { useEffect, useMemo, useRef, useState } from 'react';
import type { Competency, ExampleCard } from '../../types';
import { areas, subjects } from '../../data';
import { hrefFor } from '../../services/router';
import { cardMatches, modeAllowed, areaAllowed, activeFilterCount, FORMATS, GRADE_BANDS } from '../../services/filters';
import { useStore } from '../../hooks/store';
import { truncate } from '../../utils/text';
import { AmpelBadge, AfbChip, Level, Icon } from '../common/Badges';
import { FeedbackButton } from './CompetencyView';

const STEP = 6;

function MiniCards({ c, cards, ki }: { c: Competency; cards: ExampleCard[]; ki: boolean }) {
  return (
    <div className="cards">
      {cards.map((e) => (
        <article key={e.id} id={e.id} className={`card${ki ? ' ki' : ''}`} aria-label={`${e.subject}, ${e.topic}`}>
          <div className="card-head"><span className="fach">{e.subject}</span><span className="jg">{e.gradeOriginal}</span></div>
          <Level level={e.level} title={e.levelTitle} />
          <h5 className="thema" style={{ margin: 0 }}>{e.topic}</h5>
          <p className="act" style={{ margin: 0 }}>{e.action}</p>
          <div className="card-foot">
            <FeedbackButton label="" target={{ competencyId: c.id, elementId: e.id, elementType: ki ? 'fachbeispiel-ki' : 'fachbeispiel', elementLabel: `Fachbeispiel ${e.subject}: ${e.topic}`, subject: e.subject, gradeBand: e.gradeOriginal, aiMode: ki ? 'mit KI' : 'ohne KI', preview: truncate(`${e.topic}. ${e.action}`, 280) }} />
          </div>
        </article>
      ))}
    </div>
  );
}

function Block({ c, view }: { c: Competency; view: 'voll' | 'beispiele' }) {
  const { state } = useStore();
  const f = state.filters;
  const ohne = modeAllowed(f, 'ohneki') ? c.withoutAI.examples.filter((e) => cardMatches(e, f)) : [];
  const mit = modeAllowed(f, 'mitki') ? c.withAI.examples.filter((e) => cardMatches(e, f)) : [];
  const a = c.assessment;
  const comps = a.components.filter((x) => !f.afb.length || f.afb.includes(x.afb));
  const vars = a.variants.filter((v) => !v.id.endsWith('kel-hybrid') && (!f.formats.length || f.formats.some((x) => v.id.endsWith(x))));
  const showKel = !f.formats.length || f.formats.includes('kel-hybrid');
  const full = view === 'voll';
  return (
    <section className="bk-comp" id={`bk-${c.id}`} aria-labelledby={`bkh-${c.id}`}>
      <div className="bk-head">
        <span className="no">{c.id}</span>
        <h3 id={`bkh-${c.id}`}><a href={hrefFor({ kind: 'competency', id: c.id, tab: 'ohne-ki' })}>{c.title}</a></h3>
      </div>
      {ohne.length > 0 && <div className="bk-sec ohne"><h4><span className="tag">OHNE KI</span>{ohne.length} Fachbeispiele</h4><MiniCards c={c} cards={ohne} ki={false} /></div>}
      {mit.length > 0 && <div className="bk-sec mit"><h4><span className="tag">MIT KI</span>{mit.length} Fachbeispiele <AmpelBadge ampel={c.withAI.ampel} /></h4><MiniCards c={c} cards={mit} ki /></div>}
      {full && (
        <div className="bk-sec lenda">
          <h4><span className="tag">LENDA</span>Vorbereiten und Prüfen</h4>
          {comps.length > 0 && (
            <table className="afb-table"><tbody>{comps.map((x) => (
              <tr key={x.id}><td><AfbChip afb={x.afb} /></td><td><span className="lbl">Auftrag</span>{x.task}</td><td><span className="lbl">Nachweis</span>{x.evidence}</td></tr>
            ))}</tbody></table>
          )}
          <div className="bk-mini">
            {a.preparation.map((p) => <div key={p.id}><div className="prep-title"><span className="num">{p.number}</span><span>{p.title}<span className="zt">{p.duration}</span></span></div><p style={{ margin: 0 }}>{p.learners}</p></div>)}
          </div>
          <div className="bk-mini">
            {vars.map((v) => <div key={v.id}><div className="vtitle">{v.title}</div><dl className="dl">{v.fields.slice(0, 5).map((x) => <FragmentRow key={x.label} l={x.label} t={x.text} />)}</dl></div>)}
            {showKel && (
              <div className="kel"><div className="vtitle" style={{ color: 'var(--kel)' }}>KEL: {a.kel.title} <AmpelBadge ampel={a.kel.ampel} /></div>
                {a.kel.products.map((p) => <p key={p.label} style={{ margin: '0 0 6px' }}><span className="lbl">{p.label}</span>{p.text}</p>)}
                {a.kel.aiRules.map((r) => <p key={r.label} style={{ margin: '0 0 6px', fontSize: 'var(--fs-0)' }}><span className="lbl">KI-Regel · {r.label}</span>{r.text}</p>)}</div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
function FragmentRow({ l, t }: { l: string; t: string }) { return <><dt>{l}</dt><dd>{t}</dd></>; }

export function Baukasten({ view }: { view: 'voll' | 'beispiele' }) {
  const { state } = useStore();
  const f = state.filters;
  const [limit, setLimit] = useState(STEP);
  const sentinel = useRef<HTMLDivElement>(null);
  const filtering = f.subjects.length + f.grades.length > 0;

  const list = useMemo(() => {
    const out: { c: Competency; n: number }[] = [];
    let hidden = 0;
    for (const a of areas) {
      if (!areaAllowed(f, a.id)) continue;
      for (const c of a.competencies) {
        const n = (modeAllowed(f, 'ohneki') ? c.withoutAI.examples.filter((e) => cardMatches(e, f)).length : 0) + (modeAllowed(f, 'mitki') ? c.withAI.examples.filter((e) => cardMatches(e, f)).length : 0);
        if (filtering && n === 0) { hidden++; continue; }
        out.push({ c, n });
      }
    }
    return { items: out, hidden, cards: out.reduce((s, x) => s + x.n, 0) };
  }, [f, filtering]);

  useEffect(() => setLimit(STEP), [f, view]);
  useEffect(() => {
    const el = sentinel.current; if (!el) return;
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) setLimit((l) => l + STEP); }, { rootMargin: '1200px' });
    io.observe(el); return () => io.disconnect();
  }, [list.items.length, limit]);
  useEffect(() => {
    const before = () => setLimit(Infinity);
    window.addEventListener('beforeprint', before); return () => window.removeEventListener('beforeprint', before);
  }, []);

  const shown = list.items.slice(0, limit);
  const summary = [
    ...f.subjects.map((id) => subjects.find((s) => s.id === id)?.label ?? id),
    ...f.grades.map((g) => 'Jg ' + GRADE_BANDS.find((x) => x.id === g)?.label),
    ...f.modes.map((m) => (m === 'ohneki' ? 'Ohne KI' : 'Mit KI')),
    ...f.formats.map((x) => FORMATS.find((y) => y.id === x)?.label),
    ...f.afb.map((x) => 'AFB ' + x),
    ...f.areas.map((x) => 'Bereich ' + x.replace('F', '')),
  ].join(' · ');
  let lastArea = '';

  return (
    <div className={view === 'beispiele' ? 'bk-compact' : ''}>
      <div className="overview-head"><h1>{view === 'voll' ? 'LendA-Baukasten: Gesamtansicht' : 'LendA-Baukasten: Beispielansicht'}</h1>
        <p style={{ margin: 0 }}>{view === 'voll'
          ? 'Alle Kompetenzen mit Fachbeispielen, vorbereitenden Aktivitäten, Prüfungsbausteinen und KEL in einer Ansicht. Filter wirken auf die Karten und die LendA-Bausteine.'
          : 'Nur Kompetenzname und konkrete Fachbeispiele.'}</p></div>
      <div className="bk-bar" role="region" aria-label="Ansicht und Filterstand">
        <div className="seg" role="group" aria-label="Ansicht wählen">
          <a href="#/baukasten" aria-current={view === 'voll' ? 'page' : undefined}>Gesamtansicht</a>
          <a href="#/baukasten/beispiele" aria-current={view === 'beispiele' ? 'page' : undefined}>Beispielansicht</a>
        </div>
        <button className="btn small" onClick={() => { setLimit(Infinity); setTimeout(() => window.print(), 150); }}><Icon name="print" /> Drucken</button>
        <span className="info" role="status">{list.items.length} Kompetenzen · {list.cards} Fachbeispiele{activeFilterCount(f) ? ` · Filter: ${summary}` : ' · keine Filter aktiv'}{list.hidden ? ` · ${list.hidden} ohne passendes Beispiel ausgeblendet` : ''}</span>
      </div>
      {list.items.length === 0 && <p className="empty">Keine Kompetenz passt zur Filterauswahl. Filter rechts anpassen oder zurücksetzen.</p>}
      {shown.map(({ c }) => {
        const head = c.areaId !== lastArea ? (lastArea = c.areaId, areas.find((a) => a.id === c.areaId)!) : null;
        return (
          <div key={c.id}>
            {head && <h2 className="bk-area">{head.number} {head.name}</h2>}
            <Block c={c} view={view} />
          </div>
        );
      })}
      {limit < list.items.length && <div ref={sentinel} className="bk-sentinel" aria-hidden="true" />}
      {limit < list.items.length && <p className="empty">Weitere Kompetenzen werden beim Scrollen geladen. <button className="btn small" onClick={() => setLimit(Infinity)}>Alle sofort anzeigen</button></p>}
    </div>
  );
}
