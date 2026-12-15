// Reproduzierbare Migration: archive/v0.4/*.html -> src/data/competencies/F<n>.json
// Aufruf: node scripts/migration/migrate.mjs   (aus dem Repository-Wurzelverzeichnis)
// Es werden ausschließlich vorhandene Inhalte extrahiert; nichts wird neu formuliert.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'archive', 'v0.4');
const OUT = join(ROOT, 'src', 'data', 'competencies');
mkdirSync(OUT, { recursive: true });

export const SCHEMA_VERSION = 1;

/* ---------- Hilfsfunktionen ---------- */
const clean = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
const cls = (el, c) => el?.classList?.contains(c);
const slug = (s) =>
  s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Text eines Elements ohne Kinder, die einem Selektor entsprechen. */
function textWithout(el, skipSelector) {
  if (!el) return "";
  const skip = new Set(el.querySelectorAll(skipSelector));
  let out = '';
  (function walk(n) {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) out += c.text;
      else if (!skip.has(c)) walk(c);
    }
  })(el);
  return clean(out);
}

/** Text mit schlichter Inline-Auszeichnung: <b> -> **…** */
function inline(el) {
  let out = '';
  (function walk(n) {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) out += c.text;
      else {
        const t = c.rawTagName?.toLowerCase();
        if (c.classList?.contains('bars')) continue;
        if (t === 'b' || t === 'strong' || c.classList?.contains('seitentyp') || c.classList?.contains('ampc')) {
          out += `**${clean(c.text)}**`;
        } else walk(c);
      }
    }
  })(el);
  return clean(out).replace(/\*\*\s+/g, '** ').replace(/\s+\*\*(?=[\s.,;:)]|$)/g, '**');
}

/** <li><b>Begriff:</b> Text</li> -> {term, text} */
function termItem(li) {
  const b = li.querySelector('b');
  if (!b) return { term: '', text: clean(li.text) };
  const term = clean(b.text).replace(/:$/, '');
  const rest = clean(textWithout(li, 'b'));
  return { term, text: rest };
}

function normalizeGrade(original) {
  const g = clean(original).replace(/\s/g, '');
  const map = {
    '5/6': ['5-6'], '7/8': ['7-8'], '9/10': ['9-10'],
    S1: ['S1-S2'], S2: ['S1-S2'], S3: ['S3-S4'], S4: ['S3-S4'],
    'S1–S4': ['S1-S2', 'S3-S4'], 'S1-S4': ['S1-S2', 'S3-S4'],
    'S1/S2': ['S1-S2'], 'S3/S4': ['S3-S4'], 'S1–S2': ['S1-S2'], 'S3–S4': ['S3-S4'],
  };
  return map[g] ?? [];
}

const LEVEL_TITLES = { 0: 'Vorstufe', 1: 'Grundlegend', 2: 'Fortgeschritten', 3: 'Vertieft' };

function parseCard(card, compId, mode, index, seen) {
  const subject = clean(card.querySelector('.fach')?.text);
  const gradeOriginal = clean(card.querySelector('.jg')?.text);
  const lvMatch = (card.getAttribute('class') ?? '').match(/\blv(\d)\b/);
  const level = lvMatch ? Number(lvMatch[1]) : null;
  let id = `${compId}-${mode}-${slug(subject)}`;
  if (seen.has(id)) id += `-${index + 1}`;
  seen.add(id);
  return {
    id,
    subject,
    subjectId: slug(subject),
    gradeOriginal,
    gradeBands: normalizeGrade(gradeOriginal),
    level,
    levelTitle: card.querySelector('.lvl')?.getAttribute('title') ?? (level != null ? LEVEL_TITLES[level] : null),
    topic: clean(card.querySelector('.thema')?.text),
    action: clean(card.querySelector('.act')?.text),
  };
}

function parseBlocks(root) {
  const blocks = [];
  for (const n of root.childNodes) {
    if (n.nodeType !== 1) continue;
    const t = n.rawTagName?.toLowerCase();
    if (t === 'h3') continue;
    if (t === 'p') blocks.push({ type: 'p', text: inline(n) });
    else if (t === 'ol' || t === 'ul') {
      blocks.push({ type: 'list', ordered: t === 'ol', items: n.querySelectorAll('li').map((li) => inline(li)) });
    } else if (t === 'div' && n.classList.contains('lkeys')) {
      for (const d of n.childNodes.filter((c) => c.nodeType === 1)) blocks.push({ type: 'p', text: inline(d) });
    } else if (t === 'div') blocks.push({ type: 'p', text: inline(n) });
  }
  return blocks;
}

