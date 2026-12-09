# -*- coding: utf-8 -*-
"""LendA-Baukasten · Renderer v_0.3
master/data/*.json + bereiche.json + base.css  ->  sechs HTML-Hefte (F1..F6) im Repo-Wurzelverzeichnis.

Aufruf (Repo-Wurzel):
  py -3 master/render.py alle                 alle sechs Hefte neu erzeugen (HTML)
  py -3 master/render.py 1 3                  nur F1 und F3
  py -3 master/render.py 1 --ids 1.2.2        Testausgabe mit nur einer ID nach master/_render_test/
  py -3 master/render.py alle --pdf <Ordner>  zusaetzlich PDF-Pruefexporte (Edge headless), nicht im Repo
"""
import io, os, re, sys, json, html, glob, subprocess

M = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(M)
VERSION = "v_0.3.1"
STAND = "09.12.2026"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
E = lambda s: html.escape(s or "", quote=False)

BER = json.load(io.open(os.path.join(M, "bereiche.json"), encoding="utf-8"))
BASE_CSS = io.open(os.path.join(M, "base.css"), encoding="utf-8").read()

ROWS = [["Informatik", "Englisch", "Deutsch", "Mathematik", "Physik"],
        ["Philosophie", "PGW / AuB", "Religion", "Kunst", "Musik"],
        ["Geschichte", "Geographie", "Biologie", "Chemie", "Seminar"]]
SPIRAL = [("5/6", "Vorstufe unplugged", "s0"), ("7/8", "Grundlegend", "s1"), ("9/10", "Fortgeschritten", "s2"), ("S1–S4", "Vertieft", "s3")]
STUFENNAME = {0: "Vorstufe", 1: "Grundlegend", 2: "Fortgeschritten", 3: "Vertieft"}

GL = {
 "1": ("Suchen, Verarbeiten und Aufbewahren heißt: Lernende klären ihr Suchinteresse, suchen gezielt, bewerten Quellen und Daten kritisch und bewahren Arbeitsstände nachvollziehbar auf.",
       "<li>1.2.1: KI-generierte Ergebnisse und mögliche Verzerrungen reflektiert einordnen.</li><li>1.1.x: klassische Suche und KI-gestützte Such- und Assistenzsysteme vergleichen.</li><li>1.3.3: Arbeitsprozesse, Versionen und Prompts dokumentieren, Publikationen aktuell halten.</li><li>Orientierung des Feldes: „Mit KI bewusst umgehen“.</li>"),
 "2": ("Kommunizieren und Kooperieren heißt: Lernende verständigen sich digital, teilen Inhalte, arbeiten gemeinsam und handeln respektvoll in der digitalen Gesellschaft.",
       "<li>2.1.x: Kommunikation mit Menschen und dialogorientierten KI-Systemen.</li><li>2.2.2: Kennzeichnung KI-generierter und -überarbeiteter Beiträge.</li><li>2.3.1: KI-gestützte Koaktivität bei der Zusammenarbeit.</li><li>Orientierung des Feldes: „KI kreativ anwenden“ und „KI gezielt einsetzen“.</li>"),
 "3": ("Produzieren und Präsentieren heißt: Lernende gestalten digitale Produkte, entwickeln sie weiter, binden Fremdes ein und beachten rechtliche Vorgaben.",
       "<li>3.1.x: Entwickeln und Produzieren, auch mit KI-Unterstützung.</li><li>3.2.x: Weiterverarbeiten und Integrieren, auch KI-erzeugter Inhalte.</li><li>3.3.x: Urheber-, Persönlichkeits- und Nutzungsrechte, auch bei KI.</li><li>Orientierung des Feldes: „KI kreativ anwenden“ und „KI aktiv mitgestalten“.</li>"),
 "4": ("Schützen und sicher Agieren heißt: Lernende erkennen Risiken, schützen Daten und Privatsphäre, gehen gesund und sozial mit digitalen Technologien um und bedenken ihre Umweltwirkung.",
       "<li>4.1.2: Schutzstrategien auch im Umgang mit KI-Anwendungen und automatisierten Entscheidungen.</li><li>4.2.1: reflektierte Dateneingabe (KI-Prompts).</li><li>4.3.4 <b>(NEU)</b>: zwischen menschlicher und Mensch-Maschine-Kommunikation auch emotional unterscheiden.</li><li>4.4.1: Umweltauswirkungen digitaler Technologien, einschließlich KI-Nutzung.</li>"),
 "5": ("Problemlösen und Handeln heißt: Lernende formulieren Anforderungen, lösen technische Probleme, wählen Werkzeuge begründet, kennen ihre Stärken, organisieren ihr Lernen und verstehen Algorithmen.",
       "<li>5.3.3: assistive KI-Funktionen gezielt zur Unterstützung individueller Lern- und Arbeitsprozesse nutzen.</li><li>5.5.1: zentrale Konzepte maschinellen Lernens sowie deren Grenzen verstehen.</li><li>Orientierung des Feldes: „KI gezielt einsetzen“ und „KI aktiv mitgestalten“.</li>"),
 "6": ("Analysieren und Reflektieren heißt: Lernende untersuchen Gestaltung, Logik und Wirkung digitaler Medien, beurteilen Geschäftsmodelle und Meinungsbildung und fragen nach Teilhabe.",
       "<li>6.1.2 und 6.1.3: algorithmisch beeinflusste Sichtbarkeit und Informationsumgebungen.</li><li>6.2.4 <b>(NEU)</b>: Sensibilität gegenüber Deepfakes und KI-verstärkter Desinformation.</li><li>Orientierung des Feldes: „Mit KI bewusst umgehen“.</li>"),
}

