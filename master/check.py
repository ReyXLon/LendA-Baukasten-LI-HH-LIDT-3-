# -*- coding: utf-8 -*-
"""LendA-Baukasten · maschinelle Pruefung der Inhaltsdaten (Standard v_0.3)

  py -3 master/check.py            alle 65 IDs pruefen (Menge, Schema, Baender, Limits, Verbote)
  py -3 master/check.py 1.2.2 5.5  einzelne IDs oder Praefixe pruefen
  py -3 master/check.py --kurz     nur Summenzeile
Exit-Code 1, wenn Befunde vorliegen.
"""
import io, os, re, sys, json, glob, collections

M = os.path.dirname(os.path.abspath(__file__))
BER = json.load(io.open(os.path.join(M, "bereiche.json"), encoding="utf-8"))
SOLL = sorted(k for b in BER.values() for k in b["kurztitel"])           # 65 offizielle IDs
ROWS = [["Informatik", "Englisch", "Deutsch", "Mathematik", "Physik"], ["Philosophie", "PGW / AuB", "Religion", "Kunst", "Musik"], ["Geschichte", "Geographie", "Biologie", "Chemie", "Seminar"]]
FACH = sum(ROWS, [])
BAND = re.compile(r"^(5/6|7/8|9/10|S[1-4]|S1/S2|S3/S4)$")
RANG = {"5/6": 0, "7/8": 1, "9/10": 2}
def rang(j): return RANG.get(j, 3 if j.startswith("S") else 99)

PROD = (r"AiS|AIS\.chat|Fobizz|iServ|Moodle|Teams\b|Canva|ChatGPT|Copilot|Gemini|Claude|Audacity|WhatsApp|Instagram|TikTok|Snapchat|Facebook|YouTube|Netflix|"
        r"Amazon|Spotify|Google|Microsoft|Apple|Wikipedia|Midjourney|DALL|Telegram|Windows|Android|Chrome|Firefox|Word\b|Excel|PowerPoint|OneNote|OneDrive|"
        r"Dropbox|GitHub|Scratch|Python|micro:bit|Arduino|Padlet|Kahoot|Mentimeter|Zoom\b|BigBlueButton|Notion|Anki|Geogebra|GeoGebra|LibreOffice|Zotero|Obsidian")
VERBOTEN = [(r"\b\d+\s*(P\b|Punkte?\b|%)", "Punkt/Prozent"), (r"Pflichtstunde", "Pflichtstunden"), (r"Hamburger Setzung", "Hamburger Setzung"),
            (r"Testfassung", "Testfassung"), (r"\bNotengewicht", "Notengewicht"), (r"\b11/12\b", "11/12"), (r"Prüfbaustein \(10", "10-P-Baustein")]
ALT = ["muster", "eh", "stunden", "muster_titel"]
ALT_KEL = ["produkt", "prozess", "summativ"]
LIM = {"kernhandlung": 110, "ergebnis": 100, "merkmal": 85, "auftrag": 130, "nachweis_afb": 75, "titel_prep": 40, "lernende": 140, "methodik": 150, "var": 95, "formatwahl": 170, "kel_titel": 60, "lernprodukt": 110, "formativ": 95, "eigenleistung": 110, "prozessdokumente": 95, "ki_regel": 90, "thema": 36, "aktion": 160, "aktion_pgw": 190, "erklaerung": 230, "beispiel": 140, "begriff": 90, "indikator": 95, "stolperstein": 90, "koennen": 90, "ki_erklaerung": 150, "ki_beispiel": 140, "ki_indikator": 90, "tool": 110}
FORMATWAHL_122 = "Antworten auf Papier belegen Abgleich und Urteil. Soll auch das digitale Auffinden geprüft werden, wähle eine hybride Variante mit digitaler Arbeitsphase."

def texts(o, skip=("tool_mehrwert", "_unsicher", "titel")):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in skip: continue
            yield from texts(v, skip)
    elif isinstance(o, list):
        for v in o: yield from texts(v, skip)
    elif isinstance(o, str):
        yield o

