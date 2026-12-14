import type { Ampel } from '../../types';

const LEVELS: { k: Ampel; cls: string; lead: string; text: string }[] = [
  { k: 'ROT', cls: 'ampel-rot', lead: 'Nicht vorgesehen:', text: ' Kompetenz ohne KI aufbauen und nachweisen. Keine „Ask-for-Answer“-Nutzung.' },
  { k: 'GELB', cls: 'ampel-gelb', lead: 'Gerahmt:', text: ' KI als Sparringspartner mit Kennzeichnung, Begründung und Quellenprüfung.' },
  { k: 'GRÜN', cls: 'ampel-gruen', lead: 'Tutor oder Coach:', text: ' Üben und Vertiefen, nachdem die Grundlagen eigenständig erarbeitet wurden.' },
];

/** Liefert die zutreffenden Stufen aus dem Quellwert (auch gemischt, z. B. „GELB/GRÜN“). */
export function activeLevels(ampel: Ampel | string | null): Ampel[] {
  const a = String(ampel ?? '').toUpperCase();
  return LEVELS.filter((l) => a.includes(l.k)).map((l) => l.k);
}

/** KI-Ampel: zutreffende Stufe(n) hervorgehoben, übrige blass; voller Wortlaut aller Stufen bleibt erhalten. */
export function AmpelBox({ ampel, full }: { ampel: Ampel | string | null; full: boolean }) {
  const act = activeLevels(ampel);
  if (!full) {
    const shown = LEVELS.filter((l) => act.includes(l.k));
    return (
      <div className="bk-box box-ampel compact">
        <div className="ampel-line"><strong className="al-title">KI-Ampel:</strong>
          {shown.length === 0 && <span>Stufe nicht angegeben</span>}
          {shown.map((l) => <span className="al-item" key={l.k}><span className={`ampel ${l.cls}`}>{l.k}</span><span><strong>{l.lead}</strong>{l.text}</span></span>)}
        </div>
      </div>
    );
  }
  return (
    <div className="bk-box box-ampel">
      <h5>KI-Ampel: Einsatzbedingung im konkreten Szenario</h5>
      {LEVELS.map((l) => {
        const on = act.includes(l.k);
        return (
          <div className={`row${on ? ' on' : ' off'}`} key={l.k}>
            <span className={`ampel ${l.cls}`}>{l.k}</span>
            <p><strong>{l.lead}</strong>{l.text}{on && <span className="al-flag"> · zutreffend</span>}</p>
          </div>
        );
      })}
    </div>
  );
}
