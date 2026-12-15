import { describe, it, expect, beforeEach } from 'vitest';
import { loadCollapsed, saveCollapsed, toggleCollapsed, setAllCollapsed } from '../src/services/collapse';

const mem = new Map<string, string>();
beforeEach(() => {
  mem.clear();
  (globalThis as unknown as { sessionStorage: Storage }).sessionStorage = {
    getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k),
    clear: () => mem.clear(), key: () => null, length: 0,
  } as Storage;
});

describe('Einklappen der Unterkompetenzen', () => {
  it('startet ohne eingeklappte Unterkompetenzen', () => { expect(loadCollapsed().size).toBe(0); });
  it('toggle ändert nur die Kopie und ist umkehrbar', () => {
    const a = new Set<string>(); const b = toggleCollapsed(a, '1.2.1');
    expect(a.size).toBe(0); expect(b.has('1.2.1')).toBe(true);
    expect(toggleCollapsed(b, '1.2.1').has('1.2.1')).toBe(false);
  });
  it('speichert und lädt den Zustand (Seitenneuladen)', () => {
    saveCollapsed(new Set(['1.1.1', '2.2.2'])); const l = loadCollapsed();
    expect([...l].sort()).toEqual(['1.1.1', '2.2.2']);
  });
  it('beschädigte oder fremde Werte werden ignoriert', () => {
    mem.set('lenda-baukasten.collapsed.v1', '{kaputt'); expect(loadCollapsed().size).toBe(0);
    mem.set('lenda-baukasten.collapsed.v1', JSON.stringify(['1.1.1', 5, null, { a: 1 }])); expect([...loadCollapsed()]).toEqual(['1.1.1']);
    mem.set('lenda-baukasten.collapsed.v1', '"text"'); expect(loadCollapsed().size).toBe(0);
  });
  it('alle ein- und ausklappen wirkt nur auf die übergebenen IDs (gefilterte Liste), Rest bleibt', () => {
    const s = new Set(['9.9.9']);
    const zu = setAllCollapsed(s, ['1.1.1', '1.1.2'], true);
    expect([...zu].sort()).toEqual(['1.1.1', '1.1.2', '9.9.9']);
    expect([...setAllCollapsed(zu, ['1.1.1', '1.1.2'], false)]).toEqual(['9.9.9']);
  });
  it('ohne sessionStorage (gesperrt) bricht nichts', () => {
    (globalThis as unknown as { sessionStorage: unknown }).sessionStorage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
    expect(loadCollapsed().size).toBe(0); expect(() => saveCollapsed(new Set(['a']))).not.toThrow();
  });
});
