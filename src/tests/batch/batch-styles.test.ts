/**
 * Batch Style Template Test
 * 
 * Takes a reference image and runs it through ALL style templates from cases.json,
 * generating a visual HTML report showing every result.
 * 
 * Usage:
 *   GEMINI_API_KEY=sk-xxx npx vitest run src/tests/batch/batch-styles.test.ts --timeout=600000
 * 
 * Options:
 *   --smoke  Only runs first 3 templates (for quick verification)
 * 
 * Config via environment:
 *   BATCH_INPUT_IMAGE  — path to reference image (default: ./batch-test-input.png)
 *   BATCH_OUTPUT_DIR  — output directory (default: ./batch-output)
 *   BATCH_CONCURRENCY — parallel API calls (default: 2)
 */

import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import casesData from '../../cases.json';

// ─── Config ──────────────────────────────────────────
const IS_SMOKE = process.argv.includes('--smoke');
const INPUT_IMAGE = process.env.BATCH_INPUT_IMAGE || './batch-test-input.png';
const OUTPUT_DIR = process.env.BATCH_OUTPUT_DIR || './batch-output';
const CONCURRENCY = parseInt(process.env.BATCH_CONCURRENCY || '2', 10);
const API_KEY = process.env.GEMINI_API_KEY;
const RUN_ID = `run-${Date.now()}`;
const RUN_DIR = path.join(OUTPUT_DIR, RUN_ID);

const templates = casesData as Array<{ style: string; prompt: string; url: string }>;
const selectedTemplates = IS_SMOKE ? templates.slice(0, 3) : templates;

