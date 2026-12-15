/** Kennzeichnung eines in v0.6 redaktionell überarbeiteten Prüfbausteins. Das v0.4-Original bleibt einsehbar. */
export function RevNote({ revision }: { revision?: { reason: string; original: { task: string; evidence: string } } }) {
  if (!revision) return null;
  return (
    <details className="rev">
      <summary title="Redaktionelle Überarbeitung (Entwurf), nicht fachlich geprüft">überarbeitet</summary>
      <p><strong>Original (v0.4):</strong> {revision.original.task} <em>Nachweis: {revision.original.evidence}</em></p>
      <p><strong>Grund:</strong> {revision.reason}</p>
    </details>
  );
}
