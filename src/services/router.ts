import { useEffect, useState, useCallback } from 'react';
import type { Route, TabKey } from '../types';
import { areaByNumber, groupById, competencyById } from '../data';

const TAB_SLUGS: Record<string, TabKey> = { 'ohne-ki': 'ohne-ki', 'mit-ki': 'mit-ki', lenda: 'lenda', alle: 'alle' };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '');
  const [pathRaw, queryRaw = ''] = h.split('?');
  const parts = pathRaw.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) return { kind: 'home' };
  if (parts[0] === 'baukasten') return { kind: 'baukasten', view: parts[1] === 'beispiele' ? 'beispiele' : 'voll' };
  if (parts[0] === 'merkliste') return { kind: 'favorites' };
  if (parts[0] === 'feedback') return { kind: 'feedback' };
  if (parts[0] === 'impressum' || parts[0] === 'datenschutz') return { kind: 'legal', page: parts[0] };
  if (parts[0] === 'suche') return { kind: 'search', q: new URLSearchParams(queryRaw).get('q') ?? '' };
  if (parts[0] === 'kompetenzen' && parts[1]) {
    const id = parts[1];
    const dots = id.split('.').length;
    if (dots === 1 && areaByNumber.has(id)) return { kind: 'area', id: areaByNumber.get(id)!.id };
    if (dots === 2 && groupById.has(id)) return { kind: 'group', id };
    if (dots === 3 && competencyById.has(id)) {
      return { kind: 'competency', id, tab: TAB_SLUGS[parts[2] ?? ''] ?? 'ohne-ki', example: parts[3] };
    }
  }
  return { kind: 'notfound', hash };
}

export function hrefFor(route: Route): string {
  switch (route.kind) {
    case 'home': return '#/';
    case 'area': return `#/kompetenzen/${route.id.replace('F', '')}`;
    case 'group': return `#/kompetenzen/${route.id}`;
    case 'competency':
      return `#/kompetenzen/${route.id}/${route.tab}${route.example ? `/${route.example}` : ''}`;
    case 'baukasten': return route.view === 'beispiele' ? '#/baukasten/beispiele' : '#/baukasten';
    case 'favorites': return '#/merkliste';
    case 'feedback': return '#/feedback';
    case 'legal': return `#/${route.page}`;
    case 'search': return `#/suche?q=${encodeURIComponent(route.q)}`;
    default: return '#/';
  }
}

/** Vollständige, teilbare URL (ohne Notizen/Feedback) */
export function absoluteLink(route: Route): string {
  const base = window.location.href.split('#')[0];
  return base + hrefFor(route);
}

export function useRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((r: Route) => { window.location.hash = hrefFor(r); }, []);
  return [route, go];
}
