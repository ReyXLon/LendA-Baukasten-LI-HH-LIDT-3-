// Erzeugt das Erklärvideo der Startseite deterministisch aus der laufenden App (lokal, ohne externe Dienste, ohne Ton).
// Aufruf: dev-Server starten (npm run dev), dann `node scripts/video/explainer.mjs [URL]`.
// Ausgabe: docs/assets/video-archiv/erklaervideo.webm, erklaervideo-poster.png, erklaervideo.vtt (Untertitel, Texte aus STEPS).
import { chromium } from 'playwright';
import { mkdirSync, readdirSync, renameSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Sprechtext je Szene (zugleich Untertitel). Wird lokal mit Windows-SAPI (deutsche Stimme) gesprochen.
const NARR = [
  "Willkommen im LendA-Baukasten. Hier findest du die digitalen Kompetenzen der Kultusministerkonferenz, ihre Entwicklung im Unterricht mit und ohne KI und passende Bausteine für Leistungsnachweise. Das Video zeigt dir in gut einer Minute, wie du den Baukasten nutzt.",
  "Der große Button auf der Startseite öffnet die Gesamtansicht. Sie ist die Hauptansicht des Baukastens.",
  "In der Gesamtansicht stehen alle fünfundsechzig Kompetenzen untereinander. Links siehst du die Sprungliste mit Nummer und Titel jeder Kompetenz.",
  "Rechts im Filterbereich wählst du ein oder mehrere Fächer, hier zum Beispiel Informatik und Englisch. Die Fachbeispiele werden sofort auf diese Fächer eingegrenzt, und du siehst, wie viele Beispiele übrig bleiben.",
  "In der Leiste oben wählst du den Seitentyp, also Beispiele ohne oder mit KI, und die Jahrgangsstufe. Mehrere Filter wirken zusammen: Innerhalb einer Gruppe gilt oder, zwischen den Gruppen gilt und.",
  "Mit den Inhalte-Schaltern bestimmst du, was angezeigt wird: die Hintergrundinformation zur Kompetenz, die KI-Ampel, Fachbeispiele, vorbereitende Aktivitäten, Prüfungsbausteine und der Prüfungsaufbau. So baust du dir genau die Ansicht, die du für deine Planung brauchst.",
  "Mit Format und Anforderungsbereich zeigst du nur Varianten für die Klassenarbeit oder für die Klausurersatzleistung, kurz K E L, und die passenden Prüfungsbausteine.",
  "Die Sprungliste links bringt dich mit einem Klick zu jeder Unterkompetenz, ohne lange zu scrollen.",
  "Fehlt etwas, oder ist etwas unklar? Über das Feedback-Symbol meldest du Verbesserungen direkt am Inhalt. Rückmeldungen liegen zunächst nur bei dir im Sammelkorb und werden erst gesendet oder exportiert, wenn du es auslöst.",
  "Mit Zurücksetzen löschst du alle Filter und beginnst von vorn. Bitte beachte: Die Inhalte sind ein Entwurf und noch nicht fachlich freigegeben. Viel Erfolg beim Planen mit dem LendA-Baukasten."
];
const base = (process.argv[2] || 'http://localhost:5173/').replace(/\/$/, '');
const OUT = 'docs/assets/video-archiv', TMP = '.video-tmp';
mkdirSync(OUT, { recursive: true }); rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP);
// Sprachausgabe vorab erzeugen (lokal, SAPI). Ohne deutsche Stimme entsteht ein Video ohne Ton.
const WAVS = NARR.map((_, i) => join(TMP, `narr-${i}.wav`));
let voice = null; const DUR = NARR.map(() => 0);
{
  writeFileSync(join(TMP, 'narr.json'), JSON.stringify(NARR.map((text, i) => ({ file: join(process.cwd(), WAVS[i]), text }))), 'utf8');
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'scripts/video/narrate.ps1', '-Json', join(TMP, 'narr.json')], { encoding: 'utf8' });
  if (r.status === 0) {
    voice = (r.stdout.match(/Stimme: (.*)/) || [])[1];
    WAVS.forEach((f, i) => { const b = readFileSync(f); DUR[i] = (b.length - 44) / (24000 * 2); });
  } else console.log('Keine Sprachausgabe möglich:', (r.stderr || '').split('\n')[0]);
}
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
let si = 0;
async function scene(label, secs, act) {
  endCue(); const i = si++; const s = now(); cur = { start: s, text: NARR[i], wav: voice ? WAVS[i] : null };
  secs = Math.max(secs, DUR[i] + 1.0); // Szene dauert mindestens so lange wie die Sprechzeit
  await caption(label[0], label[1]);
  if (act) await act();
  const rest = secs - (now() - s); if (rest > 0) await wait(rest);
}

await page.goto(`${base}/#/`); await page.waitForSelector('.ld'); await inject(); await wait(0.8);

