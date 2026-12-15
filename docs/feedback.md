# Feedback

Dialog an Inhalten → Sammelkorb (`#/feedback`) → Export. Speicher: `localStorage` Schlüssel `lenda.feedback`, getrennt von persönlichen Notizen.
Felder siehe `FeedbackEntry` (`src/types`). Provider: `FileExportProvider` (JSON), CSV-Export (Formelinjektion entschärft, Semikolon, UTF-8-BOM), `mailProvider` (mailto, Empfänger vom Nutzer in den Einstellungen; keine Voreinstellung). `HttpFeedbackProvider` (zentrale Sammelstelle) ist implementiert, aber **nur aktiv, wenn beim Build `VITE_FEEDBACK_ENDPOINT` gesetzt ist** (siehe unten). `GitHubIssueProvider` und `InstitutionalFormProvider` sind nicht eingerichtet.
Status: lokal gespeichert · exportiert · an E-Mail-Programm übergeben · (zentral übermittelt, bestätigt) · fehlgeschlagen. „Übermittelt“ wird nie ohne technische Bestätigung gesetzt.
Auswertung: JSON/CSV enthalten competencyId, elementId, subject, gradeBand, aiMode, category für Gruppierung nach Fach, Kompetenz, Kategorie.

## Zentrale Sammelstelle (optional, HttpFeedbackProvider)

Die App ist eine statische Seite ohne Server. Für eine zentrale Sammlung braucht es einen **Endpunkt**, den die Projektleitung selbst einrichtet. Im Repository stehen weder Endpunkt noch Empfänger noch Token.

**Verhalten der App**
- Aktiv nur, wenn beim Build `VITE_FEEDBACK_ENDPOINT` eine `https://`-URL enthält (lokal für Tests auch `http://localhost`). Sonst gibt es den Button „Zentral übermitteln“ nicht.
- Gesendet wird ausschließlich nach Klick im Sammelkorb und nach angehaktem Einwilligungstext. Nichts geschieht automatisch.
- Anfrage: `POST` mit `Content-Type: text/plain` (kein CORS-Preflight), `credentials: omit`, `referrerPolicy: no-referrer`, 15 s Zeitlimit. Der Inhalt ist das JSON `{ "kind": "lenda-feedback", "schemaVersion": 1, "sentAt": …, "entries": [ FeedbackEntry … ] }`. Es werden keine Nutzerkennungen, Cookies oder Tokens gesendet. Freitexte können personenbezogene Daten enthalten, wenn Nutzende sie eintippen. Darauf weist der Einwilligungstext hin.
- **Erfolg gilt nur bei HTTP 2xx und Antwort `{"ok":true}`.** Alles andere (Ablehnung, falscher Inhalt, Zeitüberschreitung, Netzfehler) setzt den Status auf „fehlgeschlagen“. Der Eintrag bleibt lokal und kann erneut gesendet werden. Bereits bestätigte Einträge werden nicht doppelt gesendet; der Endpunkt sollte `feedbackId` zur Dublettenerkennung nutzen.
- Der Endpunkt wird beim Build eingesetzt. Im Workflow aus der Repository-**Variable** `FEEDBACK_ENDPOINT` (Settings → Secrets and variables → Actions → Variables; kein Secret, die URL ist im Frontend ohnehin sichtbar). Lokal: `VITE_FEEDBACK_ENDPOINT=… npm run dev`.

**Auswertung** (egal woher die Daten stammen):
```
node scripts/feedback/aggregate.mjs <Datei-oder-Ordner> [...] [--out feedback-auswertung]
```
Liest JSON-Exporte des Sammelkorbs und `.jsonl`-Zeilen (ein Eintrag je Zeile), führt doppelte `feedbackId` zusammen und schreibt `auswertung.md` (Zählungen nach Kategorie, Fach, Kompetenz, Modus, Elementtyp, Jahrgang, Kompetenz × Kategorie) und `auswertung.csv`. Die Ordner `feedback-data/` und `feedback-auswertung/` sind per `.gitignore` ausgeschlossen: gesammelte Rückmeldungen gehören nicht ins Repository.

