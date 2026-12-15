import type { ExampleCard } from '../../types';
import { curricularOf, curricularLevelsOf, semanticOf, semantic } from '../../services/quality';
import { exampleById } from '../../data';
import curriculum from '../../data/quality/curriculum-index.json';

type Doc = { id: string; title: string; stand: string; url?: string | null; pdfUrl?: string | null; scope?: string };
const docs = (curriculum as unknown as { documents: Doc[] }).documents;
const findDoc = (id: string): Doc | undefined => docs.find((x) => x.id === id) ?? (semantic.documents[id] as unknown as Doc | undefined);
const L = { verified: 'am Plan belegt', plausible: 'plausibel, nicht belegt', open: 'noch nicht eingeordnet' } as const;
/** Kurzform für die geschlossene Karte; der volle Wortlaut steht im Tooltip und im aufgeklappten Bereich. */
const S = { verified: 'belegt', plausible: 'plausibel', open: 'offen', semantic: 'semantisch' } as const;
const LV = { verified: 'Am Original belegt (Wortlaut der Teilkompetenz)', explicit: 'Im Plan ausdrücklich genannt (Original-Fundstelle)', semantic: 'Semantisch begründet, am Original belegt', plausible: 'Redaktionell plausibel zugeordnet', 'to-check': 'Fachlicher Bezug noch zu prüfen', unavailable: 'Referenz nicht verfügbar', open: 'Bezug noch offen' } as const;

/** Schlanke, einklappbare Angabe zum Bildungsplanbezug eines Fachbeispiels. Zeigt nur belegte Fundstellen, erfindet keine. */
export function CurricularRef({ e }: { e: ExampleCard }) {
  const r = curricularOf(e.id);
  const lv = curricularLevelsOf(e.id);
  const sem = semanticOf(e.id);
  const full = exampleById.get(e.id);
  const aub = full?.subjectId === 'pgw-aub';
  const d = r.reference ? findDoc(r.reference.document) : null;
  const key = r.status === 'verified' ? 'verified' : sem ? 'semantic' : r.status;
  const label = key === 'semantic' ? 'semantisch begründet, Fundstelle am Original' : L[key as keyof typeof L];
  return (
    <details className="cref">
      <summary title={`Bildungsplanbezug: ${label}`}><span className="cref-t">Bildungsplanbezug</span> <span className={`cref-s cref-${key}`}>{S[key]}</span></summary>
      <p className="cref-full"><strong>{label}</strong></p>
      {r.reference && (
        <p>{d ? `${d.title} (${d.stand})` : r.reference.document}, {r.reference.locator}.{d?.url && <> <a href={d.url} target="_blank" rel="noreferrer">Quelle</a></>}</p>
      )}
      <ul className="cref-levels">
        <li><strong>Digitaler Kompetenzbezug:</strong> {LV[lv.digital]}</li>
        <li><strong>Fachlicher Kompetenzbezug:</strong> {LV[lv.fachlich]}</li>
        <li><strong>Gegenstandsbezug:</strong> {LV[lv.gegenstand]}</li>
      </ul>
      {sem && (
        <>
          {(['digital', 'fachlich', 'gegenstand'] as const).flatMap((dim) => sem.refs[dim].map((x, i) => {
            const dd = findDoc(x.doc);
            const href = dd?.pdfUrl ?? dd?.url;
            return (
              <p key={dim + i} className="cref-src">
                <strong>{dim === 'digital' ? 'Digital' : dim === 'fachlich' ? 'Fachlich' : 'Gegenstand'}:</strong> {x.label}. {dd?.title ?? x.doc} ({dd?.stand}), PDF-Seite {x.page}: „{x.quote.length > 220 ? x.quote.slice(0, 217) + ' …' : x.quote}“{href && <> <a href={href} target="_blank" rel="noreferrer">Quelle</a></>}
              </p>
            );
          }))}
          <p><strong>Begründung:</strong> {sem.rationale}</p>
          <p className="cref-n">Originalfundstelle: vorhanden. Qualität der redaktionellen Zuordnung: {sem.confidence}. Menschliche Fachprüfung: ausstehend. Keine Freigabe.</p>
        </>
      )}
      {aub && <p>Hinweis: „PGW / AuB“ ist eine gemeinsame Filterkategorie. Am Gymnasium gilt PGW, „Arbeit und Beruf“ ist ein Lernbereich der Stadtteilschule (Plan „Berufliche Orientierung“, Hamburg 2024). Ein Bezug wird nur dort angegeben, wo eine Fundstelle gefunden wurde.</p>}
      {r.note && <p>{r.note}</p>}
      {r.status === 'open' && !r.note && !sem && <p>Für dieses Fach und diese Stufe ist noch keine Fundstelle im Bildungsplan erfasst. Es wurde keine belastbare Zuordnung gefunden und keine erzwungen.</p>}
      <p className="cref-n">Redaktioneller Entwurf, nicht fachlich geprüft.</p>
    </details>
  );
}
