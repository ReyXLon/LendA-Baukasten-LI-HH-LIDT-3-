# Architektur

- **Stack:** React 19, TypeScript, Vite; Hash-Routing (`#/kompetenzen/1.2.2/mit-ki/<elementId>`), funktioniert auf GitHub Pages ohne Server-Rewrites.
- **Daten:** `src/data/competencies/F1..F6.json` (generiert, Schema v1), geladen per `import.meta.glob`. Typen in `src/types`.
- **Trennung:** Inhalt (JSON) · Darstellung (`src/components`, `src/styles`) · Interaktion (Router, Filter) · Benutzerzustand (`localStorage`, versioniert, `src/services/storage.ts`) · Feedback (`src/services/feedback.ts`, eigener Speicherschlüssel).
- **Filter:** ODER in einer Gruppe, UND zwischen Gruppen. Fach und Jahrgang gelten pro Beispielkarte (`cardMatches`), nie über Karten gemischt. Modus (ohne/mit KI), Bereiche, LendA-Formate und AFB steuern Sichtbarkeit.
- **Suche:** lokaler Index (`src/services/search.ts`) über Kompetenzen, Fachbeispiele und LendA-Bausteine; gewichtete Felder, Umlautfaltung, Teilwort, Tippfehler (Edit-Distanz 1 gegen Vokabular), Snippet-Hervorhebung.
- **Stabile IDs:** `1.2.2`, `1.2.2-ohneki-<fach>`, `1.2.2-mitki-<fach>`, `1.2.2-lenda-afb1..3`, `-lenda-preparation-01..03`, `-lenda-ka-papier|ka-hybrid|kel-hybrid`, `-lenda-kel`.
- **Deployment:** `.github/workflows/pages.yml` (Build, Prüfungen, Pages). Basispfad per `VITE_BASE`.

## Startseite und Anleitungsbilder

`#/` zeigt die Startseite (`src/components/landing/Landing.tsx`): Auswahl zwischen dem großen Button „LendA-Baukasten“ (Gesamtansicht, `#/baukasten`) und den sechs Kompetenzbereichen, danach Einführung (AIDA), Vorgehen in fünf Schritten, Feedback und Filtererklärung. Die Screenshots in `public/guide/` werden aus der laufenden App erzeugt: `npm run dev`, dann `node scripts/screenshots/guide.mjs` (schreibt auch `src/components/landing/guideImages.ts` mit den Bildmaßen). Nach Änderungen an Leiste, Filterpanel oder Sprungliste neu erzeugen.

## Erklärvideo (archiviert, nicht Teil der Seite)

Ein Erklärvideo wird aus der laufenden App erzeugt, deterministisch und ohne externe Dienste. Es ist derzeit **nicht** auf der Startseite eingebunden und nicht Teil des Builds. Archiv: `docs/assets/video-archiv/` (`erklaervideo.webm` mit deutscher Sprachausgabe, Untertitel `erklaervideo.vtt`, Poster).

Neu erzeugen: `npm run dev` starten, dann `node scripts/video/explainer.mjs`. Playwright fährt die App durch (Szenen im Skript) und blendet Beschriftungen und Mauszeiger ein. Die Sprachausgabe entsteht lokal mit Windows-SAPI und einer installierten deutschen Stimme (`scripts/video/narrate.ps1`). Kodiert wird mit einem vorhandenen ffmpeg (VP9/Opus). Der Sprechtext steht in der Konstante `NARR` im Skript und ist zugleich Untertitel. Stand: Ton und Synchronität nicht gesichtet, daher nicht eingebunden.
