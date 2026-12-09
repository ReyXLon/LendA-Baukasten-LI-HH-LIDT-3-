# Internes Prüfprotokoll LendA-Baukasten v_0.3

Erzeugt aus `master/data/*.json` (`py -3 master/protokoll.py`). Nur zur Abnahme; nicht Teil der Hefte.

## Maschinelle Prüfung
- `master/check.py` (Inhaltsdaten): IDs geprueft: 65 | ohne Befund: 65 | mit Befund: 0 | fehlende Dateien: - | unbekannte Dateien: - | Dubletten nr: -
- `master/check_html.py` (erzeugte Hefte): siehe Pull-Request-Beschreibung; prüft ID-Menge (65), drei Seitentypen je ID, Versionsangabe, fünf neue Karten und „PGW / AuB“ auf beiden Fachbeispielseiten, alte Standardüberschriften, pauschale Bewertungsvorgaben, externe Assets.

## Offene fachliche Bezüge (nach Themen)

- **Fach-/Jahrgangszuordnung:** 65 Hinweise
- **Bildungsplanbezug:** 61 Hinweise
- **Zeitrichtwerte:** 55 Hinweise
- **Sonstiges:** 38 Hinweise
- **Rechtsstand:** 17 Hinweise
- **Funktionsumfang Werkzeug/Plattform:** 15 Hinweise
- **Verortung Seminar:** 4 Hinweise

## Grundsätzlich nicht belegt (gilt für alle IDs)
- **Bildungsplanbezug:** Es werden keine Bildungsplanseiten oder Fachkompetenzformulierungen auf den Karten ausgewiesen. Fach- und Jahrgangsanschlüsse sind **didaktische Vorschläge des Referats**.
- **Seminar:** Verortung im Hamburger Bildungsplan (Studienstufe) ist nicht belegt; die Karten nutzen nur die Bänder S1–S4.
- **Werkzeugfunktionen:** Funktionsumfänge schulischer Systeme (Versionsverlauf, Rechte, Menüwege) sind nicht belegt; Werkzeug-Mehrwert-Kästen nennen sie nur als Beispiel.
- **Belegte Vorgaben:** Bildungsplan Teil C (S. 8–9), Hamburger KI-Leitlinie (Kap. 4.2, 4.3), Art. 50 KI-VO, KMK-Beschluss 16.10.2026 (siehe `master/_arbeit/fakten_belegt.md`, lokal).

## Offene Punkte je ID

