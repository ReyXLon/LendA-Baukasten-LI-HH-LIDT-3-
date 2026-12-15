import { useMemo, useRef, useState } from 'react';
import type { Route } from '../../types';
import { hrefFor } from '../../services/router';
import { search, snippetSegments } from '../../services/search';
import { useStore } from '../../hooks/store';
import { Icon } from './Badges';
import { Hl } from './Inline';

interface Props {
  go: (r: Route) => void;
  onSettings: () => void;
  onHelp: () => void;
  onToggleNav: () => void;
  onToggleFilter: () => void;
  initialQuery: string;
}

export function Header({ go, onSettings, onHelp, onToggleNav, onToggleFilter, initialQuery }: Props) {
  const { state, feedback } = useStore();
  const [q, setQ] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => (q.trim().length >= 2 ? search(q, undefined, 8) : []), [q]);

  const submit = () => { if (q.trim()) { setOpen(false); go({ kind: 'search', q: q.trim() }); } };

  return (
    <header className="app-header">
      <div className="header-inner">
        <button className="icon-btn" aria-label="Navigation ein- oder ausblenden" onClick={onToggleNav}><Icon name="menu" /></button>
        <a className="brand" href="#/">
          <strong>LendA-Baukasten</strong>
          <span>v0.6.1 · Entwicklungsstand</span>
        </a>
        <div className="search" ref={wrap} role="search"
          onBlur={(e) => { if (!wrap.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
          <Icon name="search" />
          <label className="sr-only" htmlFor="q">Kompetenzen, Themen, Werkzeuge suchen</label>
          <input id="q" type="search" value={q} placeholder="Kompetenzen, Themen, Werkzeuge suchen …" autoComplete="off"
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => { if (e.key === 'Enter') submit(); if (e.key === 'Escape') setOpen(false); }} />
          {open && hits.length > 0 && (
            <div className="search-menu">
              <ul>
                {hits.map((h) => (
                  <li key={h.doc.id}>
                    <a href={hrefFor(h.doc.route)} onClick={() => setOpen(false)}>
                      <strong>{h.doc.title}</strong>
                      <span className="kind">{h.doc.label} · <Hl segs={snippetSegments(h.snippet, h.terms, 70)} /></span>
                    </a>
                  </li>
                ))}
                <li><a className="more" href={hrefFor({ kind: 'search', q })} onClick={() => setOpen(false)}>Alle Treffer anzeigen</a></li>
              </ul>
            </div>
          )}
        </div>
        <div className="header-actions">
          <a className="icon-btn" href="#/merkliste" aria-label="Merkliste"><Icon name="star" /><span className="lbl-txt">Merkliste</span>{state.favorites.length > 0 && <span className="count" aria-label={`${state.favorites.length} Einträge`}>{state.favorites.length}</span>}</a>
          <a className="icon-btn" href="#/feedback" aria-label="Feedback"><Icon name="comment" /><span className="lbl-txt">Feedback</span>{feedback.length > 0 && <span className="count" aria-label={`${feedback.length} Rückmeldungen`}>{feedback.length}</span>}</a>
          <button className="icon-btn" onClick={onToggleFilter} aria-label="Filter ein- oder ausblenden"><Icon name="filter" /><span className="lbl-txt">Filter</span></button>
          <button className="icon-btn" onClick={onSettings} aria-label="Einstellungen"><Icon name="gear" /><span className="lbl-txt">Einstellungen</span></button>
          <button className="icon-btn" onClick={onHelp} aria-label="Hilfe"><Icon name="help" /><span className="lbl-txt">Hilfe</span></button>
        </div>
      </div>
    </header>
  );
}
