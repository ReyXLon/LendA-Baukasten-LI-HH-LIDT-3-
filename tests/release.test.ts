import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { competencies, allExamples } from '../src/data';
import { curricularOf, curricularLevelsOf, pilotFile, statusOf, semantic, semanticOf } from '../src/services/quality';
import curriculum from '../src/data/quality/curriculum-index.json';
import revisions from '../src/data/quality/example-revisions.json';

const root = new URL('..', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), 'utf-8');
const revs = (revisions as unknown as { revisions: Record<string, { outcome: string; openChecks?: string[] }> }).revisions;
const prio = read('docs/qualitaet/vorpruefung-beispiele.csv').trim().split(/\r?\n/).slice(1).map((l) => l.split(';')).filter((c) => Number(c[9]) >= 60).map((c) => c[0]);

describe('v0.6 Abgleich der priorisierten Fachbeispiele (Inhalts-ID)', () => {
  it('alle 330 priorisierten IDs existieren im Datenbestand und sind bearbeitet', () => {
    const ids = new Set(allExamples.map((e) => e.id));
    expect(prio.length).toBe(330);
    for (const id of prio) { expect(ids.has(id), id).toBe(true); expect(revs[id], id).toBeDefined(); expect(['revised', 'kept']).toContain(revs[id].outcome); }
  });
  it('jede überarbeitete Karte trägt eine offene fachliche Prüfung (keine künstliche Freigabe)', () => {
    for (const [id, r] of Object.entries(revs)) if (r.outcome === 'revised') expect(r.openChecks?.length ?? 0, id).toBeGreaterThan(0);
  });
});

describe('v0.6.1 drei curriculare Bezugsebenen', () => {
  it('fachlicher Bezug und Gegenstandsbezug sind nie „am Original belegt“ ohne menschliche Prüfung und werden nicht aus dem digitalen Bezug abgeleitet', () => {
    for (const e of allExamples) {
      const lv = curricularLevelsOf(e.id);
      expect(lv.fachlich, e.id).not.toBe('verified');
      expect(lv.gegenstand, e.id).not.toBe('verified');
      expect(lv.fachlich, e.id).not.toBe('explicit');
      if (lv.fachlich === 'semantic') expect(semanticOf(e.id)!.refs.fachlich.length, e.id).toBeGreaterThan(0);
      if (lv.gegenstand === 'semantic') expect(semanticOf(e.id)!.refs.gegenstand.length, e.id).toBeGreaterThan(0);
    }
  });
});

describe('v0.6.1 semantisch begründete Zuordnungen', () => {
  const docIds = new Set([...(curriculum as unknown as { documents: { id: string }[] }).documents.map((d) => d.id), ...Object.keys(semantic.documents)]);
  const ids = new Set(allExamples.map((e) => e.id));
  it('jede Referenz hat bekanntes Dokument, Seite, Wortlaut und passende Dimension', () => {
    expect(Object.keys(semantic.refs).length).toBeGreaterThanOrEqual(50);
    for (const [id, r] of Object.entries(semantic.refs)) {
      expect(docIds.has(r.doc), id).toBe(true);
      expect(r.page, id).toBeGreaterThan(0);
      expect(r.quote.length, id).toBeGreaterThan(15);
      expect(['digital', 'fachlich', 'gegenstand']).toContain(r.dim);
    }
  });
  it('jedes zugeordnete Beispiel existiert, hat Begründung und Referenzen der richtigen Dimension, nur Sekundarstufe I', () => {
    for (const [eid, x] of Object.entries(semantic.examples)) {
      expect(ids.has(eid), eid).toBe(true);
      expect(x.rationale.length, eid).toBeGreaterThan(30);
      expect(['hoch', 'mittel', 'niedrig']).toContain(x.confidence);
      expect(x.digital.length + x.fachlich.length + x.gegenstand.length, eid).toBeGreaterThan(0);
      for (const k of x.digital) expect(semantic.refs[k].dim, eid).toBe('digital');
      for (const k of x.fachlich) expect(semantic.refs[k].dim, eid).toBe('fachlich');
      for (const k of x.gegenstand) expect(semantic.refs[k].dim, eid).toBe('gegenstand');
      expect(/^S/.test(allExamples.find((e) => e.id === eid)!.gradeOriginal), eid).toBe(false);
    }
  });
  it('Fächer der Pilotauswertung sind abgedeckt, AuB nutzt nur den aktuellen Stadtteilschulplan 2024', () => {
    const subjects = new Set(Object.keys(semantic.examples).map((i) => allExamples.find((e) => e.id === i)!.subjectId));
    for (const s of ['englisch', 'deutsch', 'religion', 'musik', 'pgw-aub', 'informatik']) expect(subjects.has(s), s).toBe(true);
    expect(Object.values(semantic.documents).every((d) => d.stand === 'Hamburg 2024')).toBe(true);
  });
});

