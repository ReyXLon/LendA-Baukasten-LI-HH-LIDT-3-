# Changelog

## Unveröffentlicht
- Baukasten-Ansicht: jede Unterkompetenz per Toggle ein- und ausklappbar (aria-expanded, Tastatur), „Alle einklappen/ausklappen“ für die gefilterte Liste. Zustand bleibt beim Filtern, Ansichtswechsel und Neuladen erhalten (sessionStorage). Druck und PDF enthalten nur aufgeklappte Unterkompetenzen; Sprung aus der Seitenleiste klappt das Ziel auf. Logik, Aufbau und Design unverändert.

## 0.6.1 (Entwicklungsstand)
- Semantische curriculare Fundierung (Pilot: Englisch, Deutsch, Religion, Musik, PGW/AuB, Informatik, Sek I): 50 wörtlich geprüfte Referenzeinträge mit PDF-Seite, 62 Beispiele zugeordnet, Status „im Plan ausdrücklich genannt“ und „semantisch begründet“, getrennt von menschlicher Prüfung. Plan „Berufliche Orientierung“ (Stadtteilschule, 2024) als AuB-Quelle erschlossen. 1.1.1 KA hybrid: Begründung an die Abfolge angeglichen. 49 Tests.

## 0.6.0 (Entwicklungsstand)
- Kennzeichnung „LendA-Baukasten v0.6 – Entwicklungsstand“. Drei curriculare Bezugsebenen (digital, fachlich, Gegenstand) im Bildungsplanbereich, nicht voneinander abgeleitet. Abgleich der 330 priorisierten Beispiele per Inhalts-ID (Test). Fach-Label der Beispielkarte bricht nicht mehr um; Linkbeschriftungen für Merkliste und Feedback auf Tabletbreite. Qualitätsaudit `docs/LendA-Baukasten_v0.6_Qualitaetsaudit.md`, Kennzahlen `docs/qualitaet/v0.6-kennzahlen.json`, 45 Tests.
- Qualitätsarchitektur für alle 65 Unterkompetenzen (Aussagekraft, LendA-Eignung, KI-Kontexte, Bewertungsraster mit mehreren Kriterien), redaktioneller Entwurf.
- KI-Ampel aus einer Quelle abgeleitet: Prüfung mit Live-KI nie freier als die Lern-Ampel; vier Prüfbausteine überarbeitet (Original sichtbar).
- Feedback: 12 Kategorien, Inhalts-ID und Inhaltsversion im Dialog. KMK-Herkunft mit Beschlussdatum und Seite. Bildungsplanbezug je Beispiel einklappbar.
- Fachbeispiele: alle 330 priorisierten Beispiele bearbeitet (316 überarbeitet mit Indikatorbezug und Fachaustausch-Test, 14 geprüft und beibehalten), v0.4-Original bleibt sichtbar. Alles Entwurf bis zur fachlichen Freigabe; curriculare Fundstellen nur dort, wo Dokument und Seite belegt sind.
- Bildungsplanbezug: Fundstellen aus den Originalplänen (Seite und wörtlicher Ausschnitt) über `scripts/quality/extract-bp-fundstellen.mjs` nach `src/data/quality/bp-fundstellen.json`. Stand: 280 von 1.950 Beispielen mit belegter Fundstelle (182 aus der Aufstellung der zugeordneten KMK-Kompetenzen in Physik, Biologie, Chemie; 96 Einzelstellen in Informatik, Mathematik, Geographie, Seminar u. a.; 2 manuell geprüft), 1.668 noch offen (u. a. Englisch, Religion, PGW/AuB, Musik, Philosophie Sek I, weitgehend Deutsch). Eine Fundstelle belegt, dass der Plan die Teilkompetenz nennt, nicht die fachliche Passung des einzelnen Beispiels.
- Baukasten-Gesamtansicht: kleines Feedbacksymbol oben rechts an jedem Segment (Kompetenz, Wortlaut, Beschreibung ohne/mit KI, Stolpersteine, Werkzeug, Prüfungsbausteine, Unterrichtsaktivitäten, Varianten), ohne Layoutverschiebung.
- Überarbeitete Fachbeispiele (Batch 1: 12 von 330) als Überlagerung mit sichtbarem v0.4-Original; KMK-Zuordnung aus Bildungsplänen (Physik, Biologie, Chemie).
- Qualitätsmodell (vier Dimensionen, curriculare Einordnung, Herkunft je Kompetenz, einklappbar in der Gesamtansicht) und Vorprüfung der 1.950 Beispiele (`docs/quality-model.md`, `docs/qualitaet/`). Alle Inhalte bleiben Entwurf.
- Pilotstruktur für sechs Kompetenzen (1.2.1, 2.2.2, 3.1.2, 4.2.1, 5.1.3, 6.2.4): Aussagekraft des Nachweises mit AFB-Begründung, LendA-Eignung A bis D je Format, KI-Nutzung nach sechs Kontexten, Bewertungsraster Stufen 0 bis 3; einklappbar unter „Prüfungsaufbau“. Redaktionelle Entwürfe.
- Qualitätsaudit Phase 1: Bestandsaufnahme (`docs/LendA-Baukasten_Qualitaetsaudit.md`, `scripts/audit/inventory.mjs`). Keine Inhaltsänderungen.

## 0.5.0 (Entwicklungsstand)
- Interaktive Webanwendung (React/Vite) aus den v0.4-Heften F1–F6 migriert (65 Unterkompetenzen, 1.950 Fachbeispiele).
- Navigation, Reiter Ohne KI/Mit KI/LendA/Leseansicht, Filter, lokale Volltextsuche, Feedback-Sammelkorb, Merkliste, Notizen, Arbeitsstand-Export/Import, Direktlinks, Druckansicht.
