# Quelle für src/data/quality/semantic-links.json (Referenzeinträge und Zuordnungen).
# Aufruf: python scripts/quality/authoring/semantic-links.src.py  (schreibt semantic-links.src.json)
# Danach: node scripts/quality/build-semantic-links.mjs (löst Seiten aus den Plan-Texten auf und prüft jeden Wortlaut).
import json
EN, DE, RE, MU, PG, AU, IN = 'bp-gym-sek1-englisch', 'bp-gym-sek1-deutsch', 'bp-gym-sek1-religion', 'bp-gym-sek1-musik', 'bp-gym-sek1-pgw-aub', 'bp-sts-berufl-orientierung', 'bp-gym-sek1-informatik'
R = {}
def r(i, doc, dim, quote, label, explicit=False):
    R[i] = dict(doc=doc, dim=dim, quote=quote, label=label, explicit=explicit)

# Englisch
r('en-textmedien', EN, 'fachlich', 'Sachtexte in Form von Zeitungsartikeln, Informationstexten sowie Aufsätzen zu bestimmten Themen werden als Informationsquelle genutzt und in höheren Klassen auch ihre Funktion und Wirkung thematisiert', 'Text- und Medienkompetenz: Sachtexte als Informationsquelle, Funktion und Wirkung')
r('en-zeitung', EN, 'fachlich', 'erkennen die wichtigsten Punkte in klar strukturierten Zeitungsartikeln und Berichten, die sich mit aktuellen Problemen beschäftigen und in denen bestimmte Standpunkte oder Sichtweisen vertreten werden', 'Leseverstehen: Zeitungsartikel mit Standpunkten und Sichtweisen')
r('en-erschliessen', EN, 'fachlich', 'setzen grundlegende Texterschließungsverfahren ein, um die Wirkung und Funktion von authentischen Texten zu erkunden', 'Umgang mit Texten und anderen Medien: Wirkung und Funktion authentischer Texte')
r('en-markieren', EN, 'gegenstand', 'markieren inhaltlich oder stilistisch wichtige Passagen und strukturieren die entnommenen Informationen', 'Umgang mit Texten und anderen Medien: Passagen markieren und strukturieren')
r('en-digital', EN, 'digital', 'ihre Leistungsfähigkeit und Angemessenheit im Unterricht untersucht und thematisiert, wobei insbesondere auf die kulturell geprägten Aspekte von Kommunikation eingegangen wird', 'Fachbezogene digitale Kompetenz: Leistungsfähigkeit und Angemessenheit digitaler Werkzeuge')
r('en-werbung', EN, 'fachlich', 'erfassen in groben Zügen authentisches oder geringfügig adaptiertes Material (z. B. Werbespots, Videoclips, Filme, Filmsequenzen, Hörtexte, Podcasts)', 'Hör-Sehverstehen: Werbespots und Videoclips')
r('en-vielfalt', EN, 'fachlich', 'Der Englischunterricht trägt dazu bei, Unterschiede nicht zu leugnen oder zu nivellieren, sondern sie zu akzeptieren und Diversität als Bereicherung zu empfinden', 'Interkulturelle Kompetenz: Unterschiede und Diversität')
r('en-missverst', EN, 'fachlich', 'räumen in einfachen realen oder digitalen Begegnungssituationen mögliche Missverständnisse aus und gehen konstruktiv mit Konflikten um', 'Interkulturelle Kompetenz: Missverständnisse in digitalen Begegnungen')
r('en-mittlung', EN, 'fachlich', 'gesellschaftlich relevanten Sachtexten (z. B. weniger komplexen Zeitungsartikeln) in der jeweils anderen Sprache sinngemäß wieder', 'Sprachmittlung: Sachtexte sinngemäß in der anderen Sprache wiedergeben')
r('en-ueberarb', EN, 'fachlich', 'überarbeiten die eigenen Texte mit analogen und digitalen Medien und Werkzeugen', 'Schreiben: eigene Texte mit digitalen Werkzeugen überarbeiten')
r('en-schreiben', EN, 'fachlich', 'verfassen anwendungsorientierte Sachtexte wie Blogs, Leserbriefe, Lebenslauf, Bewerbungsschreiben', 'Schreiben: anwendungsorientierte Sachtexte')

