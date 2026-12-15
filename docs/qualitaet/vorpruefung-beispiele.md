# Vorprüfung der Fachbeispiele (AP5, Entwurf)

Erzeugt mit `node scripts/quality/precheck-examples.mjs`. Rein statistisch, ohne fachliche Bewertung: **Hinweise zur Priorisierung einer späteren fachlichen Prüfung**, kein Urteil über Qualität. Alle 1.950 Karten sind geprüft, nichts wurde verändert.

**Indikatoren.** Austausch: Ähnlichkeit zu Karten anderer Fächer derselben Kompetenz und desselben Modus (0 bis 1, hoch = Fach ließe sich austauschen). Fachanteil: Anteil der Wörter, die im Korpus vor allem in diesem Fach auftreten (niedrig = generisch). Priorität 0 bis 100 kombiniert beides.

| Kennzahl | Wert |
|---|---|
| Karten | 1950 |
| Austausch-Ähnlichkeit, Median / 90. Perzentil / Max | 0.3 / 0.45 / 0.77 |
| Fachanteil, Median / 10. Perzentil / Min | 0.09 / 0 / 0 |
| Karten mit Priorität ≥ 60 | 330 |

## Verteilung nach Fach (Karten, mittlere Priorität, Anzahl ≥ 60)

| Fach | Karten | Ø Priorität | ≥ 60 |
|---|---|---|---|
| Informatik | 130 | 53.9 | 42 |
| Physik | 130 | 52.3 | 34 |
| Biologie | 130 | 52.3 | 32 |
| Musik | 130 | 51.7 | 34 |
| Deutsch | 130 | 50.6 | 27 |
| Chemie | 130 | 49.2 | 29 |
| Geographie | 130 | 48.9 | 25 |
| Englisch | 130 | 47.8 | 13 |
| Kunst | 130 | 47.3 | 22 |
| Mathematik | 130 | 45.9 | 11 |
| Seminar | 130 | 45.8 | 18 |
| Geschichte | 130 | 44.9 | 22 |
| Religion | 130 | 42.0 | 12 |
| Philosophie | 130 | 35.1 | 9 |
| PGW / AuB | 130 | 17.2 | 0 |

## Die 30 Karten mit der höchsten Priorität

| Karte | Fach | Austausch | ähnlichstes Fach | Fachanteil | Priorität |
|---|---|---|---|---|---|
| 5.3.1-ohneki-informatik | Informatik | 0.69 | Seminar | 0 | 82 |
| 5.3.2-ohneki-geographie | Geographie | 0.67 | Musik | 0 | 80 |
| 5.5.3-ohneki-geographie | Geographie | 0.67 | Geschichte | 0 | 80 |
| 6.2.4-mitki-geographie | Geographie | 0.64 | Physik | 0 | 79 |
| 6.2.4-mitki-physik | Physik | 0.64 | Geographie | 0 | 79 |
| 2.3.2-ohneki-kunst | Kunst | 0.6 | Musik | 0 | 76 |
| 2.3.2-ohneki-musik | Musik | 0.6 | Kunst | 0 | 76 |
| 5.2.2-mitki-physik | Physik | 0.6 | Chemie | 0 | 76 |
| 5.3.1-ohneki-englisch | Englisch | 0.6 | Seminar | 0 | 76 |
| 5.3.1-ohneki-musik | Musik | 0.6 | Mathematik | 0 | 76 |
| 6.1.2-mitki-physik | Physik | 0.6 | Chemie | 0 | 76 |
| 6.2.1-ohneki-chemie | Chemie | 0.59 | Informatik | 0 | 75 |
| 4.1.2-ohneki-musik | Musik | 0.56 | Physik | 0 | 74 |
| 4.2.2-mitki-musik | Musik | 0.56 | Informatik | 0 | 74 |
| 5.1.3-ohneki-biologie | Biologie | 0.57 | Seminar | 0 | 74 |
| 5.3.1-ohneki-geschichte | Geschichte | 0.57 | Seminar | 0 | 74 |
| 5.4.1-ohneki-geographie | Geographie | 0.57 | Seminar | 0 | 74 |
| 1.1.4-ohneki-informatik | Informatik | 0.53 | Religion | 0 | 72 |
| 2.2.2-mitki-informatik | Informatik | 0.53 | Philosophie | 0 | 72 |
| 2.5.1-ohneki-biologie | Biologie | 0.53 | Physik | 0 | 72 |
| 2.5.1-ohneki-physik | Physik | 0.53 | Biologie | 0 | 72 |
| 3.1.3-ohneki-geschichte | Geschichte | 0.53 | Religion | 0 | 72 |
| 3.1.3-ohneki-religion | Religion | 0.53 | Geschichte | 0 | 72 |
| 4.2.3-mitki-informatik | Informatik | 0.53 | Musik | 0 | 72 |
| 4.2.3-mitki-musik | Musik | 0.53 | Informatik | 0 | 72 |
| 5.3.1-ohneki-physik | Physik | 0.53 | Geschichte | 0 | 72 |
| 5.3.1-ohneki-seminar | Seminar | 0.69 | Informatik | 0.09 | 72 |
| 5.4.1-ohneki-chemie | Chemie | 0.53 | Geographie | 0 | 72 |
| 5.5.1-mitki-geographie | Geographie | 0.53 | Deutsch | 0 | 72 |
| 5.5.2-ohneki-biologie | Biologie | 0.54 | Chemie | 0 | 72 |

Vollständige Liste: `docs/qualitaet/vorpruefung-beispiele.csv` (Trennzeichen Semikolon).
Grenzen: Wortbasiertes Verfahren ohne Fachlexikon. Gemeinsame Fachbegriffe verschiedener Fächer (z. B. Quellenarbeit) erhöhen den Austauschwert, ohne dass ein Fehler vorliegt. Die Liste ordnet nur die Reihenfolge einer Durchsicht.
