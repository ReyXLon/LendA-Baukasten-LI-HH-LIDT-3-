import type { ExampleCard } from '../../types';
import { curricularOf, curricularLevelsOf } from '../../services/quality';
import { exampleById } from '../../data';
import curriculum from '../../data/quality/curriculum-index.json';

const docs = (curriculum as unknown as { documents: { id: string; title: string; stand: string; url?: string | null }[] }).documents;
const L = { verified: 'am Plan belegt', plausible: 'plausibel, nicht belegt', open: 'noch nicht eingeordnet' } as const;
/** Kurzform für die geschlossene Karte; der volle Wortlaut steht im Tooltip und im aufgeklappten Bereich. */
const LV = { verified: 'Am Original belegt', plausible: 'Redaktionell plausibel zugeordnet', 'to-check': 'Fachlicher Bezug noch zu prüfen', unavailable: 'Referenz nicht verfügbar', open: 'Bezug noch offen' } as const;
const S = { verified: 'belegt', plausible: 'plausibel', open: 'offen' } as const;

/** Schlanke, einklappbare Angabe zum Bildungsplanbezug eines Fachbeispiels. Zeigt nur belegte Fundstellen, erfindet keine. */
export function CurricularRef({ e }: { e: ExampleCard }) {
  const r = curricularOf(e.id);
  const lv = curricularLevelsOf(e.id);
  const full = exampleById.get(e.id);
  const aub = full?.subjectId === 'pgw-aub';
  const d = r.reference ? docs.find((x) => x.id === r.reference!.document) : null;
  return (
    <details className="cref">
      <summary title={`Bildungsplanbezug: ${L[r.status]}`}><span className="cref-t">Bildungsplanbezug</span> <span className={`cref-s cref-${r.status}`}>{S[r.status]}</span></summary>
      <p className="cref-full"><strong>{L[r.status]}</strong></p>
      {r.reference && (
        <p>{d ? `${d.title} (${d.stand})` : r.reference.document}, {r.reference.locator}.{d?.url && <> <a href={d.url} target="_blank" rel="noreferrer">Quelle</a></>}</p>
      )}
      <ul className="cref-levels">
        <li><strong>Digitaler Kompetenzbezug:</strong> {LV[lv.digital]}</li>
        <li><strong>Fachlicher Kompetenzbezug:</strong> {LV[lv.fachlich]}</li>
        <li><strong>Gegenstandsbezug:</strong> {LV[lv.gegenstand]}</li>
      </ul>
      {aub && <p>Hinweis: „PGW / AuB“ ist eine gemeinsame Filterkategorie. Ausgewertet ist nur der Bildungsplan PGW; der Plan „Arbeit und Beruf“ ist nicht beschafft, Referenz dafür nicht verfügbar.</p>}
      {r.note && <p>{r.note}</p>}
      {r.status === 'open' && !r.note && <p>Für dieses Fach und diese Stufe ist noch keine Fundstelle im Bildungsplan erfasst.</p>}
      <p className="cref-n">Redaktioneller Entwurf, nicht fachlich geprüft.</p>
    </details>
  );
}
