#!/usr/bin/env bash
set -euo pipefail

# Batch test wrapper — generates a small test image and runs it through templates
# 
# Quick smoke test (first 3 templates):
#   bash scripts/batch-test.sh --smoke
#
# Full run (all templates):
#   GEMINI_API_KEY=your_key_here bash scripts/batch-test.sh

SMOKE=""
ARGS=""

for arg in "$@"; do
  if [ "$arg" = "--smoke" ]; then
    SMOKE="--smoke"
  else
    ARGS="$ARGS $arg"
  fi
done

# Create a small test image if none provided
TEST_IMAGE="./batch-test-input.png"
if [ ! -f "$TEST_IMAGE" ]; then
  echo "📸 Creating test input image (a simple colored square)..."
  # Generate a 256x256 PNG with ImageMagick or a Node fallback
  if command -v magick &>/dev/null; then
    magick -size 256x256 xc:"#FF6B6B" -fill white -gravity center -pointsize 30 -annotate 0 "BanAI" "$TEST_IMAGE"
  else
    # Node fallback
    node -e "
      const { createCanvas } = (() => { try { return require('canvas'); } catch { return { createCanvas: null }; } })();
      if (!createCanvas) {
        // Write a minimal 1x1 red PNG manually
        const fs = require('fs');
        // 1x1 red pixel PNG
        const buf = Buffer.from([
          0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A, // PNG header
          0x00,0x00,0x00,0x0D,0x49,0x48,0x44,0x52, // IHDR
          0x00,0x00,0x00,0x01,0x00,0x00,0x00,0x01,
          0x08,0x02,0x00,0x00,0x00,0x90,0x77,0x53,
          0xDE,0x00,0x00,0x00,0x0C,0x49,0x44,0x41, // IDAT
          0x54,0x08,0xD7,0x63,0xF8,0xCF,0xC0,0x00,
          0x00,0x00,0x03,0x00,0x01,0x26,0xE0,0x10,
          0x97,0x00,0x00,0x00,0x00,0x49,0x45,0x4E, // IEND
          0x44,0xAE,0x42,0x60,0x82
        ]);
        fs.writeFileSync('$TEST_IMAGE', buf);
      }
    "
    echo "   Created fallback 1x1 PNG at $TEST_IMAGE"
  fi
fi

CONCURRENCY=2
LIMIT_FLAGS=""

if [ "$SMOKE" = "--smoke" ]; then
  echo "🔥 SMOKE TEST MODE — first 3 templates only"
  LIMIT_FLAGS="--start 0 --end 2"
  CONCURRENCY=1
fi

echo ""
echo "=========================================="
echo "  BanAI Batch Style Template Generator"
echo "=========================================="
echo ""

npx tsx scripts/batch-generate.ts \
  --input "$TEST_IMAGE" \
  --output "./batch-output" \
  --concurrent "$CONCURRENCY" \
  $LIMIT_FLAGS \
  $ARGS

echo ""
echo "📊 Open the report:"
echo "   open ./batch-output/REPORT.md"
echo ""

