# LendA-Baukasten v0.6: Qualitätsaudit (laufendes Protokoll)

Stand: 15.12.2026. Alle Zahlen stammen aus tatsächlich ausgeführten Schritten. KI-gestützte Prüfungen ersetzen weder eine menschliche Fachprüfung noch eine institutionelle Freigabe, beide stehen aus. Die Anwendung trägt die Kennzeichnung „LendA-Baukasten v0.6 – Entwicklungsstand“; Inhalte sind Entwurf, nicht fachlich oder institutionell freigegeben.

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
- Korrekturen nach externem Feedback: einheitliche Quelle der kontextabhängigen KI-Ampel (`derivedKelAmpel`: bei Piloten gleich „Prüfung mit Live-KI“, sonst nie freier als die Lern-Ampel), vier überarbeitete Prüfbausteine mit sichtbarem Original (1.2.1, 2.2.2, 3.1.2 AFB III, 5.1.3 AFB II), KMK-Beschlussdatum und Seitenbezug in der Herkunftsangabe, einklappbarer Bildungsplanbezug je Beispiel (nur mit Dokument und Seite, sonst „offen“), Feedback auf 12 Kategorien mit Inhalts-ID und Inhaltsversion, Bewertungsraster als Liste mehrerer Kriterien.
- Übertragung der Qualitätsarchitektur auf die 59 weiteren Kompetenzen, bereichsweise, als redaktionelle Entwürfe (Alignment, LendA-Eignung, sechs KI-Kontexte, Bewertungsraster). Wo die KEL-Ampel ROT ist, steht „Keine Live-KI“.
- Fachbeispiele: 330 von 330 bearbeitet. 316 überarbeitet (Fachaustausch-Test, fehlende Indikatorbezüge, bei KI-Beispielen Kennzeichnung und Entscheidung für oder gegen KI), 14 geprüft und unverändert. Das v0.4-Original bleibt sichtbar. Redaktionelle Entwürfe einer KI-gestützten Überarbeitung, fachlich nicht geprüft; jeder Eintrag trägt die offene Prüfung (z. B. „Fachdidaktische Prüfung Physik“).
- Pilotstruktur (Alignment, LendA-Eignung A bis D, KI-Kontexte, Bewertungsraster) für 1.2.1, 2.2.2, 3.1.2, 4.2.1, 5.1.3, 6.2.4 (76a44d4). Evaluation: `docs/qualitaet/pilot-evaluation.md`.

## 4. Kennzahlen
| Kennzahl | Wert |
|---|---|
| geprüfte Kompetenzwortlaute | 65 von 65 |
| Kompetenzen mit Qualitätsarchitektur | 65 von 65 (alle als Entwurf, keine fachlich geprüft) |
| Fachbeispiele vorgeprüft (statistisch) | 1.950 |
| Fachbeispiele priorisiert (Priorität ≥ 60) | 330 |
| Fachbeispiele bearbeitet | 330 von 330 (316 überarbeitet, 14 beibehalten), 0 offen; fachliche Prüfung aller offen |
| Fachbeispiele curricular verifiziert | 280 von 1.950 mit Dokument, Seite und Plan-Ausschnitt (182 aus der KMK-Zuordnungsliste Physik/Biologie/Chemie, 96 Einzelstellen in Informatik, Mathematik, Geographie, Seminar u. a., 2 manuell); 2 plausibel; 1.668 offen. Fundstelle = Plan nennt die Teilkompetenz, fachliche Passung des Beispiels noch zu prüfen |
| Überarbeitete Prüfbausteine | 4 |
| Feedback-Kategorien | 12 (vorher 20) |
| Änderungen KI-Ampel (Kontext Live-KI) | 4 Hinweise der Auswertung (u. a. 1.2.1, 2.2.2: GRÜN → GELB); KEL nie freier als Lern-Ampel |
| Tests | 45 bestanden (10 neue in `tests/release.test.ts`) |

## 5. Offene Punkte
Menschliche Fachprüfung aller Inhalte, institutionelle Freigabe, BSFB-Gütekriterien, Erprobung der Raster, curriculare Verifizierung weiterer Beispiele (Englisch, Religion, PGW/AuB, Musik, Philosophie Sek I und weitgehend Deutsch nennen die KMK-Teilkompetenzen nicht im Wortlaut; dort bleibt die Einordnung offen), Prüfung der Barrierefreiheit (axe), Impressum und Datenschutz mit echten Angaben.