def check(d, nr):
    b = []; w = b.append
    for k in ("nr", "titel", "satz", "erklaerung", "beispiel", "begriffe", "indikatoren", "stolpersteine", "koennen", "tool_mehrwert", "ki_block", "karten_ohne_ki", "karten_mit_ki", "pruefung", "kel", "fobi", "_unsicher"):
        if k not in d: w(("Schluessel fehlt", k))
    if b: return b
    if d["nr"] != nr: w(("nr stimmt nicht", d["nr"]))
    if re.search(r"[\u3040-\u9fff]", json.dumps(d, ensure_ascii=False)): w(("CJK", ""))
    n = len(d["satz"].split())
    if n > 14 or not d["satz"].startswith("Ich kann"): w(("Satz", "%d Woerter: %s" % (n, d["satz"][:50])))
    if len(d["indikatoren"]) != 3 or len(d["stolpersteine"]) != 2 or not (2 <= len(d["begriffe"]) <= 3): w(("Indikatoren/Stolpersteine/Begriffe", ""))
    if not (6 <= len(d["koennen"]) <= 7): w(("koennen Anzahl", len(d["koennen"])))
    ki = d["ki_block"]
    if ki.get("tools"): w(("ki_block.tools nicht leer", ""))
    if ki.get("ampel") not in ("ROT", "GELB", "GRÜN") or not (2 <= len(ki.get("indikatoren_ki", [])) <= 3): w(("ki_block Ampel/Indikatoren", ""))
    if not re.search(r"entscheid.*(ob|wof).*dagegen|auch dagegen|begründet.*gegen", " ".join(ki.get("indikatoren_ki", [])), re.I): w(("ki_block ohne Indikator fuer begruendete Nichtnutzung", ""))
    for f, lim in (("erklaerung", LIM["erklaerung"]), ("beispiel", LIM["beispiel"])):
        if len(d[f]) > lim: w((f + " Laenge", len(d[f])))
    if any(len(x[1]) > LIM["begriff"] for x in d["begriffe"]): w(("begriffe Laenge", max(len(x[1]) for x in d["begriffe"])))
    if any(len(x) > LIM["indikator"] for x in d["indikatoren"]): w(("indikatoren Laenge", max(map(len, d["indikatoren"]))))
    if any(len(x[1]) > LIM["stolperstein"] for x in d["stolpersteine"]): w(("stolpersteine Laenge", max(len(x[1]) for x in d["stolpersteine"])))
    if any(len(x) > LIM["koennen"] for x in d["koennen"]): w(("koennen Laenge", max(map(len, d["koennen"]))))
    if len(ki.get("erklaerung", "")) > LIM["ki_erklaerung"] or len(ki.get("beispiel", "")) > LIM["ki_beispiel"] or any(len(x) > LIM["ki_indikator"] for x in ki.get("indikatoren_ki", [])): w(("ki_block Laenge", ""))
    if d["tool_mehrwert"]:
        if len(d["koennen"]) != 6: w(("koennen = 6 Eintraege bei gefuelltem tool_mehrwert", len(d["koennen"])))
        if len(d["erklaerung"]) > 190 or len(d["beispiel"]) > 120: w(("erklaerung<=190 / beispiel<=120 bei gefuelltem tool_mehrwert", "%d/%d" % (len(d["erklaerung"]), len(d["beispiel"]))))
    for t in d["tool_mehrwert"]:
        if len(t.get("warum", "")) > LIM["tool"] or len(t.get("wie", "")) > LIM["tool"]: w(("tool_mehrwert Laenge", t.get("tool", "")))
    # Karten
    o = {}
    for key in ("karten_ohne_ki", "karten_mit_ki"):
        L = d[key]
        if [k.get("fach") for k in L] != FACH: w(("Karten Reihenfolge/Anzahl", key + " " + str([k.get("fach") for k in L])[:80])); continue
        for k in L:
            j = k.get("jg", "")
            if not BAND.match(j): w(("Band", "%s %s %s" % (key[7:], k["fach"], j)))
            elif k.get("stufe") != rang(j): w(("stufe!=Band", "%s %s %s/%s" % (key[7:], k["fach"], j, k.get("stufe"))))
            if k["fach"] == "Seminar" and not j.startswith("S"): w(("Seminar nicht in S-Band", j))
            if k["fach"] == "Chemie" and j == "5/6": w(("Chemie in 5/6", key))
            lim = LIM["aktion_pgw"] if k["fach"] == "PGW / AuB" else LIM["aktion"]
            start_ok = k.get("aktion", "").startswith("PGW:") if k["fach"] == "PGW / AuB" else k.get("aktion", "").startswith("Lernende")
            if not k.get("aktion") or not start_ok or len(k["aktion"]) > lim: w(("aktion", "%s %s (%d Z.)" % (key[7:], k["fach"], len(k.get("aktion", "")))))
            if not k.get("thema") or len(k["thema"]) > LIM["thema"]: w(("thema", "%s %s" % (key[7:], k["fach"])))
            if k["fach"] == "PGW / AuB" and not ("AuB" in k["aktion"] and "PGW" in k["aktion"]): w(("PGW/AuB ohne zwei Varianten", key))
            for alt in ("bp", "quelle"):
                if alt in k: w(("alter Kartenschluessel", alt))
        if key == "karten_ohne_ki": o = {k["fach"]: k for k in L}
    if o and len(d["karten_mit_ki"]) == 15:
        for k in d["karten_mit_ki"]:
            r = rang(k["jg"])
            if r == 0 and "unplugged" not in k["aktion"].lower(): w(("mit KI in 5/6 ohne unplugged", k["fach"]))
            if r < rang(o[k["fach"]]["jg"]): w(("mit KI frueher als ohne KI", "%s %s<%s" % (k["fach"], k["jg"], o[k["fach"]]["jg"])))
            if k["aktion"] == o[k["fach"]]["aktion"]: w(("identische Aktion", k["fach"]))
    # Pruefseite
    p = d["pruefung"]
    for k in ALT:
        if k in p: w(("alter Schluessel pruefung", k))
    for k in ALT_KEL:
        if k in d["kel"]: w(("alter Schluessel kel", k))
    try:
        if len(p["kernhandlung"]) > LIM["kernhandlung"]: w(("kernhandlung Laenge", len(p["kernhandlung"])))
        s = p["sichtbar"]
        if len(s["ergebnis"]) > LIM["ergebnis"] or len(s["merkmale"]) != 3 or any(len(x) > LIM["merkmal"] for x in s["merkmale"]): w(("sichtbar Limits", ""))
        bs = p["bausteine"]
        if [x["afb"] for x in bs] != ["I", "II", "III"]: w(("bausteine AFB", [x.get("afb") for x in bs]))
        for x in bs:
            if len(x["auftrag"]) > LIM["auftrag"] or len(x["nachweis"]) > LIM["nachweis_afb"] or not x["auftrag"] or not x["nachweis"]: w(("baustein Limits", "AFB " + x["afb"]))
        v = p["vorbereitung"]
        if len(v) != 3: w(("vorbereitung Anzahl", len(v)))
        for x in v:
            if len(x["titel"]) > LIM["titel_prep"] or len(x["lernende"]) > LIM["lernende"] or len(x["methodik"]) > LIM["methodik"]: w(("vorbereitung Limits", x["titel"][:30]))
        va = p["varianten"]
        if list(va) != ["ka_papier", "ka_hybrid", "kel_hybrid"]: w(("varianten Schluessel", list(va)))
        for key, x in va.items():
            if list(x) != ["material", "zugang", "abfolge", "medium", "nachweis"]: w(("variante Felder", key)); continue
            for f, t in x.items():
                if len(t) > LIM["var"]: w(("variante Limit", "%s.%s %d" % (key, f, len(t))))
        if len(p["formatwahl"]) > LIM["formatwahl"]: w(("formatwahl Laenge", len(p["formatwahl"])))
        if nr == "1.2.2" and p["formatwahl"] != FORMATWAHL_122: w(("formatwahl 1.2.2 nicht wortgleich", ""))
        k = d["kel"]
        if k.get("ampel") not in ("ROT", "GELB", "GRÜN") or len(k.get("titel", "")) > LIM["kel_titel"]: w(("kel Ampel/Titel", ""))
        for f, lm in (("lernprodukt", "lernprodukt"), ("formativ", "formativ"), ("eigenleistung", "eigenleistung"), ("prozessdokumente", "prozessdokumente")):
            if f in k and len(k[f]) > LIM[lm]: w(("kel Limit", "%s %d" % (f, len(k[f]))))
        if not k.get("lernprodukt") or not k.get("formativ") or not k.get("eigenleistung"): w(("kel unvollstaendig", ""))
        if k.get("prozessdokumente") and "summativ" not in k["prozessdokumente"].lower(): w(("Prozessdokumente nicht als summativ benannt", ""))
        kr = k["ki_regel"]
        if list(kr) != ["uebung", "material", "live", "ohne_live", "nachweis"] or any(len(t) > LIM["ki_regel"] or not t for t in kr.values()): w(("ki_regel Felder/Limits", [f for f, t in kr.items() if len(t) > LIM["ki_regel"]]))
        else:
            live = kr["live"].lower()
            if k["ampel"] == "ROT" and not live.startswith("nicht vorgesehen"): w(("KEL ROT, aber Live-KI nicht ausgeschlossen", kr["live"][:40]))
            if k["ampel"] != "ROT" and live.startswith("nicht vorgesehen"): w(("KEL Ampel passt nicht zu Live-KI", k["ampel"]))
            if ("erlaubt" in live[:12] or "erforderlich" in live[:14]) and not re.search(r"tool|zweck|eingabe|prompt|änderung|nachweis", kr["nachweis"], re.I): w(("Live-KI ohne Nutzungsnachweis", kr["nachweis"][:40]))
    except (KeyError, TypeError) as e:
        w(("Pruefseite Struktur", repr(e)))
    # Verbote ausserhalb tool_mehrwert
    for t in texts(d):
        m = re.search(PROD, t)
        if m: w(("Produktname", m.group(0) + " in: " + t[:50]))
        for pat, nm in VERBOTEN:
            mm = re.search(pat, t)
            if mm: w(("Verbot " + nm, t[max(0, mm.start() - 20):mm.end() + 20]))
    # gleiche Kernhandlung: Verb der Kernhandlung in Baustein, Vorbereitung, KEL-Eigenleistung?
    try:
        verb = re.sub(r"[^\wäöüß]", "", p["kernhandlung"].split()[0].lower())[:5]
        if verb:
            hits = sum(1 for t in [" ".join(x["auftrag"] + " " + x["nachweis"] for x in bs), " ".join(x["lernende"] + " " + x["methodik"] for x in v), d["kel"]["eigenleistung"] + d["kel"]["lernprodukt"]] if verb in t.lower())
            if hits < 2: w(("Kernhandlung (%s…) nicht durchgaengig erkennbar" % verb, "Treffer %d/3" % hits))
    except Exception:
        pass
    return b

