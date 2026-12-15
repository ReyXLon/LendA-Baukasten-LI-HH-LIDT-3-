// Baut Qualitätsarchitektur-Einträge (src/data/quality/pilots.json) aus handgeschriebenen Autorendateien in scripts/quality/authoring/*.json.
// Die sechs ursprünglichen Pilote (1.2.1, 2.2.2, 3.1.2, 4.2.1, 5.1.3, 6.2.4) bleiben unverändert (nur Einträge ohne Autorendatei).
// Aus den Daten abgeleitet (nicht frei gewählt): Ampel je Kontext (Unterricht/Übung = Ampel „mit KI“ der Kompetenz; Prüfung mit Live-KI = strengere von „mit KI“ und v0.4-KEL, mindestens GELB).
// Aufruf: node scripts/quality/build-pilots.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const comps = [1, 2, 3, 4, 5, 6].flatMap((i) => JSON.parse(readFileSync(`src/data/competencies/F${i}.json`, 'utf8')).competencies);
const pf = JSON.parse(readFileSync('src/data/quality/pilots.json', 'utf8'));
const RANK = { GRÜN: 0, GELB: 1, ROT: 2 }, BY = ['GRÜN', 'GELB', 'ROT'];
const worse = (...a) => BY[Math.max(...a.filter(Boolean).map((x) => RANK[x]))];
const SRC = {
  al: [{ id: 'lenda-qk', locator: 'Kriterium 2 Constructive Alignment' }],
  eg: [{ id: 'hh-teil-c', locator: 'Abschnitt „Klassenarbeiten und Klausuren sowie entsprechende Leistungen mit digitalen Anteilen“, PDF-Seite 8' }, { id: 'hh-schreiben-2024', locator: 'Zitat Teil C Nr. 3 a: Klassenarbeiten bzw. Klausuren oder entsprechende Leistungen mit digitalen Anteilen, mindestens vier je Jahrgangsstufe; verbindliche Umsetzung ab Schuljahr 2025/26 erwartet' }],
  ki: [{ id: 'lenda-qk', locator: 'Kriterium 3 Technische Umsetzung und Absicherung unter Berücksichtigung von KI' }, { id: 'hh-ki-leitlinien', locator: 'Kapitel „Rechtliche Aspekte der KI-Anwendung“, Abschnitte „Leistungsbewertung“ (drei Fallgruppen: Umgang mit der KI, Auseinandersetzung mit dem Output, Weiterverarbeitung des Outputs) und „Datenschutz und KI“' }],
};
const ROLES = { u: ['analysegegenstand', 'tutor'], ue: ['sparring', 'feedback'], o: ['vorgelegtesMaterial'], m: ['analysegegenstand', 'pruefungshilfsmittel'], v: ['vorgelegtesMaterial', 'analysegegenstand'], e: [] };
const dir = 'scripts/quality/authoring';
let built = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
  for (const a of JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')).items) {
    const c = comps.find((x) => x.id === a.id); if (!c) throw new Error(`unbekannte Kompetenz ${a.id}`);
    const mit = c.withAI.ampel, kel = c.assessment.kel.ampel;
    const cid = (n) => `${a.id}-lenda-afb${n}`;
    const ctx = (r, x, light, extra = {}) => ({ light, roles: r, allowed: x[0], notAllowed: x[1], reason: x[2], ...extra });
    const contexts = {
      unterricht: ctx(a.ur ?? ROLES.u, a.u, mit),
      uebung: ctx(a.uer ?? ROLES.ue, a.ue, mit),
      ohneLive: ctx(ROLES.o, [`Alle bearbeiten dieselbe Aufgabe ohne KI-Nutzung. Geprüft wird: ${a.dc}.`, 'KI-Nutzung während der Prüfung.', 'Vergleichbare Bedingungen für alle, die Leistung ist ohne KI erbracht.'], 'GRÜN', { comparability: 'Hoch: gleiche Aufgabe und gleiche Bedingungen.' }),
      mitLive: ctx(a.mr ?? ROLES.m, [a.m[0], a.m[1], a.m[2]], worse('GELB', mit, kel), { documentation: a.m[3], ownWork: a.m[4], comparability: a.m[5], tech: a.m[6] ?? 'Schulisch bereitgestelltes System mit geklärtem Datenschutz' }),
      vorgelegt: a.v ? ctx(ROLES.v, [a.v, 'Zusätzliche Hilfsmittel, die die Prüfung abnehmen.', 'Die KI-Ausgabe ist Material und kein Hilfsmittel.'], 'GRÜN') : { applicable: false, light: null, roles: [], allowed: '', notAllowed: '', reason: 'In dieser Kompetenz gibt es keinen eigenständigen Prüfgegenstand mit vorgelegtem KI-Material.' },
      eigenleistung: ctx(ROLES.e, [a.e, 'KI im Gespräch.', 'Sichert, dass die Denkhandlung selbst erbracht wurde.'], 'GRÜN'),
    };
    const gen = (lv, why, share, lim, cond) => ({ level: lv, reason: why, digitalShare: share, conditions: cond, limits: lim });
    const COND_H = ['Bereitstellung über schulische Plattform', 'Gleiche Geräte- und Bedienbedingungen', 'Zugangsbarrieren und Nachteilsausgleich geprüft'];
    const COND_K = ['Schulisch bereitgestelltes System mit geklärtem Datenschutz', 'Nutzungsnachweis', 'Kurzgespräch oder Demonstration als Eigenleistungsnachweis'];
    pf.pilots[a.id] = {
      alignment: { assessable: a.as, notAssessable: a.na, risks: a.rk, afb: { I: a.afb[0], II: a.afb[1], III: a.afb[2] }, openQuestions: a.oq ?? [], sources: SRC.al },
      eignung: { digitalCompetence: a.dc, variants: {
        'ka-papier': gen(a.ep[0], a.ep[1], a.ep[3] ?? 'Digitale Materialien nur als Ausdruck', a.ep[2], a.epc ?? ['Material und Antwortbogen für alle gleich']),
        'ka-hybrid': gen(a.eh[0], a.eh[1], a.eh[2], a.eh[3], a.ehc ?? COND_H),
        'kel-hybrid': gen(a.ek[0], a.ek[1], a.ek[2], a.ek[3], a.ekc ?? COND_K),
      }, sources: SRC.eg },
      ki: { contexts, redCase: { description: a.red[0], why: a.red[1] }, sources: SRC.ki },
      rubrics: a.rub.map((r, i) => ({ id: `k${i + 1}`, criterion: r.c, levels: r.l, evidence: r.e.map((n) => cid(n)), notRated: r.n })),
    };
    built++;
  }
}
const sorted = Object.fromEntries(Object.entries(pf.pilots).sort(([x], [y]) => x.localeCompare(y, 'de', { numeric: true })));
pf.pilots = sorted;
writeFileSync('src/data/quality/pilots.json', JSON.stringify(pf, null, 1) + '\n', 'utf8');
console.log(`${built} Einträge aus Autorendateien gebaut; gesamt ${Object.keys(sorted).length}`);
