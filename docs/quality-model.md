# Qualitätsmodell (Entwurf)

Trennt Inhalt (`src/data/competencies/*.json`, nur per Migration) von Qualitätsangaben (`src/data/quality/overrides.json`, redaktionell). Ohne Eintrag gilt immer: Entwurf, ungeprüft, curricular offen.

**Vier unabhängige Dimensionen je Inhalt** (`QualityStatus`): Quelle (none, secondary, verified), Prüfung (none, ai-precheck, editorial, subject), Erprobung (none, planned, tested), Freigabe (draft, approved).
Regeln (`validateQuality`, getestet in `tests/quality.test.ts`): Freigabe nur mit Quelle `verified` und Prüfung `subject`; Erprobung `tested` nur nach einer Prüfung; eine KI-Vorprüfung ersetzt nie eine fachliche Prüfung.

**Curriculare Einordnung je Fachbeispiel** (`CurricularRecord`): `verified` nur mit Dokument und Fundstelle, `plausible` und `open` ohne Fundstelle. Fundstellen werden nie erfunden, Standard ist `open`.

**Herkunft je Kompetenz** (`Provenance`): Originalwortlaut laut Heft, redaktionelle Konkretisierung, Verifizierungsstatus (Standard `unverified`). In der Gesamtansicht einklappbar unter „Herkunft und Status“ (Info-Block).

**Vorprüfung der Beispiele** (AP5): `node scripts/quality/precheck-examples.mjs` erzeugt `docs/qualitaet/vorpruefung-beispiele.{md,csv}` mit Priorisierung (Fachaustausch-Test, Fachspezifität). Rein statistisch, kein Qualitätsurteil.

Noch nicht umgesetzt (benötigt Quellen oder die vollständige Beauftragung): AP2 Constructive Alignment, AP3 LendA-Eignung A bis D, AP4 kontextsensitive KI-Ampel, AP6 Pilot-Bewertungsraster.