## 6. Abschluss v0.6 (Kennzahlen aus `docs/qualitaet/v0.6-kennzahlen.json`, erzeugt mit `STATS=1 npx vitest run`)
| Kennzahl | Wert |
|---|---|
| Kompetenzdatensätze / Fachbeispiele | 65 / 1.950 |
| Prüfqualitätsarchitekturen (Kompetenzen) / Prüfformate (Varianten) / Bewertungsraster | 65 / 195 / 65 (je mindestens ein Raster) |
| mehrdimensionale Raster (mehrere unabhängige Kriterien) | 2 (1.2.1, 2.2.2); weitere gezielt nach Fachprüfung, nicht schematisch ergänzt |
| priorisierte Fachbeispiele per Inhalts-ID abgeglichen | 330 von 330 vorhanden; 316 substanziell überarbeitet, 14 geprüft und unverändert; 0 unbearbeitet; alle 316 mit offener Fachprüfung (menschliche Prüfung erforderlich) |
| Digitaler Kompetenzbezug am Original belegt / plausibel / offen | 280 / 2 / 1.668 |
| Fachlicher Kompetenzbezug (nie abgeleitet) | 0 belegt, 280 „noch zu prüfen“, 1.670 offen |
| Unterrichtlicher Gegenstandsbezug | 0 belegt, 1.950 offen |
| Vollständig belegte Zuordnungen (alle drei Ebenen) | 0 |

Belegte digitale Bezüge je Fach: Chemie 54, Physik 77 (+2 plausibel), Biologie 52, Mathematik 35, Informatik 20, Geographie 17, Seminar 14, Deutsch 4, Philosophie 3, Geschichte 2, Englisch 1, Kunst 1, PGW / AuB 0, Religion 0, Musik 0 (jeweils von 130).

Gründe offener Zuordnungen: Die Pläne für Englisch, Religion, PGW, Musik, Philosophie (Sek I) und weitgehend Deutsch nennen die KMK-Teilkompetenzen nicht im Wortlaut. Eine Zuordnung wird nicht erzwungen. Für „PGW / AuB“ ist nur der PGW-Plan ausgewertet, der Plan „Arbeit und Beruf“ ist nicht beschafft (im Bildungsplanbereich der Karte vermerkt). Interne LI-/BSFB-Dokumente sind nicht veröffentlicht.

### Neu in v0.6 (Abschluss)
- Drei Bezugsebenen (digital, fachlich, Gegenstand) im einklappbaren Bildungsplanbereich, rückwärtskompatibel (`curricularLevelsOf`, optionale Felder `fachlich`/`gegenstand`). Fachlicher Bezug und Gegenstandsbezug werden nicht aus dem digitalen Bezug abgeleitet; ein Treffer allein belegt keine fachliche Passung.
- Kennzeichnung einheitlich „v0.6 · Entwicklungsstand“ (Titel, Kopf, Fuß, Hilfe, Rechtstexte, Versand, README, package.json).
- Kopfzeile der Beispielkarte: „PGW / AuB“ bricht nicht mehr um.
- Barrierefreiheit (axe, WCAG 2 A/AA, Edge, 1280 und 820 px, Start, Gesamtansicht, Kompetenz 1.2.1): auf Tabletbreite fehlten zwei Linkbeschriftungen (Merkliste, Feedback), behoben; danach 0 Verstöße. Kein formelles Audit.

## 7. Statusmatrix (sieben Stufen)
| Stufe | Stand |
|---|---|
| Technisch umgesetzt | ja: alle Pakete A bis G im Code, außer weitere mehrdimensionale Raster |
| Strukturell validiert | ja: `validate`, `parity`, `typecheck`, 45 Tests, Build |
| Redaktionell geprüft | KI-gestützt: 65 Architekturen, 330 Beispiele |
| Am Original belegt | 65 Wortlaute; 280 digitale Bezüge |
| Menschlich fachlich geprüft | nein, nichts |
| Praktisch erprobt | nein |
| Institutionell freigegeben | nein |

## 8. Referatsbezogene Prüfaufträge (aus den offenen Prüfungen der 316 überarbeiteten Beispiele)
Informatik 38 · Physik 33 · Musik 32 · Biologie 29 · Chemie 27 · Deutsch 27 · Geographie 25 · Geschichte 22 · Kunst 22 · Seminar 16 · Englisch 13 · Religion 12 · Mathematik 11 · Philosophie 9. Zusätzlich: rechtliche Aussagen durch die Lehrkraft prüfen (10), schulische KI-Dienste und Datenschutz klären (7), Sicherheitsangaben prüfen (5), nur erfundene Beispieldaten und bereitzustellende Übungsumgebungen (je Beispiel vermerkt). PGW / AuB, Religion, Musik: Plan-Fundstellen fehlen noch (Prüfauftrag Beschaffung bzw. Auswertung).

## 9. Bekannte Einschränkungen
BSFB-Gütekriterien und AuB-Plan nicht beschafft; verbindliche Hamburger KI-Prüfungsregel für allgemeinbildende Schulen liegt nur als Leitlinie vor, grüne Ampeln sind keine prüfungs- oder datenschutzrechtliche Freigabe; Raster nicht erprobt; Lighthouse nicht ausgeführt (nur axe-Basistest); 2 von 65 Rastern mehrdimensional.
