import { CurricularRef } from '../common/CurricularRef';
import { RevNote } from '../common/RevNote';
import { RevMark } from '../common/RevMark';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Competency, ExampleCard } from '../../types';
import { areas, subjects } from '../../data';
import { buildList, takePendingJump } from '../../services/baukasten';
import { loadCollapsed, saveCollapsed, toggleCollapsed, setAllCollapsed } from '../../services/collapse';
import { hrefFor } from '../../services/router';
import { cardMatches, modeAllowed, activeFilterCount, FORMATS, GRADE_BANDS, PARTS, AFB_LEVELS, toggle, emptyFilters } from '../../services/filters';
import { useStore } from '../../hooks/store';
import { truncate } from '../../utils/text';
import { AmpelBadge, AfbChip, Level, Icon } from '../common/Badges';
import { FeedbackButton } from './CompetencyView';

/** Kleines Feedbacksymbol, absolut in der oberen rechten Ecke des Elternelements. Verschiebt keinen Inhalt. */
function Corner({ c, id, type, label, preview, ai }: { c: Competency; id: string; type: string; label: string; preview: string; ai?: 'ohne KI' | 'mit KI' }) {
  const { openFeedback } = useStore();
  return (
    <button type="button" className="fb-corner" aria-label={`Feedback zu: ${label}`} title={`Feedback zu: ${label}`}
      onClick={() => openFeedback({ competencyId: c.id, elementId: id, elementType: type, elementLabel: label, preview: truncate(preview, 280), ...(ai ? { aiMode: ai } : {}) })}>
      <Icon name="comment" />
    </button>
  );
}
import { Blocks } from './Overviews';
import { PilotPanel } from './PilotPanel';
import { ProvenanceBox } from '../common/ProvenanceBox';
import { AmpelBox } from '../common/AmpelBox';
import { VariantBars, PrepBars, FormatChoice, VisibleBlock } from './ExamBars';
import { Inline } from '../common/Inline';
import type { Area } from '../../types';

const STEP = 6;

function MiniCards({ c, cards, ki }: { c: Competency; cards: ExampleCard[]; ki: boolean }) {
  return (
    <div className="cards">
      {cards.map((e) => (
        <article key={e.id} id={e.id} className={`card${ki ? ' ki' : ''}`} aria-label={`${e.subject}, ${e.topic}`}>
          <div className="card-head"><span className="fach">{e.subject}</span><span className="jg">{e.gradeOriginal}</span><span className="card-act"><FeedbackButton label="" target={{ competencyId: c.id, elementId: e.id, elementType: ki ? 'fachbeispiel-ki' : 'fachbeispiel', elementLabel: `Fachbeispiel ${e.subject}: ${e.topic}`, subject: e.subject, gradeBand: e.gradeOriginal, aiMode: ki ? 'mit KI' : 'ohne KI', preview: truncate(`${e.topic}. ${e.action}`, 280) }} /></span></div>
          <Level level={e.level} title={e.levelTitle} />
          <h5 className="thema" style={{ margin: 0 }}>{e.topic}</h5>
          <p className="act" style={{ margin: 0 }}>{e.action}</p>
          <div className="card-foot">
            <CurricularRef e={e} /><RevMark e={e} />
            
          </div>
        </article>
      ))}
    </div>
  );
}

