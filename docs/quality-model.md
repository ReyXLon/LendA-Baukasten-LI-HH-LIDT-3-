# Qualitätsmodell (Entwurf)

Trennt Inhalt (`src/data/competencies/*.json`, nur per Migration) von Qualitätsangaben (`src/data/quality/overrides.json`, redaktionell). Ohne Eintrag gilt immer: Entwurf, ungeprüft, curricular offen.

**Vier unabhängige Dimensionen je Inhalt** (`QualityStatus`): Quelle (none, secondary, verified), Prüfung (none, ai-precheck, editorial, subject), Erprobung (none, planned, tested), Freigabe (draft, approved).
Regeln (`validateQuality`, getestet in `tests/quality.test.ts`): Freigabe nur mit Quelle `verified` und Prüfung `subject`; Erprobung `tested` nur nach einer Prüfung; eine KI-Vorprüfung ersetzt nie eine fachliche Prüfung.

**Curriculare Einordnung je Fachbeispiel** (`CurricularRecord`): `verified` nur mit Dokument und Fundstelle, `plausible` und `open` ohne Fundstelle. Fundstellen werden nie erfunden, Standard ist `open`.

**Herkunft je Kompetenz** (`Provenance`): Originalwortlaut laut Heft, redaktionelle Konkretisierung, Verifizierungsstatus (Standard `unverified`). In der Gesamtansicht einklappbar unter „Herkunft und Status“ (Info-Block).

**Vorprüfung der Beispiele** (AP5): `node scripts/quality/precheck-examples.mjs` erzeugt `docs/qualitaet/vorpruefung-beispiele.{md,csv}` mit Priorisierung (Fachaustausch-Test, Fachspezifität). Rein statistisch, kein Qualitätsurteil.

**Pilotdaten** (`src/data/quality/pilots.json`, Quellenregister `sources.json`, Typen in `src/types/quality.ts`, Prüfung `validatePilots`): je Pilotkompetenz
- `alignment` (AP2): beurteilbar, nicht zuverlässig beurteilbar, Risiken, AFB-Begründung I bis III, offene Prüffragen.
- `eignung` (AP3): je Format (ka-papier, ka-hybrid, kel-hybrid) Stufe A bis D mit Begründung, digitalem Anteil, Rahmenbedingungen, Grenzen. Einstufung nur nach Format und digitalem Anteil, nie pauschal nach Medium.
- `ki` (AP4): sechs Nutzungskontexte mit Ampel, KI-Rollen, erlaubt/nicht erlaubt, Begründung, Dokumentation, Eigenleistung, Vergleichbarkeit, Technik; dazu ein ROT-Beispiel. Didaktische Einschätzung, keine Zulassung.
- `rubric` (AP6): ein Kriterium, vier beschreibende Stufen 0 bis 3, Verbindung zu AFB-Bausteinen, Angabe was nicht bewertet wird.
Jeder Abschnitt nennt Quellen mit Fundstelle (Register: KMK 2026, Hamburger Teil C, LendA-Qualitätskriterien). Pilotkompetenzen: 1.2.1, 2.2.2, 3.1.2, 4.2.1, 5.1.3, 6.2.4. Alle Einträge sind redaktionelle Entwürfe ohne fachliche Prüfung.

Offen: Fach-Bildungspläne, BSFB-Gütekriterien, Hamburger KI-Regelung (nicht im Quellenbestand), Übertragung auf die übrigen 59 Kompetenzen.