/* ---------- Seitentypen ---------- */
function parseOhne(sec, compId) {
  const cells = sec.querySelectorAll('.grid4 > .cell');
  const byLetter = {};
  for (const cell of cells) {
    for (const h of cell.querySelectorAll('h4')) {
      const key = clean(h.text).charAt(0);
      byLetter[key] = { cell, h };
    }
  }
  const explanation = clean(byLetter.b?.cell.querySelector('h4 + p')?.text);
  const example = clean(byLetter.f?.cell.querySelector('p.ex')?.text);
  const concepts = (byLetter.c?.cell.querySelectorAll('li') ?? []).map(termItem);
  const indicators = (byLetter.d?.cell.querySelectorAll('li') ?? []).map((li) => clean(li.text));
  const pitfalls = (byLetter.e?.cell.querySelectorAll('li') ?? []).map(termItem);
  const toolValue = sec.querySelectorAll('.toolmehr .tmrow').map((row) => {
    const ps = row.querySelectorAll('p');
    const pick = (label) => {
      const p = ps.find((x) => clean(x.querySelector('b')?.text).startsWith(label));
      return p ? clean(textWithout(p, 'b')) : '';
    };
    return { name: clean(row.querySelector('.tmn')?.text), why: pick('Warum'), how: pick('Wie') };
  });
  const seen = new Set();
  const cards = sec.querySelectorAll('.cardsec .card').map((c, i) => parseCard(c, compId, 'ohneki', i, seen));
  const can = sec.querySelectorAll('.koennen li').map((li) => clean(li.text));
  return {
    headline: textWithout(sec.querySelector('.pthead'), '.ptag'),
    explanation, example, concepts, indicators, pitfalls, toolValue, can,
    examples: cards,
  };
}

function parseMitKi(sec, compId) {
  const head = sec.querySelector('.pthead');
  const ampel = clean(head.querySelector('.ampc')?.text) || null;
  const cells = sec.querySelectorAll('.kigrid > .cell');
  const g = {};
  for (const cell of cells) for (const h of cell.querySelectorAll('h4')) g[clean(h.text).split(' ')[0]] = cell;
  const seen = new Set();
  const cards = sec.querySelectorAll('.cardsec .card').map((c, i) => parseCard(c, compId, 'mitki', i, seen));
  return {
    headline: textWithout(head, '.ptag, .ampc'),
    ampel,
    explanation: clean(g.Erklärung?.querySelector('p')?.text),
    example: clean(g.Beispiel?.querySelector('p.ex')?.text),
    indicators: (g.Indikatoren?.querySelectorAll('li') ?? []).map((li) => clean(li.text)),
    examples: cards,
  };
}

function parsePruef(sec, compId) {
  const pb = {};
  for (const b of sec.querySelectorAll('.p2 > .pb')) pb[clean(b.querySelector('h4')?.text)] = b;
  const crossSubject = clean(pb['Fächerübergreifend']?.querySelector('p')?.text);
  const vis = pb['Woran die Kompetenz sichtbar wird'];
  const visible = { result: clean(vis?.querySelector('p')?.text), features: (vis?.querySelectorAll('li') ?? []).map((li) => clean(li.text)) };

  const secs = {};
  for (const s of sec.querySelectorAll('.psec')) {
    const k = textWithout(s.querySelector('.psh'), '.psn');
    secs[k] = s;
  }
  const find = (prefix) => Object.entries(secs).find(([k]) => k.startsWith(prefix))?.[1];

  const afbMap = { 'AFB I': 'afb1', 'AFB II': 'afb2', 'AFB III': 'afb3' };
  const components = (find('Bausteine')?.querySelectorAll('table.afb tr') ?? []).map((tr) => {
    const tds = tr.querySelectorAll('td');
    const afb = clean(tds[0]?.text);
    return {
      id: `${compId}-lenda-${afbMap[afb] ?? slug(afb)}`,
      afb: afb.replace('AFB ', ''),
      task: textWithout(tds[1], '.lbl'),
      evidence: textWithout(tds[2], '.lbl'),
    };
  });
  const preparation = (find('Vorbereitende')?.querySelectorAll('.prep3 .pc') ?? []).map((pc, i) => {
    const ps = pc.querySelectorAll('p');
    const pick = (label) => {
      const p = ps.find((x) => clean(x.querySelector('.lbl')?.text) === label);
      return p ? textWithout(p, '.lbl') : '';
    };
    const pct = pc.querySelector('.pct');
    return {
      id: `${compId}-lenda-preparation-${String(i + 1).padStart(2, '0')}`,
      number: Number(clean(pct.querySelector('.num')?.text)) || i + 1,
      title: textWithout(pct.querySelectorAll('span').find((s) => !s.classList.contains('num')), '.zt'),
      duration: clean(pct.querySelector('.zt')?.text),
      learners: pick('Lernende'),
      method: pick('Methodik'),
    };
  });
  const structure = find('Prüfungsaufbau');
  const variantIds = { 'KA auf Papier': 'ka-papier', 'KA hybrid': 'ka-hybrid', 'KEL hybrid': 'kel-hybrid' };
  const variants = (structure?.querySelectorAll('.var3 .vc') ?? []).map((vc) => {
    const title = clean(vc.querySelector('.vct')?.text);
    const dts = vc.querySelectorAll('dt');
    const dds = vc.querySelectorAll('dd');
    return {
      id: `${compId}-lenda-${variantIds[title] ?? slug(title)}`,
      title,
      fields: dts.map((dt, i) => ({ label: clean(dt.text), text: clean(dds[i]?.text) })),
    };
  });
  const formatChoice = textWithout(structure?.querySelector('.fw') ?? parse(''), 'b');

  const kb = sec.querySelector('.kelbox');
  const kel = kb && {
    id: `${compId}-lenda-kel`,
    title: textWithout(kb.querySelector('.kelhead'), '.kelchip, .ampc').replace(/^KEL konkret · LendA Klausurersatzleistung · /, ''),
    ampel: clean(kb.querySelector('.kelhead .ampc')?.text) || null,
    products: kb.querySelectorAll('.kelgrid .kc').map((kc) => ({ label: clean(kc.querySelector('h5')?.text), text: clean(kc.querySelector('p')?.text) })),
    processDocuments: kb.querySelector('.kpd') ? textWithout(kb.querySelector('.kpd'), 'b') : null,
    aiRules: kb.querySelectorAll('.kireg > div').map((d) => ({ label: clean(d.querySelector('.lbl')?.text), text: textWithout(d, '.lbl') })),
  };
  const leit = sec.querySelector('.leit2');
  return {
    crossSubject, visible, components, preparation, variants, formatChoice, kel,
    trainingQuestion: leit ? textWithout(leit, 'span') : '',
  };
}

