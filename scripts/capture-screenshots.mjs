/**
 * Capture clean screenshots of BanAI for README.
 * Run: node scripts/capture-screenshots.mjs
 * Requires: npm install -D playwright (already installed)
 */
import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '..', 'assets', 'screenshots');
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
await page.waitForTimeout(2500);

// Helper: click nav button by text (force to bypass overlay)
async function clickNav(text) {
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  const btn = page.locator('nav button').filter({ hasText: text });
  await btn.waitFor({ state: 'visible', timeout: 5000 });
  await btn.click({ force: true });
  await page.waitForTimeout(500);
}

// 1. Empty canvas, AI tab
await clickNav('AI Images');
await page.screenshot({ path: path.join(OUT, '01-canvas-empty.png') });
console.log('✓ 01-canvas-empty.png');

// 2. Templates tab
await clickNav('Templates');
await page.screenshot({ path: path.join(OUT, '02-templates.png') });
console.log('✓ 02-templates.png');

// 3. Layouts tab
await clickNav('Layouts');
await page.screenshot({ path: path.join(OUT, '03-layouts.png') });
console.log('✓ 03-layouts.png');

// 4. Layers tab (Elements)
await clickNav('Elements');
await page.screenshot({ path: path.join(OUT, '04-layers.png') });
console.log('✓ 04-layers.png');

// 5. Settings modal
await clickNav('Settings');
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(OUT, '05-settings.png') });
console.log('✓ 05-settings.png');

// 6. Back to AI tab (Escape closes settings now)
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
await clickNav('AI Images');
await page.screenshot({ path: path.join(OUT, '06-ai-studio.png') });
console.log('✓ 06-ai-studio.png');

await browser.close();
console.log('\n✅ All 6 screenshots captured in assets/screenshots/');