# Deutsch
r('de-recherche', DE, 'digital', 'Durchführung von Online-Recherchen sowie Reflexion und Bewertung des Verfahrens und der Ergebnisse (1.1, 1.2, 5.2, 5.4, 6.1, 6.2)', 'Bildung in der digitalen Welt (D.2): Online-Recherche, Bewertung, Bereiche 1.1, 1.2, 6.1, 6.2', True)
r('de-analyse', DE, 'digital', 'Analyse und Bewertung digitaler Medien (6.1, 6.2)', 'Bildung in der digitalen Welt (D.2): Analyse und Bewertung digitaler Medien, Bereiche 6.1, 6.2', True)
r('de-referenz', DE, 'digital', 'Einführung in die Referenzierungspraxis unter Berücksichtigung digitaler Quellen (2.2)', 'Bildung in der digitalen Welt (D.3): Referenzierungspraxis, Bereich 2.2', True)
r('de-recht', DE, 'digital', 'Beachtung der rechtlichen (insbesondere der persönlichkeits- und lizenzrechtlichen) Vorgaben bei der Veröffentlichung eigener Produkte (3.3)', 'Bildung in der digitalen Welt (D.3): rechtliche Vorgaben, Bereich 3.3', True)
r('de-produktion', DE, 'digital', 'Nutzung von Online-Tools zur Produktion und ggf. Online-Veröffentlichung eigener Hörtexte, Filme oder anderer audiovisueller Präsentationsformen (2.5, 5.2, 6.1, 6.2)', 'Bildung in der digitalen Welt (D.2): Produktion eigener Hörtexte und Filme', True)
r('de-webseiten', DE, 'fachlich', 'beurteilen Webseiten nach ihrer Seriosität und bewerten digitale Rechercheergebnisse im Hinblick auf ihre thematische Relevanz und Verlässlichkeit', 'D.2 Sich im Medienangebot orientieren: Webseiten und Rechercheergebnisse beurteilen')
r('de-wirkung', DE, 'fachlich', 'unterscheiden Nutzungsformen digitaler Formate und Umgebungen und stellen Zusammenhänge zwischen Intentionen, Gestaltung und Wirkung her', 'D.2 Sich im Medienangebot orientieren: Intentionen, Gestaltung und Wirkung')
r('de-zitat', DE, 'fachlich', 'wenden Zitiertechniken sicher an', 'Schreiben: Zitiertechniken anwenden')
r('de-argum', DE, 'gegenstand', 'argumentative Sachtexte aus einem aktuellen gesellschaftlichen Diskurs', 'Pragmatische Texte (Jg. 9/10): argumentative Sachtexte')
r('de-digitexte', DE, 'gegenstand', 'digitale Texte, z. B. Online-Zeitung, Online-Lexikon, Videos', 'Pragmatische Texte (Jg. 9/10): digitale Texte, Online-Zeitung')