# ---------------------------------------------------------------- Bausteine
def amp(s):
    c = {"ROT": "#b3261e", "GELB": "#c9a400", "GRÜN": "#3e7c59"}.get(s, "#56687b")
    t = "#1d2733" if s == "GELB" else "#fff"
    return '<span class="ampc" style="background:%s;color:%s">%s</span>' % (c, t, E(s))

def lvl(n):
    n = max(0, min(3, int(n)))
    return '<span class="lvl" title="%s">' % STUFENNAME[n] + "".join('<i class="%s"></i>' % ("on" if k <= n else "") for k in range(4)) + "</span>"

def karte(c, ki=False):
    n = max(0, min(3, int(c.get("stufe", 2))))
    return ('<div class="card lv%d%s"><div class="chead"><span class="fach">%s</span><span class="jg">%s</span></div>%s'
            '<div class="thema">%s</div><div class="act">%s</div></div>') % (
            n, " ki" if ki else "", E(c["fach"]), E(c["jg"]), lvl(n), E(c.get("thema", "")), E(c["aktion"]))

def karten_zeilen(liste, ki=False):
    by = {k["fach"]: k for k in liste}
    rest = [k for k in liste if k["fach"] not in sum(ROWS, [])]
    out = ""
    for i, row in enumerate(ROWS):
        cs = [by[f] for f in row if f in by] + (rest if i == len(ROWS) - 1 else [])
        out += '<div class="cards n5%s">' % (" r2" if i else "") + "".join(karte(k, ki) for k in cs) + "</div>"
    return out

def koennen_html(d):
    k = d.get("koennen") or []
    if not k: return ""
    return '<div class="koennen"><h4>Die Lernenden …</h4><ul>' + "".join("<li>%s</li>" % E(x) for x in k) + "</ul></div>"

def spiral_html():
    sp = "".join('<div class="sp %s"><span class="spj">%s</span><span class="spn">%s</span></div>' % (c, a, b) for a, b, c in SPIRAL)
    return '<div class="spiralblock"><div class="spiral">' + sp + "</div></div>"

def tool_html(d):
    tm = d.get("tool_mehrwert") or []
    if not tm: return ""
    return ('<div class="toolmehr"><div class="tmtit"><span class="tmchip">WERKZEUG-MEHRWERT</span> Warum dieses Tool – und wie korrekt nutzen?</div>'
            + "".join('<div class="tmrow"><div class="tmn">%s</div><div><p><b>Warum:</b> %s</p><p><b>Wie:</b> %s</p></div></div>' % (E(x["tool"]), E(x["warum"]), E(x["wie"])) for x in tm) + "</div>")

