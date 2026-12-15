import { describe, it, expect } from 'vitest';
import { competencies } from '../src/data';
import { pilotFile } from '../src/services/quality';

const RANK: Record<string, number> = { GRÜN: 0, GELB: 1, ROT: 2 };

describe('Konsistenz der KI-Ampel', () => {
  it('KEL (Prüfung mit Live-KI) ist nie freier als die Ampel „mit KI“', () => {
    for (const c of competencies) {
      const k = c.assessment.kel.ampel, m = c.withAI.ampel;
      if (k && m) expect(RANK[k], c.id).toBeGreaterThanOrEqual(RANK[m]);
    }
  });
  it('Bei Pilotkompetenzen stimmt die KEL-Ampel mit dem Kontext „Prüfung mit Live-KI“ überein', () => {
    for (const [id, p] of Object.entries(pilotFile.pilots)) {
      const c = competencies.find((x) => x.id === id)!;
      expect(c.assessment.kel.ampel, id).toBe(p.ki.contexts.mitLive.light);
    }
  });
  it('Überarbeitete Prüfbausteine behalten das Original und einen Grund', () => {
    const rev = competencies.flatMap((c) => c.assessment.components).filter((x) => x.revision);
    expect(rev.length).toBeGreaterThan(0);
    for (const x of rev) { expect(x.revision!.reason.length).toBeGreaterThan(20); expect(x.revision!.original.task).not.toBe(x.task); }
  });
});

describe('Qualitätsarchitektur vollständig', () => {
  it('Alle 65 Kompetenzen haben Prüfqualitätseinträge mit mindestens einem Bewertungskriterium', () => {
    expect(Object.keys(pilotFile.pilots).length).toBe(competencies.length);
    for (const c of competencies) { const p = pilotFile.pilots[c.id]; expect(p, c.id).toBeDefined(); expect(p.rubrics.length, c.id).toBeGreaterThan(0); }
  });
});
