# Feedback

Dialog an Inhalten → Sammelkorb (`#/feedback`) → Export. Speicher: `localStorage` Schlüssel `lenda.feedback`, getrennt von persönlichen Notizen.
Felder siehe `FeedbackEntry` (`src/types`). Provider: `FileExportProvider` (JSON), CSV-Export (Formelinjektion entschärft, Semikolon, UTF-8-BOM), `mailProvider` (mailto, Empfänger vom Nutzer in den Einstellungen; keine Voreinstellung). `GitHubIssueProvider`, `InstitutionalFormProvider`, `HttpFeedbackProvider` sind nicht eingerichtet.
Status: lokal gespeichert · exportiert · an E-Mail-Programm übergeben · (zentral übermittelt, bestätigt) · fehlgeschlagen. „Übermittelt“ wird nie ohne technische Bestätigung gesetzt.
Auswertung: JSON/CSV enthalten competencyId, elementId, subject, gradeBand, aiMode, category für Gruppierung nach Fach, Kompetenz, Kategorie.