# ---------------------------------------------------------------- Pruefseite
def pruef_html(d):
    p = d["pruefung"]; k = d["kel"]
    sb = p["sichtbar"]
    h = '<div class="pz"><div class="p2">'
    h += '<div class="pb"><h4>Fächerübergreifend</h4><p>%s</p></div>' % E(p["kernhandlung"])
    h += '<div class="pb"><h4>Woran die Kompetenz sichtbar wird</h4><p>%s</p><ul>%s</ul></div></div>' % (E(sb["ergebnis"]), "".join("<li>%s</li>" % E(x) for x in sb["merkmale"]))
    # Bausteine
    rows = "".join('<tr><td class="c1"><span class="afbchip">AFB %s</span></td><td class="c2"><span class="lbl">Auftrag</span>%s</td><td><span class="lbl">Nachweis</span>%s</td></tr>' % (E(b["afb"]), E(b["auftrag"]), E(b["nachweis"])) for b in p["bausteine"])
    h += ('<div class="psec"><div class="psh">Bausteine für den digitalen Anteil <span class="psn">auswählbar · Gewichtung im Erwartungshorizont der Fach-KA · '
          'ein Hinweis auf 90 Minuten gilt nur beispielhaft für die gesamte Fach-KA</span></div><table class="afb">%s</table></div>' % rows)
    # Vorbereitung
    cols = ""
    for i, v in enumerate(p["vorbereitung"], 1):
        z = ' <i class="zt">%s</i>' % E(v["zeit"]) if v.get("zeit") else ""
        cols += ('<div class="pc"><div class="pct"><span class="num">%d</span><span>%s%s</span></div>'
                 '<p><span class="lbl">Lernende</span>%s</p><p><span class="lbl">Methodik</span>%s</p></div>') % (i, E(v["titel"]), z, E(v["lernende"]), E(v["methodik"]))
    h += '<div class="psec"><div class="psh">Vorbereitende Unterrichtsaktivitäten <span class="psn">aufeinander aufbauend: Modellieren · selbstständig anwenden mit Rückmeldung · Transfer</span></div><div class="prep3">%s</div></div>' % cols
    # Varianten
    lab = [("material", "Material"), ("zugang", "Zugriff"), ("abfolge", "Abfolge"), ("medium", "Medium"), ("nachweis", "Nachweis")]
    names = [("ka_papier", "KA auf Papier"), ("ka_hybrid", "KA hybrid"), ("kel_hybrid", "KEL hybrid")]
    vc = ""
    for key, nm in names:
        v = p["varianten"][key]
        vc += '<div class="vc"><div class="vct">%s</div><dl>%s</dl></div>' % (nm, "".join("<dt>%s</dt><dd>%s</dd>" % (l, E(v[f])) for f, l in lab))
    h += ('<div class="psec"><div class="psh">Prüfungsaufbau und Durchführung von Leistungsnachweisen mit digitalen Anteilen (LendA)</div><div class="var3">%s</div>'
          '<div class="fw"><b>Formatwahl:</b> %s</div></div>' % (vc, E(p["formatwahl"])))
    # KEL konkret
    pd = '<div class="kpd"><b>Prozessdokumente, summativ bewertet:</b> %s</div>' % E(k["prozessdokumente"]) if k.get("prozessdokumente") else ""
    kr = k["ki_regel"]
    kl = [("uebung", "Übung"), ("material", "Vorgelegtes KI-Material"), ("live", "Live-KI"), ("ohne_live", "Ohne Live-KI"), ("nachweis", "Nutzungsnachweis")]
    h += ('<div class="kelbox"><div class="kelhead"><span class="kelchip">KEL</span> KEL konkret · LendA Klausurersatzleistung · %s %s</div>'
          '<div class="kelgrid"><div class="kc"><h5>Lernprodukt (bewertet)</h5><p>%s</p></div><div class="kc"><h5>Formative Rückmeldung</h5><p>%s</p></div>'
          '<div class="kc"><h5>Individueller Eigenleistungsnachweis</h5><p>%s</p></div></div>%s'
          '<div class="kireg">%s</div></div>') % (E(k["titel"]), amp(k["ampel"]), E(k["lernprodukt"]), E(k["formativ"]), E(k["eigenleistung"]), pd,
                                                 "".join('<div><span class="lbl">%s</span>%s</div>' % (l, E(kr[f])) for f, l in kl))
    h += '<div class="leit2"><span>Leitfrage für die Fortbildung</span>%s</div></div>' % E(d["fobi"]["leitfrage"])
    return h

def seite(d, B):
    nr = d["nr"]; tk = nr.rsplit(".", 1)[0]
    ki = d["ki_block"]
    icon = BER[B]["icons"][BER[B]["teile"][tk]["icon"]]
    kurz = BER[B]["kurztitel"].get(nr, d["titel"])
    begr = "".join("<li><b>%s:</b> %s</li>" % (E(a), E(b)) for a, b in d["begriffe"])
    ind = "".join("<li>%s</li>" % E(x) for x in d["indikatoren"])
    stol = "".join("<li><b>%s:</b> %s</li>" % (E(a), E(b)) for a, b in d["stolpersteine"])
    indki = "".join("<li>%s</li>" % E(x) for x in ki["indikatoren_ki"])
    head = lambda sub, cls: ('<div class="tkhead"><span class="ico">%s</span><span class="tkno">%s</span><span class="tktitle">%s%s</span></div>' % (icon, E(nr), E(kurz), sub))
    a1 = f'''<section class="tk ohne">
{head("", "")}<div class="wortlaut"><span class="lab">KMK-Wortlaut</span>{E(d["titel"])}</div>
<div class="satz"><span class="lab">a · In einem Satz</span>„{E(d["satz"])}“</div>
<div class="part ohne"><div class="pthead"><span class="ptag">OHNE KI</span>Die digitale Kompetenz eigenständig beherrschen</div>
<div class="grid4">
<div class="cell"><h4>b · Erklärung</h4><p>{E(d["erklaerung"])}</p><h4>f · Beispiel</h4><p class="ex">{E(d["beispiel"])}</p></div>
<div class="cell"><h4>c · Schlüsselbegriffe</h4><ul class="def">{begr}</ul></div>
<div class="cell"><h4>d · Indikatoren <span class="pre">Lernende …</span></h4><ul class="chk-list">{ind}</ul></div>
<div class="cell warn"><h4>e · Stolpersteine</h4><ul class="def">{stol}</ul></div>
</div>
{tool_html(d)}
<div class="cardsec"><h4>g · Fächerempfehlung ohne KI <span class="hint">15 Fächer · didaktische Vorschläge des Referats · Anspruch steigt mit der Spiralstufe</span></h4>
{karten_zeilen(d["karten_ohne_ki"])}</div>{koennen_html(d)}{spiral_html()}</div>
</section>'''
    a2 = f'''<section class="tk mitki">
{head(' <span class="sub">· mit KI</span>', "")}
<div class="part mitki"><div class="pthead ki"><span class="ptag ki">MIT KI</span>{E(ki["titel"])} {amp(ki["ampel"])}</div>
<div class="kigrid">
<div class="cell"><h4>Erklärung</h4><p>{E(ki["erklaerung"])}</p><h4>Beispiel</h4><p class="ex">{E(ki["beispiel"])}</p></div>
<div class="cell"><h4>Indikatoren <span class="pre">Lernende …</span></h4><ul class="chk-list">{indki}</ul></div></div>
<div class="ampelstreifen"><div class="astit">KI-Ampel: Einsatzbedingung im konkreten Szenario</div><div class="asbody">
<div class="asc">{amp("ROT")}<p><b>Nicht vorgesehen:</b> Kompetenz ohne KI aufbauen und nachweisen. Keine „Ask-for-Answer“-Nutzung.</p></div>
<div class="asc">{amp("GELB")}<p><b>Gerahmt:</b> KI als Sparringspartner mit Kennzeichnung, Begründung und Quellenprüfung.</p></div>
<div class="asc">{amp("GRÜN")}<p><b>Tutor oder Coach:</b> Üben und Vertiefen, nachdem die Grundlagen eigenständig erarbeitet wurden.</p></div></div></div>
<div class="cardsec ki"><h4>h · Fächerempfehlung mit KI oder KI-Reflexion <span class="hint">15 Fächer · KI digital ab 7/8 · 5/6 unplugged Vorstufe</span></h4>
{karten_zeilen(d["karten_mit_ki"], True)}</div></div>
</section>'''
    b = f'''<section class="tk pseite">
{head(' <span class="sub">· Prüfen und Vorbereiten</span>', "")}
{pruef_html(d)}
</section>'''
    return a1 + a2 + b