# Religion
r('re-kritisch', RE, 'digital', 'Der kritische Umgang mit digitalen Medieninhalten, insbesondere solchen mit Religionsbezug, wird immer wieder eingeübt und eingefordert', 'Digitale Bildung im Religionsunterricht: kritischer Umgang mit digitalen Medieninhalten', True)
r('re-kb6', RE, 'digital', 'Der besondere Fokus des Fachs im Bereich digitaler Bildung liegt im Analysieren und Reflektieren der Digitalität', 'Digitale Bildung im Religionsunterricht: Fokus Analysieren und Reflektieren (KMK-Bereich 6)', True)
r('re-kb123', RE, 'digital', 'Kommunizieren und Kooperieren, Produzieren und Präsentieren auch auf digitalem Weg', 'Digitale Bildung im Religionsunterricht: Kommunizieren, Produzieren und Präsentieren digital', True)
r('re-quellen', RE, 'fachlich', 'Heilige Bücher/Texte und ihre Übersetzungen, mündliche Überlieferungen, Lieder, Bilder, Symbole und Riten sowie deren kultureller Kontext', 'Quellenorientierung: Heilige Texte, Übersetzungen, Lieder, Bilder, Symbole')
r('re-stereo', RE, 'fachlich', 'Klischees und Stereotype gekennzeichnet ist', 'Leitgedanken: Aufmerksamkeit gegenüber Klischees und Stereotypen')
r('re-original', RE, 'fachlich', 'originaler Materialien ermöglichen ein authentisches Kennenlernen und wirken Vorurteilen und distanzierter Beliebigkeit entgegen', 'Authentizitätsorientierung: Einsatz originaler Materialien gegen Vorurteile')
r('re-vielfalt', RE, 'fachlich', 'lernen im Religionsunterricht die Vielfalt der Religionen, Kulturen, Lebensauffassungen und Lebensstile in unserer Gesellschaft kennen', 'Dialogorientierung: Vielfalt der Religionen und Lebensauffassungen')
r('re-dialog', RE, 'fachlich', 'vermittelt die notwendigen Dialog-, Urteils- und Orientierungskompetenzen', 'Dialog-, Urteils- und Orientierungskompetenz')
r('re-wuerde', RE, 'fachlich', 'Quellen insbesondere auch hinsichtlich ihres Bezugs zur Entdeckung, Förderung und Stärkung von Menschenwürde und Menschenrechten', 'Quellenorientierung: Menschenwürde und Menschenrechte')
r('re-eigener', RE, 'fachlich', 'analysieren ihren eigenen Umgang mit digitalen Angeboten und reflektieren ihn im Hinblick auf ein selbstbestimmtes und sinnerfülltes Leben', 'Digitale Bildung: eigenen Umgang mit digitalen Angeboten reflektieren')
r('re-urteil', RE, 'fachlich', 'nehmen die Auswirkungen der Digitalisierung auf die Gesellschaft und auf weltweite Zusammenhänge wahr und beurteilen sie mit Blick auf eine menschenwürdige, gerechte und friedliche Entwicklung', 'Digitale Bildung: Auswirkungen der Digitalisierung beurteilen')

# Musik
r('mu-k1k6', MU, 'digital', 'Im Rahmen von Recherche-Aufgaben kann ein mündiger und versierter Umgang mit Informationen aus dem Netz erlernt, gefördert und reflektiert werden', 'Bildung in der digitalen Welt: Bezug zu K1 Suchen und Filtern und K6 Analysieren und Reflektieren', True)
r('mu-k3', MU, 'digital', 'Digitale Medien können für Aufzeichnungen genutzt werden und ein eigenständiges musikalisches Produktionsmittel darstellen', 'Bildung in der digitalen Welt: Bezug zu K3 Produzieren und Präsentieren, K4, K5', True)
r('mu-wirkung', MU, 'fachlich', 'beschreiben begründet die Wirkung eines Musikstücks und reflektieren dabei auch seinen Entstehungszusammenhang', 'Rezeption/Reflexion: Wirkung eines Musikstücks begründet beschreiben')
r('mu-hoer', MU, 'fachlich', 'reflektieren ihre Hörgewohnheiten, erkennen Zusammenhänge zwischen Hörpräferenzen und Szenegebundenheit von Musik im Jugendalter', 'Rezeption/Reflexion: Hörgewohnheiten und Hörpräferenzen')
r('mu-text', MU, 'fachlich', 'setzen sich mit Texten vokaler Musik auseinander und klären in der Analyse auch in angemessener Form die Beziehung zwischen Musik und Text', 'Analyse: Beziehung zwischen Musik und Text')
r('mu-film', MU, 'gegenstand', 'Funktionen und Techniken von Filmmusik', 'Modul 6 Musik auf Bühne und Bildschirm: Funktionen und Techniken von Filmmusik')
r('mu-social', MU, 'gegenstand', 'Musik in Social Media: Wirkungsweisen, Trends und Interessen', 'Modul 6 Musik auf Bühne und Bildschirm: Musik in Social Media')

