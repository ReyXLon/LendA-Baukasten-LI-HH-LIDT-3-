import { describe, it, expect } from 'vitest';
import { statusOf, curricularOf, provenanceOf, validateQuality, overrides } from '../src/services/quality';
import { competencies, allExamples } from '../src/data';
import type { QualityOverrides } from '../src/types/quality';

const ids = { ex: new Set(allExamples.map((e) => e.id)), c: new Set(competencies.map((c) => c.id)) };
const base = (): QualityOverrides => ({ schemaVersion: 1, status: {}, curricular: {}, provenance: {} });

describe('Qualitätsmodell', () => {
  it('Standardwerte ohne Eintrag: Entwurf, ungeprüft, curricular offen', () => {
    expect(statusOf('0.0.0')).toEqual({ source: 'none', review: 'none', trial: 'none', release: 'draft' });
    expect(curricularOf(allExamples[0].id)).toMatchObject({ status: 'open', reference: null });
    const p = provenanceOf(competencies[0]);
    expect(p.originalWording).toBe(competencies[0].kmkWording);
  });
  it('gelieferte Overrides sind gültig', () => { expect(validateQuality(overrides, ids.ex, ids.c)).toEqual([]); });
  it('Freigabe verlangt verifizierte Quelle und fachliche Prüfung', () => {
    const o = base(); o.status['1.2.2'] = { release: 'approved' };
    expect(validateQuality(o, ids.ex, ids.c).length).toBe(1);
    o.status['1.2.2'] = { release: 'approved', review: 'subject', source: 'verified' };
    expect(validateQuality(o, ids.ex, ids.c)).toEqual([]);
  });
  it('KI-Vorprüfung ersetzt keine Freigabe', () => {
    const o = base(); o.status['1.2.2'] = { release: 'approved', review: 'ai-precheck', source: 'verified' };
    expect(validateQuality(o, ids.ex, ids.c).length).toBe(1);
  });
  it('„verified“ braucht Fundstelle; Fundstelle nur bei „verified“', () => {
    const id = allExamples[0].id; const o = base();
    o.curricular[id] = { status: 'verified', reference: null };
    expect(validateQuality(o, ids.ex, ids.c).length).toBe(1);
    o.curricular[id] = { status: 'plausible', reference: { document: 'X', locator: 'Y' } };
    expect(validateQuality(o, ids.ex, ids.c).length).toBe(1);
    o.curricular[id] = { status: 'verified', reference: { document: 'Dokument', locator: 'Abschnitt' } };
    expect(validateQuality(o, ids.ex, ids.c)).toEqual([]);
  });
  it('unbekannte IDs werden erkannt', () => {
    const o = base(); o.status['9.9.9'] = {}; o.curricular['x'] = { status: 'open', reference: null };
    expect(validateQuality(o, ids.ex, ids.c).length).toBe(2);
  });
});

describe('Herkunft der Kompetenzwortlaute', () => {
  it('alle 65 Wortlaute sind als am Original geprüft vermerkt (Abgleich mit KMK-Beschluss 16.10.2026)', () => {
    for (const c of competencies) {
      expect(provenanceOf(c).verification, c.id).toBe('verified');
      expect(statusOf(c.id).source, c.id).toBe('verified');
      expect(statusOf(c.id).release, c.id).toBe('draft');
    }
  });
});
