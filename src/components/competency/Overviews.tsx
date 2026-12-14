import { useMemo } from 'react';
import type { Area, Block, Competency, Group } from '../../types';
import { areas, areaById, competencies, competencyById, allExamples, groupById } from '../../data';
import { hrefFor } from '../../services/router';
import { areaAllowed, cardMatches, matchingExampleCount, activeFilterCount, modeAllowed } from '../../services/filters';
import { search, snippetSegments } from '../../services/search';
import { useStore } from '../../hooks/store';
import { Icon } from '../common/Badges';
import { Hl, Inline } from '../common/Inline';

/** Vorschaugrafik, aus den Daten erzeugt: je Kompetenz eine Zeile mit Ohne KI, Mit KI und LendA. */
function BaukastenThumb() {
  const colW = 54, gap = 8, rowH = 7;
  const maxRows = Math.max(...areas.map((a) => a.competencies.length));
  const w = areas.length * (colW + gap) - gap, h = 18 + maxRows * rowH;
  return (
    <svg className="thumb" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Vorschau: sechs Spalten mit allen 65 Kompetenzen">
      {areas.map((a, ai) => (
        <g key={a.id} transform={`translate(${ai * (colW + gap)},0)`}>
          <rect width={colW} height="12" rx="3" fill="#c4e8ad" stroke="#6fae4c" />
          <text x={colW / 2} y="9" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1d2733">{a.number}</text>
          {a.competencies.map((c, i) => (
            <g key={c.id} transform={`translate(0,${18 + i * rowH})`}>
              <rect width={colW / 3 - 1} height={rowH - 2} rx="1.5" fill="#f6cf98" />
              <rect x={colW / 3} width={colW / 3 - 1} height={rowH - 2} rx="1.5" fill="#6a3d9a" />
              <rect x={(colW / 3) * 2} width={colW / 3 - 1} height={rowH - 2} rx="1.5" fill="#1e4d7b" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

function CompCard({ c }: { c: Competency }) {
  const { state, toggleFavorite } = useStore();
  const n = matchingExampleCount(c, state.filters);
  const fav = state.favorites.includes(c.id);
  const filtering = state.filters.subjects.length + state.filters.grades.length > 0;
  return (
    <div className="ov-wrap">
      <a className={`ov-card${filtering && n === 0 ? ' dim' : ''}`} href={hrefFor({ kind: 'competency', id: c.id, tab: 'ohne-ki' })}>
        <span className="no">{c.id}</span>
        <h3>{c.title}</h3>
        <span>{c.statement}</span>
        <span className="meta">{filtering ? `${n} passende Fachbeispiele` : '30 Fachbeispiele · ohne KI, mit KI, LendA'}</span>
      </a>
      <button type="button" className="fb-btn ov-fav" aria-pressed={fav} aria-label={fav ? `${c.id} aus Merkliste entfernen` : `${c.id} merken`} onClick={() => toggleFavorite(c.id)}><Icon name={fav ? 'star-fill' : 'star'} /></button>
    </div>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map((b, i) => b.type === 'p'
    ? <p key={i}><Inline text={b.text} /></p>
    : b.ordered
      ? <ol key={i}>{b.items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ol>
      : <ul key={i}>{b.items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ul>)}</>;
}

function GroupBlock({ g, headingLevel = 2 }: { g: Group; headingLevel?: 2 | 1 }) {
  const H = `h${headingLevel}` as 'h1' | 'h2';
  return (
    <section className="group-section" aria-labelledby={`g-${g.id}`}>
      <H id={`g-${g.id}`}>
        <span className="no">{g.id}</span>
        <a href={hrefFor({ kind: 'group', id: g.id })}>{g.title}</a>
      </H>
      <div className="overview-grid">{g.competencyIds.map((id) => <CompCard key={id} c={competencyById.get(id)!} />)}</div>
    </section>
  );
}

export function Home() {
  const { state } = useStore();
  const vis = areas.filter((a) => areaAllowed(state.filters, a.id));
  const last = state.lastCompetency ? competencyById.get(state.lastCompetency) : null;
  return (
    <div>
      <div className="hero">
        <div className="hero-text">
        <h1>LendA-Baukasten</h1>
        <p>Die digitalen Kompetenzen der KMK, ihre unterrichtliche Entwicklung mit und ohne KI, ihre fachbezogene Anwendung und ihre Überprüfung im Rahmen von Leistungsnachweisen mit digitalen Anteilen (LendA). Entwicklungsstand v0.5: Inhalte sind Entwurf und noch nicht fachlich freigegeben.</p>
        <div className="stats"><div><strong>{areas.length}</strong>Kompetenzbereiche</div><div><strong>{competencies.length}</strong>Unterkompetenzen</div><div><strong>{allExamples.length}</strong>Fachbeispiele</div></div>
        {last && <p style={{ marginTop: 16 }}><a className="btn" href={hrefFor({ kind: 'competency', id: last.id, tab: 'ohne-ki' })}>Zuletzt geöffnet: {last.id} {last.title}</a></p>}
        </div>
        <a className="hero-cta" href="#/baukasten">
          <BaukastenThumb />
          <span className="cta-title">Gesamten LendA-Baukasten öffnen</span>
          <span className="cta-sub">Alle Kompetenzen, Aktivitäten und Prüfungsbausteine in einer Ansicht, mit Filtern für Fächer, Jahrgänge, KEL/KA und mehr</span>
        </a>
      </div>
      <div className="overview-grid">
        {vis.map((a) => (
          <a key={a.id} className="ov-card" href={hrefFor({ kind: 'area', id: a.id })}>
            <span className="no">{a.number}</span><h2>{a.name}</h2><span>{a.orientation}</span>
            <span className="meta">{a.groups.length} Gruppen · {a.competencies.length} Unterkompetenzen</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function AreaOverview({ area }: { area: Area }) {
  return (
    <div>
      <nav aria-label="Navigationspfad" className="crumbs"><ol><li><a href="#/">Start</a></li><li aria-current="page">{area.number} {area.name}</li></ol></nav>
      <div className="overview-head">
        <h1>{area.number} {area.name}</h1>
        {area.orientation && <span className="orient">{area.orientation}</span>}
        <p style={{ margin: 0 }}><Inline text={area.glance.intro} /></p>
      </div>
      <div className="glance">
        <div className="panel"><h2>Stufenmodell</h2><p style={{ margin: 0 }}><Inline text={area.glance.levelNote.replace(/^\*\*Stufenmodell:\*\*\s*/, '')} /></p></div>
        <div className="panel"><h2><span className="new-tag">NEU</span> seit dem KMK-KI-Update</h2><ul>{area.glance.newInUpdate.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
      </div>
      {area.groups.map((g) => <GroupBlock key={g.id} g={g} />)}
      <div className="guide">
        {[...area.guide, ...area.closing].map((r) => (
          <details className="panel" key={r.title}><summary><strong>{r.title}</strong></summary><div style={{ marginTop: 12 }}><Blocks blocks={r.blocks} /></div></details>
        ))}
        <p className="filter-scope">{area.basis}</p>
      </div>
    </div>
  );
}

export function GroupOverview({ group }: { group: Group }) {
  const area = areaById.get(group.areaId)!;
  return (
    <div>
      <nav aria-label="Navigationspfad" className="crumbs"><ol><li><a href="#/">Start</a></li><li><a href={hrefFor({ kind: 'area', id: area.id })}>{area.number} {area.name}</a></li><li aria-current="page">{group.id} {group.title}</li></ol></nav>
      <div className="overview-head"><h1>{group.id} {group.title}</h1><p style={{ margin: 0 }}>{group.competencyIds.length} Unterkompetenzen im Bereich {area.number} {area.name}.</p></div>
      <GroupBlock g={group} />
    </div>
  );
}

export function Favorites() {
  const { state } = useStore();
  const list = state.favorites.map((id) => competencyById.get(id)).filter(Boolean) as Competency[];
  return (
    <div>
      <div className="overview-head"><h1>Merkliste</h1><p style={{ margin: 0 }}>Nur auf diesem Gerät gespeichert.</p>
        {list.length > 0 && <p className="no-print" style={{ margin: '12px 0 0' }}><button className="btn small" onClick={() => window.print()}><Icon name="print" /> Merkliste drucken</button></p>}</div>
      {list.length === 0 ? <p className="empty">Noch nichts gemerkt. Mit dem Stern bei einer Kompetenz legst du sie hier ab.</p> : <div className="overview-grid">{list.map((c) => <CompCard key={c.id} c={c} />)}</div>}
    </div>
  );
}

export function SearchPage({ q }: { q: string }) {
  const { state } = useStore();
  const f = state.filters;
  const hits = useMemo(() => search(q, (d) => {
    if (!areaAllowed(f, d.areaId)) return false;
    if (d.kind === 'example') {
      if (!modeAllowed(f, d.mode!)) return false;
      if (f.subjects.length && !f.subjects.includes(d.subjectId!)) return false;
      if (f.grades.length && !(d.gradeBands ?? []).some((g) => f.grades.includes(g as never))) return false;
    }
    return true;
  }, 80), [q, f]);
  void cardMatches; void groupById;
  return (
    <div>
      <div className="overview-head"><h1>Suche: „{q}“</h1>
        <p style={{ margin: 0 }} role="status">{hits.length} Treffer{activeFilterCount(f) > 0 ? ' (unter Berücksichtigung der aktiven Filter)' : ''}</p></div>
      {hits.length === 0 ? <p className="empty">Keine Treffer. Versuche einen Wortteil oder eine Kompetenznummer wie 1.2.2.</p> : (
        <ul className="results">
          {hits.map((h) => (
            <li className="result" key={h.doc.id}>
              <a className="title" href={hrefFor(h.doc.route)}>{h.doc.title}</a>
              <div className="kind">{h.doc.label} · Fundstelle: {h.field} · Kompetenz {h.doc.competencyId}</div>
              <p className="snip"><Hl segs={snippetSegments(h.snippet, h.terms)} /></p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