# ---------------------------------------------------------------- Rahmen
def kopf(B):
    chips = "".join('<div class="tkchip"><b>%s</b> %s</div>' % (k, E(v["titel"])) for k, v in BER[B]["teile"].items())
    return f'''<header class="top">
<div class="meta"><span class="brand">LendA · Kompetenz-Template</span><span>Version {VERSION} · Stand {STAND}</span><span>Leon Reymann · LI Hamburg, Referat Medienbildung · LendA-Team</span></div>
<div class="field"><span class="fno">{B}</span><span>{E(BER[B]["name"])} – {E(BER[B]["orientierung"])}</span></div>
<div class="tkbar" style="grid-template-columns:repeat({len(BER[B]["teile"])},1fr);margin-left:7mm">{chips}</div>
<div class="basis">Grundlage: KMK-Kompetenzrahmen „Bildung in der digitalen Welt“; Aktualisierung im Kontext Künstlicher Intelligenz (Beschluss vom 16.10.2026)</div>
</header>'''

def glance(B):
    sp = "".join('<div class="sp %s"><span class="spj">%s</span><span class="spn">%s</span></div>' % (c, a, b) for a, b, c in SPIRAL)
    t, neu = GL[B]
    return f'''<section class="glance"><div class="g1"><h3>Auf einen Blick</h3>
<p>{t} Jede Kompetenz wird zuerst <b>ohne KI</b> eigenständig aufgebaut. Danach folgt <b>mit KI</b>: Nutzung oder Reflexion, immer begründet und gekennzeichnet.</p><div class="spiral">{sp}</div>
<p class="stufenhinweis"><b>Stufenmodell:</b> Jg 5/6 unplugged Vorstufe (digitale Grundlagen ohne KI) · Jg 7/8 Grundlegend (erste geführte KI-Nutzung) · Jg 9/10 Fortgeschritten · S1–S4 Vertieft.</p></div>
<div class="g2"><h3><span class="new">NEU</span> in diesem Feld seit dem KMK-KI-Update</h3><ul>{neu}<li>Wortlaut der übrigen Kompetenzen unverändert; Struktur und Geltung der KMK-Bereiche bleiben gleich.</li></ul></div></section>'''

