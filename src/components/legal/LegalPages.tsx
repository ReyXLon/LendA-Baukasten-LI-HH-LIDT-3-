import { LEGAL, REPO_URL, PROFILE_URL, legalMissing, showImpressum } from '../../config/legal';
import { HttpFeedbackProvider } from '../../services/feedback';

const STAND = '14.12.2026';

function Missing() {
  const m = legalMissing();
  if (!m.length) return null;
  return <div className="notice err" role="alert"><strong>Pflichtangaben fehlen noch:</strong> {m.join(', ')}. Diese Seite darf so nicht veröffentlicht werden.</div>;
}
const Val = ({ v }: { v: string }) => (v.trim() ? <>{v}</> : <mark>[Angabe fehlt]</mark>);

export function Impressum() {
  return (
    <article className="legal">
      <h1>Impressum</h1>
      <Missing />
      <h2>Angaben nach § 5 DDG</h2>
      <p><Val v={LEGAL.name} /><br /><Val v={LEGAL.street} /><br /><Val v={LEGAL.city} /></p>
      <h2>Kontakt</h2>
      <p>E-Mail: <Val v={LEGAL.email} /></p>
      <h2>Verantwortlich für den Inhalt (§ 18 Abs. 2 MStV)</h2>
      <p><Val v={LEGAL.name} />, Anschrift wie oben.</p>
      <h2>Art des Angebots</h2>
      <p>Der LendA-Baukasten ist ein <strong>community-getriebenes, nicht kommerzielles Entwicklungsprojekt</strong>. Er befindet sich im Entwicklungsstand v0.6.1. Die Inhalte sind Entwürfe und <strong>nicht fachlich freigegeben</strong>. Sie sind keine offizielle Verlautbarung der Kultusministerkonferenz (KMK) oder einer Behörde. Die Zuordnungen von Fächern, Jahrgängen und Themen sind didaktische Vorschläge.</p>
      <p>Der Quellcode und die Entwicklungshistorie sind öffentlich: <a href={REPO_URL}>{REPO_URL}</a>. Rückmeldungen sind über den <a href="#/feedback">Feedback-Sammelkorb</a> der Seite möglich.</p>
      <p className="legal-stand">Stand: {STAND}</p>
    </article>
  );
}

export function Datenschutz() {
  const central = HttpFeedbackProvider.available();
  return (
    <article className="legal">
      <h1>Datenschutzerklärung</h1>
      <h2>1. Betreiber und Kontakt</h2>
      {showImpressum()
        ? <p><Val v={LEGAL.name} />, <Val v={LEGAL.street} />, <Val v={LEGAL.city} />, E-Mail: <Val v={LEGAL.email} /></p>
        : <p>Betrieben als Entwicklungsprojekt vom GitHub-Nutzer „ReyXLon“. Kontakt über das GitHub-Profil: <a href={PROFILE_URL}>{PROFILE_URL}</a>.</p>}
      <h2>2. Hosting über GitHub Pages</h2>
      <p>Diese Seite wird über GitHub Pages ausgeliefert (GitHub, Inc., ein Unternehmen der Microsoft-Gruppe, USA). Beim Aufruf verarbeitet GitHub technisch notwendige Verbindungsdaten, insbesondere die IP-Adresse, Datum und Uhrzeit sowie die angeforderte Datei und Browserangaben, um die Seite auszuliefern und den Betrieb zu sichern. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren Bereitstellung). Auf diese Verarbeitung hat die verantwortliche Person keinen Einfluss. Näheres steht in der Datenschutzerklärung von GitHub.</p>
      <h2>3. Keine Cookies, kein Tracking</h2>
      <p>Die Seite setzt keine Cookies, verwendet keine Analyse- oder Werbedienste und lädt keine Schriften, Skripte oder Inhalte von fremden Servern nach. Alle Dateien kommen von der Domain dieser Seite.</p>
      <h2>4. Lokale Speicherung im Browser</h2>
      <p>Für die Funktionen der Seite speichert dein Browser Daten lokal auf deinem Gerät (localStorage): Filter, Merkliste, Notizen, Einstellungen sowie von dir erfasste Rückmeldungen. Diese Daten werden nicht automatisch an uns oder Dritte gesendet. Sie sind für die von dir genutzten Funktionen erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Du kannst sie unter „Einstellungen“ oder über die Browserdaten jederzeit löschen.</p>
      <h2>5. Feedback</h2>
      <p>Rückmeldungen werden nur auf deinen Klick erfasst und zunächst lokal im Sammelkorb gespeichert. Es erfolgt nichts automatisch. Bitte gib in Freitexten keine personenbezogenen Daten ein.</p>
      <ul>
        <li><strong>Export als Datei:</strong> Die Datei entsteht lokal auf deinem Gerät.</li>
        <li><strong>E-Mail:</strong> Die Seite öffnet dein E-Mail-Programm mit vorbereitetem Text. Gesendet wird erst, wenn du dort auf „Senden“ klickst; dann gelten die Regeln deines E-Mail-Anbieters.</li>
        {central
          ? <li><strong>Zentrale Sammelstelle:</strong> Nach ausdrücklicher Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) werden die ausgewählten Rückmeldungen an die Sammelstelle von <Val v={LEGAL.feedbackRecipient} /> gesendet. Übermittelt werden die Texte der Rückmeldung mit Bezug zu Kompetenz und Inhalt sowie die technischen Verbindungsdaten, die beim Senden zwangsläufig anfallen. Du kannst die Einwilligung durch Nichtsenden verweigern; eine bereits erteilte Einwilligung kannst du mit Wirkung für die Zukunft widerrufen und die Löschung deiner Rückmeldung verlangen (Kontakt siehe Abschnitt 1).</li>
          : <li><strong>Zentrale Sammelstelle:</strong> Derzeit nicht eingerichtet. Es werden keine Rückmeldungen an einen Server übermittelt.</li>}
      </ul>
      <h2>6. Deine Rechte</h2>
      <p>Du hast das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch (Art. 21) sowie das Recht, dich bei einer Datenschutzaufsichtsbehörde zu beschweren. Zuständig ist für Hamburg der Hamburgische Beauftragte für Datenschutz und Informationsfreiheit.</p>
      <h2>7. Hinweis zum Projekt</h2>
      <p>Der LendA-Baukasten ist ein community-getriebenes, nicht kommerzielles Entwicklungsprojekt im Entwicklungsstand v0.6.1. Die Inhalte sind Entwürfe ohne fachliche Freigabe.</p>
      <p className="legal-stand">Stand: {STAND}</p>
    </article>
  );
}
