# AGENTS.md · LendA-Baukasten v0.6.1

Interaktive Webanwendung (React, TypeScript, Vite) zu den KMK-Kompetenzen, ihrer Entwicklung mit/ohne KI und LendA-Prüfungsbausteinen. Statische Seite, kein Backend.

## Regeln
- **Eine Inhaltsquelle:** `archive/v0.4/*.html` → `npm run migrate` → `src/data/competencies/F*.json`. Inhalte nie von Hand in die JSON ändern, ohne Migration/Parität anzupassen. Nichts erfinden, nicht umformulieren.
- Vor jedem Commit: `npm run validate && npm run parity && npm run typecheck && npm test`.
- Kein Force-Push, keine Änderung der Repository-Sichtbarkeit, keine Tokens/Secrets, keine erfundenen Impressums-/Datenschutz-/Empfängerangaben.
- Farblogik aus v0.4 beibehalten (Ohne KI gelb-orange, Mit KI violett, LendA blau, KEL petrol, Vorbereitung grün).
- Feedback wird nie automatisch übertragen; Status nie als „übermittelt“ anzeigen, wenn nicht bestätigt.
- Node: lokal `%LOCALAPPDATA%\hermes\tools\node-26.7.0-win32-x64` (nicht im PATH).

## Befehle
`npm run dev` (Port 5173) · `npm run build` · `npm test` · `npm run migrate|validate|parity`

Details: `docs/architecture.md`, `docs/design-system.md`, `docs/migration.md`, `docs/feedback.md`, `docs/development-status.md`.
