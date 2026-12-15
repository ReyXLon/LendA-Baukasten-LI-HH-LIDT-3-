# LendA-Baukasten · Qualitätsaudit (Phase 1: Bestandsaufnahme)

Stand: 15.12.2026 · Branch `development/quality-assurance` (von `main`, Commit eab29d5) · Version bleibt v0.5 (Entwicklungsstand) · alle Inhalte `draft`.
Zahlen stammen aus `node scripts/audit/inventory.mjs` (deterministisch, reproduzierbar). Es wurden keine Inhalte verändert.

## 1. Bestand der Inhaltsdaten

| Größe | Soll (Auftrag) | Ist |
|---|---|---|
| Kompetenzbereiche | 6 | 6 |
| Unterkompetenzen | 65 (9/13/9/11/15/8) | 65 (9/13/9/11/15/8) |
| Inhaltsbereiche (Ohne KI, Mit KI, LendA) | 195 | 195 |
| Fachbeispielkarten | 1.950 | 1.950 (je Bereich 270/390/270/330/450/240) |
| Fächer | 15 | 15, je genau 130 Karten (je Kompetenz und Modus genau 1 Karte je Fach) |
| LendA-Prüfvarianten, AFB-Bausteine, Aktivitäten | 195 je | 195 je (3 je Kompetenz) |
| Review-Status | draft | 65 × `draft`, kein Status ohne Nachweis vergeben |

Parität gegen v0.4: 12.924/12.924 Textknoten, Hintergrundinfo 1.357 Vergleiche, 0 Abweichungen (`npm run parity`).

## 2. Auffälligkeiten der Daten (zur späteren fachlichen Prüfung, nichts geändert)

- **Jahrgangsverteilung der 1.950 Karten** (normalisiert): 5–6: 49, 7–8: 450, 9–10: 953, S1–S2: 463, S3–S4: 35. Die Randbereiche sind dünn besetzt; ob das fachlich gewollt ist, ist offen.
- **Niveaustufe** (0–3) folgt der Jahrgangsangabe der Hefte (0: 49, 1: 450, 2: 953, 3: 498). Die Zuordnung stammt aus v0.4, nicht aus einer Quelle im Repository.
- 7 verschiedene Originalschreibweisen der Jahrgangsangaben, alle normalisiert, Originalwortlaut erhalten.
- Keine leeren Felder, keine doppelten IDs, keine doppelten Aktionstexte je Kompetenz und Modus, keine Karten ohne Jahrgang oder Niveau.
- **27 von 65** KEL-Boxen enthalten in der v0.4-Quelle keine Zeile „Prozessdokumente“ (nicht ergänzt, in der App entfällt die Zeile).
- Fachliche Gleichförmigkeit: Jede Kompetenz hat in jedem Modus exakt 15 Fachkarten. Das spricht für eine systematische Erstellung. Die fachliche Passung der einzelnen Karten ist **nicht geprüft**.
- Bildungsplan-, Teil-C- und Gütekriterien-Bezüge sind in den Daten nicht vorhanden (`docs/migration.md`: nicht belegt).

## 3. Quellenlage (aktualisiert nach Zugriff auf den Ordner „1_LI_LANDESINSTITUT HAMBURG“)

Arbeitskopien als Text liegen nur lokal und git-ignoriert in `quellen-lokal/`. Nichts davon wird eingecheckt.

