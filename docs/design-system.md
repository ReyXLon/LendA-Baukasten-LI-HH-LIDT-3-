# Designsystem

Tokens in `src/styles/tokens.css`. Farben aus den v0.4-Heften übernommen: Ohne KI `#f6cf98/#d98b2b/#fdf0de`, Mit KI `#6a3d9a/#4b2b73/#f1eafa`, LendA `#123a63/#1e4d7b`, Vorbereitung `#c4e8ad/#6fae4c`, KEL `#0c5a52`, Ampel Rot `#b3261e`, Gelb `#c9a400`, Grün `#3e7c59`.

Oberfläche (Orientierung an der KMK-Referenz, eigene Umsetzung ohne fremden Code): Grundschrift 16 px, Zeilenhöhe 1,6, Karten mit 12–16 px Radius und feinem Rahmen, Pillen-Buttons (min. 44 px), 4/8/12/16/24/32-Abstandsraster, ruhige helle Flächen, wenig Schatten. Informationen nie nur über Farbe: Ampel mit Text, Stufenbalken mit Beschriftung, AFB mit Text.
Referenzmessung (Computed Styles, gelesen): Body 16/24 px Arial, Karten 18 px Radius und 0,8 px Rahmen, Bedienelemente Pille bzw. 10 px Radius.

## Abstandsregel Gesamtansicht (v0.5)

Eine Regel statt Einzelwerten; alle Werte stehen als CSS-Variablen in `src/styles/tokens.css`:

| Variable | Wert | Verwendung |
|---|---|---|
| `--bk-pad-x` / `--bk-pad-y` | 16 px / 12 px | Innenpadding jedes Abschnitts (`.bk-sec`) und der Kompetenz-Kopfzeile (`.bk-head`) |
| `--bk-gap` | 12 px | Abstand zwischen allen Elementen innerhalb eines Abschnitts und zwischen Karten |
| `--bk-card-pad` | 12 px 16 px | Innenpadding von Karten und Boxen (`.bk-cell`, `.bk-box`, `.bk-mini > div`, `.bk-areainfo`) |
| `--s-1` … `--s-2` | 4 / 8 px | nur innerhalb einer Karte (Überschrift zu Text, Listeneinträge) |

Regeln:
1. Jeder Abschnitt (`.bk-sec`) ist eine Spalte mit `gap: var(--bk-gap)`. Kinder setzen **keine eigenen Außenabstände** (`margin: 0`).
2. Alle Elemente einer Kompetenz beginnen und enden an derselben Kante (links/rechts je `--bk-pad-x`): Wortlaut, Satz, Karten, Boxen, Tabellen.
3. Beschriftungen (`.lab`, `h5`) sitzen 2–8 px über ihrem Text und haben nie eigenen Rand nach oben außer zwischen zwei Textblöcken einer Karte.
4. Karten (Info b, c, d) liegen in einer Flex-Zeile (`.bk-cols`, Mindestbreite 270 px, `flex: 1 1`): Jede Zeile füllt die volle Breite, die letzte Karte streckt sich, Karten einer Zeile sind gleich hoch. So entstehen keine Lücken. Auf Schmalbildschirmen (≤ 600 px) stehen sie untereinander.
   „e · Stolpersteine“ ist wie der Werkzeug-Block ein breiter Block (`.box-pitfall`); die Einträge stehen gleichmäßig nebeneinander (`.bk-split`, `repeat(auto-fit, minmax(260px, 1fr))`, 1 px Trennlinie) und bei Platzmangel untereinander.
5. Boxen (`.bk-box`: Werkzeug-Mehrwert, Die Lernenden …, KI-Ampel) haben Kopfzeile mit `--bk-pad-x` und Zeilen mit `--bk-card-pad`.
6. Klassennamen dürfen nicht mit Bausteinklassen kollidieren (z. B. `.ampel` ist das Badge, nicht die Box → `.box-ampel`).
7. Toggle-Gruppen (`.seg`) brechen auf Schmalbildschirmen um und verbreitern die Seite nie.

Geprüft bei 1920, 1440, 1024 und 390 px, Info an/aus: kein horizontaler Überlauf, gleiche Außenkanten (17 px) in den ersten Kompetenzen, keine Konsolenfehler.

## Typo-Skala Prüfungsbausteine (v0.5)

Gilt für Prüfungsbausteine, Vorbereitende Aktivitäten, Prüfungsaufbau (Querbalken), „Woran sichtbar“ und die Umsetzungshilfe, in Gesamtansicht, Einzelseiten und Druck. Klassen: `.xb-label`, `.xb-title`, `.xb`/`.xb-info` (Text).

| Rolle | Stil |
|---|---|
| Label (AUFTRAG, NACHWEIS, MATERIAL, Woran sichtbar …) | 12 px / 1,3 · 800 · Versalien · Farbe `--mute` (Kontrast ≥ 4,5:1 auf Weiß) |
| Text und Aufzählung | `--fs-1` (15 px, nie unter Basisschrift) / 1,5 · `--ink`; Listen mit 4 px Abstand zwischen Punkten |
| Titel (Format, Aktivität) | `--fs-3` / 1,3 · 700 · `--ka`, keine Versalien |
| Abschnittsüberschrift | 13 px · 800 · Versalien · `--ka` |

Abstände: Label zu Text 4 px, Absatz zu Liste 8 px, neues Label im selben Block 12 px, Block zu Block `--bk-gap`. Kein Element setzt eigene Schriftgrößen außerhalb dieser Rollen. Globale `h5`/`h6`-Regeln der Gesamtansicht werden durch die Klassen überstimmt.

## Hierarchie in der Gesamtansicht (v0.5)

| Ebene | Stil |
|---|---|
| Bereich (`.bk-area`, z. B. „1 Suchen, Verarbeiten und Aufbewahren“) | 1,375 rem · 800 · farbige Fläche (Bereichsfarbe) |
| Unterkompetenz (`.bk-head`, z. B. „1.1.1 Arbeits- und Suchinteressen klären“) | 1,25 rem · 800 · Nummern-Badge gleicher Größe · 4 px Oberkante, 3 px Unterkante, 16 px Innenabstand, 32 px Abstand zum vorigen Block |
| Abschnitt im Block (`.bk-sec > h4`, Labels) | siehe Typo-Skala |

Eine Stufe Abstand zwischen Bereich und Unterkompetenz (1,375 → 1,25 rem). Unter 760 px: 1,25 → 1,125 rem. Gruppen (z. B. 1.1) erscheinen in der Navigation, nicht als eigene Überschrift der Gesamtansicht.