# PGW / AuB
r('pgw-herkunft', PG, 'digital', 'anhand valider Kriterien die Herkunft und die Glaubwürdigkeit digitaler Veröffentlichungen zu prüfen, zu reflektieren und zu bewerten', 'Leitperspektive D im PGW-Plan: Herkunft und Glaubwürdigkeit digitaler Veröffentlichungen prüfen', True)
r('pgw-urteil', PG, 'fachlich', 'Informationen und ihre Herkunft müssen kritisch auf ihre Eignung geprüft werden, bevor eine eigene Position entwickelt werden kann', 'Urteilskompetenz: Herkunft und Eignung von Informationen prüfen')
r('pgw-h8', PG, 'digital', 'digitale und analoge Medien, die der Teilhabe an politischen, wirtschaftlichen und gesellschaftlichen Prozessen dienen, wahrnehmen und deren Möglichkeiten und Grenzen erproben', 'Handlungskompetenz H8: Medien der Teilhabe', True)
r('pgw-gremien', PG, 'gegenstand', 'schulische Gremien sowie ihre Zuständigkeiten und Arbeitsweisen', 'Themenfeld Mitwirkung in der Schule: Gremien, Mitwirkungsrechte')
r('pgw-verbraucher', PG, 'gegenstand', 'Verbraucherschutz und -macht', 'Themenfeld Verbraucherschutz')
r('aub-bewerb', AU, 'fachlich', 'wenden erworbenes Wissen an, um Bewerbungsunterlagen vorzubereiten', 'Berufswahlbezogene Kompetenz: Bewerbungsunterlagen vorbereiten')
r('aub-digital', AU, 'digital', 'Digitale Medien dienen der Kommunikation und der Verbreitung von Informationen. Sie verändern Arbeitsabläufe erheblich', 'Leitperspektive D im Plan Berufliche Orientierung: digitale Medien in der Arbeitswelt', True)

# Informatik
r('inf-d1', IN, 'digital', 'analysieren und interpretieren Informationen und Daten und bewerten sie kritisch', 'KMK-Kompetenz D1 im Informatikplan: Informationen und Daten kritisch bewerten', True)
r('inf-diagramm', IN, 'fachlich', 'interpretieren Diagramme, Grafiken sowie Ergebnisdaten', 'Darstellen: Diagramme, Grafiken und Ergebnisdaten interpretieren')
r('inf-algo', IN, 'fachlich', 'erkennen und formulieren algorithmische Strukturen in genutzten digitalen Tools', 'Algorithmische Strukturen in digitalen Tools erkennen und formulieren')
r('inf-netz', IN, 'gegenstand', 'Funktionsweisen von Rechnernetzen kennen und bauen dazu ein eigenes Netzwerk, beispielsweise mithilfe einer Simulationsumgebung, auf', 'Themenfeld Rechnernetze: Funktionsweise, Simulationsumgebung')

L = []
def l(subject, comps, why, conf='mittel', digital=(), fachlich=(), gegenstand=(), only=None, grades=None):
    L.append(dict(subject=subject, competencies=comps.split(), only=only, grades=grades, digital=list(digital), fachlich=list(fachlich), gegenstand=list(gegenstand), rationale=why, confidence=conf))