| Quelle | Befund | Nutzbar für |
|---|---|---|
| KMK-Kompetenzrahmen „Bildung in der digitalen Welt“, Aktualisierung im Kontext KI (2026), Beschluss der Bildungsministerkonferenz vom 16.10.2026 (Datei „NEU_KMK Kompetenzen … KI-Kompetenzrahmen_Raster.pdf“) | **Liegt vor** (Text extrahierbar, enthält alle 65 Teilkompetenzen mit Wortlaut sowie die Zuordnung der vier KI-Perspektiven zu den Bereichen) | Wortlaut-Abgleich (erledigt, siehe unten) |
| Hamburger Bildungsplan Gymnasium Sek I, **Teil C Leistungsbewertung** (Herausgeber FHH) | **Liegt vor** (ca. 68.000 Zeichen). Erwähnt u. a. Klassenarbeit (64 ×), digital (26 ×), Leistungsnachweis, Anforderungsbereich, Operator, Erwartungshorizont. Enthält keine Begriffe zu KI oder Klausurersatzleistung. | Prüfungsbausteine, AFB, Alignment (Fundstellen nur nach Einzelprüfung) |
| Hamburger Bildungsplan, **Allgemeiner Teil** (Teil A) | **Liegt vor** (ca. 106.000 Zeichen, digital 46 ×) | Rahmenbezüge |
| **LendA-Qualitätskriterien (NEU, 02.11.2026)** | **Liegt vor** (sechs Kriterien: Berücksichtigung digitaler Kompetenzen, Constructive Alignment, technische Umsetzung und Absicherung unter Berücksichtigung von KI, Umsetzbarkeit, differenzierte Versionen, Datenschutz und Urheberrecht; zusätzlich allgemeine Kriterien a bis f) | Grundlage für AP2 (Alignment), AP3 (LendA-Eignung), AP4 (KI-Rolle und Zulassung) |
| Leons Aufschlüsselung „KMK … Oktober 2026 Update“ (PDF, 6,8 MB) | Nur Bilder, ohne Text. Eigene Aufschlüsselung, kein Originaltext. Nicht ausgewertet (bräuchte OCR). | – |
| Excel „KMK-Strategie … KI-Update 2026“ (Repo-Ordner, ungetrackt) | Sekundärfassung des Wortlauts. Nach dem Abgleich mit dem Original nicht mehr nötig. | – |
| Fach-Bildungspläne Hamburg (Fachteile) | Per Dateiname **nicht gefunden**. Offen. | Bildungsplanbezüge je Fach |
| BSFB-Gütekriterien | Per Dateiname **nicht gefunden**. Die LendA-Qualitätskriterien sind nicht gleichzusetzen. Offen. | – |
| Hamburger KI-Regelungen | Per Dateiname **nicht gefunden**. Vorhanden ist nur die Empfehlung der Expertenkommission Kinder- und Jugendmedienschutz (24.06.2026). Das ist keine Hamburger KI-Regelung. Offen. | AP4 (Zulassung) bleibt ohne Hamburger Rechtsquelle |

Suchumfang: Dateinamen bis Tiefe 4. Persönliche Ordner („LI Infos“) wurden nicht geöffnet.

### Wortlaut-Abgleich (AP1)

Alle **65 von 65** Kompetenzwortlaute der Hefte stimmen mit dem Beschluss vom 16.10.2026 überein (Abgleich ignoriert Silbentrennung, Zeichensetzung und Groß-/Kleinschreibung; ein Gegentest mit absichtlich verändertem Quelltext schlägt an). Bericht: `docs/qualitaet/wortlaut-abgleich.md`, Skript: `scripts/quality/wortlaut-abgleich.mjs`. In der App steht daher „Wortlaut am Original geprüft“, die Freigabe bleibt Entwurf.

## 4. Offene Arbeitspakete und Abhängigkeiten

| Paket | Status | Voraussetzung |
|---|---|---|
| Abgleich Hefttexte mit KMK-Wortlaut | **erledigt** (65/65 identisch) | – |
| Bildungsplanbezüge je Fach | offen, **Fachteile nicht gefunden** | Fachbildungspläne bereitstellen. Keine Fundstellen ohne Original. |
| Teil C / Leistungsbewertung für Prüfungsbausteine | Quelle vorhanden, Auswertung offen | Fundstellen nur nach Einzelprüfung am Text |
| BSFB-Gütekriterien, Hamburger KI-Regelungen | offen, **keine Quelle vorhanden** | Quelle nennen |
| Infrastruktur (Prüfskripte, Berichte, Tests) | unabhängig, startbar | – |
| Deterministische Vorprüfung der 1.950 Beispiele | unabhängig, startbar | – |
| Pilot F1–F6 (Überarbeitung je Bereich) | abhängig von Quellen für belegte Änderungen | siehe oben |