### Option 1: Google Apps Script mit Google Sheet (kostenfrei, schnell)
- **Vorteile:** In etwa 10 Minuten eingerichtet, die Daten landen als Zeilen in einer Tabelle im eigenen Google-Konto, kein eigener Server.
- **Nachteile / Datenschutz:** Verarbeitung bei Google (Drittanbieter, ggf. Drittlandübermittlung). Vor Nutzung mit Datenschutzbeauftragten bzw. Dienststelle klären, ob ein privates oder dienstliches Konto zulässig ist. Die URL ist öffentlich, daher ist Spam grundsätzlich möglich; der Beispielcode begrenzt Menge und Länge, ersetzt aber keinen Schutz. Quoten von Apps Script gelten.
- **Einrichtung:** (1) Neue Google-Tabelle anlegen, Erweiterungen → Apps Script. (2) Code unten einfügen. (3) Bereitstellen → Neue Bereitstellung → Web-App, „Ausführen als: Ich“, „Zugriff: Jeder“. (4) Die `/exec`-URL als Repository-Variable `FEEDBACK_ENDPOINT` eintragen. (5) Neu bauen/veröffentlichen lassen. (6) Test mit einer eigenen Test-Rückmeldung; in der Tabelle erscheint eine Zeile, die App zeigt „zentral übermittelt (bestätigt)“.
```js
const MAX_ENTRIES = 50, MAX_LEN = 5000;
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.kind !== 'lenda-feedback' || !Array.isArray(data.entries) || data.entries.length > MAX_ENTRIES) return out({ ok: false });
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(['empfangen', 'feedbackId', 'competencyId', 'competencyTitle', 'subject', 'gradeBand', 'aiMode', 'elementType', 'category', 'feedback', 'suggestion', 'source', 'deepLink', 'applicationVersion', 'contentRevision', 'timestamp']);
    const known = new Set(sh.getRange(2, 2, Math.max(sh.getLastRow() - 1, 1), 1).getValues().flat());
    const cut = (v) => String(v == null ? '' : v).slice(0, MAX_LEN).replace(/^([=+\-@])/, "'$1");
    data.entries.forEach((x) => {
      if (!x.feedbackId || known.has(x.feedbackId)) return;
      sh.appendRow([new Date(), x.feedbackId, x.competencyId, x.competencyTitle, x.subject, x.gradeBand, x.aiMode, x.elementType, x.category, x.feedback, x.suggestion, x.source, x.deepLink, x.applicationVersion, x.contentRevision, x.timestamp].map(cut));
    });
    return out({ ok: true, received: data.entries.length });
  } catch (err) { return out({ ok: false }); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
```
Die Tabelle lässt sich als CSV herunterladen. Für die Auswertung mit `aggregate.mjs` den Sammelkorb-Export nutzen oder die Tabelle als JSON-Zeilen exportieren.

### Option 2: Institutioneller Endpunkt (datenschutzrechtlich meist am einfachsten)
- **Vorteile:** Daten bleiben in der Dienststelle; Datenschutz und Zuständigkeit sind klar.
- **Nachteile:** Braucht IT der Institution. Der Endpunkt muss `POST text/plain` annehmen, CORS für die Seiten-Domain erlauben und `{"ok":true}` antworten. Gewöhnliche Formulardienste (z. B. Microsoft oder Google Forms) erfüllen das nicht direkt; hier bleibt der Export (JSON/CSV) mit manuellem Hochladen.
- **Einrichtung:** Bei der IT anfragen, ob ein solcher Endpunkt oder ein Postfach bzw. Ablageort bereitgestellt werden kann. Es gibt hier bewusst keine voreingestellte Adresse.

### Option 3: Manuell über ein privates GitHub-Repository (ohne Endpunkt)
- **Vorteile:** Keine Drittanbieter über GitHub hinaus, keine neue Infrastruktur.
- **Nachteile:** Nicht automatisch. Ein GitHub-Token dürfte im Frontend nicht stehen, daher gibt es keine direkte Übertragung aus der App in Issues. Öffentliche Issues mit Nutzerfeedback nur mit Zustimmung der Nutzenden.
- **Ablauf:** Nutzende exportieren JSON und senden es (z. B. per E-Mail); die Projektleitung legt die Dateien in `feedback-data/` ab (lokal, nicht eingecheckt) und wertet mit `aggregate.mjs` aus.

## Versionsbezug (v0.6, Entwurf)
Jede Rückmeldung speichert zusätzlich `contentVersion` (Stand der Inhaltsreihe plus 8-stellige Prüfsumme der Quelldaten des konkreten Elements, siehe `src/services/contentVersion.ts`) und `processingStatus` (Standard „neu“, wird nur redaktionell geändert). Im Sammelkorb zeigt jede Rückmeldung, ob sie sich auf die aktuelle Inhaltsversion bezieht oder auf eine frühere, weil der Inhalt seitdem überarbeitet wurde. Ältere Rückmeldungen ohne Version werden als „nicht erfasst“ gekennzeichnet. Neue Kategorien: Curriculare Zuordnung, Digitale Kompetenzzuordnung, Prüfungsdidaktik, Praxistauglichkeit, Technischer Fehler, Verbesserungsvorschlag. Es gibt weiter keine automatische Übertragung und keine neue Datenübertragung.
