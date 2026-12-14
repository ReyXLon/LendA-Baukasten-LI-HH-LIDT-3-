# Architektur

- **Stack:** React 19, TypeScript, Vite; Hash-Routing (`#/kompetenzen/1.2.2/mit-ki/<elementId>`), funktioniert auf GitHub Pages ohne Server-Rewrites.
- **Daten:** `src/data/competencies/F1..F6.json` (generiert, Schema v1), geladen per `import.meta.glob`. Typen in `src/types`.
- **Trennung:** Inhalt (JSON) · Darstellung (`src/components`, `src/styles`) · Interaktion (Router, Filter) · Benutzerzustand (`localStorage`, versioniert, `src/services/storage.ts`) · Feedback (`src/services/feedback.ts`, eigener Speicherschlüssel).
- **Filter:** ODER in einer Gruppe, UND zwischen Gruppen. Fach und Jahrgang gelten pro Beispielkarte (`cardMatches`), nie über Karten gemischt. Modus (ohne/mit KI), Bereiche, LendA-Formate und AFB steuern Sichtbarkeit.
- **Suche:** lokaler Index (`src/services/search.ts`) über Kompetenzen, Fachbeispiele und LendA-Bausteine; gewichtete Felder, Umlautfaltung, Teilwort, Tippfehler (Edit-Distanz 1 gegen Vokabular), Snippet-Hervorhebung.
- **Stabile IDs:** `1.2.2`, `1.2.2-ohneki-<fach>`, `1.2.2-mitki-<fach>`, `1.2.2-lenda-afb1..3`, `-lenda-preparation-01..03`, `-lenda-ka-papier|ka-hybrid|kel-hybrid`, `-lenda-kel`.
- **Deployment:** `.github/workflows/pages.yml` (Build, Prüfungen, Pages). Basispfad per `VITE_BASE`.
