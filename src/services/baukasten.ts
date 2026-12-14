import type { Competency, Filters } from '../types';
import { areas } from '../data';
import { areaAllowed, cardMatches, modeAllowed } from './filters';

export interface BkItem { c: Competency; n: number }
export interface BkList { items: BkItem[]; hidden: number; cards: number }

/** Gefilterte Kompetenzliste der Gesamtansicht (auch für die Sprungnavigation). */
export function buildList(f: Filters): BkList {
  const filtering = f.subjects.length + f.grades.length > 0;
  const items: BkItem[] = [];
  let hidden = 0;
  for (const a of areas) {
    if (!areaAllowed(f, a.id)) continue;
    for (const c of a.competencies) {
      const n = (modeAllowed(f, 'ohneki') ? c.withoutAI.examples.filter((e) => cardMatches(e, f)).length : 0)
        + (modeAllowed(f, 'mitki') ? c.withAI.examples.filter((e) => cardMatches(e, f)).length : 0);
      if (filtering && n === 0) { hidden++; continue; }
      items.push({ c, n });
    }
  }
  return { items, hidden, cards: items.reduce((s, x) => s + x.n, 0) };
}

let pending: string | null = null;
let lastJump = 0;
export const jumpedRecently = () => Date.now() - lastJump < 800;
export const takePendingJump = () => { const p = pending; pending = null; return p; };
/** Springt in der Gesamtansicht zu einer Kompetenz (lädt nach, falls noch nicht gerendert). */
export function jumpTo(id: string) {
  pending = id;
  lastJump = Date.now();
  const onBk = /^#\/(baukasten)?\/?$/.test(window.location.hash) || window.location.hash === '';
  if (!onBk) window.location.hash = '#/';
  window.dispatchEvent(new CustomEvent('bk-jump'));
}
