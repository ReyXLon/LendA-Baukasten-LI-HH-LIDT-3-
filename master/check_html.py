# -*- coding: utf-8 -*-
"""LendA-Baukasten · Pruefung der erzeugten HTML-Hefte (Abnahme v_0.3)

  py -3 master/check_html.py           alle sechs Hefte im Repo-Wurzelverzeichnis
Exit-Code 1 bei Befunden. Prueft: ID-Menge (65) ohne Luecken/Dubletten, drei Seitentypen je ID, Uebersicht je Heft,
Versionsangabe, je 5 neue Karten (Geschichte, Geographie, Biologie, Chemie, Seminar) und PGW / AuB auf beiden
Fachbeispielseiten, alte Standardueberschriften, pauschale Bewertungsvorgaben, externe Assets.
"""
import io, os, re, sys, json, glob, collections

M = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(M)
BER = json.load(io.open(os.path.join(M, "bereiche.json"), encoding="utf-8"))
VERSION = "v_0.3.1"
NEU = ["Geschichte", "Geographie", "Biologie", "Chemie", "Seminar"]
ALT = ["Prüfbaustein (10 P)", "Pflichtstunden", "3 Pflichtstunden vorher", "Testfassung", "LendA-Kompetenz-Template · Testfassung", "Hamburger Setzung",
       "Mini-Erwartungshorizont", "Digitale Klassenarbeit · 90 Min <span", "11/12", "Version 0.2", "v0.2", "v0.1"]

def sections(h):
    """Zerlegt in <section class="tk ...">…</section>"""
    return re.findall(r'<section class="tk (ohne|mitki|pseite)">(.*?)</section>', h, re.S)

def main():
    bad = []; gesamt = []
    for B, info in BER.items():
        f = os.path.join(ROOT, "LendA_KompetenzTemplate_%s_%s.html" % (info["datei"], VERSION))
        if not os.path.exists(f): bad.append((B, "Heft fehlt", f)); continue
        h = io.open(f, encoding="utf-8").read()
        sec = sections(h)
        ids_soll = sorted(info["kurztitel"], key=lambda s: [int(x) for x in s.split(".")])
        n = len(ids_soll)
        typ = collections.Counter(t for t, _ in sec)
        if not (typ["ohne"] == typ["mitki"] == typ["pseite"] == n): bad.append((B, "Seitentypen je ID", dict(typ)))
        ids = [re.search(r'<span class="tkno">([\d.]+)</span>', s).group(1) for t, s in sec if t == "ohne"]
        if sorted(ids, key=lambda s: [int(x) for x in s.split(".")]) != ids_soll or len(set(ids)) != len(ids): bad.append((B, "ID-Menge/Dubletten", sorted(set(ids_soll) ^ set(ids))))
        # Seitentypen-Abfolge je ID: ohne, mitki, pseite mit gleicher ID
        for i in range(0, len(sec) - 2, 3):
            kinds = [sec[i][0], sec[i + 1][0], sec[i + 2][0]]
            nrs = [re.search(r'<span class="tkno">([\d.]+)</span>', sec[i + k][1]).group(1) for k in range(3)]
            if kinds != ["ohne", "mitki", "pseite"] or len(set(nrs)) != 1: bad.append((B, "Abfolge", nrs)); break
        for t, s in sec:
            nr = re.search(r'<span class="tkno">([\d.]+)</span>', s).group(1)
            if t in ("ohne", "mitki"):
                cards = re.findall(r'<div class="card lv\d[^"]*"><div class="chead"><span class="fach">([^<]+)</span>', s)
                if len(cards) != 15: bad.append((nr, t + " Kartenzahl", len(cards)))
                if cards.count("PGW / AuB") != 1 or any(c not in cards for c in NEU): bad.append((nr, t + " PGW/AuB oder neue Faecher fehlen", cards[-5:]))
                if "PGW</span>" in s: bad.append((nr, t + " altes PGW-Label", ""))
            if t == "mitki" and 'class="ptag ki">MIT KI<' not in s: bad.append((nr, "MIT KI-Label fehlt", ""))
            if t == "pseite":
                for need in ("Fächerübergreifend", "Woran die Kompetenz sichtbar wird", "Bausteine für den digitalen Anteil", "Vorbereitende Unterrichtsaktivitäten",
                             "Prüfungsaufbau und Durchführung von Leistungsnachweisen mit digitalen Anteilen (LendA)", "KA auf Papier", "KA hybrid", "KEL hybrid", "Formatwahl", "KEL konkret"):
                    if need not in s: bad.append((nr, "Pruefseite ohne", need))
                if re.search(r"\d\s*%|\b\d+\s*P\b|Punkte", s): bad.append((nr, "pauschale Bewertungsvorgabe auf Pruefseite", re.search(r"\d\s*%|\b\d+\s*P\b|Punkte", s).group(0)))
                if s.count('class="afbchip"') != 3 or s.count('class="num"') != 3: bad.append((nr, "AFB-/1-3-Markierungen", ""))
        # Heft-Ebene
        if VERSION not in h or "Version %s" % VERSION not in h: bad.append((B, "Versionsangabe", ""))
        hn = re.sub(r"<style.*?</style>", "", h, flags=re.S)
        for a in ALT:
            if a in hn: bad.append((B, "alter Begriff", a))
        if h.count('class="tkchip"') != len(info["teile"]): bad.append((B, "Uebersicht (Teilkompetenz-Chips)", h.count('class="tkchip"')))
        if 'class="cover"' not in h or "@page :first" not in h: bad.append((B, "Titelseite grau/first-page", ""))
        if re.search(r'<img\b|url\(|src="|href="(?!#)', h): bad.append((B, "externe Assets/Verweise", re.search(r'<img\b|url\(|src="|href="(?!#)', h).group(0)))
        gesamt += ids
        print("F%s: %d IDs | Seiten ohne/mitki/pseite = %s/%s/%s | %d Bytes" % (B, len(ids), typ["ohne"], typ["mitki"], typ["pseite"], len(h)))
    soll = sorted(k for b in BER.values() for k in b["kurztitel"])
    if sorted(gesamt) != soll or len(set(gesamt)) != 65: bad.append(("alle", "ID-Menge gesamt", "%d/%d" % (len(set(gesamt)), len(soll))))
    print("IDs insgesamt:", len(gesamt), "| eindeutig:", len(set(gesamt)), "| Befunde:", len(bad))
    for b in bad[:60]: print("  ", b)
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main())
