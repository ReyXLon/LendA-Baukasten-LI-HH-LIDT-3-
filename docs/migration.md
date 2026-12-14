# Migration v0.4 → v0.5

`npm run migrate` liest `archive/v0.4/*.html` (DOM-Parser `node-html-parser`) und schreibt `src/data/competencies/F*.json`.
Prüfungen: `npm run validate` (Struktur, Zählung, doppelte IDs) und `npm run parity` (jeder Textknoten der 195 Inhaltsseiten kommt im Datenbestand vor; konstante Beschriftungen der Seitenvorlage sind in die UI-Texte gewandert).

Ergebnis: 6 Bereiche, 65 Unterkompetenzen (9/13/9/11/15/8), 195 Inhaltsbereiche, 1.950 Fachbeispielkarten (65 × 2 × 15), 12.924/12.924 Textknoten wiedergefunden.

## Abweichungen und Befunde
- 27 von 65 KEL-Boxen (F4–F6) haben in v0.4 keine Zeile „Prozessdokumente, summativ bewertet“. Nicht ergänzt; Feld ist `null`.
- Jahrgänge: Originalwortlaut in `gradeOriginal`, Normalisierung in `gradeBands` (5/6→5-6, 7/8→7-8, 9/10→9-10, S1/S2→S1-S2, S3/S4→S3-S4). Nicht zuordenbare werden als Hinweis ausgegeben (aktuell 0).
- Fach- und Jahrgangsangaben sind laut Quelle „didaktische Vorschläge“, Bildungsplanbezug nicht belegt (`_unsicher` der Master-JSON ist nicht in die Webdaten übernommen; siehe master/data).
- Alle Inhalte: `reviewStatus: draft`.