function AreaInfo({ area }: { area: Area }) {
  return (
    <details className="bk-areainfo">
      <summary>Info zum Bereich {area.number}: Überblick, Stufenmodell, Hinweise</summary>
      {area.orientation && <p className="orient">{area.orientation}</p>}
      <p><Inline text={area.glance.intro} /></p>
      <p><Inline text={area.glance.levelNote} /></p>
      {area.glance.newInUpdate.length > 0 && <><h5>Neu seit dem KMK-KI-Update</h5><ul>{area.glance.newInUpdate.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
      {[...area.guide, ...area.closing].map((r) => <details className="bk-sub" key={r.title}><summary>{r.title}</summary><Blocks blocks={r.blocks} /></details>)}
      <p className="filter-scope">{area.basis}</p>
    </details>
  );
}

function InfoBlock({ c, ohne, mit, ampelFull }: { c: Competency; ohne: boolean; mit: boolean; ampelFull: boolean }) {
  const w = c.withoutAI, m = c.withAI;
  return (
    <>
      <div className="bk-sec info-lede">
        <Corner c={c} id={`${c.id}-kmk`} type="kompetenz" label="KMK-Wortlaut und Kernsatz" preview={c.statement} />
        <p><span className="lab">KMK-Wortlaut</span>{c.kmkWording}</p>
        <p className="satz"><span className="lab">a · In einem Satz</span>„{c.statement}“</p>
        <ProvenanceBox c={c} />
      </div>
      {ohne && (
        <div className="bk-sec ohne"><Corner c={c} id={`${c.id}-ohneki-beschreibung`} type="kompetenzbeschreibung" label="Kompetenzbeschreibung (ohne KI)" preview={w.explanation} ai="ohne KI" /><h4><span className="tag">OHNE KI</span>{w.headline}</h4>
          <div className="bk-cols">
            <div className="bk-cell"><h5>b · Erklärung</h5><p>{w.explanation}</p><h5>f · Beispiel</h5><p className="example-box">{w.example}</p></div>
            <div className="bk-cell"><h5>c · Schlüsselbegriffe</h5><ul className="defs">{w.concepts.map((t) => <li key={t.term}><strong>{t.term}:</strong> {t.text}</li>)}</ul></div>
            <div className="bk-cell"><h5>d · Indikatoren <small>Lernende …</small></h5><ul className="checks">{w.indicators.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
          </div>
          {w.pitfalls.length > 0 && <div className="bk-box box-pitfall"><Corner c={c} id={`${c.id}-ohneki-stolpersteine`} type="stolpersteine" label="Stolpersteine (ohne KI)" preview={w.pitfalls.map((t) => t.text).join(' ')} ai="ohne KI" /><h5>e · Stolpersteine</h5>
            <div className="bk-split">{w.pitfalls.map((t) => <div className="item" key={t.term}><strong>{t.term}:</strong> {t.text}</div>)}</div></div>}
          {w.toolValue.length > 0 && <div className="bk-box box-tool"><Corner c={c} id={`${c.id}-ohneki-werkzeug`} type="werkzeug" label="Werkzeug-Mehrwert" preview={w.toolValue.map((t) => t.why + ' ' + t.how).join(' ')} ai="ohne KI" /><h5>Werkzeug-Mehrwert: Warum dieses Tool – und wie korrekt nutzen?</h5>
            {w.toolValue.map((t) => <div className="row" key={t.name}><strong>{t.name}</strong><p><strong>Warum:</strong> {t.why}</p><p><strong>Wie:</strong> {t.how}</p></div>)}</div>}
          {w.can.length > 0 && <div className="bk-box box-can"><Corner c={c} id={`${c.id}-ohneki-lernende`} type="lernende-koennen" label="Die Lernenden … (ohne KI)" preview={w.can.join(' ')} ai="ohne KI" /><h5>Die Lernenden …</h5><ul>{w.can.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
        </div>
      )}
      {mit && (
        <div className="bk-sec mit"><Corner c={c} id={`${c.id}-mitki-beschreibung`} type="ki-beispiel" label="KI-Beschreibung (mit KI)" preview={m.explanation} ai="mit KI" /><h4><span className="tag">MIT KI</span>{m.headline} <AmpelBadge ampel={m.ampel} /></h4>
          <div className="bk-cols">
            <div className="bk-cell"><h5>Erklärung</h5><p>{m.explanation}</p><h5>Beispiel</h5><p className="example-box">{m.example}</p></div>
            <div className="bk-cell"><h5>Indikatoren <small>Lernende …</small></h5><ul className="checks">{m.indicators.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
          </div>
          <AmpelBox ampel={m.ampel} full={ampelFull} />
        </div>
      )}
    </>
  );
}

function Block({ c, view, collapsed, onToggle }: { c: Competency; view: 'voll' | 'beispiele'; collapsed: boolean; onToggle: () => void }) {
  const { state } = useStore();
  const f = state.filters;
  const ohne = modeAllowed(f, 'ohneki') ? c.withoutAI.examples.filter((e) => cardMatches(e, f)) : [];
  const mit = modeAllowed(f, 'mitki') ? c.withAI.examples.filter((e) => cardMatches(e, f)) : [];
  const a = c.assessment;
  const comps = a.components.filter((x) => !f.afb.length || f.afb.includes(x.afb));
  const vars = a.variants.filter((v) => !f.formats.length || f.formats.some((x) => v.id.endsWith(x)));
  const has = (p: import('../../types').Part) => view === 'voll' && (!f.parts.length || f.parts.includes(p));
  const showEx = view === 'beispiele' || !f.parts.length || f.parts.includes('beispiele');
  const formatSel = f.formats.length > 0;
  const ampelSel = view === 'voll' && f.parts.includes('ampel');
  return (
    <section className={`bk-comp${collapsed ? ' collapsed' : ''}`} id={`bk-${c.id}`} aria-labelledby={`bkh-${c.id}`}>
      <div className="bk-head">
        <button type="button" className="bk-toggle" aria-expanded={!collapsed} aria-controls={`bkb-${c.id}`} aria-label={`Unterkompetenz ${c.id} ${collapsed ? 'ausklappen' : 'einklappen'}`} title={collapsed ? 'Ausklappen' : 'Einklappen'} onClick={onToggle}>
          <span aria-hidden="true">{collapsed ? '▸' : '▾'}</span>
        </button>
        <span className="no">{c.id}</span>
        <h3 id={`bkh-${c.id}`}><a href={hrefFor({ kind: 'competency', id: c.id, tab: 'ohne-ki' })}>{c.title}</a></h3>
        <Corner c={c} id={c.id} type="kompetenz" label="Gesamte Kompetenz" preview={c.statement} />
      </div>
      <div className="bk-body" id={`bkb-${c.id}`} hidden={collapsed}>
      {!collapsed && <>
      {has('info') && <InfoBlock c={c} ohne={modeAllowed(f, 'ohneki')} mit={modeAllowed(f, 'mitki')} ampelFull={ampelSel} />}
      {!has('info') && ampelSel && modeAllowed(f, 'mitki') && <div className="bk-sec mit"><Corner c={c} id={`${c.id}-mitki-beschreibung`} type="ki-beispiel" label="KI-Beschreibung (mit KI)" preview={c.withAI.explanation} ai="mit KI" /><h4><span className="tag">MIT KI</span>{c.withAI.headline} <AmpelBadge ampel={c.withAI.ampel} /></h4><AmpelBox ampel={c.withAI.ampel} full /></div>}
      {showEx && ohne.length > 0 && <div className="bk-sec ohne"><h4><span className="tag">OHNE KI</span>{ohne.length} Fachbeispiele</h4><MiniCards c={c} cards={ohne} ki={false} /></div>}
      {showEx && mit.length > 0 && <div className="bk-sec mit"><h4><span className="tag">MIT KI</span>{mit.length} Fachbeispiele <AmpelBadge ampel={c.withAI.ampel} /></h4><MiniCards c={c} cards={mit} ki /></div>}
      {(has('bausteine') || has('vorbereitung') || has('pruefung')) && (
        <div className="bk-sec lenda">
          <Corner c={c} id={c.id} type="kompetenz" label="Gesamte Kompetenz (LendA)" preview={a.crossSubject} />
          <h4><span className="tag">LENDA</span>Vorbereiten und Prüfen</h4>
          {has('bausteine') && comps.length > 0 && (<>
            <h5 className="xb-sec xb-label">Prüfungsbausteine nach Anforderungsbereich</h5>
            <table className="afb-table"><tbody>{comps.map((x) => (
              <tr key={x.id}><td><AfbChip afb={x.afb} /></td><td><span className="lbl">Auftrag</span>{x.task}<RevNote revision={x.revision} /></td><td><span className="lbl">Nachweis</span>{x.evidence}<Corner c={c} id={x.id} type="afb-aufgabe" label={`Prüfungsbaustein AFB ${x.afb}`} preview={x.task} /></td></tr>
            ))}</tbody></table>
            <VisibleBlock a={a} />
          </>)}
          {has('vorbereitung') && <>
            <h5 className="xb-sec xb-label">Vorbereitende Unterrichtsaktivitäten <small>aufeinander aufbauend</small></h5>
            <PrepBars prep={a.preparation} after={(p) => <Corner c={c} id={p.id} type="unterrichtsaktivitaet" label={`Vorbereitende Unterrichtsaktivität ${p.number}: ${p.title}`} preview={`${p.learners} ${p.method}`} />} />
          </>}
          {has('pruefung') && <>
            <h5 className="xb-sec xb-label">Prüfungsaufbau und Durchführung</h5>
            {vars.length === 0 ? <p className="empty">Kein Format passt zum Formatfilter.</p> : <VariantBars vars={vars} kel={a.kel} after={(v) => <Corner c={c} id={v.id} type={v.id.includes('kel') ? 'kel-variante' : 'ka-variante'} label={`Prüfungsvariante ${v.title}`} preview={v.fields.map((f) => f.text).join(' ')} />} />}
            <FormatChoice text={a.formatChoice} />
            <PilotPanel c={c} />
          </>}
          {formatSel && !has('pruefung') && <p className="filter-scope" style={{ margin: '8px 0 0' }}>Formatfilter aktiv: „Prüfungsaufbau und KEL“ unter „Inhalte“ einblenden.</p>}
        </div>
      )}
      </>}
      </div>
    </section>
  );
}

function Tog({ on, onClick, children, dot, title }: { on: boolean; onClick: () => void; children: React.ReactNode; dot?: string; title?: string }) {
  return <button type="button" className="seg-btn" aria-pressed={on} onClick={onClick} title={title}>{dot && <i className="dot" style={{ background: dot }} aria-hidden="true" />}{children}</button>;
}

function Toggles({ view, idp, extra, trailing }: { view: 'voll' | 'beispiele'; idp: string; extra?: React.ReactNode; trailing?: React.ReactNode }) {
  const { state, setFilters } = useStore();
  const f = state.filters;
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setFilters((c) => ({ ...c, [k]: v }));
  const ka = f.formats.includes('ka-papier') && f.formats.includes('ka-hybrid');
  const kel = f.formats.includes('kel-hybrid');
  const toggleKa = () => set('formats', ka ? f.formats.filter((x) => !x.startsWith('ka-')) : [...new Set([...f.formats, 'ka-papier', 'ka-hybrid'])]);
  return (
    <>
      <div className="bk-row">
        <div className="seg-wrap"><span className="seg-label" id={idp + 'lbl-ki'}>Seitentyp</span>
          <div className="seg" role="group" aria-labelledby={idp + 'lbl-ki'}>
            <Tog on={f.modes.includes('ohneki')} onClick={() => set('modes', toggle(f.modes, 'ohneki'))} dot="var(--ohne-b2)">Ohne KI</Tog>
            <Tog on={f.modes.includes('mitki')} onClick={() => set('modes', toggle(f.modes, 'mitki'))} dot="var(--ki)">Mit KI</Tog>
          </div></div>
        {view === 'voll' && <div className="seg-wrap"><span className="seg-label" id={idp + 'lbl-parts'}>Inhalte</span>
          <div className="seg" role="group" aria-labelledby={idp + 'lbl-parts'}>
            <Tog on={f.parts.includes('info')} onClick={() => set('parts', toggle(f.parts, 'info'))} title="Hintergrundinformationen: KMK-Wortlaut, Erklärung, Schlüsselbegriffe, Indikatoren, Stolpersteine">Info</Tog>
            <Tog on={f.parts.includes('ampel')} onClick={() => set('parts', toggle(f.parts, 'ampel'))} title="KI-Ampel: zutreffende Stufe(n) hervorgehoben, volle Ampel einblenden">KI-Ampel</Tog>
            <Tog on={f.parts.includes('beispiele')} onClick={() => set('parts', toggle(f.parts, 'beispiele'))}>Fachbeispiele</Tog>
            <Tog on={f.parts.includes('vorbereitung')} onClick={() => set('parts', toggle(f.parts, 'vorbereitung'))}>Aktivitäten</Tog>
            <Tog on={f.parts.includes('bausteine')} onClick={() => set('parts', toggle(f.parts, 'bausteine'))}>Prüfungsbausteine</Tog>
            <Tog on={f.parts.includes('pruefung')} onClick={() => set('parts', toggle(f.parts, 'pruefung'))}>Prüfungsaufbau</Tog>
          </div></div>}
        {view === 'voll' && <div className="seg-wrap"><span className="seg-label" id={idp + 'lbl-fmt'}>Format</span>
          <div className="seg" role="group" aria-labelledby={idp + 'lbl-fmt'}>
            <Tog on={ka} onClick={toggleKa} title="Klassenarbeit auf Papier und hybrid">KA</Tog>
            <Tog on={kel} onClick={() => set('formats', toggle(f.formats, 'kel-hybrid'))} title="Klausurersatzleistung">KEL</Tog>
          </div></div>}
        {view === 'voll' && <div className="seg-wrap"><span className="seg-label" id={idp + 'lbl-afb'}>AFB</span>
          <div className="seg" role="group" aria-labelledby={idp + 'lbl-afb'}>
            {AFB_LEVELS.map((a) => <Tog key={a} on={f.afb.includes(a)} onClick={() => set('afb', toggle(f.afb, a))}>{a}</Tog>)}
          </div></div>}
        <div className="seg-wrap"><span className="seg-label" id={idp + 'lbl-jg'}>Jahrgang</span>
          <div className="seg" role="group" aria-labelledby={idp + 'lbl-jg'}>
            {GRADE_BANDS.map((g) => <Tog key={g.id} on={f.grades.includes(g.id)} onClick={() => set('grades', toggle(f.grades, g.id))}>{g.label}</Tog>)}
          </div></div>
        {trailing && <div className="bk-actions">{trailing}</div>}
      </div>
      {extra && <p className="bk-hint">{extra}</p>}
    </>
  );
}

function summary(f: import('../../types').Filters): string {
  const out: string[] = [];
  if (f.modes.length) out.push(f.modes.map((m) => (m === 'ohneki' ? 'Ohne KI' : 'Mit KI')).join(' + '));
  if (f.parts.length) out.push(f.parts.map((x) => PARTS.find((p) => p.id === x)?.label ?? x).join(', '));
  if (f.formats.length) out.push(f.formats.map((x) => FORMATS.find((p) => p.id === x)?.label ?? x).join(', '));
  if (f.afb.length) out.push('AFB ' + f.afb.join('/'));
  if (f.grades.length) out.push('Jg. ' + f.grades.map((g) => GRADE_BANDS.find((b) => b.id === g)?.label ?? g).join(', '));
  if (f.subjects.length) out.push(f.subjects.length + (f.subjects.length === 1 ? ' Fach' : ' Fächer'));
  return out.join(' · ');
}

/** Schlanke, mitwandernde Filterleiste; klappt die vollen Toggles als Overlay auf. */
function CompactBar({ view, visible, count, cards, onTop }: { view: 'voll' | 'beispiele'; visible: boolean; count: number; cards: number; onTop: () => void }) {
  const { state, setFilters, setPrefs } = useStore();
  const f = state.filters;
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const active = activeFilterCount(f);
  useEffect(() => { if (!visible) setOpen(false); }, [visible]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    const down = (e: MouseEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('keydown', key); document.addEventListener('mousedown', down);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('mousedown', down); };
  }, [open]);
  if (!visible) return null;
  const sum = summary(f);
  return (
    <div className="bk-sticky" ref={root}>
      <div className="bk-compact-bar" role="region" aria-label="Filter (mitlaufend)">
        <button ref={btn} type="button" className="btn small bk-fbtn" aria-expanded={open} aria-controls="bk-overlay" onClick={() => setOpen((v) => !v)}>
          <Icon name="filter" /> Filter{active > 0 && <span className="count">{active}</span>}<span className="chev" aria-hidden="true">{open ? '▴' : '▾'}</span>
        </button>
        <span className="bk-sum" title={sum || undefined}>{sum || 'Keine Filter aktiv – alles sichtbar'}</span>
        <span className="bk-n" role="status">{count} Kompetenzen · {cards} Beispiele</span>
        {active > 0 && <button type="button" className="btn small ghost" onClick={() => setFilters(emptyFilters())}>Zurücksetzen</button>}
        <button type="button" className="btn small ghost" onClick={onTop} title="Zur vollständigen Leiste am Seitenanfang">↑ Oben</button>
      </div>
      {open && (
        <div id="bk-overlay" className="bk-overlay" role="dialog" aria-label="Filter anpassen">
          <Toggles view={view} idp="o-" extra={<button type="button" className="linklike" onClick={() => { setPrefs({ filterOpen: true }); setOpen(false); }}>Fächer im Filterpanel wählen</button>} />
          <div className="bk-ov-foot"><button type="button" className="btn small" onClick={() => { setOpen(false); btn.current?.focus(); }}>Schließen</button></div>
        </div>
      )}
    </div>
  );
}

export function Baukasten({ view }: { view: 'voll' | 'beispiele' }) {
  const { state, setFilters } = useStore();
  const f = state.filters;
  const [limit, setLimit] = useState(STEP);
  const [collapsed, setCollapsed] = useState<Set<string>>(loadCollapsed);
  useEffect(() => saveCollapsed(collapsed), [collapsed]);
  const [toolNote, setToolNote] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const hdr = document.querySelector<HTMLElement>('.app-header');
    const setVar = () => document.documentElement.style.setProperty('--hdr', (hdr?.offsetHeight ?? 70) + 'px');
    setVar();
    const ro = hdr ? new ResizeObserver(setVar) : null; if (hdr) ro?.observe(hdr);
    return () => ro?.disconnect();
  }, []);
  useEffect(() => {
    const el = barRef.current; if (!el) return;
    const h = document.querySelector<HTMLElement>('.app-header')?.offsetHeight ?? 70;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < h), { rootMargin: `-${h}px 0px 0px 0px` });
    io.observe(el); return () => io.disconnect();
  }, []);
  const list = useMemo(() => buildList(f), [f]);

  useEffect(() => setLimit(STEP), [f, view]);
  useEffect(() => {
    const el = sentinel.current; if (!el) return;
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) setLimit((l) => l + STEP); }, { rootMargin: '1200px' });
    io.observe(el); return () => io.disconnect();
  }, [list.items.length, limit]);
  useEffect(() => {
    const before = () => setLimit(Infinity);
    window.addEventListener('beforeprint', before); return () => window.removeEventListener('beforeprint', before);
  }, []);
  // Sprungnavigation aus der Seitenleiste: Ziel merken, Liste bis dorthin rendern, dann scrollen
  const [target, setTarget] = useState<string | null>(null);
  useEffect(() => {
    const go = () => { const id = takePendingJump(); if (id) setTarget(id); };
    go(); window.addEventListener('bk-jump', go); return () => window.removeEventListener('bk-jump', go);
  }, []);
  useEffect(() => { if (target) setCollapsed((s) => (s.has(target) ? setAllCollapsed(s, [target], false) : s)); }, [target]);
  const targetIdx = target ? list.items.findIndex((x) => x.c.id === target) : -1;
  const effLimit = Math.max(limit, targetIdx >= 0 ? targetIdx + STEP : 0);
  useEffect(() => {
    if (!target) return;
    if (targetIdx < 0) { setTarget(null); return; }
    const timers = [60, 350, 800, 1100].map((ms) => setTimeout(() => document.getElementById(`bk-${target}`)?.scrollIntoView({ block: 'start' }), ms));
    const done = setTimeout(() => { document.getElementById(`bk-${target}`)?.scrollIntoView({ block: 'start' }); document.getElementById(`bk-${target}`)?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }); setLimit((l) => Math.max(l, targetIdx + STEP)); setTarget(null); }, 1300);
    return () => { timers.forEach(clearTimeout); clearTimeout(done); };
  }, [target, targetIdx]);

  const shown = list.items.slice(0, effLimit);
  let lastArea = '';
  const active = activeFilterCount(f);
  const listIds = list.items.map((x) => x.c.id);
  const nCollapsed = listIds.filter((id) => collapsed.has(id)).length;
  const GRADE_DOT = undefined;
  void GRADE_DOT; void subjects; void cardMatches; void modeAllowed; void FORMATS; void GRADE_BANDS;

  return (
    <div className={view === 'beispiele' ? 'bk-compact' : ''}>
      <div className="page-intro"><h1>LendA-Baukasten</h1></div>
      <div className="bk-bar" ref={barRef} role="region" aria-label="Ansicht und Inhalte wählen">
        <div className="bk-row">
          <div className="seg" role="group" aria-label="Ansicht">
            <a href="#/baukasten" aria-current={view === 'voll' ? 'page' : undefined}>Gesamtansicht</a>
            <a href="#/baukasten/beispiele" aria-current={view === 'beispiele' ? 'page' : undefined}>Beispielansicht</a>
          </div>
          <button className="seg-single" aria-pressed={toolNote} onClick={() => setToolNote((v) => !v)} title="Toolempfehlungen (in Vorbereitung)">Tools · folgt</button>
          <button className="btn small" onClick={() => { setLimit(Infinity); setTimeout(() => window.print(), 150); }}><Icon name="print" /> Drucken</button>
          <span className="info" role="status">{list.items.length} Kompetenzen{nCollapsed > 0 ? ` (${nCollapsed} eingeklappt)` : ''} · {list.cards} Fachbeispiele{list.hidden ? ` · ${list.hidden} ohne passendes Beispiel ausgeblendet` : ''}</span>
        </div>
        <Toggles view={view} idp="" trailing={<>
          <button type="button" className="btn small ghost" onClick={() => setCollapsed((s) => setAllCollapsed(s, listIds, true))} disabled={list.items.length === 0 || nCollapsed === list.items.length} title="Alle angezeigten Unterkompetenzen einklappen">Alle einklappen</button>
          <button type="button" className="btn small ghost" onClick={() => setCollapsed((s) => setAllCollapsed(s, listIds, false))} disabled={nCollapsed === 0} title="Alle angezeigten Unterkompetenzen ausklappen">Alle ausklappen</button>
          <button className="btn small ghost" onClick={() => setFilters(emptyFilters())} disabled={active === 0}>Alle Filter zurücksetzen</button>
        </>} />
        {toolNote && <div className="notice info" style={{ margin: '8px 0 0' }} role="status">Toolempfehlungen sind für einen späteren Schritt vorgesehen. Dann lassen sich je Kompetenz Tools, Plattformen und Websites ein- und ausblenden. Bisher sind keine Inhalte hinterlegt.</div>}
      </div>
      <CompactBar view={view} visible={stuck} count={list.items.length} cards={list.cards} onTop={() => barRef.current?.scrollIntoView({ block: 'start' })} />
      {list.items.length === 0 && <p className="empty">Keine Kompetenz passt zur Filterauswahl. Filter anpassen oder zurücksetzen.</p>}
      {shown.map(({ c }) => {
        const head = c.areaId !== lastArea ? (lastArea = c.areaId, areas.find((a) => a.id === c.areaId)!) : null;
        const allOff = head ? list.items.filter((x) => x.c.areaId === c.areaId).every((x) => collapsed.has(x.c.id)) : false;
        return (
          <div key={c.id}>
            {head && <h2 className={`bk-area${allOff ? ' print-off' : ''}`}>{head.number} {head.name}</h2>}
            {head && view === 'voll' && (!f.parts.length || f.parts.includes('info')) && <div className={allOff ? 'print-off' : undefined}><AreaInfo area={head} /></div>}
            <Block c={c} view={view} collapsed={collapsed.has(c.id)} onToggle={() => setCollapsed((s) => toggleCollapsed(s, c.id))} />
          </div>
        );
      })}
      {effLimit < list.items.length && <div ref={sentinel} className="bk-sentinel" aria-hidden="true" />}
      {effLimit < list.items.length && <p className="empty">Weitere Kompetenzen werden beim Scrollen geladen. <button className="btn small" onClick={() => setLimit(Infinity)}>Alle sofort anzeigen</button></p>}
    </div>
  );
}