def rahmen_vorn(B):
    bars = lambda n: '<span class="bars">' + "".join('<i class="on"></i>' if k < n else "<i></i>" for k in range(4)) + "</span>"
    return f'''<section class="rahmen vorn"><div class="rcard"><h3>Lesehilfe: So ist jede Seite gebaut</h3>
<div class="lkeys">
<div><span class="seitentyp s-ohne">OHNE KI</span> <b>gelb-orange:</b> Aufbau der digitalen Kompetenz eigenständig. a In einem Satz (Ich-Form) · b–f Erklärung, Schlüsselbegriffe, Indikatoren, Stolpersteine, Beispiel · g 15 Fächerkarten ohne KI · „Die Lernenden …“.</div>
<div><span class="seitentyp s-mit">MIT KI</span> <b>violett:</b> Aufbau der Kompetenz unter Nutzung oder Reflexion von KI. Erklärung, Beispiel, Indikatoren, KI-Ampel · h 15 Fächerkarten mit KI oder KI-Reflexion. Das Label bezeichnet den Seitentyp; die KI-Ampel regelt die konkrete Einsatzbedingung.</div>
<div><span class="seitentyp s-pruef">PRÜFEN</span> <b>blau:</b> Prüfen und Vorbereiten. Fächerübergreifend und Woran die Kompetenz sichtbar wird · Bausteine für den digitalen Anteil (AFB I–III) · Vorbereitende Unterrichtsaktivitäten (1–3: Lernende, Methodik) · Prüfungsaufbau LendA: KA auf Papier, KA hybrid, KEL hybrid · Formatwahl · KEL konkret.</div>
<div><b>Stufenbalken:</b> {bars(1)} Vorstufe Jg 5/6 unplugged · {bars(2)} Grundlegend Jg 7/8 · {bars(3)} Fortgeschritten Jg 9/10 · {bars(4)} Vertieft S1–S4</div>
<div><b>KI-Ampel</b> (Walter 2026, CC BY 4.0) beschreibt die Einsatzbedingung in einem konkreten Szenario, etwa auf der Kompetenzseite oder in der KEL: {amp("ROT")} KI-Einsatz nicht vorgesehen · {amp("GELB")} gerahmt, mit Kennzeichnung und Quellenprüfung · {amp("GRÜN")} Tutor, Coach oder Teil der Aufgabe nach erarbeiteten Grundlagen. In der KEL steht die <b>KI-Regel</b> dazu: Übung, vorgelegtes KI-Material, Live-KI, Phasen ohne Live-KI, Nutzungsnachweis.</div>
<div><b>Einordnung:</b> Der KMK-Rahmen legt keine Jahrgänge fest und versteht KI-Kompetenz als Querschnittsaufgabe aller Fächer. Fächer-, Jahrgangs- und Themenangaben dieser Seiten sind <b>didaktische Vorschläge des Referats</b>. <b>Hamburger Vorgabe</b> (Bildungsplan Teil C, S. 8): In jeder Jahrgangsstufe mindestens vier Leistungsnachweise mit digitalen Anteilen, davon mindestens zwei Klassenarbeiten bzw. Klausuren; die weiteren können entsprechende Leistungen (KEL) sein.</div></div></div>
<div class="rcard"><h3>Werkzeuge: nur mit Mehrwert</h3><p>Diese Seiten nennen Software nur dort, wo sie den Kompetenzerwerb tatsächlich stützt. Dann steht im Kasten <b>Werkzeug-Mehrwert</b> auf der Seite „Ohne KI“, <b>warum</b> dieses Werkzeug und <b>wie</b> es korrekt genutzt wird. Sonst beschreiben die Seiten Funktionen (schulische Cloud, Lernplattform, Dateiordner). Verfügbarkeit, Freigabe und Datenschutz klärt jede Schule selbst. Personenbezogene Daten gehören nie in nicht freigegebene KI-Systeme.</p></div></section>'''

def rahmen_hinten(B):
    return f'''<section class="rahmen hinten"><div class="rcard"><h3>Gelingensbedingungen im Unterricht</h3><ol style="padding-left:5mm;margin:0">
<li><b>Erst eigenständig, dann mit KI:</b> Jede Kompetenz zuerst ohne KI üben; KI-Phase gerahmt und gekennzeichnet.</li>
<li><b>Vorbereitung:</b> Übung und Prüfung nutzen dieselbe Kernhandlung, aber neues Material.</li>
<li><b>Transparenz:</b> Kriterien und Erwartungshorizont vorab offenlegen.</li>
<li><b>Eigenleistung sichtbar:</b> Entscheidungen begründen und dokumentieren. Keine echten Konten, Passwörter oder Personendaten verwenden.</li>
<li><b>KI-Nutzung kennzeichnen:</b> Hamburger KI-Leitlinie (Kap. 4.2): Prompts, Antworten und eigene Änderungen nachvollziehbar angeben.</li>
<li><b>Technik testen:</b> Zugänge, Rechte und Abgabe vorher prüfen, Ausfallplan festlegen.</li></ol></div>
<div class="rcard"><h3>Quellen</h3><ol style="padding-left:5mm;margin:0;font-size:8.4pt">
<li>KMK (2026): Kompetenzrahmen „Bildung in der digitalen Welt“, Aktualisierung im Kontext KI, Beschluss der Bildungsministerkonferenz vom 16.10.2026.</li>
<li>L. Reymann: KMK Digitale Kompetenzen – Oktober 2026 Update, aufgeschlüsselt v1 (06.11.2026), Feld {B}.</li>
<li>Landkarte KMK-Rahmen und Reflexionskarten „KI-Kompetenzen“ (Hrsg. Sekretariat der Kultusministerkonferenz), Texte CC BY 4.0; Abgleich: Gutachten Referat Medienbildung (08.12.2026).</li>
<li>F. Walter (2026): Die KI-Ampel. LI Hamburg, CC BY 4.0.</li>
<li>Hamburg: Leitlinien für den Einsatz von KI-Systemen in Schule und Unterricht (27.10.2026), Kap. 4.2 und 4.3.</li>
<li>Hamburg: Bildungsplan Teil C Leistungsbewertung, Nr. 3 a (S. 8–9); BSFB: Leistungsnachweise mit digitalen Anteilen (08/2024). · LendA-Qualitätskriterien (02.11.2026); Glossar LendA (02.11.2026).</li>
<li>Verordnung (EU) 2024/1689 (KI-Verordnung), Art. 50.</li></ol>
<p class="reuse">Arbeitsfassung {VERSION} zur Abnahme. Didaktische Empfehlungen, keine behördliche Regelung. Fächer-, Jahrgangs- und Themenangaben sind didaktische Vorschläge des Referats; Bildungsplanbezüge je Schule prüfen.</p></div></section>'''