### 1.1.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Verfügbarkeit und Funktionen des schulischen KI-Chats je Schule prüfen; Zeitangaben sind Richtwerte.
### 1.1.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Operator-Syntax (z. B. Minus, UND/ODER) variiert je Suchdienst; vor Einsatz prüfen.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 1.1.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Verfügbarkeit von Fachdatenbanken und Archivzugängen hängt von Schule und Bibliothek ab; Umgebungen vorab testen.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 1.1.4
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 1.2.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 1.2.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S3) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 1.3.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- tool_mehrwert: Menübezeichnungen und Freigabe-Funktionen der Schulplattform je Ausstattung prüfen.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 1.3.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 1.3.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Ob die Lernplattform einen Dateiverlauf oder Versionsfunktionen bietet, ist je Ausstattung offen.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.1.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.1.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S3) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.2.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Freigabeoptionen der schulischen Systeme (Rechtestufen) sind nicht belegt; vor Einsatz am eigenen System klären.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.2.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Ob und wie KI-Ausgaben als Quelle zitiert werden, ist nicht belegt; Zitierform vor Einsatz klären.
- Konkretes Format der Kennzeichnung (Vorlage, Ort im Dokument) legt die Schule fest; Leitlinie nennt nur Inhalte.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.3.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Funktionen von Protokoll, Versionsverlauf und Kommentar im schulischen System sind nicht belegt; vor Einsatz klären.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.3.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Funktionen von Änderungsmodus und Versionsverlauf im schulischen System sind nicht belegt; vor Einsatz klären.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.4.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.4.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.4.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S3) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Karte PGW / AuB (S2) nennt Art. 50 KI-VO nur im Rahmen von F7; Details und Fristen nicht ergänzt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.4.4
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Emoji-Beispiel (Daumen hoch) beruht auf Allgemeinwissen, nicht auf Quelle.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.5.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Konkrete Übungsumgebungen für Behördenformulare nicht benannt; Verfügbarkeit offen.
- Art. 50 KI-VO nur nach F7 (Abs. 1) verkürzt wiedergegeben; Ausnahmen und Fristen nicht ergänzt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.5.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- KI-Ampel GELB: Erfahrungsbericht ist kein Üben mit KI als Tutor.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 2.5.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S3) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Konkrete Hamburger Beteiligungsportale nicht benannt; nicht sicher belegbar.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 3.1.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Bildungsplan nicht belegt.
- Einsehbarkeit der Verläufe des Schul-KI-Chats für Lehrkräfte vor Einsatz bestätigen.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 3.1.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Bildungsplan nicht belegt.
- Audiowerkzeug in tool_mehrwert: Version und Schulinstallation vor Einsatz prüfen.
- Rechteklärung beim Teilen nur als Grundlage benannt, keine Rechtsberatung.
- Zeitangaben in der Vorbereitung sind Richtwerte.
### 3.1.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Bildungsplan nicht belegt.
- Funktionsumfang, Verfügbarkeit und Schullizenz des Assistenten-Dienstes in tool_mehrwert vor Einsatz prüfen.
- Ob der Hamburger Schul-KI-Chat eigene Assistenten erlaubt, ist nicht belegt; daher nicht genannt.
- Zeitangaben in der Vorbereitung sind Richtwerte.
### 3.2.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Bildungsplan nicht belegt.
- Lernplattform in tool_mehrwert: Funktionen für gemeinsame Dateien und Rechte unterscheiden sich je System; vor Einsatz prüfen.
- Rechteklärung beim Teilen nur als Grundlage benannt, keine Rechtsberatung.
- Zeitangaben in der Vorbereitung sind Richtwerte.
### 3.2.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Bildungsplan nicht belegt.
- Einsehbarkeit der Verläufe des Schul-KI-Chats in tool_mehrwert durch Lehrkräfte vor Einsatz bestätigen.
- Rechteklärung übernommener Teile nur als Grundlage benannt, keine Rechtsberatung.
- Zeitangaben in der Vorbereitung sind Richtwerte.
### 3.3.1
- Urheberschaft bei KI-Ergebnissen: Rechtslage offen; nicht als Fakt dargestellt.
- Rechtliche Grundlagen allgemein formuliert, nicht in fakten_belegt.md; keine Rechtsberatung, vor Veröffentlichung gegenprüfen.
- Gesetzliche Ausnahmen (Zitat, schulische Nutzung) nur genannt, nicht ausgeführt.
- Fach- und Bandzuordnung der Karten sind Vorschläge; Seminar (S1, S2) Verortung nicht belegt.
- Zeitangaben in der Vorbereitung sind Richtwerte.
### 3.3.2
- Creative-Commons-Bausteine (BY, NC, ND) allgemein bekannt, nicht in fakten_belegt.md; Versionsdetails nicht ausgeführt.
- Schutzfrist bei „gemeinfrei“ bewusst nicht beziffert; keine Paragrafennummern.
- Keine Rechtsberatung; Rechtsstand vor Veröffentlichung gegenprüfen.
- Fach- und Bandzuordnung der Karten sind Vorschläge; Seminar (S1, S2) Verortung nicht belegt.
- Zeitangaben in der Vorbereitung sind Richtwerte.
### 3.3.3
- Einwilligung Minderjähriger (Altersgrenzen, Sorgeberechtigte, Schulregeln): offen, nicht als Fakt ausgeführt; Schulrecht und Datenschutzbeauftragte klären.
- Rechtliche Grundlagen allgemein formuliert, nicht in fakten_belegt.md; keine Rechtsberatung.
- KEL-Ampel ROT bei KI-Block GELB bewusst: Echtpersonen-Daten gehören nicht in KI-Werkzeuge (F6 Datenschutz).
- Fach- und Bandzuordnung der Karten sind Vorschläge; Seminar (S1, S2) Verortung nicht belegt.
- Zeitangaben in der Vorbereitung sind Richtwerte.
### 3.3.4
- Risikoraster ist ein didaktisches Lernraster; Stufen und Zuordnung nach KI-Verordnung nicht in fakten_belegt.md, vor Veröffentlichung gegenprüfen.
- Art. 50 nur sinngemäß nach F7 (Abs. 1–5); Fristen, Anwendungsstand und weitere Artikel bewusst nicht ergänzt.
- Einstufung von Bildungsanwendungen nicht belegt und nicht behauptet.
- Fobi nennt „vier Risikostufen“ (unverändert übernommen); Belegstand gegenprüfen.
- Keine Rechtsberatung. Fach- und Bandzuordnung der Karten sind Vorschläge; Seminar (S1, S2) nicht belegt.
### 4.1.1
- Kein konkreter Meldeweg der Schule bekannt; allgemein formuliert („vorgesehene Stelle“).
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
### 4.1.2
- Betroffenenrechte bei automatischen Entscheidungen nur allgemein; rechtliche Details nicht belegt.
- Menüführung der Übungsumgebung variiert; Einrichtung der Zwei-Faktor-Anmeldung vorab testen.
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
### 4.2.1
- Speicherung von Eingaben variiert je Dienst; Datenschutzhinweis des genutzten Dienstes im Unterricht lesen.
- Einsehbarkeit des Chat-Verlaufs für die Lehrkraft nicht belegt; aus tool_mehrwert entfernt.
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
### 4.2.2
- Menüführung des Betriebssystems variiert je Gerät und Version; vor Einsatz am Schulgerät prüfen.
- Speicherung und Weiterverwendung von Eingaben variiert je Dienst; Hinweise des Dienstes lesen.
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
### 4.2.3
- Ampel von GRÜN auf GELB gesetzt: KI ist nur Tutor in der Übung, nicht Teil der bewerteten Aufgabe (Abgleich mit ki_regel.live).
- Menüwege der Betriebssysteme ändern sich; Schulgeräte-Richtlinie (Updates durch Administration) vorab klären.
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
### 4.2.4
- Rechtsstand zu Widerruf und Jugendschutz nicht geprüft und nicht dargestellt; aktuelle Verbraucherinformation heranziehen.
- Schutzoptionen (Kaufsperre, Zeitlimit) variieren je Dienst; im Unterricht an fiktivem Dienst zeigen.
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
### 4.3.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Konkrete Beratungsangebote der Schule nicht bekannt; nur allgemein verwiesen.
- Biologie-Karten (Schlaf, Belohnungsreize): Aussagen vor Einsatz am Lehrbuch belegen.
### 4.3.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Gesundheitsaussagen ohne Zahlen geführt (20-20-20-Regel entfernt, unbelegt); Richtwerte vor Einsatz aus fachlicher Quelle ergänzen.
- Biologie-/Chemie-/PGW-Karten (Augenbelastung, Reiniger, Bildschirmarbeitsplatz): Aussagen vor Einsatz belegen.
### 4.3.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Rechte auf Barrierefreiheit nur allgemein genannt; PGW klärt die Rechtsgrundlagen.
### 4.3.4
- tool_mehrwert ist als Lehrkraft-Demonstration gekennzeichnet; Konsistenzskript meldet bei KEL ROT trotzdem (keine Textprüfung).
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Konkrete Beratungsangebote der Schule nicht bekannt; nur allgemein verwiesen.
- „Simulierte Empathie“ gestrichen: fachdidaktisch nicht belegt. Bei Quelle als Begriffsangebot ergänzen.
- Einsatz des schulischen KI-Chats im Unterricht vorab mit der Schule klären (Freigabe, Datenschutz).
### 4.4.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S3) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Keine Zahlen zu Energie- oder Rohstoffbedarf genannt; belegte Quellen vor Einsatz im Unterricht ergänzen.
- Rechte auf Reparatur nur allgemein genannt; PGW klärt die Rechtslage.
### 5.1.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.1.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.1.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.2.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.2.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.2.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.2.4
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S3) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.3.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Mathematik 7/8 „Lerncoach“-Aufgabenkarten ist Vorschlag, kein belegtes Format.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.3.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S3) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.3.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Funktionsumfang und Datenschutzstatus des genannten Hamburger Systems nicht geprüft; Eintrag aus Altfassung.
- Prüfung der Nutzung nur in hybrider Variante; Papier erfasst nur Reflexion.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.4.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Mathematik 7/8 „Tutor“-Erklärkarten ist Vorschlag, kein belegtes Format.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.4.2
- tool_mehrwert ist als Lehrkraft-Demonstration gekennzeichnet; Konsistenzskript meldet bei KEL ROT trotzdem (keine Textprüfung).
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S3) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- LMS-Funktionen (Kalender, Aufgaben, Abgabe) je Schule und Ausstattung unterschiedlich; nicht geprüft.
- Mathematik 7/8 „Sortier-Roboter“ ist Vorschlag, kein belegtes Format.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.5.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Karten mit Trainings- und Testdaten (Informatik 9/10, Physik S1) auf Machbarkeit im Unterricht prüfen.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.5.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Funktionen konkreter Anwendungen (Zeiterfassung, Warnanzeige, Bestimmungs-App) nur als Beispieltypen genannt, nicht geprüft.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 5.5.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungsplänen geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Kunst-/Musik-Karten mit Ablaufplanung fachlich auf Machbarkeit prüfen.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 6.1.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 6.1.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
- Browser-Funktion „privates Fenster“ nicht belegt als Personalisierungsfreiheit; Protokoll nur als Beobachtung werten.
### 6.1.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
### 6.2.1
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S3) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
- Menüwege des Berechtigungsmenüs je Betriebssystem nicht belegt; Lehrkraft prüft am Schulgerät.
### 6.2.2
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
- Aktuelle Zahlen zu Berufswandel müssen Lehrkräfte selbst belegen; keine Zahlen im Master.
### 6.2.3
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
- Beutelsbacher Konsens als didaktischer Rahmen (nicht in fakten_belegt.md); Beteiligungswege der Schule vor Ort prüfen.
### 6.2.4
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
- Meldewege (Schule, Plattform) sind je Schule zu klären; nicht in fakten_belegt.md.
- Eigenschaften des Werkzeugs im Feld tool_mehrwert sind nicht belegt; Eintrag aus Altfassung übernommen.
### 6.2.5
- Fach- und Bandzuordnung der Karten sind Vorschläge, nicht gegen Bildungspläne geprüft.
- Seminar (S1, S2) als Verortung ist Vorschlag; Verortung im Bildungsplan nicht belegt.
- Zeitangaben (45 Min) in der Vorbereitung sind Richtwerte.
- Checkliste für Barrierefreiheit fehlt im Master; Lehrkraft stellt eine geeignete bereit.
