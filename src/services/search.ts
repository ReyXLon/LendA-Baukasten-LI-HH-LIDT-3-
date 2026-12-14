import { competencies } from '../data';
import { norm } from '../utils/text';
import type { Route, TabKey, AiMode } from '../types';

export interface SearchDoc {
  id: string; kind: 'competency' | 'example' | 'lenda';
  competencyId: string; areaId: string;
  title: string; label: string;              // Anzeige
  fields: { text: string; weight: number; name: string }[];
  route: Route;
  subjectId?: string; gradeBands?: string[]; mode?: AiMode;
}

const doc = (d: SearchDoc) => d;
export const docs: SearchDoc[] = [];

for (const c of competencies) {
  const w = c.withoutAI, m = c.withAI, a = c.assessment;
  docs.push(doc({
    id: c.id, kind: 'competency', competencyId: c.id, areaId: c.areaId,
    title: `${c.id} ${c.title}`, label: 'Kompetenz',
    route: { kind: 'competency', id: c.id, tab: 'ohne-ki' },
    fields: [
      { text: c.id, weight: 12, name: 'Nummer' },
      { text: c.title, weight: 10, name: 'Titel' },
      { text: c.kmkWording, weight: 6, name: 'KMK-Wortlaut' },
      { text: c.statement, weight: 5, name: 'In einem Satz' },
      { text: w.explanation + ' ' + w.example, weight: 3, name: 'Erklärung' },
      { text: w.concepts.map((x) => `${x.term} ${x.text}`).join(' '), weight: 4, name: 'Schlüsselbegriffe' },
      { text: w.indicators.join(' '), weight: 3, name: 'Indikatoren' },
      { text: w.pitfalls.map((x) => `${x.term} ${x.text}`).join(' '), weight: 2, name: 'Stolpersteine' },
      { text: w.can.join(' '), weight: 2, name: 'Die Lernenden …' },
      { text: w.toolValue.map((x) => `${x.name} ${x.why} ${x.how}`).join(' '), weight: 4, name: 'Werkzeug' },
      { text: [m.headline, m.explanation, m.example, ...m.indicators].join(' '), weight: 3, name: 'Mit KI' },
    ],
  }));
  const addEx = (list: typeof w.examples, mode: AiMode) => {
    const tab: TabKey = mode === 'ohneki' ? 'ohne-ki' : 'mit-ki';
    for (const e of list) {
      docs.push(doc({
        id: e.id, kind: 'example', competencyId: c.id, areaId: c.areaId, mode,
        subjectId: e.subjectId, gradeBands: e.gradeBands,
        title: `${e.subject} · ${e.topic}`, label: `Fachbeispiel ${mode === 'ohneki' ? 'ohne KI' : 'mit KI'} · ${e.gradeOriginal}`,
        route: { kind: 'competency', id: c.id, tab, example: e.id },
        fields: [
          { text: e.topic, weight: 9, name: 'Thema' },
          { text: e.subject, weight: 7, name: 'Fach' },
          { text: e.action, weight: 6, name: 'Unterrichtsaktivität' },
          { text: c.title, weight: 1, name: 'Kompetenz' },
        ],
      }));
    }
  };
  addEx(w.examples, 'ohneki'); addEx(m.examples, 'mitki');

  const lroute = (ex?: string): Route => ({ kind: 'competency', id: c.id, tab: 'lenda', example: ex });
  for (const x of a.components) docs.push(doc({ id: x.id, kind: 'lenda', competencyId: c.id, areaId: c.areaId, title: `AFB ${x.afb}: ${x.task}`, label: `LendA · Prüfungsbaustein AFB ${x.afb}`, route: lroute(x.id),
    fields: [{ text: x.task, weight: 6, name: 'Auftrag' }, { text: x.evidence, weight: 4, name: 'Nachweis' }] }));
  for (const x of a.preparation) docs.push(doc({ id: x.id, kind: 'lenda', competencyId: c.id, areaId: c.areaId, title: x.title, label: 'LendA · Vorbereitende Unterrichtsaktivität', route: lroute(x.id),
    fields: [{ text: x.title, weight: 7, name: 'Titel' }, { text: `${x.learners} ${x.method}`, weight: 4, name: 'Beschreibung' }] }));
  for (const x of a.variants) docs.push(doc({ id: x.id, kind: 'lenda', competencyId: c.id, areaId: c.areaId, title: x.title, label: 'LendA · Prüfungsaufbau', route: lroute(x.id),
    fields: [{ text: x.fields.map((f) => f.text).join(' '), weight: 4, name: x.title }] }));
  docs.push(doc({ id: a.kel.id, kind: 'lenda', competencyId: c.id, areaId: c.areaId, title: `KEL: ${a.kel.title}`, label: 'LendA · KEL', route: lroute(a.kel.id),
    fields: [{ text: a.kel.title, weight: 7, name: 'KEL' }, { text: [...a.kel.products, ...a.kel.aiRules].map((p) => p.text).join(' ') + ' ' + (a.kel.processDocuments ?? ''), weight: 3, name: 'KEL' }] }));
  docs.push(doc({ id: `${c.id}-lenda-overview`, kind: 'lenda', competencyId: c.id, areaId: c.areaId, title: `Prüfen: ${c.title}`, label: 'LendA · Überblick', route: lroute(),
    fields: [{ text: a.crossSubject + ' ' + a.visible.result + ' ' + a.visible.features.join(' ') + ' ' + a.formatChoice + ' ' + a.trainingQuestion, weight: 3, name: 'LendA' }] }));
}

