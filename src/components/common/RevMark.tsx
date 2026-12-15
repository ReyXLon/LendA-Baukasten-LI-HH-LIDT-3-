import type { ExampleCard } from '../../types';

/** Kleine Kennzeichnung für ein im v0.6-Entwurf überarbeitetes Fachbeispiel. Das v0.4-Original bleibt einsehbar. */
export function RevMark({ e }: { e: ExampleCard }) {
  const r = e.revision;
  if (!r) return null;
  return (
    <details className="rev">
      <summary title="Redaktionelle Überarbeitung (Entwurf), nicht fachlich geprüft">überarbeitet</summary>
      <p><strong>Original (v0.4):</strong> {r.original.topic}. {r.original.action}</p>
      <p><strong>Grund:</strong> {r.reason}</p>
    </details>
  );
}
