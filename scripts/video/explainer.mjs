// Erzeugt das Erklärvideo der Startseite deterministisch aus der laufenden App (lokal, ohne externe Dienste, ohne Ton).
// Aufruf: dev-Server starten (npm run dev), dann `node scripts/video/explainer.mjs [URL]`.
// Ausgabe: public/video/erklaervideo.webm, erklaervideo-poster.png, erklaervideo.vtt (Untertitel, Texte aus STEPS).
import { chromium } from 'playwright';
import { mkdirSync, readdirSync, renameSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const base = (process.argv[2] || 'http://localhost:5173/').replace(/\/$/, '');
const OUT = 'public/video', TMP = '.video-tmp';
mkdirSync(OUT, { recursive: true }); rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP);
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ channel: 'msedge' }); }
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: TMP, size: { width: 1280, height: 720 } }, locale: 'de-DE' });
// Frischer Zustand, nur Demodaten der App.
await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('v')) { localStorage.clear(); sessionStorage.setItem('v', '1'); } } catch {} });
const page = await ctx.newPage();
const seg = (t) => page.locator('.bk-bar .seg-btn').filter({ hasText: new RegExp('^\\s*' + t + '\\s*$') }).first();
page.setDefaultTimeout(6000);
const t0 = Date.now();
const now = () => (Date.now() - t0) / 1000;
const cues = [];
let mx = 640, my = 360;

const OVERLAY = `
  #__cur{position:fixed;z-index:99999;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:3px solid #fde36b;background:rgba(253,227,107,.25);pointer-events:none;box-shadow:0 0 0 2px rgba(18,58,99,.6);transition:transform .08s}
  #__cur.dn{transform:scale(.7);background:rgba(253,227,107,.7)}
  #__cap{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99998;max-width:1000px;background:rgba(18,58,99,.94);color:#fff;font:600 24px/1.35 "Segoe UI",system-ui,sans-serif;padding:12px 22px;border-radius:12px;text-align:center;pointer-events:none}
  #__cap small{display:block;font-weight:400;font-size:17px;opacity:.9;margin-top:2px}
  .__ring{outline:4px solid #fde36b !important;outline-offset:3px;border-radius:10px;transition:outline .15s}`;
async function inject() {
  await page.evaluate((css) => {
    if (document.getElementById('__cur')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const c = document.createElement('div'); c.id = '__cur'; document.body.appendChild(c);
    const cap = document.createElement('div'); cap.id = '__cap'; cap.style.display = 'none'; document.body.appendChild(cap);
    addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => c.classList.add('dn'), true); addEventListener('mouseup', () => c.classList.remove('dn'), true);
  }, OVERLAY);
}
const wait = (s) => page.waitForTimeout(s * 1000);
async function move(loc, ring = true) {
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  const b = await loc.boundingBox(); if (!b) return false;
  const x = b.x + b.width / 2, y = b.y + Math.min(b.height / 2, 30);
  await page.mouse.move(x, y, { steps: 28 }); mx = x; my = y;
  if (ring) await loc.evaluate((e) => e.classList.add('__ring')).catch(() => {});
  return true;
}
async function click(loc, hold = 0.5) { if (await move(loc)) { await wait(0.35); await loc.click({ timeout: 4000 }).catch(() => {}); await wait(hold); await loc.evaluate((e) => e.classList.remove('__ring')).catch(() => {}); } }
async function caption(text, sub) {
  await inject();
  await page.evaluate(([t, s]) => { const c = document.getElementById('__cap'); c.innerHTML = t + (s ? `<small>${s}</small>` : ''); c.style.display = 'block'; }, [text, sub || '']);
}
let cur = null;
function endCue() { if (cur) { cur.end = now(); cues.push(cur); cur = null; } }
/** Szene: Beschriftung einblenden, Aktionen ausführen, mindestens `secs` Sekunden stehen lassen. */
async function scene(label, vtt, secs, act) {
  endCue(); const s = now(); cur = { start: s, text: vtt };
  await caption(label[0], label[1]);
  if (act) await act();
  const rest = secs - (now() - s); if (rest > 0) await wait(rest);
}

await page.goto(`${base}/#/`); await page.waitForSelector('.ld'); await inject(); await wait(0.8);

