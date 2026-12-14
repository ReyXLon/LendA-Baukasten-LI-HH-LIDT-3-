import type { Filters } from '../../types';
import { areas, subjects } from '../../data';
import { PARTS, GRADE_BANDS, FORMATS, AFB_LEVELS, activeFilterCount, toggle } from '../../services/filters';
import { useStore } from '../../hooks/store';
import { Icon } from '../common/Badges';

interface Props { matchCount: number | null; onClose: () => void }

function Group<T extends string>({ title, hint, options, selected, onChange }: {
  title: string; hint?: string;
  options: { id: T; label: string; n?: number }[]; selected: T[]; onChange: (v: T[]) => void;
}) {
  return (
    <fieldset className="filter-group">
      <legend>
        <span>{title}</span>
        <span className="mini">
          <button type="button" className="linklike" onClick={() => onChange(options.map((o) => o.id))}>Alle</button>
          <button type="button" className="linklike" onClick={() => onChange([])} disabled={!selected.length}>Keine</button>
        </span>
      </legend>
      {hint && <p className="filter-scope">{hint}</p>}
      {options.map((o) => (
        <label className="check" key={o.id}>
          <input type="checkbox" checked={selected.includes(o.id)} onChange={() => onChange(toggle(selected, o.id))} />
          <span>{o.label}</span>{o.n != null && <span className="n">{o.n}</span>}
        </label>
      ))}
    </fieldset>
  );
}

export function FilterPanel({ matchCount, onClose }: Props) {
  const { state, setFilters, resetFilters } = useStore();
  const f = state.filters;
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setFilters((cur) => ({ ...cur, [k]: v }));
  const n = activeFilterCount(f);

  const chips: { key: string; label: string; remove: () => void }[] = [
    ...f.subjects.map((id) => ({ key: 's' + id, label: subjects.find((s) => s.id === id)?.label ?? id, remove: () => set('subjects', f.subjects.filter((x) => x !== id)) })),
    ...f.grades.map((id) => ({ key: 'g' + id, label: 'Jg ' + (GRADE_BANDS.find((g) => g.id === id)?.label ?? id), remove: () => set('grades', f.grades.filter((x) => x !== id)) })),
    ...f.modes.map((id) => ({ key: 'm' + id, label: id === 'ohneki' ? 'Ohne KI' : 'Mit KI', remove: () => set('modes', f.modes.filter((x) => x !== id)) })),
    ...f.areas.map((id) => ({ key: 'a' + id, label: 'Bereich ' + id.replace('F', ''), remove: () => set('areas', f.areas.filter((x) => x !== id)) })),
    ...f.formats.map((id) => ({ key: 'f' + id, label: FORMATS.find((x) => x.id === id)?.label ?? id, remove: () => set('formats', f.formats.filter((x) => x !== id)) })),
    ...f.parts.map((id) => ({ key: 'p' + id, label: PARTS.find((x) => x.id === id)?.label ?? id, remove: () => set('parts', f.parts.filter((x) => x !== id)) })),
    ...f.afb.map((id) => ({ key: 'b' + id, label: 'AFB ' + id, remove: () => set('afb', f.afb.filter((x) => x !== id)) })),
  ];

  return (
    <aside className="panel side filter-col" aria-label="Filter">
      <div className="filter-head">
        <h2>Filter {n > 0 && <span className="count" aria-label={`${n} aktive Filter`}>{n}</span>}</h2>
        <button className="btn small" onClick={resetFilters} disabled={n === 0}>Zurücksetzen</button>
        <button className="icon-btn filter-close" aria-label="Filter schließen" onClick={onClose}><Icon name="close" /></button>
      </div>
      <p className="filter-scope" role="status" aria-live="polite">
        {matchCount != null ? `${matchCount} passende Fachbeispiele` : 'Fachbeispiele: Filter wirken auf die Beispielkarten.'}
      </p>
      {chips.length > 0 && (
        <ul className="filter-summary" aria-label="Aktive Filter">
          {chips.map((c) => (
            <li key={c.key} style={{ listStyle: 'none' }}><span className="chip">{c.label}<button type="button" aria-label={`Filter ${c.label} entfernen`} onClick={c.remove}><Icon name="x" /></button></span></li>
          ))}
        </ul>
      )}
      <Group title="Fächer" hint="Mehrfachauswahl, wirkt auf Fachbeispiele" options={subjects.map((s) => ({ id: s.id, label: s.label, n: s.count }))} selected={f.subjects} onChange={(v) => set('subjects', v)} />
      <Group title="Jahrgangsstufen" options={GRADE_BANDS} selected={f.grades} onChange={(v) => set('grades', v)} />
      <Group title="Ohne KI / Mit KI" options={[{ id: 'ohneki', label: 'Ohne KI' }, { id: 'mitki', label: 'Mit KI' }] as { id: 'ohneki' | 'mitki'; label: string }[]} selected={f.modes} onChange={(v) => set('modes', v)} />
      <Group title="Kompetenzbereiche" options={areas.map((a) => ({ id: a.id, label: `${a.number} ${a.name}` }))} selected={f.areas} onChange={(v) => set('areas', v)} />
      <Group title="Angezeigte Inhalte" hint="Gesamtansicht: nur gewählte Bausteine zeigen" options={PARTS} selected={f.parts} onChange={(v) => set('parts', v)} />
      <Group title="LendA-Formate" hint="wirkt auf den Reiter LendA" options={FORMATS} selected={f.formats} onChange={(v) => set('formats', v)} />
      <Group title="AFB" hint="wirkt auf Prüfungsbausteine" options={AFB_LEVELS.map((a) => ({ id: a, label: 'AFB ' + a }))} selected={f.afb} onChange={(v) => set('afb', v)} />
      <p className="filter-scope">Innerhalb einer Gruppe gilt ODER, zwischen Gruppen UND. Fach und Jahrgang beziehen sich auf dieselbe Beispielkarte.</p>
    </aside>
  );
}
