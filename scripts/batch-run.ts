/**
 * Batch Style Template Generator
 * 
 * Takes a reference image and generates it through all 100+ style templates
 * from cases.json using the Gemini 2.5 Flash Image model.
 * 
 * Usage:
 *   # Run all templates (requires GEMINI_API_KEY)
 *   GEMINI_API_KEY=sk-xxx npx tsx scripts/batch-run.ts ./my-image.jpg
 * 
 *   # Run in smoke-test mode (first 3 templates, no API key needed for dry-run)
 *   npx tsx scripts/batch-run.ts ./my-image.jpg --smoke
 * 
 *   # Resume from index, control concurrency
 *   GEMINI_API_KEY=sk-xxx npx tsx scripts/batch-run.ts ./my-image.jpg --start 44 --concurrent 3
 * 
 * Output:
 *   ./batch-output/          — all generated images
 *   ./batch-output/REPORT.md — markdown report with status per template
 */

import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const INPUT_PATH = args.find(a => !a.startsWith('--'));
const SMOKE = args.includes('--smoke');
const CONCURRENCY = parseInt(args.find(a => a.startsWith('--concurrent='))?.split('=')[1] || '2', 10);
const START_IDX = parseInt(args.find(a => a.startsWith('--start='))?.split('=')[1] || '0', 10);
const END_IDX = parseInt(args.find(a => a.startsWith('--end='))?.split('=')[1] || '999', 10);

const API_KEY = process.env.GEMINI_API_KEY;
const OUTPUT_DIR = './batch-output';

if (!INPUT_PATH) {
  console.error('Usage: GEMINI_API_KEY=xxx npx tsx scripts/batch-run.ts <image-path> [--smoke] [--concurrent=N] [--start=N]');
  process.exit(1);
}

if (!SMOKE && !API_KEY) {
  console.error('Error: GEMINI_API_KEY environment variable is required unless using --smoke mode');
  process.exit(1);
}

if (!fs.existsSync(INPUT_PATH)) {
  console.error(`Input file not found: ${INPUT_PATH}`);
  process.exit(1);
}

// Load templates
const cases: Array<{ style: string; prompt: string; url: string }> = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'src', 'cases.json'), 'utf-8')
);

const range = cases.slice(SMOKE ? 0 : START_IDX, SMOKE ? 3 : Math.min(END_IDX + 1, cases.length));
const total = range.length;

console.log(`\n📋 Loaded ${cases.length} templates, running ${total}`);
console.log(`   Input: ${INPUT_PATH}`);
console.log(`   Output: ${OUTPUT_DIR}`);
console.log(`   Concurrency: ${SMOKE ? 1 : CONCURRENCY}`);
console.log(`   Mode: ${SMOKE ? '🔥 SMOKE (3 templates, dry-run without API key)' : '🚀 FULL'}\n`);

// Read input
const imageBuffer = fs.readFileSync(INPUT_PATH);
const mimeType = INPUT_PATH.endsWith('.png') ? 'image/png' : 'image/jpeg';
const base64Image = imageBuffer.toString('base64');

// Ensure output
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Init report
const reportPath = path.join(OUTPUT_DIR, 'REPORT.md');
const mode = SMOKE ? `🔍 Smoke test — first ${total} of ${cases.length} templates` : `✅ Full run — all ${total} templates`;
fs.writeFileSync(reportPath, [
  `# Batch Style Template Generation Report`,
  ``,
  `**Source:** ${INPUT_PATH}  `,
  `**Date:** ${new Date().toISOString().split('T')[0]}  `,
  `**Total:** ${total} templates  `,
  `**Mode:** ${mode}  `,
  ``,
  `| # | Style | Status | Result |`,
  `|---|-------|--------|--------|`,
  ``,
].join('\n'));

// Generate
import { GoogleGenAI } from '@google/genai';

const ai = !SMOKE
  ? new GoogleGenAI({ apiKey: API_KEY, httpOptions: { headers: { 'User-Agent': 'banai-batch' } } })
  : null;

async function processOne(template: typeof range[0], i: number): Promise<void> {
  const idx = SMOKE ? i : START_IDX + i;
  const safeName = template.style
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 60);
  const outputPath = path.join(OUTPUT_DIR, `${String(idx).padStart(3, '0')}_${safeName}.png`);

  if (SMOKE) {
    console.log(`  [${idx + 1}/${cases.length}] 📝 ${template.style}`);
    console.log(`       Prompt: ${template.prompt.slice(0, 80)}...`);
    fs.appendFileSync(reportPath,
      `| ${idx + 1} | ${template.style.replace(/[|]/g, '\\|')} | 🏁 Dry-run | — |\n`);
    return;
  }

  if (fs.existsSync(outputPath)) {
    console.log(`  [${idx + 1}/${total}] ⏭  ${template.style} — exists`);
    fs.appendFileSync(reportPath,
      `| ${idx + 1} | ${template.style.replace(/[|]/g, '\\|')} | ⏭️ Skipped | ![](${path.relative(OUTPUT_DIR, outputPath)}) |\n`);
    return;
  }

  process.stdout.write(`  [${idx + 1}/${total}] 🎨 ${template.style}... `);

  try {
    const response = await ai!.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Image } },
          { text: template.prompt },
        ],
      },
      config: { imageConfig: { aspectRatio: '1:1' } },
    });

    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (!part?.inlineData?.data) {
      console.log('⚠️  No image in response');
      fs.appendFileSync(reportPath, `| ${idx + 1} | ${template.style.replace(/[|]/g, '\\|')} | ⚠️ No image | — |\n`);
      return;
    }

    fs.writeFileSync(outputPath, Buffer.from(part.inlineData.data, 'base64'));
    console.log('✅');
    fs.appendFileSync(reportPath,
      `| ${idx + 1} | ${template.style.replace(/[|]/g, '\\|')} | ✅ | ![${template.style}](${path.relative(OUTPUT_DIR, outputPath)}) |\n`);
  } catch (err: any) {
    console.log(`❌ ${err.message?.slice(0, 80)}`);
    fs.appendFileSync(reportPath, `| ${idx + 1} | ${template.style.replace(/[|]/g, '\\|')} | ❌ ${err.message?.slice(0, 50).replace(/[|]/g, '\\|')} | — |\n`);
  }
}

async function run() {
  const start = Date.now();
  let completed = 0;
  let failed = 0;

  for (let i = 0; i < range.length; i += SMOKE ? 1 : CONCURRENCY) {
    const batch = range.slice(i, i + (SMOKE ? 1 : CONCURRENCY));
    const results = await Promise.allSettled(batch.map((t, bi) => processOne(t, i + bi)));
    results.forEach(r => r.status === 'fulfilled' ? completed++ : failed++);
  }

  const elapsed = ((Date.now() - start) / 1000 / 60).toFixed(1);

  // Write summary
  fs.appendFileSync(reportPath, [
    ``,
    `---`,
    ``,
    `## Summary`,
    ``,
    `| Metric | Value |`,
    `|--------|-------|`,
    `| Source image | \`${INPUT_PATH}\` |`,
    `| Total templates | ${total} |`,
    `| Completed | ${completed} |`,
    `| Failed | ${failed} |`,
    `| Time | ${elapsed} min |`,
    `| Date | ${new Date().toISOString().split('T')[0]} |`,
    ``,
  ].join('\n'));

  console.log(`\n✅ Done in ${elapsed} min`);
  console.log(`   ${completed} completed, ${failed} failed`);
  console.log(`   Report: ${reportPath}`);
  console.log(`   Images: ${OUTPUT_DIR}/\n`);
}

run().catch(console.error);