await scene(['Willkommen im LendA-Baukasten', 'Alle KMK-Kompetenzen an einem Ort'], 'Willkommen im LendA-Baukasten: Die digitalen Kompetenzen der KMK, ihre Entwicklung mit und ohne KI und Bausteine für Leistungsnachweise an einem Ort.', 7, async () => {
  await page.mouse.move(900, 300, { steps: 20 }); await wait(1.5);
  await page.mouse.wheel(0, 260); await wait(1.2);
});
await scene(['Der Weg ins Hauptwerkzeug', 'Ein Klick auf „LendA-Baukasten öffnen“'], 'Der große Button öffnet die Gesamtansicht, die Hauptansicht des Baukastens.', 5, async () => {
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(0.4);
  await click(page.locator('a.ld-cta'), 1.2);
  await page.waitForSelector('.bk-comp'); await inject(); await wait(0.8);
});
await scene(['Die Gesamtansicht', 'Alle 65 Kompetenzen untereinander, links die Sprungliste'], 'In der Gesamtansicht stehen alle 65 Kompetenzen untereinander. Links springst du mit der Sprungliste zu jeder Kompetenz.', 6, async () => {
  await page.mouse.move(700, 420, { steps: 15 }); await page.mouse.wheel(0, 520); await wait(1.5); await page.mouse.wheel(0, 520); await wait(1.2);
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(0.5);
});
await scene(['Fächer wählen', 'Es bleibt nur, was zum eigenen Fach passt'], 'Im Filterbereich rechts wählst du ein oder mehrere Fächer. Die Fachbeispiele werden sofort auf diese Fächer eingegrenzt.', 9, async () => {
  const fp = page.locator('aside, .filter-panel, [aria-label*="Filter"]').first();
  for (const n of ['Informatik', 'Englisch']) await click(page.getByRole('checkbox', { name: new RegExp('^' + n) }).first(), 0.6);
  await wait(1.2);
});
await scene(['Jahrgang und KI-Modus', 'Ohne KI, Mit KI, Jahrgangsstufen: oben in der Leiste'], 'Oben in der Leiste grenzt du nach Seitentyp (ohne KI, mit KI) und nach Jahrgangsstufe ein.', 9, async () => {
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(0.3);
  await click(seg("Mit KI"), 1.0);
  await click(seg("Mit KI"), 0.6);
  await click(seg("9–10"), 1.2);
});
await scene(['Inhalte ein- und ausblenden', 'Info, KI-Ampel, Aktivitäten, Prüfungsbausteine, Prüfungsaufbau'], 'Mit den Inhalte-Schaltern blendest du Hintergrundinfo, KI-Ampel, Aktivitäten, Prüfungsbausteine und Prüfungsaufbau ein oder aus.', 11, async () => {
  await click(seg("Info"), 1.6);
  await click(seg("KI-Ampel"), 1.6);
  await click(seg("Prüfungsaufbau"), 2.4);
});
await scene(['Prüfungsformat wählen', 'KA oder KEL, Anforderungsbereiche I bis III'], 'Mit Format und Anforderungsbereich zeigst du nur Klassenarbeits- oder KEL-Varianten und die passenden Prüfungsbausteine.', 7, async () => {
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(0.3);
  await click(seg('KA'), 1.0);
  await click(seg('II'), 1.2);
});
await scene(['Zur Kompetenz springen', 'Sprungliste links: Nummer und voller Titel'], 'Die Sprungliste links führt mit einem Klick zu jeder Unterkompetenz.', 7, async () => {
  const link = page.locator('.jump-list a', { hasText: '3.1.1' }).first();
  await click(link, 1.4);
});
await scene(['Rückmelden', 'Feedback direkt am Inhalt, gesammelt im Sammelkorb'], 'Über das Feedback-Symbol meldest du Verbesserungen direkt am Inhalt. Sie landen im Sammelkorb und werden erst auf deinen Klick gesendet oder exportiert.', 8, async () => {
  await click(seg('Fachbeispiele'), 1.0);
  const fb = page.locator('.bk-comp .card .fb-btn').first();
  await click(fb, 1.2);
  await page.keyboard.press('Escape'); await wait(0.6);
});
await scene(['Los geht’s', 'Alle Filter lassen sich mit „Zurücksetzen“ löschen'], 'Mit Zurücksetzen löschst du alle Filter. Viel Erfolg beim Planen. Inhalte sind Entwurf und noch nicht fachlich freigegeben.', 6, async () => {
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(0.3);
  const r = page.getByRole('button', { name: /Alle Filter zurücksetzen|Zurücksetzen/ }).first();
  await click(r, 1.2);
});
endCue();
await page.screenshot({ path: join(OUT, 'erklaervideo-poster-tmp.png') }).catch(() => {});
const vpath = await page.video().path();
await ctx.close(); await browser.close();

// Poster: Startseite als sauberes Standbild
const b2 = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
const p2 = await (await b2.newContext({ viewport: { width: 1280, height: 720 }, locale: 'de-DE' })).newPage();
await p2.goto(`${base}/#/`); await p2.waitForSelector('.ld'); await p2.waitForTimeout(700);
await p2.screenshot({ path: join(OUT, 'erklaervideo-poster.png') }); await b2.close();
rmSync(join(OUT, 'erklaervideo-poster-tmp.png'), { force: true });

renameSync(vpath, join(TMP, 'raw.webm'));
// Kompakt kodieren (VP9) mit dem von Playwright mitgelieferten ffmpeg, falls vorhanden; sonst Rohaufnahme verwenden.
const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(process.env.LOCALAPPDATA || '', 'ms-playwright'), join(process.env.HOME || '', '.cache/ms-playwright')].filter(Boolean);
let ff = null;
for (const r of roots) { try { const d = readdirSync(r).find((x) => x.startsWith('ffmpeg')); if (d) { const f = readdirSync(join(r, d)).find((x) => x.startsWith('ffmpeg')); if (f) { ff = join(r, d, f); break; } } } catch {} }
const enc = ff && spawnSync(ff, ['-y', '-loglevel', 'error', '-i', join(TMP, 'raw.webm'), '-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', '-r', '25', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-an', join(OUT, 'erklaervideo.webm')]);
if (!enc || enc.status !== 0) { console.log('ffmpeg nicht nutzbar, Rohaufnahme wird verwendet'); renameSync(join(TMP, 'raw.webm'), join(OUT, 'erklaervideo.webm')); } rmSync(TMP, { recursive: true, force: true });
const ts = (s) => { const m = Math.floor(s / 60), x = s - m * 60; return `${String(m).padStart(2, '0')}:${x.toFixed(3).padStart(6, '0')}`; };

writeFileSync(join(OUT, 'erklaervideo.vtt'), 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join('\n'), 'utf8');
console.log('Video:', (statSync(join(OUT, 'erklaervideo.webm')).size / 1048576).toFixed(2), 'MB, Länge ca.', cues.at(-1).end.toFixed(0), 's, Szenen:', cues.length);
