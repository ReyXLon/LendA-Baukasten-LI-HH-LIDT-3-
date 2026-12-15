# -*- coding: utf-8 -*-
"""LendA-Baukasten · internes Pruefprotokoll aus den Inhaltsdaten erzeugen (master/PRUEFPROTOKOLL_v_0.3.md)

  py -3 master/protokoll.py
Fasst je ID die offenen Punkte (_unsicher) zusammen, zaehlt wiederkehrende Befunde und nennt, was maschinell geprueft wurde.
"""
import io, os, re, json, glob, collections, subprocess, sys

M = os.path.dirname(os.path.abspath(__file__))
BER = json.load(io.open(os.path.join(M, "bereiche.json"), encoding="utf-8"))
ids = sorted(k for b in BER.values() for k in b["kurztitel"])
ids.sort(key=lambda s: [int(x) for x in s.split(".")])
data = {i: json.load(io.open(os.path.join(M, "data", i + ".json"), encoding="utf-8")) for i in ids}

def thema(u):
    u = u.lower()
    for key, name in (("bildungsplan", "Bildungsplanbezug"), ("seminar", "Verortung Seminar"), ("stundentafel", "Fach-/Jahrgangszuordnung"), ("band", "Fach-/Jahrgangszuordnung"),
                      ("jahrgang", "Fach-/Jahrgangszuordnung"), ("fach", "Fach-/Jahrgangszuordnung"), ("zeit", "Zeitrichtwerte"), ("richtwert", "Zeitrichtwerte"),
                      ("version", "Funktionsumfang Werkzeug/Plattform"), ("funktion", "Funktionsumfang Werkzeug/Plattform"), ("menü", "Funktionsumfang Werkzeug/Plattform"),
                      ("recht", "Rechtsstand"), ("urheber", "Rechtsstand"), ("verordnung", "Rechtsstand"), ("fristen", "Rechtsstand")):
        if key in u: return name
    return "Sonstiges"

cnt = collections.Counter(); per = {}
for i, d in data.items():
    per[i] = d.get("_unsicher", [])
    for u in per[i]: cnt[thema(u)] += 1
chk = subprocess.run([sys.executable, os.path.join(M, "check.py"), "--kurz"], capture_output=True, text=True).stdout.strip().splitlines()[-1]
out = ["# Internes Prüfprotokoll LendA-Baukasten v_0.3", "",
       "Erzeugt aus `master/data/*.json` (`py -3 master/protokoll.py`). Nur zur Abnahme; nicht Teil der Hefte.", "",
       "## Maschinelle Prüfung", "- `master/check.py` (Inhaltsdaten): " + chk,
       "- `master/check_html.py` (erzeugte Hefte): siehe Pull-Request-Beschreibung; prüft ID-Menge (65), drei Seitentypen je ID, Versionsangabe, fünf neue Karten und „PGW / AuB“ auf beiden Fachbeispielseiten, alte Standardüberschriften, pauschale Bewertungsvorgaben, externe Assets.", "",
       "## Offene fachliche Bezüge (nach Themen)", ""]
for k, v in cnt.most_common(): out.append("- **%s:** %d Hinweise" % (k, v))
out += ["", "## Grundsätzlich nicht belegt (gilt für alle IDs)",
        "- **Bildungsplanbezug:** Es werden keine Bildungsplanseiten oder Fachkompetenzformulierungen auf den Karten ausgewiesen. Fach- und Jahrgangsanschlüsse sind **didaktische Vorschläge des Referats**.",
        "- **Seminar:** Verortung im Hamburger Bildungsplan (Studienstufe) ist nicht belegt; die Karten nutzen nur die Bänder S1–S4.",
        "- **Werkzeugfunktionen:** Funktionsumfänge schulischer Systeme (Versionsverlauf, Rechte, Menüwege) sind nicht belegt; Werkzeug-Mehrwert-Kästen nennen sie nur als Beispiel.",
        "- **Belegte Vorgaben:** Bildungsplan Teil C (S. 8–9), Hamburger KI-Leitlinie (Kap. 4.2, 4.3), Art. 50 KI-VO, KMK-Beschluss 16.10.2026 (siehe `master/_arbeit/fakten_belegt.md`, lokal).", "",
        "## Offene Punkte je ID", ""]
for i in ids:
    if per[i]:
        out.append("### %s" % i)
        out += ["- " + u for u in per[i]]
io.open(os.path.join(M, "PRUEFPROTOKOLL_v_0.3.md"), "w", encoding="utf-8", newline="\n").write("\n".join(out) + "\n")
print("Protokoll:", sum(len(v) for v in per.values()), "Hinweise in", sum(1 for v in per.values() if v), "IDs")
