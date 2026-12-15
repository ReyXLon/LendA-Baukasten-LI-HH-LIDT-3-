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

## Erklärvideo der Startseite

Das Video (`public/video/erklaervideo.webm`, ca. 80 s, 1280×720, ohne Ton) mit Poster und WebVTT-Untertiteln wird aus der laufenden App erzeugt, deterministisch und ohne externe Dienste:

1. `npm run dev` starten (Port 5173).
2. `node scripts/video/explainer.mjs [URL]` ausführen. Playwright fährt die App skriptgesteuert durch (Szenen im Skript), blendet Beschriftungen und eine Mauszeiger-Hervorhebung als HTML-Overlay ein, nimmt auf und kodiert mit dem von Playwright mitgelieferten ffmpeg zu VP9 (ca. 2,5 MB). Ohne ffmpeg bleibt die Rohaufnahme (größer).
3. Ergebnis: `public/video/erklaervideo.webm`, `erklaervideo-poster.png`, `erklaervideo.vtt`. Die Untertitel stammen aus den Szenentexten im Skript.

Nach UI-Änderungen (Beschriftungen von Schaltern, Layout) das Skript neu ausführen. Eingebettet ist es als natives `<video controls>` ohne Autoplay in `Landing.tsx`. Es werden nur Demodaten der App gezeigt.
