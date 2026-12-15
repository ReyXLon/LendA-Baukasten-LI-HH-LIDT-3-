# LendA-Baukasten v0.6: Qualitätsaudit (laufendes Protokoll)

Stand: 15.12.2026. Alle Zahlen stammen aus tatsächlich ausgeführten Schritten. KI-gestützte Prüfungen ersetzen weder eine menschliche Fachprüfung noch eine institutionelle Freigabe, beide stehen aus. Die Anwendung ist weiter v0.5, Inhalte sind Entwurf.

## 1. Ausgangszustand
6 Bereiche, 65 Unterkompetenzen, 195 Inhaltsbereiche, 1.950 Fachbeispiele, 15 Fächer. Alle Kompetenzen `draft`. Details: `docs/LendA-Baukasten_Qualitaetsaudit.md` (Phase 1).

## 2. Quellenbestand
| Quelle | Status |
|---|---|
| KMK-Beschluss 16.10.2026 (Raster-PDF) | vorhanden, 65/65 Wortlaute identisch |
| Hamburger Bildungspläne Gymnasium Sek I: 14 Fächer (Informatik, Englisch, Deutsch, Mathematik, Physik, Philosophie, PGW, Religion, Kunst, Musik, Geschichte, Geographie, Biologie, Chemie) | beschafft von hamburg.de |
| Bildungspläne Studienstufe: 14 Fächer plus Seminar | beschafft von hamburg.de |
| Teil A, Teil C (Sek I) | vorhanden |
| Behördenschreiben August 2024 „Leistungsnachweise mit digitalen Anteilen“ | beschafft, verbindliche Umsetzung ab 2025/26 erwartet |
| Hamburger KI-Leitlinien (LI, Stand April 2024) | gelesen: Kapitel Leistungsbewertung und Datenschutz. Empfehlung, keine Vorschrift |
| LendA-Qualitätskriterien 02.11.2026 | vorhanden (interner Arbeitsentwurf) |
| BSFB-Gütekriterien | nicht öffentlich auffindbar, ausstehend, nicht rekonstruiert |
| Fachplan „Arbeit und Beruf“ | nicht beschafft |

Index: `src/data/quality/curriculum-index.json` (29 Bildungsplan-Dokumente, URL, Stand, Leitperspektive D mit Seite und Auszug, Abschnittsseiten), Register `sources.json`.

## 3. Durchgeführte Arbeiten
- Wortlaut-Abgleich, Qualitätsmodell, Herkunftsangabe (siehe Commits b241372, 66bcc9a).
- Pilotstruktur (Alignment, LendA-Eignung A bis D, KI-Kontexte, Bewertungsraster) für 1.2.1, 2.2.2, 3.1.2, 4.2.1, 5.1.3, 6.2.4 (76a44d4). Evaluation: `docs/qualitaet/pilot-evaluation.md`.

## 4. Kennzahlen
| Kennzahl | Wert |
|---|---|
| geprüfte Kompetenzwortlaute | 65 von 65 |
| Kompetenzen mit Qualitätsarchitektur | 6 von 65 |
| Fachbeispiele vorgeprüft (statistisch) | 1.950 |
| Fachbeispiele priorisiert (Priorität ≥ 60) | 330 |
| Fachbeispiele überarbeitet | 0 (läuft) |
| Fachbeispiele curricular verifiziert | 0 (läuft) |
| Änderungen KI-Ampel (Kontext Live-KI) | 2 (1.2.1, 2.2.2: GRÜN → GELB) |
| Tests | 27 bestanden |

## 5. Offene Punkte
Menschliche Fachprüfung aller Inhalte, institutionelle Freigabe, BSFB-Gütekriterien, Erprobung der Raster, Übertragung auf 59 Kompetenzen, Überarbeitung der Fachbeispiele, versionsbezogenes Feedback.