await scene(['Willkommen im LendA-Baukasten', 'Alle KMK-Kompetenzen an einem Ort'], 7, async () => {
  await page.mouse.move(900, 300, { steps: 20 }); await wait(1.5);
  await page.mouse.wheel(0, 260); await wait(1.2);
});
await scene(['Der Weg ins Hauptwerkzeug', 'Ein Klick auf „LendA-Baukasten öffnen“'], 5, async () => {
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(0.4);
  await click(page.locator('a.ld-cta'), 1.2);
  await page.waitForSelector('.bk-comp'); await inject(); await wait(0.8);
});
await scene(['Die Gesamtansicht', 'Alle 65 Kompetenzen untereinander, links die Sprungliste'], 6, async () => {
  await page.mouse.move(700, 420, { steps: 15 }); await page.mouse.wheel(0, 520); await wait(1.5); await page.mouse.wheel(0, 520); await wait(1.2);
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(0.5);
});
await scene(['Fächer wählen', 'Es bleibt nur, was zum eigenen Fach passt'], 9, async () => {
  const fp = page.locator('aside, .filter-panel, [aria-label*="Filter"]').first();
  for (const n of ['Informatik', 'Englisch']) await click(page.getByRole('checkbox', { name: new RegExp('^' + n) }).first(), 0.6);
  await wait(1.2);
});
await scene(['Jahrgang und KI-Modus', 'Ohne KI, Mit KI, Jahrgangsstufen: oben in der Leiste'], 9, async () => {
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(0.3);
  await click(seg("Mit KI"), 1.0);
  await click(seg("Mit KI"), 0.6);
  await click(seg("9–10"), 1.2);
});
await scene(['Inhalte ein- und ausblenden', 'Info, KI-Ampel, Aktivitäten, Prüfungsbausteine, Prüfungsaufbau'], 11, async () => {
  await click(seg("Info"), 1.6);
  await click(seg("KI-Ampel"), 1.6);
  await click(seg("Prüfungsaufbau"), 2.4);
});
await scene(['Prüfungsformat wählen', 'KA oder KEL, Anforderungsbereiche I bis III'], 7, async () => {
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(0.3);
  await click(seg('KA'), 1.0);
  await click(seg('II'), 1.2);
});
await scene(['Zur Kompetenz springen', 'Sprungliste links: Nummer und voller Titel'], 7, async () => {
  const link = page.locator('.jump-list a', { hasText: '3.1.1' }).first();
  await click(link, 1.4);
});
await scene(['Rückmelden', 'Feedback direkt am Inhalt, gesammelt im Sammelkorb'], 8, async () => {
  await click(seg('Fachbeispiele'), 1.0);
  const fb = page.locator('.bk-comp .card .fb-btn').first();
  await click(fb, 1.2);
  await page.keyboard.press('Escape'); await wait(0.6);
});
await scene(['Los geht’s', 'Alle Filter lassen sich mit „Zurücksetzen“ löschen'], 6, async () => {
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
// Tonspur: Sprechsegmente an den Szenenanfängen platzieren (24 kHz, 16 bit, mono) und als WAV schreiben.
const SR = 24000, LEAD = 0.35;
let audio = null;
if (voice) {
  const total = Math.ceil((cues.at(-1).end + 0.5) * SR) * 2; const pcm = Buffer.alloc(total);
  for (const c of cues) { if (!c.wav) continue; const d = readFileSync(c.wav).subarray(44); d.copy(pcm, Math.round((c.start + LEAD) * SR) * 2, 0, Math.min(d.length, total - Math.round((c.start + LEAD) * SR) * 2)); }
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  audio = join(TMP, 'audio.wav'); writeFileSync(audio, Buffer.concat([h, pcm]));
}
// ffmpeg suchen: PATH, Hermes-Tools, sonst das von Playwright mitgelieferte (nur Video, kein Audio-Encoder).
const cand = [];
try { cand.push(...readdirSync(join(process.env.LOCALAPPDATA || '', 'hermes/tools')).filter((x) => x.startsWith('ffmpeg')).map((x) => join(process.env.LOCALAPPDATA, 'hermes/tools', x, 'bin/ffmpeg.exe'))); } catch {}
cand.push('ffmpeg');
const has = (f, enc) => { const r = spawnSync(f, ['-hide_banner', '-encoders'], { encoding: 'utf8' }); return r.status === 0 && r.stdout.includes(enc); };
let ff = cand.find((f) => has(f, 'libvpx-vp9') && (!audio || has(f, 'libopus')));
if (!ff) for (const r of [process.env.PLAYWRIGHT_BROWSERS_PATH, join(process.env.LOCALAPPDATA || '', 'ms-playwright'), join(process.env.HOME || '', '.cache/ms-playwright')].filter(Boolean)) { try { const d = readdirSync(r).find((x) => x.startsWith('ffmpeg')); if (d) { const f = readdirSync(join(r, d)).find((x) => x.startsWith('ffmpeg')); if (f) { ff = join(r, d, f); audio = null; break; } } } catch {} }
const args = ['-y', '-loglevel', 'error', '-i', join(TMP, 'raw.webm'), ...(audio ? ['-i', audio] : []), '-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', '-r', '25', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', ...(audio ? ['-c:a', 'libopus', '-b:a', '40k', '-ac', '1', '-shortest'] : ['-an']), join(OUT, 'erklaervideo.webm')];
const enc = ff && spawnSync(ff, args);
if (!enc || enc.status !== 0) { console.log('ffmpeg nicht nutzbar, Rohaufnahme wird verwendet'); renameSync(join(TMP, 'raw.webm'), join(OUT, 'erklaervideo.webm')); }
console.log('Stimme:', voice || 'keine', '| Audio im Video:', !!audio);
const ts = (s) => { const m = Math.floor(s / 60), x = s - m * 60; return `${String(m).padStart(2, '0')}:${x.toFixed(3).padStart(6, '0')}`; };

writeFileSync(join(OUT, 'erklaervideo.vtt'), 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join('\n'), 'utf8');
console.log('Video:', (statSync(join(OUT, 'erklaervideo.webm')).size / 1048576).toFixed(2), 'MB, Länge ca.', cues.at(-1).end.toFixed(0), 's, Szenen:', cues.length);