describe.skipIf(!API_KEY)('Batch Style Templates', () => {
  let ai: GoogleGenAI;
  let inputBase64: string;
  let inputMimeType: string;
  let passed = 0;
  let failed = 0;
  let skipped = 0;
  const results: Array<{
    index: number;
    style: string;
    status: 'passed' | 'failed' | 'skipped';
    outputPath?: string;
    error?: string;
  }> = [];

  beforeAll(async () => {
    // Validate / create test input image
    if (!fs.existsSync(INPUT_IMAGE)) {
      console.log(`\n📸 Input image not found at ${INPUT_IMAGE}, creating a test image...`);
      const dir = path.dirname(INPUT_IMAGE);
      if (dir) fs.mkdirSync(dir, { recursive: true });

      const minimalPNG = Buffer.from([
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
        0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
        0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
        0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41,
        0x54, 0x08, 0xD7, 0x63, 0xF8, 0xCF, 0xC0, 0x00,
        0x00, 0x00, 0x03, 0x00, 0x01, 0x26, 0xE0, 0x10,
        0x97, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E,
        0x44, 0xAE, 0x42, 0x60, 0x82,
      ]);
      fs.writeFileSync(INPUT_IMAGE, minimalPNG);
      console.log(`   Created fallback image at ${INPUT_IMAGE}`);
      console.log('   ⚠️  Replace it with a real image for meaningful results!\n');
    }

    const buf = fs.readFileSync(INPUT_IMAGE);
    inputBase64 = buf.toString('base64');
    inputMimeType = INPUT_IMAGE.endsWith('.png') ? 'image/png' : 'image/jpeg';

    ai = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: { headers: { 'User-Agent': 'banai-batch-test' } },
    });

    fs.mkdirSync(RUN_DIR, { recursive: true });

    console.log(`\n🧪 Batch Style Template Test`);
    console.log(`   Input: ${INPUT_IMAGE} (${(buf.length / 1024).toFixed(1)} KB)`);
    console.log(`   Templates: ${selectedTemplates.length}${IS_SMOKE ? ' (smoke mode)' : ' (full)'}`);
    console.log(`   Concurrency: ${CONCURRENCY}`);
    console.log(`   Output: ${RUN_DIR}/\n`);
  }, 10000);

  it('should generate all style templates', async () => {
    const startTime = Date.now();

    for (let i = 0; i < selectedTemplates.length; i += CONCURRENCY) {
      const batch = selectedTemplates.slice(i, i + CONCURRENCY);
      await Promise.allSettled(
        batch.map((template, batchIdx) => generateOne(template, i + batchIdx))
      );
    }

    const elapsed = ((Date.now() - startTime) / 1000 / 60).toFixed(1);

    writeReport(elapsed);

    fs.writeFileSync(
      path.join(RUN_DIR, 'results.json'),
      JSON.stringify(results, null, 2)
    );

    console.log(`\n📊 Report: ${path.join(RUN_DIR, 'report.html')}`);
    console.log(`⏱  Time: ${elapsed} min`);
    console.log(`✅ Passed: ${passed}`);
    if (failed > 0) console.log(`❌ Failed: ${failed}`);
    if (skipped > 0) console.log(`⏭️ Skipped: ${skipped}`);
    console.log(`📁 Images: ${RUN_DIR}/\n`);

    expect(passed + failed + skipped).toBe(selectedTemplates.length);
  }, 600000);

  async function generateOne(template: typeof selectedTemplates[0], index: number) {
    const safeName = template.style
      .replace(/[<>:"/\\|?*]/g, '_')
      .replace(/\s+/g, '_')
      .slice(0, 60);
    const outputPath = path.join(RUN_DIR, `${String(index).padStart(3, '0')}_${safeName}.png`);

    process.stdout.write(`   [${index + 1}/${selectedTemplates.length}] ${template.style}... `);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { mimeType: inputMimeType, data: inputBase64 } },
            { text: template.prompt },
          ],
        },
        config: { imageConfig: { aspectRatio: '1:1' } },
      });

      const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
      if (!part?.inlineData?.data) {
        console.log('⚠️  no image');
        failed++;
        results.push({ index, style: template.style, status: 'failed', error: 'No image in response' });
        return;
      }

      fs.writeFileSync(outputPath, Buffer.from(part.inlineData.data, 'base64'));
      console.log('✅');
      passed++;
      results.push({ index, style: template.style, status: 'passed', outputPath });
    } catch (err: any) {
      console.log(`❌ ${err.message?.slice(0, 60)}`);
      failed++;
      results.push({ index, style: template.style, status: 'failed', error: err.message });
    }
  }

  function writeReport(elapsed: string) {
    const rows = results.map(r => {
      const relPath = r.outputPath ? path.relative(RUN_DIR, r.outputPath) : '';
      const badge = r.status === 'passed' ? '✅' : r.status === 'failed' ? '❌' : '⏭️';
      const img = r.outputPath && fs.existsSync(r.outputPath)
        ? `<img src="${relPath}" style="max-width:200px;max-height:200px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.15);" />`
        : '<span style="color:#999">—</span>';
      const error = r.error ? `<br/><span style="font-size:11px;color:#e74c3c">${r.error.slice(0, 100)}</span>` : '';
      return `<tr>
        <td>${r.index + 1}</td>
        <td><strong>${r.style}</strong>${error}</td>
        <td style="text-align:center">${badge}</td>
        <td style="text-align:center">${img}</td>
      </tr>`;
    }).join('\n');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BanAI — Batch Style Template Results</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #1a1a2e;
      color: #e0e0e0;
      padding: 40px;
    }
    h1 {
      font-size: 28px;
      margin-bottom: 8px;
      background: linear-gradient(135deg, #ffe245, #4ce346);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .subtitle { color: #888; margin-bottom: 30px; font-size: 14px; }
    .summary { display: flex; gap: 16px; margin-bottom: 30px; flex-wrap: wrap; }
    .stat { background: #16213e; padding: 12px 20px; border-radius: 10px; font-size: 14px; font-weight: 600; border: 1px solid #2a2a4a; }
    .stat.passed { border-color: #4ce346; color: #4ce346; }
    .stat.failed { border-color: #e74c3c; color: #e74c3c; }
    table { width: 100%; border-collapse: collapse; background: #16213e; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.3); }
    th { background: #0f3460; padding: 14px 16px; text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #a0a0c0; font-weight: 600; }
    td { padding: 16px; border-top: 1px solid #2a2a4a; font-size: 13px; vertical-align: middle; }
    tr:hover { background: #1a1a3e; }
    img { transition: transform 0.2s; }
    img:hover { transform: scale(2.5); z-index: 10; position: relative; }
  </style>
</head>
<body>
  <h1>🎨 BanAI — Batch Style Template Results</h1>
  <p class="subtitle">Source: <code>${INPUT_IMAGE}</code> · ${selectedTemplates.length} templates · ${new Date().toISOString().split('T')[0]} · Run: ${RUN_ID}</p>
  <div class="summary">
    <div class="stat ${passed > 0 ? 'passed' : ''}">✅ ${passed} Passed</div>
    <div class="stat ${failed > 0 ? 'failed' : ''}">❌ ${failed} Failed</div>
    <div class="stat">⏱️ ${elapsed} min</div>
    <div class="stat">📁 ${selectedTemplates.length} templates</div>
  </div>
  <table>
    <thead><tr><th style="width:40px">#</th><th>Style</th><th style="width:60px">Status</th><th style="width:220px">Result</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p style="margin-top:20px;color:#666;font-size:12px;">Generated by BanAI Batch Test — Hover over images to zoom</p>
</body>
</html>`;

    fs.writeFileSync(path.join(RUN_DIR, 'report.html'), html);
  }
});