if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    kurz = "--kurz" in sys.argv
    ids = sorted(SOLL, key=lambda s: [int(x) for x in s.split(".")])
    if a: ids = [i for i in ids if any(i == p or i.startswith(p + ".") for p in a)]
    alle = {}; fehlt = []; dubl = collections.Counter()
    for i in ids:
        f = os.path.join(M, "data", i + ".json")
        if not os.path.exists(f): fehlt.append(i); continue
        d = json.load(io.open(f, encoding="utf-8")); dubl[d.get("nr")] += 1
        alle[i] = check(d, i)
    extra = [os.path.basename(x)[:-5] for x in glob.glob(os.path.join(M, "data", "*.json")) if os.path.basename(x)[:-5] not in SOLL]
    n_bad = sum(1 for v in alle.values() if v)
    if not kurz:
        for i, v in alle.items():
            for typ, det in v: print("  %-6s %-48s %s" % (i, typ, str(det)[:90]))
    print("IDs geprueft: %d | ohne Befund: %d | mit Befund: %d | fehlende Dateien: %s | unbekannte Dateien: %s | Dubletten nr: %s" % (
        len(alle), len(alle) - n_bad, n_bad, fehlt or "-", extra or "-", [k for k, c in dubl.items() if c > 1] or "-"))
    sys.exit(1 if (n_bad or fehlt or extra) else 0)
