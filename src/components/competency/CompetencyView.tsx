import { Fragment, useEffect, useState } from 'react';
import type { Competency, ExampleCard, FeedbackTarget, Route, TabKey, AiMode } from '../../types';
import { areaById, groupById } from '../../data';
import { absoluteLink, hrefFor } from '../../services/router';
import { cardMatches, modeAllowed } from '../../services/filters';
import { useStore } from '../../hooks/store';
import { truncate } from '../../utils/text';
import { AmpelBadge, AfbChip, Level, Icon } from '../common/Badges';

export function FeedbackButton({ target, label = 'Feedback' }: { target: FeedbackTarget; label?: string }) {
  const { openFeedback } = useStore();
  return (
    <button type="button" className="fb-btn" onClick={() => openFeedback(target)} aria-label={`Feedback zu: ${target.elementLabel}`} title={`Feedback zu: ${target.elementLabel}`}>
      <Icon name="comment" /><span>{label}</span>
    </button>
  );
}

const tgt = (c: Competency, elementId: string, elementType: string, elementLabel: string, preview: string, extra: Partial<FeedbackTarget> = {}): FeedbackTarget =>
  ({ competencyId: c.id, elementId, elementType, elementLabel, preview: truncate(preview, 280), ...extra });

function Cards({ c, cards, mode, targetId }: { c: Competency; cards: ExampleCard[]; mode: AiMode; targetId?: string }) {
  const { state } = useStore();
  const f = state.filters;
  const shown = cards.filter((e) => cardMatches(e, f));
  const ki = mode === 'mitki';
  return (
    <>
      <div className="examples-head">
        <h3>{ki ? 'Fächerempfehlung mit KI oder KI-Reflexion' : 'Fächerempfehlung ohne KI'}</h3>
        <span className="hint" role="status">{shown.length} von {cards.length} Fachbeispielen · didaktische Vorschläge des Referats</span>
      </div>
      {shown.length === 0 ? (
        <p className="empty">Kein Fachbeispiel passt zur aktuellen Filterauswahl. Fach- und Jahrgangsfilter können links oder rechts angepasst werden.</p>
      ) : (
        <div className="cards">
          {shown.map((e) => (
            <article key={e.id} id={e.id} className={`card${ki ? ' ki' : ''}${targetId === e.id ? ' target' : ''}`} aria-label={`${e.subject}, ${e.topic}`}>
              <div className="card-head"><span className="fach">{e.subject}</span><span className="jg" title={`Original: ${e.gradeOriginal}`}>{e.gradeOriginal}</span></div>
              <Level level={e.level} title={e.levelTitle} />
              <h4 className="thema" style={{ margin: 0 }}>{e.topic}</h4>
              <p className="act" style={{ margin: 0 }}>{e.action}</p>
              <div className="card-foot">
                <FeedbackButton target={tgt(c, e.id, ki ? 'fachbeispiel-ki' : 'fachbeispiel', `Fachbeispiel ${e.subject}: ${e.topic}`, `${e.topic}. ${e.action}`, { subject: e.subject, gradeBand: e.gradeOriginal, aiMode: ki ? 'mit KI' : 'ohne KI' })} label="" />
                <CopyLink route={{ kind: 'competency', id: c.id, tab: ki ? 'mit-ki' : 'ohne-ki', example: e.id }} />
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

export function CopyLink({ route, label }: { route: Route; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="fb-btn" aria-label="Link kopieren" title="Link kopieren" onClick={async () => {
      try { await navigator.clipboard.writeText(absoluteLink(route)); } catch { window.prompt('Link kopieren:', absoluteLink(route)); }
      setDone(true); setTimeout(() => setDone(false), 1800);
    }}><Icon name="link" />{label !== undefined ? <span>{done ? 'Kopiert' : label}</span> : done ? <span>Kopiert</span> : null}</button>
  );
}

function OhnePanel({ c, targetId }: { c: Competency; targetId?: string }) {
  const w = c.withoutAI;
  return (
    <section className="section ohne" aria-labelledby={`${c.id}-ohne-h`}>
      <header><span className="tag">OHNE KI</span><span id={`${c.id}-ohne-h`}>{w.headline}</span>
        <span className="fb"><FeedbackButton target={tgt(c, `${c.id}-ohneki-beschreibung`, 'kompetenzbeschreibung', 'Kompetenzbeschreibung (ohne KI)', w.explanation, { aiMode: 'ohne KI' })} /></span></header>
      <div className="body">
        <div className="two">
          <div className="block"><h3>Erklärung</h3><p>{w.explanation}</p><h3>Beispiel</h3><p className="example-box">{w.example}</p></div>
          <div className="block"><h3>Schlüsselbegriffe</h3><ul className="defs">{w.concepts.map((t) => <li key={t.term}><strong>{t.term}:</strong> {t.text}</li>)}</ul></div>
          <div className="block"><h3>Indikatoren <small style={{ textTransform: 'none', fontWeight: 400 }}>Lernende …</small></h3><ul className="checks">{w.indicators.map((t, i) => <li key={i}>{t}</li>)}</ul>
            <FeedbackButton target={tgt(c, `${c.id}-ohneki-indikatoren`, 'indikatoren', 'Kompetenzindikatoren (ohne KI)', w.indicators.join(' '), { aiMode: 'ohne KI' })} label="Feedback zu Indikatoren" /></div>
          <div className="block pitfall"><h3>Stolpersteine</h3><ul className="defs">{w.pitfalls.map((t) => <li key={t.term}><strong>{t.term}:</strong> {t.text}</li>)}</ul></div>
        </div>
        {w.toolValue.length > 0 && (
          <div className="tool-box"><h3>Werkzeug-Mehrwert: Warum dieses Tool – und wie korrekt nutzen?</h3>
            {w.toolValue.map((t) => (
              <div className="row" key={t.name}><strong>{t.name}</strong><p><strong>Warum:</strong> {t.why}</p><p style={{ margin: 0 }}><strong>Wie:</strong> {t.how}</p>
                <FeedbackButton target={tgt(c, `${c.id}-ohneki-werkzeug`, 'werkzeug', `Werkzeug: ${t.name}`, `${t.why} ${t.how}`, { aiMode: 'ohne KI' })} label="Feedback zum Werkzeug" /></div>
            ))}
          </div>
        )}
      </div>
      <Cards c={c} cards={w.examples} mode="ohneki" targetId={targetId} />
      <div className="body" style={{ paddingTop: 0 }}>
        <div className="can-box"><h3>Die Lernenden …</h3><ul>{w.can.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
      </div>
    </section>
  );
}

function MitPanel({ c, targetId }: { c: Competency; targetId?: string }) {
  const m = c.withAI;
  return (
    <section className="section mit" aria-labelledby={`${c.id}-mit-h`}>
      <header><span className="tag">MIT KI</span><span id={`${c.id}-mit-h`}>{m.headline}</span><AmpelBadge ampel={m.ampel} />
        <span className="fb"><FeedbackButton target={tgt(c, `${c.id}-mitki-beschreibung`, 'ki-beispiel', 'KI-Beschreibung (mit KI)', m.explanation, { aiMode: 'mit KI' })} /></span></header>
      <div className="body">
        <div className="two">
          <div className="block"><h3>Erklärung</h3><p>{m.explanation}</p><h3>Beispiel</h3><p className="example-box">{m.example}</p></div>
          <div className="block"><h3>Indikatoren <small style={{ textTransform: 'none', fontWeight: 400 }}>Lernende …</small></h3><ul className="checks">{m.indicators.map((t, i) => <li key={i}>{t}</li>)}</ul>
            <FeedbackButton target={tgt(c, `${c.id}-mitki-indikatoren`, 'indikatoren', 'Kompetenzindikatoren (mit KI)', m.indicators.join(' '), { aiMode: 'mit KI' })} label="Feedback zu Indikatoren" /></div>
        </div>
        <div className="ampel-strip"><h3>KI-Ampel: Einsatzbedingung im konkreten Szenario</h3>
          <div className="row"><span className="ampel ampel-rot">ROT</span><p><strong>Nicht vorgesehen:</strong> Kompetenz ohne KI aufbauen und nachweisen. Keine „Ask-for-Answer“-Nutzung.</p></div>
          <div className="row"><span className="ampel ampel-gelb">GELB</span><p><strong>Gerahmt:</strong> KI als Sparringspartner mit Kennzeichnung, Begründung und Quellenprüfung.</p></div>
          <div className="row"><span className="ampel ampel-gruen">GRÜN</span><p><strong>Tutor oder Coach:</strong> Üben und Vertiefen, nachdem die Grundlagen eigenständig erarbeitet wurden.</p></div>
        </div>
      </div>
      <Cards c={c} cards={m.examples} mode="mitki" targetId={targetId} />
    </section>
  );
}

function LendaPanel({ c, targetId }: { c: Competency; targetId?: string }) {
  const { state } = useStore();
  const { formats, afb } = state.filters;
  const a = c.assessment;
  const comps = a.components.filter((x) => !afb.length || afb.includes(x.afb));
  const vars = a.variants.filter((v) => !formats.length || formats.some((f) => v.id.endsWith(f)));
  const showKel = !formats.length || formats.includes('kel-hybrid');
  const t = (id: string) => (targetId === id ? ' target' : '');
  return (
    <section className="section lenda" aria-labelledby={`${c.id}-lenda-h`}>
      <header><span className="tag">LENDA</span><span id={`${c.id}-lenda-h`}>Prüfen und Vorbereiten</span>
        <span className="fb"><FeedbackButton target={tgt(c, c.id, 'kompetenz', 'Gesamte Kompetenz (LendA)', a.crossSubject)} /></span></header>
      <div className="body lenda-body">
        <div className="pb-grid">
          <div className="pbox"><h3>Fächerübergreifend</h3><p style={{ margin: 0 }}>{a.crossSubject}</p></div>
          <div className="pbox"><h3>Woran die Kompetenz sichtbar wird</h3><p>{a.visible.result}</p><ul>{a.visible.features.map((x, i) => <li key={i}>{x}</li>)}</ul>
            <FeedbackButton target={tgt(c, `${c.id}-lenda-sichtbar`, 'bewertung', 'Sichtbarkeit und Bewertung', a.visible.result)} label="Feedback" /></div>
        </div>

        <div className="lenda-block"><div className="sub-head">Bausteine für den digitalen Anteil <small>auswählbar · Gewichtung im Erwartungshorizont der Fach-KA · ein Hinweis auf 90 Minuten gilt nur beispielhaft für die gesamte Fach-KA</small></div>
          {comps.length === 0 ? <p className="empty">Kein Baustein passt zum AFB-Filter.</p> : (
            <table className="afb-table"><tbody>
              {comps.map((x) => (
                <tr key={x.id} id={x.id} className={t(x.id).trim()}>
                  <td><AfbChip afb={x.afb} /></td>
                  <td><span className="lbl">Auftrag</span>{x.task}</td>
                  <td><span className="lbl">Nachweis</span>{x.evidence}<div><FeedbackButton target={tgt(c, x.id, 'afb-aufgabe', `Prüfungsbaustein AFB ${x.afb}`, x.task)} label="" /></div></td>
                </tr>
              ))}
            </tbody></table>
          )}
        </div>

        <div className={`lenda-block`}><div className="sub-head">Vorbereitende Unterrichtsaktivitäten <small>aufeinander aufbauend: Modellieren · selbstständig anwenden mit Rückmeldung · Transfer</small></div>
          <div className="cols3">
            {a.preparation.map((p) => (
              <div key={p.id} id={p.id} className={t(p.id).trim()}>
                <div className="prep-title"><span className="num">{p.number}</span><span>{p.title}<span className="zt">{p.duration}</span></span></div>
                <p><span className="lbl">Lernende</span>{p.learners}</p><p><span className="lbl">Methodik</span>{p.method}</p>
                <FeedbackButton target={tgt(c, p.id, 'unterrichtsaktivitaet', `Vorbereitende Unterrichtsaktivität ${p.number}: ${p.title}`, `${p.learners} ${p.method}`)} label="" />
              </div>
            ))}
          </div>
        </div>

        <div className="lenda-block"><div className="sub-head">Prüfungsaufbau und Durchführung von Leistungsnachweisen mit digitalen Anteilen (LendA)</div>
          {vars.length === 0 && !showKel ? <p className="empty">Keine Variante passt zum Formatfilter.</p> : (
            <div className="cols3">
              {vars.map((v) => (
                <div key={v.id} id={v.id} className={t(v.id).trim()}><div className="vtitle">{v.title}</div>
                  <dl className="dl">{v.fields.map((f) => <Fragment key={f.label}><dt>{f.label}</dt><dd>{f.text}</dd></Fragment>)}</dl>
                  <FeedbackButton target={tgt(c, v.id, v.id.includes('kel') ? 'kel-variante' : 'ka-variante', `Prüfungsvariante ${v.title}`, v.fields.map((f) => f.text).join(' '))} label="" />
                </div>
              ))}
            </div>
          )}
          <p className="formatwahl" style={{ margin: 12 }}><strong>Formatwahl:</strong> {a.formatChoice}</p>
        </div>

        {showKel && (
          <div className={`section kel${t(a.kel.id)}`} id={a.kel.id} style={{ marginBottom: 0 }}>
            <header><span className="kel-chip">KEL</span>KEL konkret · LendA Klausurersatzleistung · {a.kel.title} <AmpelBadge ampel={a.kel.ampel} />
              <span className="fb"><FeedbackButton target={tgt(c, a.kel.id, 'kel-variante', `KEL: ${a.kel.title}`, a.kel.products.map((p) => p.text).join(' '))} /></span></header>
            <div className="kel-grid">{a.kel.products.map((p) => <div key={p.label}><h4>{p.label}</h4><p style={{ margin: 0 }}>{p.text}</p></div>)}</div>
            {a.kel.processDocuments && <div className="kel-pd"><strong>Prozessdokumente, summativ bewertet:</strong> {a.kel.processDocuments}</div>}
            <div className="kel-ai">{a.kel.aiRules.map((r) => <div key={r.label}><span className="lbl">{r.label}</span>{r.text}</div>)}</div>
          </div>
        )}
        <div className="leitfrage"><span className="lbl">Leitfrage für die Fortbildung</span><p>{a.trainingQuestion}</p></div>
      </div>
    </section>
  );
}

export function CompetencyView({ c, tab, example }: { c: Competency; tab: TabKey; example?: string }) {
  const { state, setLast, toggleFavorite, setNote } = useStore();
  const [printAll, setPrintAll] = useState(false);
  const area = areaById.get(c.areaId)!;
  const group = groupById.get(c.groupId)!;
  const fav = state.favorites.includes(c.id);
  const f = state.filters;
  useEffect(() => setLast(c.id), [c.id, setLast]);

  // Sprung zur direkt verlinkten Fundstelle
  useEffect(() => {
    if (!example) return;
    const t = setTimeout(() => document.getElementById(example)?.scrollIntoView({ block: 'center' }), 60);
    return () => clearTimeout(t);
  }, [example, c.id, tab]);

  const tabs: { key: TabKey; label: string; cls: string }[] = [
    { key: 'ohne-ki', label: 'Ohne KI', cls: 't-ohne' }, { key: 'mit-ki', label: 'Mit KI', cls: 't-mit' },
    { key: 'lenda', label: 'LendA', cls: 't-lenda' }, { key: 'alle', label: 'Alle (Leseansicht)', cls: 't-alle' },
  ];
  const go = (t: TabKey) => { window.location.hash = hrefFor({ kind: 'competency', id: c.id, tab: t }); };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const n = (i + d + tabs.length) % tabs.length;
    go(tabs[n].key);
    requestAnimationFrame(() => document.getElementById(`tab-${tabs[n].key}`)?.focus());
  };
  const show = (k: TabKey) => printAll || tab === 'alle' || tab === k;
  const hideOhne = !modeAllowed(f, 'ohneki'), hideMit = !modeAllowed(f, 'mitki');

  const print = () => { setPrintAll(true); setTimeout(() => { window.print(); setPrintAll(false); }, 120); };

  return (
    <article>
      <nav aria-label="Navigationspfad" className="crumbs"><ol>
        <li><a href="#/">Start</a></li>
        <li><a href={hrefFor({ kind: 'area', id: area.id })}>{area.number} {area.name}</a></li>
        <li><a href={hrefFor({ kind: 'group', id: group.id })}>{group.id} {group.title}</a></li>
        <li aria-current="page">{c.id}</li>
      </ol></nav>
      <div className="page-head">
        <div className="head-top">
          <span className="head-no">{c.id}</span>
          <div><h1>{c.title}</h1><p className="wording"><strong>KMK-Wortlaut:</strong> {c.kmkWording}</p></div>
          <div className="head-tools">
            <button type="button" className="fb-btn" aria-pressed={fav} onClick={() => toggleFavorite(c.id)}><Icon name={fav ? 'star-fill' : 'star'} /><span>{fav ? 'Gemerkt' : 'Merken'}</span></button>
            <CopyLink route={{ kind: 'competency', id: c.id, tab }} label="Link kopieren" />
            <button type="button" className="fb-btn" onClick={print}><Icon name="print" /><span>Drucken</span></button>
            <FeedbackButton target={tgt(c, c.id, 'kompetenz', 'Gesamte Kompetenz', c.statement)} label="Feedback zur Kompetenz" />
          </div>
        </div>
        <p className="statement"><span className="lab">In einem Satz</span>„{c.statement}“</p>
      </div>

      <div className="tabs" role="tablist" aria-label="Seitentyp">
        {tabs.map((t, i) => (
          <a key={t.key} id={`tab-${t.key}`} role="tab" className={`tab ${t.cls}`} aria-selected={tab === t.key} aria-controls={`panel-${t.key}`} tabIndex={tab === t.key ? 0 : -1}
            href={hrefFor({ kind: 'competency', id: c.id, tab: t.key })} onKeyDown={(e) => onKey(e, i)}>{t.label}</a>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {show('ohne-ki') && (hideOhne && tab !== 'ohne-ki' ? null : <OhnePanel c={c} targetId={example} />)}
        {show('mit-ki') && (hideMit && tab !== 'mit-ki' ? null : <MitPanel c={c} targetId={example} />)}
        {show('lenda') && <LendaPanel c={c} targetId={example} />}
      </div>

      <div className="note-box no-print">
        <h3><Icon name="note" /> Meine Notiz zu {c.id}</h3>
        <p className="hint">Nur auf diesem Gerät im Browser gespeichert. Nicht Teil von Links und nicht Feedback an das Entwicklungsteam. Keine Daten von Schülerinnen und Schülern eintragen.</p>
        <label className="sr-only" htmlFor="note">Persönliche Notiz</label>
        <textarea id="note" value={state.notes[c.id] ?? ''} onChange={(e) => setNote(c.id, e.target.value)} />
      </div>
    </article>
  );
}