CSS_V3 = """
@page{margin:9mm 9mm 10mm 9mm}
@page :first{margin:0}
.cover{background:#eceef1;padding:9mm 9mm 10mm 9mm;min-height:296mm}
.cover .g1,.cover .g2,.cover .rcard{background:#fff}.cover .g1{border-color:#c4ccd5}.cover .rcard{border-color:#c4ccd5}
.cover .basis{color:#4d5b6b}
.part{margin:0}.pthead{background:#eef2f6;border-top:1px solid var(--card-b);border-bottom:1px solid #d5dbe2;font-weight:800;font-size:10pt;padding:1.2mm 3mm;display:flex;align-items:center;gap:2mm}
.ptag{background:var(--ink);color:#fff;font-size:7.8pt;border-radius:1mm;padding:.3mm 1.6mm;letter-spacing:.3px}
.seitentyp{display:inline-block;font-size:7.4pt;font-weight:800;border-radius:1mm;padding:.2mm 1.5mm;letter-spacing:.3px;border:1px solid transparent}
.s-ohne{background:#f6cf98;color:#5a3a0a;border-color:#d98b2b}.s-mit{background:#e7dcf6;color:#3f1d6b;border-color:#b79ddb}.s-pruef{background:#dbe6f2;color:#123a63;border-color:#123a63}
/* Seitentyp MIT KI: violett */
.tk.mitki{--org:#6a3d9a;--org-b:#4b2b73;border-color:#4b2b73}
.tk.mitki .tkhead{color:#fff}.tk.mitki .tkhead .ico{color:#fff}.tk.mitki .tkno{color:#3f1d6b;border-color:#fff}
.pthead.ki{background:#f1eafa;border-color:#d4c3ee;color:#3f1d6b}
.ptag.ki{background:#e7dcf6;color:#3f1d6b;border:1px solid #b79ddb}
.kigrid{display:grid;grid-template-columns:1.6fr 1fr;gap:0}.kigrid .cell{padding:3mm 3.4mm}.kigrid .cell p,.kigrid .cell li{font-size:9.4pt}
.card.ki{border-color:#b79ddb;background:#fcfaff}.cardsec.ki{background:#f8f4fd}
.ampelstreifen{margin:3mm 2.8mm 2mm;border:1.4px solid #455a64;border-radius:2mm;overflow:hidden}
.astit{background:#455a64;color:#fff;font-weight:800;font-size:9.4pt;padding:1.4mm 3mm}
.asbody{display:grid;grid-template-columns:repeat(3,1fr)}.asc{padding:2.2mm 3mm;border-right:1px solid #d5dde1;font-size:8.8pt;line-height:1.3}.asc:last-child{border-right:none}.asc p{margin:1.4mm 0 0}
/* Seitentyp PRUEFEN: blau */
.tk.pseite{--org:#1e4d7b;--org-b:#123a63;border-color:#123a63;min-height:268mm}
.tk.pseite .tkhead{color:#fff}.tk.pseite .tkhead .ico{color:#fff}.tk.pseite .tkno{color:#123a63;border-color:#fff}
.tk.pseite .sub{font-weight:400;font-size:10pt}
/* Karten */
.tk{margin-bottom:0;break-before:page;page-break-before:always;min-height:270mm}
.wortlaut{font-size:7.8pt;color:#5a6675;padding:.6mm 3mm;background:#fff7e8;border-bottom:1px solid #e9c99b;font-style:italic}.wortlaut .lab{font-style:normal;margin-right:2mm}
.cell p,.cell li{font-size:8.3pt;line-height:1.18}.cell{padding:1.2mm 2.2mm}.cell h4{font-size:9.4pt;margin:.8mm 0 .8mm}.cell p{margin-bottom:1.4mm}.def li{margin-bottom:1.2mm}
.card{padding:.9mm 1.4mm;font-size:7.7pt;gap:.3mm;line-height:1.12}.card .fach{font-size:9.2pt}.cards .card .jg{font-size:7.4pt}
.card .thema{font-weight:700;font-size:7.5pt;color:#33404d;line-height:1.08}.card .act{font-size:7.7pt;font-weight:500;line-height:1.12}
.lv3 .jg{background:var(--ink);color:#fff}
.cardsec{padding:1mm 2.8mm 1mm}.cardsec h4{margin:0 0 1.6mm;font-size:9.4pt}.cards{gap:1.8mm}.cards.r2{margin-top:1.2mm}
.satz{padding:1.2mm 3.2mm;font-size:9.6pt}
.lvl i{height:1.4mm}
.tkhead{padding:1.4mm 3.2mm}.tktitle{font-size:13pt;line-height:1.15}.tkno{font-size:12pt}.tkhead .ico{width:9mm;height:9mm}.tkhead .sub{font-weight:400;font-size:10.5pt}
.bars{display:inline-flex;gap:.5mm;vertical-align:middle}.bars i{width:2.6mm;height:2.2mm;border:.6px solid #56687b;background:#fff;display:inline-block}.bars i.on{background:#56687b}
.rahmen{break-before:auto;page-break-before:auto}.rahmen.hinten{break-before:page;page-break-before:always}
.rcard{border:1px solid var(--card-b);border-radius:2mm;padding:3mm 3.6mm;margin-bottom:4mm;background:#fff}.rcard h3{font-size:12pt}
.lkeys>div{margin-bottom:1.6mm;font-size:8.6pt;line-height:1.28}
.spiral{margin-top:3mm}
.sp{padding:2.2mm 2.4mm;font-size:8.8pt;clip-path:polygon(0 0,92% 0,100% 50%,92% 100%,0 100%);border:none}.sp:first-child{border:none}.sp .spj{font-size:11pt}
.s0{background:#eceff3;color:#3d4a58;border:1px dashed #8a97a6}.s1{background:#d6e4ef}.s2{background:#a9c6dd}.s3{background:#2c6e91;color:#fff}
.field{background:var(--yel)}.glance{margin-bottom:4mm;gap:4mm}.g1,.g2{padding:3mm 3.4mm}.stufenhinweis{font-size:8.4pt;margin-top:2.4mm}
.toolmehr{margin:0 2.8mm 1.2mm;border:1.4px solid #8fb9b2;border-radius:2mm;background:#f6fbfa;overflow:hidden}.tmtit{background:#e0efec;font-weight:800;font-size:8.8pt;padding:.9mm 2.6mm;color:var(--kel)}.tmchip{background:var(--kel);color:#fff;font-size:7.6pt;border-radius:1mm;padding:.3mm 1.6mm;margin-right:2mm}.tmrow{display:grid;grid-template-columns:28mm 1fr;gap:2.4mm;padding:1.2mm 2.6mm;border-top:1px solid #cfe2de;font-size:8.3pt;line-height:1.22}.tmrow p{margin:0 0 .6mm}.tmn{font-weight:800;color:var(--kel);font-size:9.6pt}
.koennen{margin:0 2.8mm .8mm;border:1.4px solid var(--ink);border-radius:2mm;background:#fff;padding:.8mm 2.6mm}.koennen h4{margin:0 0 .6mm;font-size:8.8pt}.koennen ul{margin:0;padding-left:3.6mm;columns:2;column-gap:5mm;font-size:7.6pt;line-height:1.14}.koennen li{margin:0 0 .3mm;break-inside:avoid}
.spiralblock{padding:.4mm 2.8mm .6mm}.spiralblock .sp{padding:.5mm 2mm;font-size:7.4pt}.spiralblock .sp .spj{font-size:9.6pt}.spiralblock .spiral{margin-top:0}
/* Pruefseite */
.pz{padding:2mm 2.6mm 1.6mm;display:flex;flex-direction:column;gap:1.5mm}
.pz{font-size:8pt}.lbl{display:block;font-weight:800;color:#4d5b6b;font-size:6.8pt;text-transform:uppercase;letter-spacing:.3px;margin-bottom:.2mm}
.p2{display:grid;grid-template-columns:1fr 1.2fr;gap:1.5mm}
.pb{border:1.2px solid var(--ka);border-radius:1.6mm;padding:1mm 2.4mm;font-size:7.9pt;line-height:1.2;background:#fff}.pb h4{margin:0 0 .8mm;font-size:8.8pt;color:var(--ka)}.pb p{margin:0 0 .6mm}.pb ul{margin:0;padding-left:3.4mm}.pb li{margin:0 0 .3mm}
.psec{border:1.2px solid #9fb0c3;border-radius:1.8mm;overflow:hidden;background:#fff}
.psh{background:#e3ebf4;color:var(--ka);font-weight:800;font-size:8.8pt;padding:.9mm 2.4mm}.psn{font-weight:400;font-size:7.2pt;color:#4d5b6b;margin-left:1.6mm}
table.afb{width:100%;border-collapse:collapse;font-size:7.8pt;line-height:1.17}.afb td{padding:.8mm 2.1mm;border-top:1px solid #dfe5ec;vertical-align:top}.afb td.c1{width:15mm}.afb td.c2{width:52%}
.afbchip{display:inline-block;background:var(--ka);color:#fff;font-weight:800;font-size:7.8pt;border-radius:1mm;padding:.2mm 1.5mm;white-space:nowrap}
.prep3,.var3{display:grid;grid-template-columns:repeat(3,1fr)}
.pc,.vc{padding:1mm 2.1mm;border-right:1px solid #dfe5ec;font-size:7.7pt;line-height:1.17}.pc:last-child,.vc:last-child{border-right:none}
.pct{font-weight:800;font-size:8.4pt;margin-bottom:.8mm;display:flex;gap:1.4mm;align-items:flex-start;line-height:1.15}.zt{font-weight:400;color:#4d5b6b;font-size:7.4pt}
.num{background:var(--ka);color:#fff;border-radius:50%;width:4.4mm;height:4.4mm;display:inline-flex;align-items:center;justify-content:center;font-size:7.8pt;flex:none}
.pc p{margin:0 0 .7mm}
.vct{font-weight:800;font-size:8.4pt;color:var(--ka);margin-bottom:.8mm}.vc dl{margin:0;display:grid;grid-template-columns:12.5mm 1fr;gap:.5mm 1.4mm}.vc dt{font-weight:800;font-size:6.8pt;color:#4d5b6b;text-transform:uppercase;padding-top:.35mm}.vc dd{margin:0}
.fw{border-top:1px solid #dfe5ec;border-left:3px solid var(--ka);background:#f3f7fb;padding:.8mm 2.4mm;font-size:7.9pt;line-height:1.2}
.kelbox{border:1.4px solid var(--kel);border-radius:1.8mm;overflow:hidden;background:#fff}
.kelhead{background:var(--kel);color:#fff;font-weight:800;font-size:8.8pt;padding:1mm 2.4mm}.kelchip{background:#fff;color:var(--kel);border-radius:1mm;padding:.2mm 1.5mm;font-size:7.8pt;margin-right:1.6mm}
.kelgrid{display:grid;grid-template-columns:repeat(3,1fr)}.kc{padding:1mm 2.1mm;border-right:1px solid #cfe2de;font-size:7.7pt;line-height:1.17}.kc:last-child{border-right:none}.kc h5{margin:0 0 .6mm;font-size:8.2pt;color:var(--kel)}.kc p{margin:0}
.kpd{padding:.8mm 2.4mm;border-top:1px solid #cfe2de;background:#f2f8f7;font-size:7.8pt;line-height:1.2}
.kireg{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid #cfe2de;background:#f7fbfa}.kireg>div{padding:.8mm 1.9mm;border-right:1px solid #dcebe8;font-size:7.5pt;line-height:1.15}.kireg>div:last-child{border-right:none}
.leit2{background:#1d2733;color:#fff;border-radius:1.6mm;padding:1.3mm 3mm;font-size:8.6pt;line-height:1.25}.leit2 span{opacity:.75;margin-right:2mm;font-size:7.2pt;text-transform:uppercase;letter-spacing:.3px}
"""