# Englisch
l('englisch', '1.2.1', 'Informationsprüfung an englischsprachigen Zeitungs- und Nachrichtentexten (Quelle, Ton, Belege; KI-Text gegen Zeitungsartikel) knüpft an die im Plan genannte Nutzung von Sachtexten als Informationsquelle samt Funktion und Wirkung an.', 'hoch', ['en-digital'], ['en-textmedien', 'en-zeitung'], ['en-markieren'])
l('englisch', '1.2.2', 'Der Abgleich einer Rede mit einem Zeitungsbericht (Zitate verorten) nutzt die im Plan genannte Arbeit an Zeitungsartikeln mit Standpunkten und Texterschließung zu Wirkung und Funktion.', 'mittel', ['en-digital'], ['en-zeitung', 'en-erschliessen'], only=['ohneki'])
l('englisch', '2.2.2', 'Die Kennzeichnung von KI-Korrekturen am eigenen englischen Text knüpft an das im Plan genannte Überarbeiten eigener Texte mit digitalen Werkzeugen an.', 'mittel', ['en-digital'], ['en-ueberarb'], only=['mitki'])
l('englisch', '2.4.4', 'Idioms durch klare Wörter ersetzen und Deutungen vergleichen verbindet interkulturelle Kompetenz und Sprachmittlung im Plan.', 'mittel', ['en-digital'], ['en-vielfalt', 'en-missverst'], only=['ohneki'])
l('englisch', '2.4.4', 'Die Prüfung einer KI-Übersetzung nach Ton und Idioms entspricht der im Plan genannten Sprachmittlung von Sachtexten und der interkulturellen Kompetenz.', 'mittel', ['en-digital'], ['en-mittlung', 'en-vielfalt'], only=['mitki'])
l('englisch', '5.3.2', 'Ein englisches Tutorial mit nummerierten Schritten ist ein anwendungsorientierter Sachtext, wie ihn der Plan beim Schreiben nennt. Passung zur Anleitung nur teilweise.', 'niedrig', ['en-digital'], ['en-schreiben'])
l('englisch', '6.1.1', 'Gestaltungsmittel eines englischen Werbeclips benennen knüpft an das im Plan genannte Hör-Sehverstehen mit Werbespots und Videoclips an.', 'mittel', ['en-digital'], ['en-werbung'], only=['ohneki'])
l('englisch', '6.1.1', 'Wortwahl und Tonfall eines KI-Werbetextes untersuchen entspricht der Texterschließung zu Wirkung und Funktion authentischer Texte im Plan.', 'mittel', ['en-digital'], ['en-erschliessen'], only=['mitki'])
l('englisch', '6.2.3', 'Appell und Belege einer englischen Petition trennen verlangt das im Plan genannte Erkennen von Standpunkten und Sichtweisen in Texten zu aktuellen Problemen.', 'mittel', ['en-digital'], ['en-zeitung'], only=['ohneki'])