/* ---------- Bereich ---------- */
function parseArea(file) {
  const html = readFileSync(join(SRC, file), 'utf8');
  const root = parse(html);
  const fileKey = file.match(/_F(\d)_/)[1];
  const areaId = `F${fileKey}`;
  const field = clean(root.querySelector('.field > span:not(.fno)')?.text);
  const [name, orientation] = field.split(' – ');
  const metaSpans = root.querySelectorAll('.meta span').map((s) => clean(s.text));
  const groups = root.querySelectorAll('.tkchip').map((c) => ({
    id: clean(c.querySelector('b')?.text),
    title: clean(textWithout(c, 'b')),
  }));
  const g1 = root.querySelector('.g1');
  const g2 = root.querySelector('.g2');
  const rahmen = (kind) => root.querySelectorAll(`section.rahmen.${kind} .rcard`).map((rc) => ({ title: clean(rc.querySelector('h3')?.text), blocks: parseBlocks(rc) }));

  const sections = root.querySelectorAll('section.tk');
  const comps = new Map();
  for (const sec of sections) {
    const no = clean(sec.querySelector('.tkno')?.text);
    const kind = ['ohne', 'mitki', 'pseite'].find((k) => cls(sec, k));
    if (!comps.has(no)) comps.set(no, { no, pages: {} });
    comps.get(no).pages[kind] = sec;
  }

  const competencies = [];
  for (const [no, { pages }] of comps) {
    const o = pages.ohne, m = pages.mitki, p = pages.pseite;
    const gid = no.split('.').slice(0, 2).join('.');
    const titleEl = o.querySelector('.tktitle');
    competencies.push({
      id: no,
      areaId,
      groupId: gid,
      title: clean(titleEl.text),
      kmkWording: textWithout(o.querySelector('.wortlaut'), '.lab'),
      statement: clean(textWithout(o.querySelector('.satz'), '.lab')).replace(/^[„"]|[“"]$/g, ''),
      withoutAI: parseOhne(o, no),
      withAI: parseMitKi(m, no),
      assessment: parsePruef(p, no),
      metadata: { reviewStatus: 'draft', sourceFile: file, sourceVersion: 'v0.4' },
      _iconSvg: o.querySelector('.tkhead .ico svg')?.outerHTML ?? '',
    });
  }

  const groupOut = groups.map((g) => ({
    ...g,
    areaId,
    iconSvg: competencies.find((c) => c.groupId === g.id)?._iconSvg ?? '',
    competencyIds: competencies.filter((c) => c.groupId === g.id).map((c) => c.id),
  }));
  for (const c of competencies) delete c._iconSvg;

  return {
    schemaVersion: SCHEMA_VERSION,
    id: areaId,
    number: Number(fileKey),
    name,
    orientation: orientation ?? '',
    sourceFile: file,
    sourceMeta: metaSpans,
    basis: clean(root.querySelector('.basis')?.text),
    glance: {
      intro: g1 ? inline(g1.querySelector('p')) : '',
      levelNote: g1 ? inline(g1.querySelector('.stufenhinweis') ?? parse('')) : '',
      newInUpdate: g2 ? g2.querySelectorAll('li').map((li) => clean(li.text)) : [],
    },
    guide: rahmen('vorn'),
    closing: rahmen('hinten'),
    groups: groupOut,
    competencies,
  };
}

const files = readdirSync(SRC).filter((f) => /_F\d_.*_v_0\.4\.html$/.test(f)).sort();
const summary = [];
for (const f of files) {
  const area = parseArea(f);
  writeFileSync(join(OUT, `${area.id}.json`), JSON.stringify(area, null, 1) + '\n', 'utf8');
  const cards = area.competencies.reduce((n, c) => n + c.withoutAI.examples.length + c.withAI.examples.length, 0);
  summary.push(`${area.id}: ${area.competencies.length} Unterkompetenzen, ${area.groups.length} Gruppen, ${cards} Fachbeispielkarten`);
}
console.log(summary.join('\n'));