def sort_ids(paths):
    return sorted(paths, key=lambda p: [int(x) for x in os.path.basename(p)[:-5].split(".")])

def build(B, ids=None, outdir=None, pdfdir=None):
    files = sort_ids(glob.glob(os.path.join(M, "data", "%s.*.json" % B)))
    if ids: files = [f for f in files if os.path.basename(f)[:-5] in ids]
    daten = [json.load(io.open(f, encoding="utf-8")) for f in files]
    seiten = "".join(seite(d, B) for d in daten)
    body = '<div class="cover">' + kopf(B) + glance(B) + rahmen_vorn(B) + "</div>" + seiten + rahmen_hinten(B)
    h = ('<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>LendA Kompetenz-Template F%s · %s · %s</title><style>' % (B, BER[B]["name"], VERSION)
         + BASE_CSS + CSS_V3 + "</style></head><body>" + body + "</body></html>")
    name = "LendA_KompetenzTemplate_%s_%s.html" % (BER[B]["datei"], VERSION)
    if ids:
        outdir = outdir or os.path.join(M, "_render_test"); name = name.replace(".html", "_TEST_%s.html" % "-".join(ids))
    outdir = outdir or ROOT
    os.makedirs(outdir, exist_ok=True)
    hp = os.path.join(outdir, name)
    io.open(hp, "w", encoding="utf-8", newline="\n").write(h)
    pp = None
    if pdfdir or ids:
        pdfdir = pdfdir or outdir; os.makedirs(pdfdir, exist_ok=True)
        pp = os.path.join(pdfdir, name[:-5] + ".pdf")
        uri = "file:///" + hp.replace("\\", "/").replace(" ", "%20")
        subprocess.run([EDGE, "--headless", "--disable-gpu", "--no-pdf-header-footer", "--print-to-pdf=" + pp, uri], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
    return hp, pp, len(daten)

if __name__ == "__main__":
    a = sys.argv[1:]
    pdfdir = a[a.index("--pdf") + 1] if "--pdf" in a else None
    ids = a[a.index("--ids") + 1].split(",") if "--ids" in a else None
    nums = [x for x in a if x in "123456" and len(x) == 1] or (["1", "2", "3", "4", "5", "6"] if "alle" in a else [])
    if not nums: sys.exit(__doc__)
    for B in nums:
        hp, pp, n = build(B, ids=ids, pdfdir=pdfdir)
        print("F%s: %d Einträge -> %s%s" % (B, n, hp, (" | PDF " + pp) if pp else ""))