# Deutsch
l('deutsch', '1.2.1', 'Berichte vergleichen und KI-Antworten an Quellen prüfen entspricht im Plan der Bewertung digitaler Rechercheergebnisse nach Relevanz und Verlässlichkeit. Der Plan führt hierzu den KMK-Bereich 1.2 ausdrücklich auf.', 'hoch', ['de-recherche'], ['de-webseiten', 'de-wirkung'], ['de-digitexte'], grades=['9/10'])
l('deutsch', '1.2.2', 'Zitate und KI-Angaben zur Lektüre am Originaltext prüfen setzt den im Plan geforderten sicheren Umgang mit Zitiertechniken und die bewertende Recherche voraus.', 'mittel', ['de-recherche'], ['de-zitat'])
l('deutsch', '2.2.2', 'Zitat und Paraphrase belegen sowie KI-Anteile kennzeichnen entspricht der im Plan genannten Referenzierungspraxis (KMK 2.2) und den Zitiertechniken.', 'hoch', ['de-referenz'], ['de-zitat'])
l('deutsch', '3.1.2', 'Hörspiel und Podcast gestalten knüpft an die im Plan genannte Produktion eigener Hörtexte mit Online-Tools an.', 'mittel', ['de-produktion'], [])
l('deutsch', '3.3.1', 'Zitate kennzeichnen und KI-Anteile vermerken entspricht der Beachtung rechtlicher Vorgaben (KMK 3.3) und den Zitiertechniken im Plan.', 'mittel', ['de-recht'], ['de-zitat'])
l('deutsch', '4.1.1', 'Appelle und Dringlichkeitsformeln in Betrugstexten analysieren verlangt das Herstellen von Zusammenhängen zwischen Intention, Gestaltung und Wirkung, wie im Plan genannt. Ein ausdrücklicher Bezug zu Betrug fehlt im Plan.', 'niedrig', [], ['de-wirkung'])
l('deutsch', '6.1.1', 'Schlagzeile, Bildwahl und Stilmittel vergleichen entspricht dem Plan-Auftrag, Gestaltung und Wirkung digitaler Formate zu analysieren.', 'hoch', ['de-analyse'], ['de-wirkung'], ['de-digitexte'], grades=['9/10'])
l('deutsch', '6.1.1', 'Schlagzeile und Bildwahl vergleichen entspricht dem Plan-Auftrag, Gestaltung und Wirkung digitaler Formate zu analysieren.', 'hoch', ['de-analyse'], ['de-wirkung'], grades=['7/8'])
l('deutsch', '6.2.3', 'Information, Meinung und Aufruf eines Beitrags trennen und einen KI-Leserbrief prüfen entspricht der Analyse von Intention, Gestaltung und Wirkung sowie argumentativen Sachtexten (Jg. 9/10).', 'mittel', ['de-analyse'], ['de-wirkung'], ['de-argum'], grades=['9/10'])
l('deutsch', '6.2.3', 'Information, Meinung und Aufruf eines Beitrags trennen entspricht der Analyse von Intention, Gestaltung und Wirkung digitaler Formate.', 'mittel', ['de-analyse'], ['de-wirkung'], grades=['7/8'])

# Religion
l('religion', '1.2.1', 'Darstellungen einer Religion und KI-Texte auf Absicht, fehlende Sichtweisen und Stereotype prüfen entspricht der im Plan geforderten kritischen Aufmerksamkeit gegenüber Klischees und dem kritischen Umgang mit digitalen Medieninhalten mit Religionsbezug.', 'hoch', ['re-kritisch'], ['re-stereo', 're-original'])
l('religion', '1.2.2', 'Deutung und Schriftstelle abgleichen nutzt die im Plan genannten Quellen (Heilige Texte, Übersetzungen) in ihrem Zusammenhang.', 'hoch', ['re-kritisch'], ['re-quellen'], grades=['9/10'])
l('religion', '2.2.2', 'Schriftstellen mit Ausgabe, Vers und Autor belegen entspricht der Quellenorientierung des Plans.', 'mittel', ['re-kb123'], ['re-quellen'], grades=['9/10'])
l('religion', '2.4.4', 'Symbole und Aussagen zu Religionen für verschiedene Adressaten verständlich und ohne Verallgemeinerung fassen entspricht dem Dialog- und Vielfaltsauftrag im Plan.', 'mittel', ['re-kb123'], ['re-vielfalt', 're-stereo'])
l('religion', '3.1.2', 'Einen Feiertag präsentieren und Pläne vergleichen gehört zum im Plan genannten Präsentieren auch auf digitalem Weg. Ein fachlicher Kompetenzbezug zum Feiertag wurde nicht gefunden.', 'niedrig', ['re-kb123'], [], grades=['5/6', '7/8'])
l('religion', '3.3.1', 'Urheberschaft bei alten Texten und neuen Übersetzungen unterscheiden knüpft an die im Plan genannten Heiligen Texte und ihre Übersetzungen an.', 'mittel', ['re-kb123'], ['re-quellen'], only=['ohneki'], grades=['7/8'])
l('religion', '4.1.1', 'Verantwortung gegenüber Betrugsopfern anhand der Würde erörtern knüpft an die im Plan genannte Menschenwürde und Urteilskompetenz an.', 'mittel', ['re-kb6'], ['re-dialog', 're-wuerde'], only=['ohneki'], grades=['9/10'])
l('religion', '5.3.2', 'Reflexion, wann KI-Hilfe Mitlernende ersetzt, entspricht der im Plan genannten Reflexion des eigenen Umgangs mit digitalen Angeboten.', 'mittel', ['re-kb6'], ['re-eigener'], only=['mitki'], grades=['9/10'])
l('religion', '5.5.2', 'Regeln in Anwendungen mit ethischen Regeln vergleichen und fragen, wer Regeln festlegt, entspricht dem Plan-Fokus auf Analyse und Reflexion der Digitalität und der Beurteilung ihrer Auswirkungen.', 'hoch', ['re-kb6'], ['re-urteil', 're-dialog'], grades=['7/8'])
l('religion', '6.1.1', 'Bildsprache eines Kurzvideos zu einem Glaubensthema analysieren knüpft an die im Plan genannten Quellenformen (Lieder, Bilder, Symbole) und den kritischen Umgang mit Medieninhalten mit Religionsbezug an.', 'mittel', ['re-kritisch'], ['re-quellen'], only=['ohneki'], grades=['9/10'])
l('religion', '6.2.3', 'Respektvollen Streit zu einer Wertfrage üben entspricht der im Plan genannten Dialog- und Urteilskompetenz.', 'mittel', ['re-kb6'], ['re-dialog'], only=['ohneki'], grades=['9/10'])

