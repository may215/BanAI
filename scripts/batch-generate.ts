/**
 * Batch Style Template Generator
 * 
 * Takes an input image and generates it through all 100+ style templates.
 * 
 * Usage:
 *   export GEMINI_API_KEY=your_key_here
 *   npx tsx scripts/batch-generate.ts --input ./my-image.jpg [--output ./output] [--concurrent 3]
 * 
 * Flags:
 *   --input       Path to the reference image (required)
 *   --output      Output directory (default: ./batch-output)
 *   --concurrent  Number of concurrent API calls (default: 2, be respectful of rate limits)
 *   --start       Start index (for resuming)
 *   --end         End index (for testing a subset)
 */

import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

// ─── Config ──────────────────────────────────────────
const args = process.argv.slice(2);
const getArg = (flag: string, fallback?: string): string | undefined => {
  const idx = args.indexOf(flag);
  return idx >= 0 ? args[idx + 1] : fallback;
};

const INPUT_PATH = getArg('--input');
const OUTPUT_DIR = getArg('--output', './batch-output');
const CONCURRENCY = parseInt(getArg('--concurrent', '2') || '2', 10);
const START_IDX = parseInt(getArg('--start', '0') || '0', 10);
const END_IDX = parseInt(getArg('--end', '999') || '999', 10);

const API_KEY = process.env.GEMINI_API_KEY;

// ─── Validate ────────────────────────────────────────
if (!INPUT_PATH) {
  console.error('❌ Required: --input <path-to-image>');
  console.error('   Optional: --output, --concurrent, --start, --end');
  process.exit(1);
}

if (!API_KEY) {
  console.error('❌ GEMINI_API_KEY environment variable is not set');
  process.exit(1);
}

if (!fs.existsSync(INPUT_PATH)) {
  console.error(`❌ Input file not found: ${INPUT_PATH}`);
  process.exit(1);
}

// ─── Load cases ──────────────────────────────────────
const casesPath = path.join(process.cwd(), 'src', 'cases.json');
const cases: Array<{ style: string; prompt: string; url: string }> = JSON.parse(
  fs.readFileSync(casesPath, 'utf-8')
);

const filteredCases = cases.slice(START_IDX, END_IDX + 1);
console.log(`📋 Loaded ${cases.length} templates, running ${filteredCases.length} (index ${START_IDX}-${Math.min(END_IDX, cases.length - 1)})`);

// ─── Setup AI ────────────────────────────────────────
const ai = new GoogleGenAI({
  apiKey: API_KEY,
  httpOptions: { headers: { 'User-Agent': 'banai-batch' } },
});

// ─── Read input image ────────────────────────────────
const imageBuffer = fs.readFileSync(INPUT_PATH);
const mimeType = INPUT_PATH.endsWith('.png') ? 'image/png' : 'image/jpeg';
const base64Image = imageBuffer.toString('base64');
const dataUrl = `data:${mimeType};base64,${base64Image}`;

// ─── Ensure output dir ───────────────────────────────
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// ─── Generate markdown report ────────────────────────
function appendReport(style: string, status: string, url?: string) {
  const reportPath = path.join(OUTPUT_DIR, 'REPORT.md');
  const line = url
    ? `| ${style.replace(/[|]/g, '\\|')} | ✅ | ![img](${url}) |\n`
    : `| ${style.replace(/[|]/g, '\\|')} | ❌ ${status} | — |\n`;
  fs.appendFileSync(reportPath, line);
}

// ─── Generate a single template ──────────────────────
async function generateTemplate(
  template: typeof filteredCases[0],
  index: number,
  total: number
): Promise<void> {
  const safeName = template.style.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
  const outputPath = path.join(OUTPUT_DIR, `${String(index).padStart(3, '0')}_${safeName}.png`);
  const reportPath = path.join(OUTPUT_DIR, 'REPORT.md');

  // Skip if already exists (resume support)
  if (fs.existsSync(outputPath)) {
    console.log(`  ⏭  [${index + 1}/${total}] ${template.style} — already exists, skipping`);
    return;
  }

  process.stdout.write(`  🎨 [${index + 1}/${total}] ${template.style}... `);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Image,
            },
          },
          { text: template.prompt },
        ],
      },
      config: {
        imageConfig: { aspectRatio: '1:1' },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (!part?.inlineData?.data) {
      console.log('⚠️  No image in response');
      appendReport(template.style, 'No image in response');
      return;
    }

    const imgBuffer = Buffer.from(part.inlineData.data, 'base64');
    fs.writeFileSync(outputPath, imgBuffer);
    console.log('✅ saved');
    appendReport(template.style, 'success', `./${path.basename(outputPath)}`);
  } catch (err: any) {
    console.log(`❌ ${err.message?.slice(0, 60)}`);
    appendReport(template.style, err.message || 'Error');
  }
}

// ─── Batch with concurrency control ──────────────────
async function run() {
  // Initialize report
  const reportPath = path.join(OUTPUT_DIR, 'REPORT.md');
  fs.writeFileSync(reportPath, `# Batch Generation Report\n\nRan ${filteredCases.length} templates on \`${INPUT_PATH}\`\n\n| Style | Status | Result |\n|-------|--------|--------|\n`);

  console.log(`\n🚀 Starting batch generation with concurrency ${CONCURRENCY}`);
  console.log(`   Input: ${INPUT_PATH}`);
  console.log(`   Output: ${OUTPUT_DIR}`);
  console.log(`   Templates: ${filteredCases.length}\n`);

  const startTime = Date.now();
  let completed = 0;
  let failed = 0;

  // Process in batches
  for (let i = 0; i < filteredCases.length; i += CONCURRENCY) {
    const batch = filteredCases.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(
      batch.map((t, bi) => generateTemplate(t, i + bi, filteredCases.length))
    );
    results.forEach(r => {
      if (r.status === 'fulfilled') completed++;
      else failed++;
    });
  }

  const elapsed = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
  console.log(`\n✅ Done in ${elapsed} min`);
  console.log(`   Completed: ${completed}, Failed: ${failed}`);
  console.log(`   Report: ${reportPath}`);
  console.log(`   Images: ${OUTPUT_DIR}/`);
}

run().catch(console.error);
