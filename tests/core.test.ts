import { describe, it, expect } from 'vitest';
import { csvCell, toCsv } from '../src/services/feedback';
import { cardMatches, emptyFilters } from '../src/services/filters';
import { parseHash, hrefFor } from '../src/services/router';
import { migrateState, parseWorkspace, defaultState, mergeWorkspace, exportWorkspace } from '../src/services/storage';
import { search } from '../src/services/search';
import { competencies, allExamples, subjects, areas } from '../src/data';

describe('Datenbestand (v0.4-Parität)', () => {
  it('65 Unterkompetenzen, 1950 Karten, 15 Fächer, 6 Bereiche', () => {
    expect(areas).toHaveLength(6);
    expect(competencies).toHaveLength(65);
    expect(allExamples).toHaveLength(1950);
    expect(subjects).toHaveLength(15);
    expect(subjects.find((s) => s.id === 'pgw-aub')).toBeTruthy();
  });
  it('IDs sind eindeutig', () => {
    expect(new Set(allExamples.map((e) => e.id)).size).toBe(1950);
  });
});

describe('Feedback-CSV', () => {
  it('entschärft Formelinjektion', () => {
    for (const v of ['=1+1', '+SUM(A1)', '-2', '@x', '\tx']) expect(csvCell(v).startsWith(`"'`)).toBe(true);
    expect(csvCell('normal')).toBe('"normal"');
    expect(csvCell('a"b')).toBe('"a""b"');
  });
  it('erzeugt Kopfzeile', () => { expect(toCsv([]).split('\r\n')[0]).toContain('feedbackId'); });
});

describe('Filter', () => {
  const card = allExamples.find((e) => e.id === '1.2.2-ohneki-englisch')!;
  it('ODER innerhalb, UND zwischen Gruppen, auf derselben Karte', () => {
    const f = emptyFilters();
    f.subjects = ['englisch', 'philosophie']; expect(cardMatches(card, f)).toBe(true);
    f.grades = ['5-6']; expect(cardMatches(card, f)).toBe(false);
    f.grades = ['5-6', '9-10']; expect(cardMatches(card, f)).toBe(true);
  });
});

describe('Routing', () => {
  it('parst Direktlinks', () => {
    expect(parseHash('#/kompetenzen/1')).toEqual({ kind: 'area', id: 'F1' });
    expect(parseHash('#/kompetenzen/1.2')).toEqual({ kind: 'group', id: '1.2' });
    expect(parseHash('#/kompetenzen/1.2.2/mit-ki')).toMatchObject({ kind: 'competency', id: '1.2.2', tab: 'mit-ki' });
    expect(parseHash('#/kompetenzen/9.9.9').kind).toBe('notfound');
    expect(parseHash('#/baukasten/beispiele')).toEqual({ kind: 'baukasten', view: 'beispiele' });
    expect(parseHash('#/baukasten')).toEqual({ kind: 'baukasten', view: 'voll' });
  });
  it('Rundlauf', () => {
    const r = parseHash('#/kompetenzen/1.2.2/lenda/1.2.2-lenda-afb2');
    expect(hrefFor(r)).toBe('#/kompetenzen/1.2.2/lenda/1.2.2-lenda-afb2');
  });
});

describe('Speicher und Import', () => {
  it('migriert beschädigte Zustände auf Standardwerte', () => {
    expect(migrateState(null)).toEqual(defaultState());
    expect(migrateState({ favorites: [1, 'a'], filters: { subjects: 'x' } }).favorites).toEqual(['a']);
  });
  it('lehnt fremde und neuere Dateien ab', () => {
    expect(parseWorkspace('kein json').ok).toBe(false);
    expect(parseWorkspace('{"kind":"x"}').ok).toBe(false);
    expect(parseWorkspace(JSON.stringify({ kind: 'lenda-arbeitsstand', schemaVersion: 99 })).ok).toBe(false);
  });
  it('Zusammenführen überschreibt vorhandene Notizen nicht', () => {
    const cur = { ...defaultState(), notes: { '1.1.1': 'meine' } };
    const other = { ...defaultState(), notes: { '1.1.1': 'fremd', '1.1.2': 'neu' } };
    const p = parseWorkspace(JSON.stringify(exportWorkspace(other, [])));
    if (!p.ok) throw new Error('parse');
    expect(mergeWorkspace(cur, [], p.ws).state.notes).toEqual({ '1.1.1': 'meine', '1.1.2': 'neu' });
  });
});

describe('Suche', () => {
  it('findet Kompetenznummer zuerst', () => { expect(search('1.2.2')[0].doc.competencyId).toBe('1.2.2'); });
  it('Umlaute, Teilwort, Tippfehler', () => {
    expect(search('Praesentation').length).toBeGreaterThan(0);
    expect(search('Tabellenkalk').length).toBeGreaterThan(0);
    expect(search('Algoritmus').length).toBeGreaterThan(0);
  });
});
