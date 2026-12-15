# -*- coding: utf-8 -*-
"""LendA-Baukasten · Konsistenzpruefung v_0.4 (ohne Modell, nur Regeln)

  py -3 master/check_konsistenz.py            alle 65 IDs, Befunde je Regel
  py -3 master/check_konsistenz.py 1.2.2 5.5  einzelne IDs/Praefixe
  py -3 master/check_konsistenz.py --json     Befunde als JSON (fuer Briefs)
Regeln:
  A  Ampel: KEL-Ampel, ki_regel.live/nachweis, tool_mehrwert und Ampel der Mit-KI-Seite muessen zusammenpassen
  I  Indikatoren: jeder Indikator wird durch Baustein (Auftrag/Nachweis), Sichtbarkeitsmerkmal oder Kernhandlung getragen
  S  Struktur: Vorbereitungsschritte, Zeitangaben, leere Felder
Befunde sind Hinweise zur Pruefung; die Heuristik I arbeitet mit Wortstaemmen und kann Falschmeldungen liefern.
"""
import io, os, re, sys, json

M = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(M, "data")
STOP = set("""der die das den dem des ein eine einen einem einer eines und oder mit ohne von zu zur zum im in an auf aus bei nach vor
ueber über unter für fuer als auch nicht nur noch sich sie er es wir ich ihr ihre ihren ihrem wird werden wurde sind ist sein hat haben kann koennen können
eigene eigenen eigener eigenem eigenes jeweils mindestens genau dabei damit dazu dann wenn wie was wer wo welche welcher welches diese dieser diesen
lernende lernenden kann zwei drei vier ein einer""".split())

def stems(t):
    w = re.findall(r"[a-zA-ZäöüÄÖÜß]{4,}", t.lower())
    return {x[:6] for x in w if x not in STOP}

def laden(sel):
    ids = sorted((f[:-5] for f in os.listdir(D) if f.endswith(".json")), key=lambda s: [int(x) for x in s.split(".")])
    if sel: ids = [i for i in ids if any(i == s or i.startswith(s + ".") or i.startswith(s) for s in sel)]
    return {i: json.load(io.open(os.path.join(D, i + ".json"), encoding="utf-8")) for i in ids}

NEG = re.compile(r"\b(nicht vorgesehen|keine live|ohne live|entfällt|entfaellt|kein ki|nicht erlaubt|ausgeschlossen)\b", re.I)
POS = re.compile(r"\b(erlaubt|darf|dürfen|duerfen|nutzen|nutzt|nutzung|einsatz|als tutor|als coach|gerahmt|mit ki)\b", re.I)

def regel_A(i, d):
    f = []
    k = d["kel"]; kr = k["ki_regel"]; amp = k["ampel"]; live = kr.get("live", ""); nw = kr.get("nachweis", "")
    live_aus = bool(NEG.search(live)); nw_leer = bool(NEG.search(nw))
    tm = d.get("tool_mehrwert") or []
    if amp == "ROT" and not live_aus: f.append("KEL ROT, aber ki_regel.live schließt Live-KI nicht aus")
    if amp in ("GELB", "GRÜN") and live_aus and not re.search(r"material|vorgelegt|übung|uebung", kr.get("uebung", "") + kr.get("material", ""), re.I):
        f.append("KEL %s, aber Live-KI ausgeschlossen und keine Übung/kein Material genannt" % amp)
    if amp == "ROT" and not nw_leer: f.append("KEL ROT, aber ki_regel.nachweis verlangt Nachweis (nicht ‚entfällt‘)")
    if amp in ("GELB", "GRÜN") and nw_leer and not live_aus: f.append("KEL %s, Nutzungsnachweis entfällt, Live-KI aber nicht ausgeschlossen" % amp)
    if amp == "GRÜN" and live_aus: f.append("KEL GRÜN, aber Live-KI ausgeschlossen")
    seite = d["ki_block"]["ampel"]
    if amp == "ROT" and seite == "GRÜN": f.append("Mit-KI-Seite GRÜN, KEL ROT: Unterschied begründen oder angleichen")
    demo = all(re.search(r"lehrkraft|demonstration|demo\b|übungsfall|uebungsfall", (x.get("warum", "") + " " + x.get("wie", "")), re.I) for x in tm)
    if tm and amp == "ROT" and live_aus and not demo:
        f.append("tool_mehrwert nennt ein Werkzeug, KEL ROT/ohne Live-KI: Rolle als Lehrkraft-Demo/Übung kennzeichnen")
    return f

def regel_I(i, d):
    f = []
    trag = [d["pruefung"]["kernhandlung"], d["pruefung"]["sichtbar"]["ergebnis"]] + d["pruefung"]["sichtbar"]["merkmale"]
    for b in d["pruefung"]["bausteine"]: trag += [b["auftrag"], b["nachweis"]]
    S = [stems(t) for t in trag]; alle = set().union(*S)
    for n, ind in enumerate(d["indikatoren"], 1):
        s = stems(ind)
        if not s: continue
        hit = len(s & alle)
        if hit / len(s) < 0.34: f.append("Indikator %d nicht von Bausteinen/Merkmalen getragen (%d/%d Stämme): „%s“" % (n, hit, len(s), ind[:70]))
    afb = [b["afb"] for b in d["pruefung"]["bausteine"]]
    if afb != ["I", "II", "III"]: f.append("AFB-Reihenfolge nicht I/II/III: %s" % afb)
    # Baustein III muss Urteil/Begruendung verlangen, I darf es nicht
    if not re.search(r"begründe|beurteile|bewerte|entscheide|erkläre|rechtfertige|prüfe|beurteil|urteil|stelle .* dar|vergleiche|deute|bewert", d["pruefung"]["bausteine"][2]["auftrag"], re.I):
        f.append("AFB III ohne Urteils-/Begründungsoperator")
    if re.search(r"begründe|beurteile|bewerte|entscheide", d["pruefung"]["bausteine"][0]["auftrag"], re.I):
        f.append("AFB I verlangt Urteil/Begründung (gehört zu III)")
    return f

def regel_S(i, d):
    f = []
    v = d["pruefung"]["vorbereitung"]
    if len(v) != 3: f.append("Vorbereitung hat %d statt 3 Schritte" % len(v))
    zeiten = [bool(x.get("zeit")) for x in v]
    if any(zeiten) and not all(zeiten): f.append("Zeitangabe nur bei einem Teil der Vorbereitungsschritte")
    for n, x in enumerate(v, 1):
        for fld in ("titel", "lernende", "methodik"):
            if not x.get(fld, "").strip(): f.append("Vorbereitung %d: Feld %s leer" % (n, fld))
    for key in ("ka_papier", "ka_hybrid", "kel_hybrid"):
        for fld, val in d["pruefung"]["varianten"][key].items():
            if not val.strip(): f.append("Variante %s: Feld %s leer" % (key, fld))
    return f

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    ds = laden(args); res = {}
    for i, d in ds.items():
        r = {"A": regel_A(i, d), "I": regel_I(i, d), "S": regel_S(i, d)}
        if any(r.values()): res[i] = r
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False, indent=1)); return 1 if res else 0
    n = {"A": 0, "I": 0, "S": 0}
    for i, r in res.items():
        for k, lst in r.items():
            for t in lst: n[k] += 1; print("%-6s [%s] %s" % (i, k, t))
    print("IDs geprueft: %d | mit Befund: %d | A=%d I=%d S=%d" % (len(ds), len(res), n["A"], n["I"], n["S"]))
    return 1 if res else 0

if __name__ == "__main__":
    sys.exit(main())
