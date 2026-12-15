import { areas, competencies, allExamples, subjects } from '../../data';
import { hrefFor } from '../../services/router';
import { BaukastenThumb } from '../competency/Overviews';
import { HttpFeedbackProvider } from '../../services/feedback';
import { GUIDE_DIMS } from './guideImages';

const IMG = (name: string) => `${import.meta.env.BASE_URL}guide/${name}.png`;

function Shot({ name, alt, caption }: { name: string; alt: string; caption: string }) {
  const d = GUIDE_DIMS[name];
  return (
    <figure className="ld-shot">
      <img src={IMG(name)} alt={alt} width={d?.w} height={d?.h} loading="lazy" decoding="async" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** Kleine Symbole in der Formensprache der Toggles (rein dekorativ, Bedeutung steht immer im Text). */
function Sym({ children, tone = 'blue' }: { children: React.ReactNode; tone?: 'blue' | 'ohne' | 'ki' | 'gr' | 'kel' }) {
  return <span className={`ld-sym ${tone}`} aria-hidden="true">{children}</span>;
}

const STEPS = [
  { n: 1, t: 'Verstehen', d: 'Kompetenz einordnen: KMK-Wortlaut, Erklärung, Indikatoren und Stolpersteine lesen („Info“).' },
  { n: 2, t: 'Erkunden', d: 'Fachbeispiele für das eigene Fach ansehen, ohne und mit KI, mit Jahrgangsstufe und Niveau.' },
  { n: 3, t: 'Eingrenzen', d: 'Filter setzen: Fächer, Jahrgang, KI-Modus. Es bleibt nur, was gewählt ist.' },
  { n: 4, t: 'Planen', d: 'Aktivitäten zur Vorbereitung und Prüfungsbausteine wählen (KA, KEL, AFB), KI-Ampel beachten.' },
  { n: 5, t: 'Rückmelden', d: 'Auffälligkeiten und Verbesserungen direkt am Inhalt melden, gesammelt im Feedback-Sammelkorb.' },
];

export function Landing() {
  const nSubjects = subjects.length;
  return (
    <div className="ld">
      <section className="ld-hero" aria-labelledby="ld-h1">
        <div className="ld-hero-text">
          <p className="ld-eyebrow">Entwicklungsstand v0.5</p>
          <h1 id="ld-h1">LendA-Baukasten</h1>
          <p className="ld-lead">Die digitalen Kompetenzen der KMK, ihre unterrichtliche Entwicklung mit und ohne KI, ihre fachbezogene Anwendung und ihre Überprüfung im Rahmen von Leistungsnachweisen mit digitalen Anteilen (LendA).</p>
          <ul className="ld-stats" aria-label="Umfang">
            <li><strong>{areas.length}</strong><span>Kompetenzbereiche</span></li>
            <li><strong>{competencies.length}</strong><span>Unterkompetenzen</span></li>
            <li><strong>{allExamples.length}</strong><span>Fachbeispiele</span></li>
            <li><strong>{nSubjects}</strong><span>Fächer</span></li>
          </ul>
          <p className="ld-draft">Inhalte sind Entwurf und noch nicht fachlich freigegeben.</p>
        </div>
        <a className="ld-cta" href={hrefFor({ kind: 'baukasten', view: 'voll' })}>
          <span className="ld-cta-badge">Hauptansicht</span>
          <BaukastenThumb />
          <span className="ld-cta-title">LendA-Baukasten öffnen</span>
          <span className="ld-cta-sub">Alle Kompetenzen, Aktivitäten und Prüfungsbausteine in einer dynamischen Ansicht, filterbar nach Fach, Jahrgang, KI-Modus, KA/KEL und AFB.</span>
          <span className="ld-cta-go" aria-hidden="true">Öffnen →</span>
        </a>
      </section>

      <section className="ld-section" aria-labelledby="ld-video">
        <div className="ld-head"><h2 id="ld-video">Kurz erklärt: so nutzt du den Baukasten</h2><p>Ein Video von gut einer Minute zeigt Gesamtansicht, Filter und Rückmeldung. Ohne Ton, mit Untertiteln.</p></div>
        <figure className="ld-video">
          <video controls preload="metadata" playsInline muted poster={`${import.meta.env.BASE_URL}video/erklaervideo-poster.png`} width={1280} height={720} aria-describedby="ld-video-alt">
            <source src={`${import.meta.env.BASE_URL}video/erklaervideo.webm`} type="video/webm" />
            <track kind="captions" srcLang="de" label="Deutsch" src={`${import.meta.env.BASE_URL}video/erklaervideo.vtt`} />
            Dein Browser kann das Video nicht abspielen. Die Textalternative steht unter dem Video.
          </video>
          <figcaption id="ld-video-alt">
            <details><summary>Textalternative zum Video</summary>
              <p>Das Video zeigt in zehn Schritten: Startseite und Button „LendA-Baukasten öffnen“, die Gesamtansicht mit Sprungliste, Fächerauswahl im Filterbereich, Seitentyp und Jahrgang in der Leiste, die Inhalte-Schalter (Info, KI-Ampel, Prüfungsaufbau), Format und Anforderungsbereich, Sprung zu einer Kompetenz, Feedback am Inhalt und das Zurücksetzen aller Filter. Die Untertitel enthalten dieselben Erklärungen als Text.</p>
            </details>
          </figcaption>
        </figure>
      </section>

      <section className="ld-section" aria-labelledby="ld-areas">
        <div className="ld-head"><h2 id="ld-areas">Oder einzeln: die sechs Kompetenzbereiche</h2><p>Jeder Bereich als eigenes Kapitel mit Gruppen und Unterkompetenzen.</p></div>
        <div className="ld-areas">
          {areas.map((a) => (
            <a key={a.id} className="ld-area" href={hrefFor({ kind: 'area', id: a.id })}>
              <span className="ld-area-no">{a.number}</span>
              <span className="ld-area-name">{a.name}</span>
              {a.orientation && <span className="ld-area-or">{a.orientation}</span>}
              <span className="ld-area-meta">{a.groups.length} Gruppen · {a.competencies.length} Unterkompetenzen</span>
            </a>
          ))}
        </div>
      </section>

      <section className="ld-section" aria-labelledby="ld-aida">
        <div className="ld-head"><h2 id="ld-aida">Worum es geht</h2><p>Eine kurze Einführung in vier Schritten.</p></div>
        <ol className="ld-aida">
          <li><span className="ld-aida-k">Aufmerksamkeit</span>
            <h3>Digitale Kompetenzen betreffen jedes Fach</h3>
            <p>Der Umgang mit digitalen Medien und mit KI gehört nicht in ein einzelnes Fach. Im eigenen Unterricht fehlt dafür oft der konkrete Einstieg: Was passt zu meinem Fach und meiner Jahrgangsstufe, und wie kann ich es prüfen?</p></li>
          <li><span className="ld-aida-k">Interesse</span>
            <h3>{areas.length} Bereiche, {competencies.length} Unterkompetenzen</h3>
            <p>Zu jeder Unterkompetenz gibt es Erklärung, Indikatoren und Stolpersteine, Fachbeispiele für {nSubjects} Fächer jeweils ohne und mit KI sowie Bausteine für Leistungsnachweise (LendA) mit Klassenarbeit und Klausurersatzleistung.</p></li>
          <li><span className="ld-aida-k">Verlangen</span>
            <h3>Eine Ansicht statt sechs Hefte</h3>
            <p>Statt durch sechs Hefte zu blättern, wählst du Fächer, Jahrgang und Ansicht und siehst nur, was dazu passt, mit Aktivitäten und Prüfungsbausteinen direkt dahinter.</p></li>
          <li><span className="ld-aida-k">Handeln</span>
            <h3>Jetzt starten</h3>
            <p>Öffne den Baukasten oder einen Kompetenzbereich, grenze mit Filtern ein und gib Rückmeldung, wo etwas fehlt oder nicht stimmt.</p>
            <p className="ld-actions"><a className="btn primary" href={hrefFor({ kind: 'baukasten', view: 'voll' })}>Zum Baukasten</a> <a className="btn" href="#/feedback">Feedback-Sammelkorb</a></p></li>
        </ol>
      </section>

      <section className="ld-section" aria-labelledby="ld-use">
        <div className="ld-head"><h2 id="ld-use">So arbeitest du damit</h2><p>Fünf Schritte, angelehnt an Design Thinking: vom Verstehen bis zur Rückmeldung.</p></div>
        <ol className="ld-steps">
          {STEPS.map((s) => (
            <li key={s.n}><span className="ld-step-n" aria-hidden="true">{s.n}</span><h3>{s.t}</h3><p>{s.d}</p></li>
          ))}
        </ol>
      </section>

      <section className="ld-section" aria-labelledby="ld-fb">
        <div className="ld-head"><h2 id="ld-fb">Rückmeldung geben</h2><p>An jedem Inhalt gibt es die Schaltfläche „Feedback“.</p></div>
        <div className="ld-fb">
          <ol>
            <li><strong>Auswählen:</strong> An Kompetenz, Fachbeispiel, Indikatoren oder Prüfungsbaustein auf „Feedback“ klicken. Kompetenz, Fach, Jahrgang und Modus werden automatisch mitgegeben.</li>
            <li><strong>Beschreiben:</strong> Kategorie wählen, Beobachtung und, wenn möglich, einen Verbesserungsvorschlag und eine Quelle eintragen.</li>
            <li><strong>Sammeln:</strong> Die Rückmeldung landet im <a href="#/feedback">Feedback-Sammelkorb</a>, gespeichert nur in diesem Browser.</li>
            <li><strong>Weitergeben:</strong> Aus dem Sammelkorb als JSON oder CSV exportieren, eine E-Mail vorbereiten (Empfängeradresse in den Einstellungen){HttpFeedbackProvider.available() ? ' oder nach Einwilligung an die zentrale Sammelstelle senden' : ''}.</li>
          </ol>
          <p className="ld-note">Nichts wird automatisch übertragen, gesendet wird nur nach deinem Klick. Der Status „übermittelt“ wird nur gesetzt, wenn eine Übermittlung technisch bestätigt wurde.</p>
        </div>
      </section>

      <section className="ld-section" aria-labelledby="ld-filter">
        <div className="ld-head"><h2 id="ld-filter">Die Filter im Überblick</h2><p>Keine Auswahl in einer Gruppe heißt: alles ist sichtbar. Innerhalb einer Gruppe gilt ODER, zwischen Gruppen UND. Fach und Jahrgang beziehen sich auf dieselbe Beispielkarte.</p></div>

        <article className="ld-guide">
          <div className="ld-guide-text">
            <h3><Sym>◧</Sym> Ansicht und Toggles</h3>
            <p><strong>Gesamtansicht</strong> zeigt alles, die <strong>Beispielansicht</strong> nur Kompetenzname und Fachbeispiele. Mit den Toggles blendest du ein, was du brauchst:</p>
            <ul className="ld-legend">
              <li><Sym tone="ohne">●</Sym><span><strong>Seitentyp:</strong> Ohne KI und Mit KI.</span></li>
              <li><Sym>i</Sym><span><strong>Inhalte:</strong> Info (KMK-Wortlaut, Erklärung, Indikatoren, Stolpersteine), KI-Ampel, Fachbeispiele, Aktivitäten, Prüfungsbausteine, Prüfungsaufbau.</span></li>
              <li><Sym tone="kel">K</Sym><span><strong>Format:</strong> KA (Klassenarbeit) und KEL (Klausurersatzleistung); <strong>AFB</strong> I bis III.</span></li>
              <li><Sym tone="gr">5</Sym><span><strong>Jahrgang:</strong> 5–6 bis S3–S4.</span></li>
            </ul>
          </div>
          <Shot name="leiste" alt="Leiste mit Ansichtswechsel und den Toggle-Gruppen Seitentyp, Inhalte, Format, AFB und Jahrgang; Mit KI, Info, KI-Ampel und Jahrgang 9–10 sind aktiv." caption="Die Leiste oben in der Gesamtansicht. Aktive Toggles sind dunkelblau und mit Haken markiert." />
        </article>

        <article className="ld-guide">
          <div className="ld-guide-text">
            <h3><Sym tone="gr">☰</Sym> Fächer und weitere Filter</h3>
            <p>Das Filterpanel rechts (Schaltfläche „Filter“ in der Kopfzeile) wählt <strong>Fächer</strong> aus und bietet alle Filter noch einmal an. Aktive Filter erscheinen als Chips, die du einzeln entfernen kannst; „Zurücksetzen“ löscht alle.</p>
            <p>Die Trefferzahl zeigt, wie viele Fachbeispiele zur Auswahl passen. Kompetenzen ohne passendes Beispiel werden ausgeblendet.</p>
          </div>
          <Shot name="filterpanel" alt="Filterpanel mit Fächerliste, Jahrgangsstufen, Ohne KI und Mit KI, Kompetenzbereichen und Angezeigten Inhalten." caption="Das Filterpanel: Fächer, Jahrgangsstufen, Seitentyp, Bereiche, angezeigte Inhalte, Formate und AFB." />
        </article>

        <article className="ld-guide">
          <div className="ld-guide-text">
            <h3><Sym tone="ki">↕</Sym> Sprungliste und mitlaufende Filterleiste</h3>
            <p>Links stehen alle Unterkompetenzen mit Titel, nach Bereich und Gruppe geordnet. Ein Klick springt an die Stelle, die gerade gelesene Kompetenz ist markiert.</p>
            <p>Sobald die große Leiste aus dem Bild scrollt, erscheint oben eine schlanke <strong>Filterleiste</strong> mit Kurzfassung der aktiven Filter. „Filter“ klappt dieselben Toggles als Fenster auf; Esc schließt es.</p>
          </div>
          <div className="ld-shots">
            <Shot name="sprungliste" alt="Sprungliste mit Bereichen, Gruppen und Unterkompetenzen mit vollem Titel; eine Kompetenz ist markiert." caption="Sprungliste: Nummer und Titel jeder Unterkompetenz." />
            <Shot name="kompaktleiste" alt="Schlanke Filterleiste mit Zähler und aufgeklapptem Fenster mit allen Toggles." caption="Mitlaufende Filterleiste, aufgeklappt." />
          </div>
        </article>

        <article className="ld-guide">
          <div className="ld-guide-text">
            <h3><Sym tone="kel">!</Sym> Info und KI-Ampel</h3>
            <p><strong>Info</strong> zeigt je Kompetenz KMK-Wortlaut, den Satz „Ich kann …“, Erklärung, Beispiel, Schlüsselbegriffe, Indikatoren und Stolpersteine.</p>
            <p>Die <strong>KI-Ampel</strong> nennt die Einsatzbedingung für KI. Standardmäßig steht dort nur die zutreffende Stufe in einer Zeile; mit dem Toggle „KI-Ampel“ erscheinen alle drei Stufen, die zutreffende ist hervorgehoben und beschriftet.</p>
          </div>
          <Shot name="info-ampel" alt="Kompetenz mit KMK-Wortlaut, Erklärung, Schlüsselbegriffen, Indikatoren, Stolpersteinen und der KI-Ampel, in der die zutreffende Stufe hervorgehoben ist." caption="Eine Kompetenz mit Info und voller KI-Ampel." />
        </article>

        <p className="ld-actions ld-final"><a className="btn primary" href={hrefFor({ kind: 'baukasten', view: 'voll' })}>LendA-Baukasten öffnen</a></p>
      </section>
    </div>
  );
}