# Musik
l('musik', '1.2.1', 'Angaben zu einem Hit an Quellenkriterien prüfen entspricht dem im Plan genannten Recherche-Auftrag mit mündigem Umgang mit Informationen aus dem Netz.', 'mittel', ['mu-k1k6'], [], only=['ohneki'], grades=['9/10'])
l('musik', '3.1.2', 'Einen Audiobeitrag über ein Musikstück planen knüpft an die im Plan genannte digitale Aufzeichnung und das musikalische Produktionsmittel an.', 'mittel', ['mu-k3'], [], only=['ohneki'], grades=['9/10'])
l('musik', '5.3.2', 'Eine Anleitung zu Aufnahmetechnik erstellen und am Gerät prüfen knüpft an die im Plan genannte digitale Aufzeichnung an.', 'mittel', ['mu-k3'], [], grades=['7/8', '9/10'])
l('musik', '5.5.2', 'Musikempfehlungen bei geänderten Eingaben untersuchen knüpft an die im Plan genannte Reflexion von Hörgewohnheiten und den Bezug zu K6 an.', 'mittel', ['mu-k1k6'], ['mu-hoer'], only=['mitki'], grades=['9/10'])
l('musik', '6.1.1', 'Filmmusik und KI-Musik zur selben Szene vergleichen entspricht der im Plan geforderten begründeten Beschreibung der Wirkung von Musik und dem Modul Musik und bewegte Bilder.', 'hoch', ['mu-k1k6'], ['mu-wirkung'], ['mu-film'])
l('musik', '6.2.3', 'Ein Protestlied nach Text, Klang und Aufruf analysieren entspricht der im Plan genannten Analyse der Beziehung von Musik und Text und der Wirkung.', 'mittel', ['mu-k1k6'], ['mu-text', 'mu-wirkung'], ['mu-social'], only=['ohneki'], grades=['9/10'])

