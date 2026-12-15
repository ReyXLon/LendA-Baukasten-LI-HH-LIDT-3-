import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { competencies, allExamples } from '../src/data';
import { curricularOf, curricularLevelsOf, pilotFile, statusOf } from '../src/services/quality';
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

describe('v0.6 drei curriculare Bezugsebenen', () => {
  it('fachlicher Bezug und Gegenstandsbezug werden nie aus dem digitalen Bezug abgeleitet', () => {
    for (const e of allExamples) {
      const lv = curricularLevelsOf(e.id);
      expect(lv.fachlich, e.id).not.toBe('verified');
      expect(lv.gegenstand, e.id).not.toBe('verified');
      if (curricularOf(e.id).status === 'verified') expect(lv.fachlich).toBe('to-check');
      else expect(lv.digital).not.toBe('verified');
    }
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
  it('Titel, Header, Footer, package.json und README nennen v0.6', () => {
    expect(read('index.html')).toContain('v0.6 · Entwicklungsstand');
    expect(read('src/components/common/Header.tsx')).toContain('v0.6 · Entwicklungsstand');
    expect(read('src/components/common/Footer.tsx')).toContain('v0.6 · Entwicklungsstand');
    expect(JSON.parse(read('package.json')).version).toBe('0.6.0');
    expect(read('README.md')).toMatch(/^# LendA-Baukasten v0\.6/);
    for (const f of ['src/App.tsx', 'src/components/landing/Landing.tsx', 'src/components/legal/LegalPages.tsx']) expect(read(f), f).not.toMatch(/v0\.5/);
  });
});

describe.skipIf(!process.env.STATS)('Kennzahlen (nur mit STATS=1)', () => {
  it('schreibt docs/qualitaet/v0.6-kennzahlen.json', () => {
    const perSubject: Record<string, Record<string, number>> = {};
    const lvl = { digital: { verified: 0, plausible: 0, open: 0 }, fachlich: { 'to-check': 0, open: 0, verified: 0 }, gegenstand: { open: 0, verified: 0 } } as Record<string, Record<string, number>>;
    for (const e of allExamples) {
      const r = curricularOf(e.id), l = curricularLevelsOf(e.id);
      const s = (perSubject[e.subject] ??= { verified: 0, plausible: 0, open: 0 }); s[r.status]++;
      lvl.digital[l.digital]++; lvl.fachlich[l.fachlich]++; lvl.gegenstand[l.gegenstand]++;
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