describe('v0.6.1 Prüfungsdidaktik 1.1.1', () => {
  it('KA hybrid beschreibt keine Beispielsuche, die in der Abfolge fehlt', () => {
    const v = pilotFile.pilots['1.1.1'].eignung.variants['ka-hybrid'];
    expect(JSON.stringify(v)).not.toMatch(/Beispielsuche/);
  });
});

describe('v0.6 Prüfqualität', () => {
  it('Raster verweisen auf Nachweise, jede Stufenliste hat vier Stufen', () => {
    for (const [id, p] of Object.entries(pilotFile.pilots)) {
      expect(p.rubrics.length, id).toBeGreaterThan(0);
      for (const r of p.rubrics) { expect(r.levels.length, id).toBe(4); expect(r.evidence.length, id).toBeGreaterThan(0); }
    }
  });
  it('AFB III ist nicht identisch mit AFB II', () => {
    for (const [id, p] of Object.entries(pilotFile.pilots)) { const a = p.alignment.afb; expect(a.III, id).not.toBe(a.II); expect(a.III.length, id).toBeGreaterThan(10); }
  });
  it('kein Inhalt ist institutionell freigegeben', () => {
    for (const c of competencies) expect(statusOf(c.id).release, c.id).toBe('draft');
  });
});

describe('v0.6 Versionskennzeichnung', () => {
  it('Titel, Header, Footer, package.json und README nennen v0.6.x', () => {
    expect(read('index.html')).toContain('v0.6.1 · Entwicklungsstand');
    expect(read('src/components/common/Header.tsx')).toContain('v0.6.1 · Entwicklungsstand');
    expect(read('src/components/common/Footer.tsx')).toContain('v0.6.1 · Entwicklungsstand');
    expect(JSON.parse(read('package.json')).version).toBe('0.6.1');
    expect(read('README.md')).toMatch(/^# LendA-Baukasten v0\.6\.1/);
    for (const f of ['src/App.tsx', 'src/components/landing/Landing.tsx', 'src/components/legal/LegalPages.tsx']) expect(read(f), f).not.toMatch(/v0\.5/);
  });
});

describe.skipIf(!process.env.STATS)('Kennzahlen (nur mit STATS=1)', () => {
  it('schreibt docs/qualitaet/v0.6-kennzahlen.json', () => {
    const perSubject: Record<string, Record<string, number>> = {};
    const lvl: Record<string, Record<string, number>> = { digital: {}, fachlich: {}, gegenstand: {} };
    for (const e of allExamples) {
      const r = curricularOf(e.id), l = curricularLevelsOf(e.id);
      const s = (perSubject[e.subject] ??= { verified: 0, plausible: 0, semantisch: 0, offen: 0 }); s[l.digital === 'verified' ? 'verified' : l.digital === 'explicit' || l.digital === 'semantic' || l.fachlich === 'semantic' || l.gegenstand === 'semantic' ? 'semantisch' : r.status === 'plausible' ? 'plausible' : 'offen']++;
      for (const k of ['digital', 'fachlich', 'gegenstand'] as const) lvl[k][l[k]] = (lvl[k][l[k]] ?? 0) + 1;
    }
    const p = Object.values(pilotFile.pilots);
    const out = {
      kompetenzen: competencies.length, fachbeispiele: allExamples.length,
      pruefqualitaet: p.length, formate: p.reduce((a, x) => a + Object.keys(x.eignung.variants).length, 0),
      raster: p.length, mehrdimensional: p.filter((x) => x.rubrics.length > 1).length,
      priorisiert: prio.length, ueberarbeitet: Object.values(revs).filter((r) => r.outcome === 'revised').length, beibehalten: Object.values(revs).filter((r) => r.outcome === 'kept').length,
      bezugsebenen: lvl, jeFach: perSubject,
    };
    writeFileSync(new URL('docs/qualitaet/v0.6-kennzahlen.json', root), JSON.stringify(out, null, 1));
  });
});
