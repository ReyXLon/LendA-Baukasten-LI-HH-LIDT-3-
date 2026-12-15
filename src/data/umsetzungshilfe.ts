/**
 * Umsetzungshilfe (Entwurf, reviewStatus: draft).
 * Redaktionelle Bedienungs- und Umsetzungshilfe, NICHT Teil der v0.4-Hefte. Allgemeine methodische Hinweise je Format,
 * ohne Bildungsplanbezüge, Fristen, Jahrgangs- oder AFB-Zuordnungen und ohne Rechtsaussagen. Nicht fachlich freigegeben.
 * Sie verweisen auf die Felder der Originaltexte (Material, Zugriff, Abfolge, Medium, Nachweis), statt sie zu wiederholen.
 */
export type FormatKey = 'ka-papier' | 'ka-hybrid' | 'kel-hybrid';
export interface FormatHelp { lead: string; vorbereiten: string[]; durchfuehren: string[]; bewerten: string[] }

export const REVIEW_NOTE = 'Redaktionelle Umsetzungshilfe, Entwurf. Nicht Teil der v0.4-Hefte, nicht fachlich freigegeben.';

export const FORMAT_HELP: Record<FormatKey, FormatHelp> = {
  'ka-papier': {
    lead: 'Die Klassenarbeit wird vollständig auf Papier geschrieben. Geeignet, wenn das Ergebnis geprüft werden soll und keine Geräte nötig sein sollen.',
    vorbereiten: [
      'Wähle aus den Prüfungsbausteinen (AFB I–III) die Aufträge, die zu eurer Reihe passen. Nimm Aufträge nur auf, die ihr im Unterricht geübt habt.',
      'Stelle das Material nach „Material“ zusammen und lege den Antwortbogen nach „Medium“ an: Für jedes geforderte Nachweiselement gibt es ein eigenes Feld.',
      'Lege die Bewertungskriterien aus „Nachweis“ vorab fest und zeige sie den Lernenden schon in der Vorbereitungsphase.',
    ],
    durchfuehren: [
      'Erkläre zu Beginn die Abfolge („Abfolge“) und kläre, was erlaubt ist.',
      'Plane die Bearbeitungszeit nach Umfang der gewählten Bausteine und mit etwas Reserve für die Dokumentation.',
    ],
    bewerten: [
      'Prüfe den Antwortbogen Merkmal für Merkmal anhand des Feldes „Nachweis“. Markiere erfüllte Merkmale einzeln, bevor du gewichtest.',
      'Beachte die Grenze des Formats: Was der Papierbogen nicht belegt, steht im Feld „Nachweis“. Gib Rückmeldungen nur zu dem, was belegt ist.',
    ],
  },
  'ka-hybrid': {
    lead: 'Die Klassenarbeit hat eine digitale Arbeitsphase. Geeignet, wenn auch das digitale Vorgehen sichtbar werden soll und für alle dieselben Bedingungen gelten.',
    vorbereiten: [
      'Stelle die Sammlung nach „Material“ zusammen und prüfe alle Dateien und Links vorab auf Funktion und Zugriff.',
      'Richte die Bereitstellung nach „Zugriff“ ein. Teste sie mit einem Konto, das dem der Lernenden entspricht.',
      'Lege die Dokumentationsvorlage nach „Medium“ an und den Abgabeordner dazu. Plane einen Ersatzweg (z. B. ausgedruckte Fassung) für den Fall technischer Störungen.',
    ],
    durchfuehren: [
      'Beginne mit einer kurzen Einweisung in Ablauf („Abfolge“), Abgabeweg und Vorlage; die Lernenden sollen Vorlage und Ordner schon aus den Übungsphasen kennen.',
      'Sorge dafür, dass alle Lernenden dasselbe Material in gleicher Qualität erhalten. Notiere technische Störungen.',
    ],
    bewerten: [
      'Prüfe die abgegebene Vorlage anhand von „Nachweis“. Das digitale Vorgehen ist in dieser Variante beobachtbar. Nutze das für die Rückmeldung.',
      'Trenne bei der Rückmeldung zwischen inhaltlichem Ergebnis und digitalem Vorgehen, damit Lernende erkennen, woran sie arbeiten sollen.',
    ],
  },
  'kel-hybrid': {
    lead: 'Die Klausurersatzleistung (KEL) läuft über mehrere Phasen. Geeignet, wenn Prozess und individuelle Eigenleistung mitbewertet werden sollen.',
    vorbereiten: [
      'Kläre vorab die Phasen und Abgabezeitpunkte nach „Abfolge“ mit den Lernenden und teile sie schriftlich aus.',
      'Stelle Aufgabe und Vorlage nach „Material“ und „Zugriff“ bereit, richte den Abgabeordner nach „Medium“ ein und lege fest, wie Zwischenstände gesichert werden.',
      'Lege vorab fest, welche Prozessdokumente summativ bewertet werden und welche Rückmeldung formativ bleibt (siehe Lernprodukte und KI-Regeln oben). Teile dies den Lernenden mit.',
    ],
    durchfuehren: [
      'Gib in der Zwischenphase Rückmeldung anhand der Kriterien und halte fest, was zurückgemeldet wurde. Lernende überarbeiten danach selbst.',
      'Sichere Zwischenstände vor der Überarbeitung, damit die Entwicklung nachvollziehbar bleibt.',
      'Führe das Gespräch oder die Revision zum individuellen Eigenleistungsnachweis nach den Angaben unter „Nachweis“ durch.',
    ],
    bewerten: [
      'Bewerte, was als summativ festgelegt ist, anhand der Kriterien. Formative Rückmeldungen bleiben unbenotet, wie in den Lernprodukten angegeben.',
      'Nutze die KI-Regeln des Heftes als Maßstab für die Zulässigkeit und dokumentiere Abweichungen im Einzelfall.',
    ],
  },
};

export const FORMAT_SHORT: Record<FormatKey, { tag: string; sub: string }> = {
  'ka-papier': { tag: 'KA', sub: 'Klassenarbeit · Papier' },
  'ka-hybrid': { tag: 'KA hybrid', sub: 'Klassenarbeit · digitale Arbeitsphase' },
  'kel-hybrid': { tag: 'KEL', sub: 'Klausurersatzleistung · hybrid' },
};

export interface PrepHelp { phase: string; tipp: string[] }
/** Allgemeine Hinweise zu den drei aufeinander aufbauenden Aktivitäten (Modellieren · selbstständig anwenden mit Rückmeldung · Transfer, so benannt in den Heften). */
export const PREP_HELP: Record<1 | 2 | 3, PrepHelp> = {
  1: { phase: 'Modellieren', tipp: ['Erarbeite das Material und das Kriterienraster vorab, damit du beim Vormachen ruhig laut denken kannst.', 'Lasse die Lernenden zuerst beobachten, dann nachmachen; sichere die Schritte sichtbar (Tafel, Folie).'] },
  2: { phase: 'Selbstständig anwenden mit Rückmeldung', tipp: ['Wähle einen neuen Fall, der dem Vorgemachten ähnelt, aber nicht gleicht.', 'Gib Rückmeldung am Kriterienraster und plane Zeit zum Überarbeiten ein. Die Überarbeitung ist der Lernschritt.'] },
  3: { phase: 'Transfer', tipp: ['Verändere Material oder Kontext gegenüber den ersten beiden Aktivitäten, damit Übertragung nötig wird.', 'Bestätige zum Schluss, welche Kriterien nun sicher sind. Das ist Ausgangspunkt für die Prüfungsplanung.'] },
};