/* ----- Index: normalisierte Felder + Vokabular für Tippfehlertoleranz ----- */
const normFields = docs.map((d) => d.fields.map((f) => ({ ...f, n: norm(f.text) })));
const vocab = new Set<string>();
for (const fs of normFields) for (const f of fs) for (const w of f.n.split(/[^a-z0-9]+/)) if (w.length >= 4) vocab.add(w);
const vocabList = [...vocab];

function lev1(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export interface Hit { doc: SearchDoc; score: number; field: string; snippet: string; terms: string[] }

function expandTerm(t: string): string[] {
  if (t.length < 5) return [t];
  const alts = [t];
  for (const w of vocabList) if (w !== t && lev1(t, w.slice(0, t.length + 1).length > t.length ? w : w)) alts.push(w);
  return alts.slice(0, 12);
}

export function search(query: string, accept: (d: SearchDoc) => boolean = () => true, limit = 60): Hit[] {
  const terms = norm(query).split(/[^a-z0-9.]+/).filter(Boolean);
  if (!terms.length) return [];
  const exp = terms.map((t) => ({ t, alts: [] as string[], lazy: true }));
  const hits: Hit[] = [];
  for (let i = 0; i < docs.length; i++) {
    const d = docs[i];
    if (!accept(d)) continue;
    let total = 0, bestField = '', bestScore = 0, bestText = '';
    let ok = true;
    for (const e of exp) {
      let termScore = 0, tf = '', tt = '';
      for (const f of normFields[i]) {
        let s = 0;
        const idx = f.n.indexOf(e.t);
        if (idx >= 0) {
          s = f.weight * (idx === 0 || !/[a-z0-9]/.test(f.n[idx - 1]) ? 1.4 : 1);
          if (f.n === e.t) s *= 2;
        }
        if (s > termScore) { termScore = s; tf = f.name; tt = f.text; }
      }
      if (!termScore && e.t.length >= 5) {
        if (e.lazy) { e.alts = expandTerm(e.t).slice(1); e.lazy = false; }
        for (const alt of e.alts) for (const f of normFields[i]) if (f.n.includes(alt)) { const s = f.weight * 0.5; if (s > termScore) { termScore = s; tf = f.name; tt = f.text; } }
      }
      if (!termScore) { ok = false; break; }
      total += termScore;
      if (termScore > bestScore) { bestScore = termScore; bestField = tf; bestText = tt; }
    }
    if (!ok) continue;
    if (d.kind === 'competency') total *= 1.15;
    hits.push({ doc: d, score: total, field: bestField, snippet: bestText, terms });
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, limit);
}

/** Schneidet Kontext um die erste Fundstelle aus und liefert Segmente zur Hervorhebung. */
export function snippetSegments(text: string, terms: string[], width = 150): { t: string; hit: boolean }[] {
  const n = norm(text);
  let pos = -1, len = 0;
  for (const t of terms) { const p = n.indexOf(t); if (p >= 0 && (pos < 0 || p < pos)) { pos = p; len = t.length; } }
  // norm() ändert Längen nicht (NFD-Entfernung nur bei Kombizeichen) – bei Abweichung ohne Hervorhebung
  if (n.length !== text.length || pos < 0) return [{ t: text.length > width ? text.slice(0, width) + '…' : text, hit: false }];
  const start = Math.max(0, pos - Math.floor(width / 3));
  const end = Math.min(text.length, start + width);
  const seg: { t: string; hit: boolean }[] = [];
  const slice = text.slice(start, end);
  const ns = n.slice(start, end);
  let i = 0;
  const re = new RegExp(terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  for (const m of ns.matchAll(re)) {
    if (m.index! > i) seg.push({ t: slice.slice(i, m.index), hit: false });
    seg.push({ t: slice.slice(m.index!, m.index! + m[0].length), hit: true });
    i = m.index! + m[0].length;
  }
  if (i < slice.length) seg.push({ t: slice.slice(i), hit: false });
  if (start > 0) seg.unshift({ t: '… ', hit: false });
  if (end < text.length) seg.push({ t: ' …', hit: false });
  void len;
  return seg;
}
