// Erzeugt die Anleitungs-Screenshots der Startseite aus der laufenden App (lokal, nichts Externes).
// Aufruf: dev-Server starten (npm run dev), dann `node scripts/screenshots/guide.mjs [URL]`.
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';

const base = (process.argv[2] || 'http://localhost:5173/').replace(/\/$/, '');
mkdirSync('public/guide', { recursive: true });
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ channel: 'msedge' }); }
const dims = {};
const state = (parts, filters = {}) => ({ schemaVersion: 1, filters: { subjects: [], grades: [], modes: [], areas: [], formats: [], afb: [], parts, ...filters }, favorites: [], notes: {}, prefs: { textSize: 'normal', reducedMotion: false, filterOpen: true, navOpen: true, mailTo: '' } });

async function open(st, w = 1440, h = 900) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, locale: 'de-DE' });
  await ctx.addInitScript((s) => { localStorage.setItem('lenda.userstate', JSON.stringify(s)); localStorage.removeItem('lenda.feedback'); }, st);
  const page = await ctx.newPage();
  await page.goto(`${base}/#/baukasten`); await page.waitForSelector('.bk-comp'); await page.waitForTimeout(700);
  return { ctx, page };
}
async function shot(name, locator, maxH = Infinity) {
  const path = `public/guide/${name}.png`;
  const b = await locator.boundingBox(); const h = Math.min(b.height, maxH);
  await locator.page().screenshot({ path, clip: { x: b.x, y: b.y, width: b.width, height: h } });
  dims[name] = { w: Math.round(b.width), h: Math.round(h) };
}

{ // 1 Leiste mit Toggles (ein paar Auswahlen)
  const { ctx, page } = await open(state(['info', 'ampel'], { modes: ['mitki'], grades: ['9-10'] }));
  await shot('leiste', page.locator('.bk-bar'));
  await shot('filterpanel', page.locator('aside.filter-col'), 640);
  await shot('sprungliste', page.locator('nav.nav-col'), 560);
  await shot('info-ampel', page.locator('.bk-comp').first());
  // 2 Kompaktleiste mit Overlay
  await page.evaluate(() => window.scrollTo(0, 2600)); await page.waitForTimeout(600);
  await page.locator('.bk-fbtn').click(); await page.waitForTimeout(300);
  const bar = await page.locator('.bk-compact-bar').boundingBox(); const ov = await page.locator('.bk-overlay').boundingBox();
  const clip = { x: bar.x, y: bar.y, width: bar.width, height: ov.y + ov.height - bar.y + 6 };
  await page.screenshot({ path: 'public/guide/kompaktleiste.png', clip }); dims.kompaktleiste = { w: Math.round(clip.width), h: Math.round(clip.height) };
  await ctx.close();
}
await browser.close();
writeFileSync('src/components/landing/guideImages.ts', `// erzeugt von scripts/screenshots/guide.mjs\nexport const GUIDE_DIMS: Record<string, { w: number; h: number }> = ${JSON.stringify(dims, null, 2)};\n`);
console.log(dims);
