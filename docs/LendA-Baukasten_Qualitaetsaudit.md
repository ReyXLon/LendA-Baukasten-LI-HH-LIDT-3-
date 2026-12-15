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

## 3. Quellenlage

| Quelle | Befund |
|---|---|
| KMK-Beschluss vom 16.10.2026 (Original) | **Nicht im Repository.** Die Hefte und die README nennen „Stand 16.10.2026“ bzw. „Oktober 2026 Update, aufgeschlüsselt von L. Reymann“. |
| Lokale Datei `KMK-Strategie-UmsetzungSTSGym_KI-Update_2026.xlsx` (Repo-Ordner, **nicht eingecheckt**, bleibt ungetrackt) | Enthält u. a. das Blatt „KI-Update 2026 (Wortlaut)“ mit 398 Textzellen, überschrieben „Offizieller Wortlaut der Teilkompetenz (Beschluss 16.10.2026)“, sowie Fachblätter (Deutsch, Mathe, Englisch, Französisch, Spanisch, Latein, Geschichte, Informatik, Andere Fächer, Projekte) und „Fachimpulse“. Das ist eine **Sekundärfassung** (Abschrift), nicht das Originaldokument. Eine Prüfung gegen das Original steht aus. |
| Ordner „LENDAs Knowledge Base“ (liegt **außerhalb** des Arbeitsverzeichnisses, nur Dateinamen gesichtet, **nicht gelesen**) | Nach Namen vorhanden: „KMK_Digitale Kompetenzen-Oktober 2026 Update_aufgeschlüsselt von Leon v1“ (eigene Aufschlüsselung, kein Originaltext), KMK-Gesamtübersicht und Neuerungen als Bilder, KMK 2016 (alt), „C-TEIL_teil-c-leistungsbewertung“, „A-TEIL_Allg. BP“, „LendA-Qualitätskriterien“ (Janosch 121026 / NEU 021126), Glossar, Planungsmaske, Prüfungsskizze, „NEU_KMK Kompetenzen … KI-Kompetenzrahmen_Raster.pdf“, Gutachten „Abgleich KMK-Landkarte“ im Ordner HERMES/KompetenzTemplates. |
| Fach-Bildungspläne Hamburg | Per Dateiname **nicht gefunden**. Offen. |
| BSFB-Gütekriterien | Per Dateiname **nicht gefunden**. Die „LendA-Qualitätskriterien“ sind möglicherweise verwandt, Zuordnung ungeklärt. Offen. |
| Hamburger KI-Regelungen | Per Dateiname **nicht gefunden**. Vorhanden ist nur „Handlungsempfehlungen Expertenkommission Kinder- und Jugendmedienschutz“ (20260624), das ist keine Hamburger KI-Regelung. Offen. |
| Teil C (Leistungsbewertung) | Datei laut Name vorhanden, außerhalb des Arbeitsverzeichnisses, nicht gelesen. |

Suchumfang: Dateinamen bis Tiefe 4 im Ordner „1_LI_LANDESINSTITUT HAMBURG“. Inhalte wurden nicht durchsucht. Persönliche Ordner (z. B. „LI Infos“) wurden nicht geöffnet.

## 4. Offene Arbeitspakete und Abhängigkeiten

| Paket | Status | Voraussetzung |
|---|---|---|
| Abgleich Hefttexte mit KMK-Wortlaut | offen | Freigabe, die KMK-Quelle zu lesen (xlsx im Repo-Ordner oder Original-PDF) |
| Bildungsplanbezüge je Fach | offen, **keine Quelle vorhanden** | Bildungspläne bereitstellen. Keine Fundstellen ohne Original. |
| Teil C / Leistungsbewertung für Prüfungsbausteine | offen | Datei in den Arbeitsordner geben oder Lesezugriff freigeben |
| BSFB-Gütekriterien, Hamburger KI-Regelungen | offen, **keine Quelle vorhanden** | Quelle nennen |
| Infrastruktur (Prüfskripte, Berichte, Tests) | unabhängig, startbar | – |
| Deterministische Vorprüfung der 1.950 Beispiele | unabhängig, startbar | – |
| Pilot F1–F6 (Überarbeitung je Bereich) | abhängig von Quellen für belegte Änderungen | siehe oben |

## 5. Vorschlag für die Quellenfreigabe

Nur nach ausdrücklicher Entscheidung: die benötigten PDFs in einen git-ignorierten Ordner `quellen-lokal/` im Arbeitsverzeichnis legen (oder den Ordner „LENDAs Knowledge Base“ als zusätzliches Verzeichnis freigeben). Nichts davon wird eingecheckt oder veröffentlicht.
