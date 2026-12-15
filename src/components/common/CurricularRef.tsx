import type { ExampleCard } from '../../types';
import { curricularOf } from '../../services/quality';
import curriculum from '../../data/quality/curriculum-index.json';

const docs = (curriculum as unknown as { documents: { id: string; title: string; stand: string; url?: string | null }[] }).documents;
const L = { verified: 'am Plan belegt', plausible: 'plausibel, nicht belegt', open: 'noch nicht eingeordnet' } as const;

/** Schlanke, einklappbare Angabe zum Bildungsplanbezug eines Fachbeispiels. Zeigt nur belegte Fundstellen, erfindet keine. */
export function CurricularRef({ e }: { e: ExampleCard }) {
  const r = curricularOf(e.id);
  const d = r.reference ? docs.find((x) => x.id === r.reference!.document) : null;
  return (
    <details className="cref">
      <summary><span className="cref-t">Bildungsplanbezug</span> <span className={`cref-s cref-${r.status}`}>{L[r.status]}</span></summary>
      {r.reference && (
        <p>{d ? `${d.title} (${d.stand})` : r.reference.document}, {r.reference.locator}.{d?.url && <> <a href={d.url} target="_blank" rel="noreferrer">Quelle</a></>}</p>
      )}
      {r.note && <p>{r.note}</p>}
      {r.status === 'open' && !r.note && <p>Für dieses Fach und diese Stufe ist noch keine Fundstelle im Bildungsplan erfasst.</p>}
      <p className="cref-n">Redaktioneller Entwurf, nicht fachlich geprüft.</p>
    </details>
  );
}
