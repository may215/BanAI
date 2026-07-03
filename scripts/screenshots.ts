/**
 * Takes screenshots of BanAI for the README.
 * Uses page.evaluate to set state directly, avoiding UI click issues.
 * Usage: npx tsx scripts/screenshots.ts
 */
import { chromium } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const URL = 'http://localhost:3000';
const OUTPUT = './assets/screenshots';

const SCREENS: Array<{
  name: string;
  desc: string;
  setup?: string; // JS code to run before screenshot
}> = [
  {
    name: '01-canvas-empty',
    desc: 'Empty canvas with AI panel — the starting workspace',
    setup: `window.__setActiveTab && window.__setActiveTab('ai')`,
  },
  {
    name: '02-templates',
    desc: '100+ style templates panel for one-click AI transformations',
    setup: `window.__setActiveTab && window.__setActiveTab('templates')`,
  },
  {
    name: '03-layouts',
    desc: 'Layout presets — Bento, Hero, Split, Magazine and more',
    setup: `window.__setActiveTab && window.__setActiveTab('layouts')`,
  },
  {
    name: '04-layers',
    desc: 'Layer management — reorder, lock, hide, and delete elements',
    setup: `window.__setActiveTab && window.__setActiveTab('elements')`,
  },
  {
    name: '05-inspector',
    desc: 'Canvas properties — size, background color, grid and texture overlays',
    setup: `window.__setActiveTab && window.__setActiveTab('ai')`,
  },
  {
    name: '06-settings',
    desc: 'AI provider configuration — Google Gemini, OpenAI, or local models',
    setup: `window.__setIsSettingsOpen && window.__setIsSettingsOpen(true)`,
  },
  {
    name: '07-magic-prompt',
    desc: 'Floating Magic Prompt bar and canvas zoom/pan controls',
    setup: `window.__setActiveTab && window.__setActiveTab('ai');
      window.__setIsSettingsOpen && window.__setIsSettingsOpen(false);`,
  },
];

async function main() {
  fs.mkdirSync(OUTPUT, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Inject helper functions into the page so we can control state from evaluate
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  // Expose state setters by injecting a script that captures context dispatch
  await page.evaluate(() => {
    // We'll wait for the app to render, then monkey-patch the window
    // with access to context setters. These will be set by the app on mount.
    window.__setActiveTab = (tab: string) => {};
    window.__setIsSettingsOpen = (open: boolean) => {};
    window.__addToast = (msg: string) => {};
  });

  // Reload so the app can pick up the window hooks
  // Actually, we need the React app to set these. Let me use a different approach:
  // directly manipulate localStorage and reload.

  // First screenshot: just the app as-is
  for (const screen of SCREENS) {
    // Reset to clean state before each screenshot
    // Use dispatchEvent to simulate clicking
    await page.evaluate((setup) => {
      // Clear any open modals
      const esc = new KeyboardEvent('keydown', { key: 'Escape' });
      document.dispatchEvent(esc);
    }, screen.setup);

    await page.waitForTimeout(200);

    // Now click sidebar buttons directly
    if (screen.name === '02-templates') {
      const buttons = page.locator('button');
      const count = await buttons.count();
      for (let i = 0; i < count; i++) {
        const text = await buttons.nth(i).textContent();
        if (text?.includes('Templates')) {
          await buttons.nth(i).click({ force: true });
          break;
        }
      }
    } else if (screen.name === '03-layouts') {
      const buttons = page.locator('button');
      const count = await buttons.count();
      for (let i = 0; i < count; i++) {
        const text = await buttons.nth(i).textContent();
        if (text?.includes('Layouts')) {
          await buttons.nth(i).click({ force: true });
          break;
        }
      }
    } else if (screen.name === '04-layers') {
      const buttons = page.locator('button');
      const count = await buttons.count();
      for (let i = 0; i < count; i++) {
        const text = await buttons.nth(i).textContent();
        if (text?.includes('Elements')) {
          await buttons.nth(i).click({ force: true });
          break;
        }
      }
    } else if (screen.name === '06-settings') {
      const buttons = page.locator('button');
      const count = await buttons.count();
      for (let i = 0; i < count; i++) {
        const text = await buttons.nth(i).textContent();
        if (text?.trim() === 'Settings') {
          await buttons.nth(i).click({ force: true });
          break;
        }
      }
    } else if (screen.name === '05-inspector' || screen.name === '07-magic-prompt') {
      // Reset to AI tab
      const buttons = page.locator('button');
      const count = await buttons.count();
      for (let i = 0; i < count; i++) {
        const text = await buttons.nth(i).textContent();
        if (text?.includes('AI Images')) {
          await buttons.nth(i).click({ force: true });
          break;
        }
      }
    }

    await page.waitForTimeout(500);

    const filePath = path.join(OUTPUT, `${screen.name}.png`);
    await page.screenshot({ path: filePath, fullPage: false });
    console.log(`📸 ${filePath} — ${screen.desc}`);
  }

  await browser.close();
  console.log(`\n✅ All screenshots saved to ${OUTPUT}/`);
  console.log('   (Use force:true to bypass overlay issues)');
}

main().catch(console.error);
