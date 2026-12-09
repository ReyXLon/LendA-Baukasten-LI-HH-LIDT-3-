# master/ · Quelle der HTML-Hefte

Die sechs HTML-Hefte im Wurzelverzeichnis (`LendA_KompetenzTemplate_F1…F6_*_v_0.4.html`) werden aus diesem Ordner **erzeugt**. Änderungen gehören in die Daten oder den Renderer, nicht in die HTML-Dateien.

| Datei | Aufgabe |
|---|---|
| `data/<ID>.json` | Inhalt je Unterkompetenz (65 Dateien), drei Seiten: Ohne KI, Mit KI, Prüfen und Vorbereiten |
| `bereiche.json` | Bereichsnamen, Teilkompetenzen, Icons, Kurztitel (KMK-IDs und Zuordnung, Stand 16.10.2026) |
| `base.css` | Grundstil (Typografie, Karten, Raster) |
| `render.py` | Renderer: Daten → HTML (Farblogik, Seitenstandard, Titelseite) |
| `check.py` | Prüfung der Daten: 65 IDs, Schema, Bänder, Jahrgangslogik, Zeichenlimits, Verbote |
| `check_konsistenz.py` | Regelprüfung: Ampel/KI-Regel/Werkzeug, Indikatoren durch Bausteine gedeckt, Struktur der Vorbereitung |
| `check_html.py` | Prüfung der erzeugten Hefte: Seitentypen je ID, Karten, Titelseite, alte Begriffe, Assets |
| `protokoll.py` | erzeugt `PRUEFPROTOKOLL_v_0.3.md` (offene Bezüge je ID) |

## Ablauf (Python 3.10+, Windows: `py -3`)
```
py -3 master/check.py                      # Daten prüfen
py -3 master/check_konsistenz.py           # Konsistenz prüfen
py -3 master/render.py alle                # alle sechs Hefte neu erzeugen
py -3 master/check_html.py                 # Hefte prüfen
py -3 master/render.py 1 --ids 1.2.2       # Testausgabe einer ID nach master/_render_test/ (inkl. PDF)
py -3 master/render.py alle --pdf <Ordner> # PDF-Prüfexporte (Edge headless), nicht im Repo
```

## Seitenstandard v_0.4 in Kürze
- **Ohne KI** gelb-orange, **Mit KI** violett (Label „MIT KI“ in Lilatönen), **Prüfen und Vorbereiten** blau. Die KI-Ampel regelt die Einsatzbedingung im konkreten Szenario, das Label bezeichnet den Seitentyp.
- Je Fachbeispielseite 15 Karten: Informatik, Englisch, Deutsch, Mathematik, Physik · Philosophie, PGW / AuB, Religion, Kunst, Musik · Geschichte, Geographie, Biologie, Chemie, Seminar. Fach- und Jahrgangsanschlüsse sind didaktische Vorschläge.
- Stufen: 5/6 Vorstufe unplugged · 7/8 Grundlegend · 9/10 Fortgeschritten · S1–S4 Vertieft. Digitale KI-Nutzung frühestens ab 7/8.
- Prüfseite: Kernhandlung und Sichtbarkeit · Bausteine für den digitalen Anteil (AFB I–III, ohne Punkte und Prozente) · Vorbereitende Unterrichtsaktivitäten (1–3) · Prüfungsaufbau LendA (KA auf Papier, KA hybrid, KEL hybrid) · Formatwahl · KEL konkret mit KI-Regel.
