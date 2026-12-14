import { useEffect, useState } from 'react';
import type { Route } from '../../types';
import { areas, competencyById } from '../../data';
import { hrefFor } from '../../services/router';
import { areaAllowed, matchingExampleCount, activeFilterCount } from '../../services/filters';
import { useStore } from '../../hooks/store';
import { Icon } from '../common/Badges';
import { buildList, jumpTo } from '../../services/baukasten';

function pathOf(route: Route): { area?: string; group?: string; comp?: string } {
  if (route.kind === 'area') return { area: route.id };
  if (route.kind === 'group') return { area: 'F' + route.id.split('.')[0], group: route.id };
  if (route.kind === 'competency') {
    const c = competencyById.get(route.id);
    return { area: c?.areaId, group: c?.groupId, comp: route.id };
  }
  return {};
}

export function Navigation({ route }: { route: Route }) {
  const { state } = useStore();
  const f = state.filters;
  const p = pathOf(route);
  const [open, setOpen] = useState<Set<string>>(() => new Set([p.area, p.group].filter(Boolean) as string[]));
  const filtering = f.subjects.length + f.grades.length > 0;

  // aktiven Pfad aufklappen
  useEffect(() => {
    setOpen((o) => { const n = new Set(o); if (p.area) n.add(p.area); if (p.group) n.add(p.group); return n; });
    if (p.comp) requestAnimationFrame(() => document.querySelector('.tree-link[aria-current="page"]')?.scrollIntoView({ block: 'nearest' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.area, p.group, p.comp]);

  const toggle = (id: string) => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const visibleAreas = areas.filter((a) => areaAllowed(f, a.id));
  const total = visibleAreas.reduce((n, a) => n + a.competencies.length, 0);
  const inIndividual = route.kind === 'area' || route.kind === 'group' || route.kind === 'competency';
  const [individual, setIndividual] = useState(inIndividual);
  useEffect(() => { if (inIndividual) setIndividual(true); }, [inIndividual]);
  const bk = buildList(f);
  const shownIds = new Set(bk.items.map((x) => x.c.id));
  const onBk = route.kind === 'home' || route.kind === 'baukasten';
  const [spy, setSpy] = useState<string | null>(null);
  useEffect(() => {
    if (!onBk) { setSpy(null); return; }
    let raf = 0;
    const calc = () => {
      raf = 0;
      let cur: string | null = null;
      for (const el of document.querySelectorAll<HTMLElement>('.bk-comp')) {
        if (el.getBoundingClientRect().top <= 200) cur = el.id.slice(3); else break;
      }
      setSpy((p) => (p === cur ? p : cur));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(calc); };
    window.addEventListener('scroll', on, { passive: true });
    on();
    return () => { window.removeEventListener('scroll', on); if (raf) cancelAnimationFrame(raf); };
  }, [onBk]);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('.jump-list a.cur');
    const box = el?.closest<HTMLElement>('.nav-col');
    if (!el || !box) return;
    const er = el.getBoundingClientRect(), br = box.getBoundingClientRect();
    if (er.top < br.top + 40 || er.bottom > br.bottom - 20) box.scrollTop += er.top - br.top - br.height / 3;
  }, [spy]);

  return (
    <nav aria-label="Kompetenzbereiche" className="panel side nav-col">
      <a className="tree-main" href="#/" aria-current={onBk ? 'page' : undefined}><span>LendA-Baukasten</span></a>
      <p className="filter-scope" aria-live="polite">{bk.items.length} von {total} Kompetenzen in der Gesamtansicht{activeFilterCount(f) > 0 ? ' (gefiltert)' : ''}. Zum Anspringen anklicken:</p>
      {visibleAreas.map((a) => (
        <div key={a.id} className="jump-block">
          <div className="jump-area">{a.number} {a.name}</div>
          {a.groups.map((g) => (
            <div key={g.id}>
              <div className="jump-group"><span className="no">{g.id}</span><span>{g.title}</span></div>
              <ul className="jump-list">
                {g.competencyIds.map((id) => {
                  const c = competencyById.get(id)!;
                  const shown = shownIds.has(id);
                  return (
                    <li key={id}>
                      <a href="#/" className={`${shown ? '' : 'dim'}${spy === id ? ' cur' : ''}`} aria-current={spy === id ? 'location' : undefined}
                        aria-label={`${id} ${c.title}${shown ? '' : ' (durch Filter ausgeblendet)'}`}
                        onClick={(e) => { e.preventDefault(); if (shown) jumpTo(id); }}>
                        <span className="no">{id}</span><span>{c.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      ))}
      <button type="button" className="tog-individual" aria-expanded={individual} aria-controls="tree-individual" onClick={() => setIndividual((v) => !v)}>
        <Icon name="chev" /><span>Digitale Kompetenzen individuell</span>
      </button>
      <div id="tree-individual" hidden={!individual} style={{ marginTop: 8 }}>
      <ul className="tree">
        {visibleAreas.map((a) => {
          const aOpen = open.has(a.id);
          return (
            <li key={a.id}>
              <div className="tree-row">
                <button className="tree-toggle" aria-expanded={aOpen} aria-label={`${a.number} ${a.name} ${aOpen ? 'zuklappen' : 'aufklappen'}`} onClick={() => toggle(a.id)}><Icon name="chev" /></button>
                <a className="tree-link lvl-1" href={hrefFor({ kind: 'area', id: a.id })} aria-current={route.kind === 'area' && route.id === a.id ? 'page' : p.area === a.id ? 'true' : undefined}>
                  <span className="no">{a.number}</span><span>{a.name}</span>
                </a>
              </div>
              {aOpen && (
                <ul>
                  {a.groups.map((g) => {
                    const gOpen = open.has(g.id);
                    return (
                      <li key={g.id}>
                        <div className="tree-row">
                          <button className="tree-toggle" aria-expanded={gOpen} aria-label={`${g.id} ${g.title} ${gOpen ? 'zuklappen' : 'aufklappen'}`} onClick={() => toggle(g.id)}><Icon name="chev" /></button>
                          <a className="tree-link" href={hrefFor({ kind: 'group', id: g.id })} aria-current={route.kind === 'group' && route.id === g.id ? 'page' : p.group === g.id ? 'true' : undefined}>
                            <span className="no">{g.id}</span><span>{g.title}</span>
                          </a>
                        </div>
                        {gOpen && (
                          <ul>
                            {g.competencyIds.map((id) => {
                              const c = competencyById.get(id)!;
                              const n = matchingExampleCount(c, f);
                              return (
                                <li key={id}>
                                  <a className={`tree-link${filtering && n === 0 ? ' dim' : ''}`} href={hrefFor({ kind: 'competency', id, tab: route.kind === 'competency' ? route.tab : 'ohne-ki' })}
                                    aria-current={p.comp === id ? 'page' : undefined}>
                                    <span className="no">{id}</span><span>{c.title}</span>
                                    {filtering && <span className="n" title="passende Fachbeispiele">{n}</span>}
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      </div>
      <ul className="nav-extra">
        <li><a className="tree-link" href="#/merkliste"><span>Merkliste</span><span className="n">{state.favorites.length}</span></a></li>
        <li><a className="tree-link" href="#/feedback"><span>Feedback-Sammelkorb</span></a></li>
      </ul>
    </nav>
  );
}