# PGW / AuB
l('pgw-aub', '1.2.1', 'PGW: Umfrage und KI-Zusammenfassung auf Herkunft und Eignung prüfen entspricht dem Plan (Herkunft und Glaubwürdigkeit digitaler Veröffentlichungen). AuB-Anteil (Stellenanzeige, Berufsauskunft): im Plan Berufliche Orientierung keine passende Fundstelle gefunden.', 'mittel', ['pgw-herkunft'], ['pgw-urteil'])
l('pgw-aub', '1.2.2', 'PGW: Behauptung am Gesetzestext prüfen entspricht der Prüfung von Informationen und ihrer Herkunft im Plan. AuB-Anteil ohne Fundstelle.', 'niedrig', ['pgw-herkunft'], ['pgw-urteil'], only=['ohneki'])
l('pgw-aub', '2.2.2', 'PGW: KI-Anteile im Referat kennzeichnen und prüfen entspricht der Prüfung digitaler Veröffentlichungen. AuB: Bewerbungsunterlagen vorbereiten im Plan Berufliche Orientierung (Stadtteilschule).', 'niedrig', ['pgw-herkunft', 'aub-digital'], ['aub-bewerb'], only=['mitki'])
l('pgw-aub', '4.1.1', 'PGW: Betrugsmaschen nach Folgen und Meldewegen ordnen gehört in das Themenfeld Verbraucherschutz. AuB-Anteil ohne Fundstelle.', 'mittel', [], [], ['pgw-verbraucher'], only=['ohneki'])
l('pgw-aub', '5.3.2', 'PGW: Anleitung für einen Verbrauchervorgang (z. B. Kündigung) gehört in das Themenfeld Verbraucherschutz. AuB-Anteil ohne Fundstelle.', 'niedrig', [], [], ['pgw-verbraucher'], only=['ohneki'], grades=['7/8'])
l('pgw-aub', '6.2.3', 'PGW: Beteiligungswege (Petition, Schülervertretung) vergleichen entspricht dem Themenfeld Mitwirkung in der Schule und H8 Medien der Teilhabe. AuB-Anteil (Mitbestimmung im Betrieb) ohne Fundstelle.', 'mittel', ['pgw-h8'], [], ['pgw-gremien'], only=['ohneki'], grades=['7/8'])

# Informatik
l('informatik', '1.2.1', 'Webseite bewerten entspricht der KMK-Kompetenz D1 im Plan (Informationsquellen analysieren und kritisch bewerten).', 'hoch', ['inf-d1'], [], only=['ohneki'])
l('informatik', '5.5.2', 'Sortierregeln und Empfehlungsregeln beschreiben entspricht dem Erkennen und Formulieren algorithmischer Strukturen in digitalen Tools im Plan.', 'hoch', [], ['inf-algo'])
l('informatik', '6.1.1', 'Diagramme mit gekappter und voller Achse vergleichen entspricht dem Interpretieren von Diagrammen und Ergebnisdaten im Plan.', 'hoch', [], ['inf-diagramm'], only=['ohneki'], grades=['9/10'])
l('informatik', '6.2.3', 'Die Weitergabe einer Aussage im Netzwerkmodell simulieren knüpft an das Themenfeld Rechnernetze mit Simulationsumgebung im Plan an.', 'mittel', [], [], ['inf-netz'], only=['ohneki'], grades=['9/10'])

docs = {AU: dict(id=AU, title='Bildungsplan Stadtteilschule, Berufliche Orientierung (Leben, Arbeit und Beruf), Jahrgangsstufen 5 bis 11', publisher='Freie und Hansestadt Hamburg, Behörde für Schule und Berufsbildung', stand='Hamburg 2024', scope='Hamburg, Stadtteilschule, Jahrgangsstufen 5 bis 11 (nicht Gymnasium). Löst den älteren Lernbereich Arbeit und Beruf (Hamburg 2011) ab; dieser enthält keine digitalen Kompetenzen und wird nicht verwendet.', url='https://www.hamburg.de/resource/blob/798360/6aff268bf4e31e9a9761304cbf3bca4c/berufliche-orientierung-leben-arbeit-beruf-data.pdf', txt='aub-berufl-orientierung')}
json.dump(dict(schemaVersion=1, refs=R, links=L, documents=docs), open('scripts/quality/authoring/semantic-links.src.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(R), 'Referenzen', len(L), 'Zuordnungsregeln')
