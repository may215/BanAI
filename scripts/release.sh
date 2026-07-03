#!/usr/bin/env bash
set -euo pipefail

# ════════════════════════════════════════════════
#  BanAI Studio — Release Builder
#  Builds & packages Electron apps for all platforms
#  Includes automatic secrets scan pre-flight check
# ════════════════════════════════════════════════

BOLD='\033[1m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

VERSION=$(node -p "require('./package.json').version")
echo -e "${CYAN}${BOLD}"
echo "  ╔══════════════════════════════════════╗"
echo "  ║     🍌 BanAI Studio v$VERSION Release    ║"
echo "  ╚══════════════════════════════════════╝"
echo -e "${NC}"

# ─── Parse args ──────────────────────────────
SKIP_SECRETS=false
SKIP_BUILD=false
TARGET=""

for arg in "$@"; do
  case "$arg" in
    --skip-secrets) SKIP_SECRETS=true ;;
    --skip-build) SKIP_BUILD=true ;;
    --mac|--mac-x64) TARGET="--mac --x64" ;;
    --mac-arm64) TARGET="--mac --arm64" ;;
    --win|--win-x64) TARGET="--win --x64" ;;
    --linux|--linux-x64) TARGET="--linux --x64" ;;
    --all) TARGET="--mac --win --linux" ;;
    --help|-h)
      echo "Usage: ./scripts/release.sh [options]"
      echo ""
      echo "Options:"
      echo "  --all           Build for all platforms (default)"
      echo "  --mac           macOS (Intel)"
      echo "  --mac-arm64     macOS (Apple Silicon)"
      echo "  --win           Windows (x86_64)"
      echo "  --linux         Linux (x86_64)"
      echo "  --skip-secrets  Skip secrets scan"
      echo "  --skip-build    Skip web build step"
      echo "  --help          Show this help"
      exit 0
      ;;
  esac
done

if [ -z "$TARGET" ]; then
  TARGET="--mac --win --linux"
fi

# ─── Phase 1: SECRETS SCAN ───────────────────
if [ "$SKIP_SECRETS" = false ]; then
  echo -e "\n${BOLD}🔍 Phase 1: Secrets Scan${NC}"
  echo "  Scanning repository for exposed secrets..."

  SCAN_FAILED=false

  # Run the pre-commit secrets check
  if [ -f "$(dirname "$0")/pre-commit-secrets.sh" ]; then
    bash "$(dirname "$0")/pre-commit-secrets.sh" || SCAN_FAILED=true
  fi

  # Deep scan — check entire git history for committed secrets
  echo -e "\n  Checking git history for secrets..."
  if git log --all --oneline --diff-filter=A --name-only -- '*.env' 2>/dev/null | head -5 | grep -q .; then
    echo -e "  ${RED}⚠ .env files found in git history:${NC}"
    git log --all --oneline --diff-filter=A --name-only -- '*.env' 2>/dev/null | head -5
    echo -e "  ${YELLOW}  Consider: npx git-filter-repo --path .env --invert-paths${NC}"
  fi

  # Check for high-entropy strings that look like API keys across all files
  echo -e "\n  Deep scanning for hardcoded credentials..."
  SUSPICIOUS=$(grep -rnP '(?<![A-Za-z])[A-Za-z0-9_-]{20,}(?![A-Za-z])' \
    --include='*.{ts,js,tsx,json,yaml,yml,env,md}' \
    --exclude-dir=node_modules --exclude-dir=dist \
    --exclude-dir=.git --exclude-dir=coverage \
    --exclude='package-lock.json' --exclude='*.test.*' \
    2>/dev/null | grep -iE '(key|token|secret|password|credential|api[_-]?key|auth|bearer)' \
    | grep -v 'example' | grep -v '.env.example' | grep -v 'process.env' | grep -v 'process\.env' || true)

  if [ -n "$SUSPICIOUS" ]; then
    echo -e "${RED}  ❌ Potential secrets detected:${NC}"
    echo "$SUSPICIOUS"
    SCAN_FAILED=true
  else
    echo -e "  ${GREEN}✅ No suspicious patterns found.${NC}"
  fi

  if [ "$SCAN_FAILED" = true ]; then
    echo -e "\n${RED}${BOLD}⛔ Release blocked: secrets scan failed.${NC}"
    echo -e "  Remove the exposed secrets or run with --skip-secrets to bypass."
    exit 1
  fi

  echo -e "  ${GREEN}✅ Secrets scan passed.${NC}"
else
  echo -e "\n${YELLOW}⚠ Skipping secrets scan (--skip-secrets)${NC}"
fi

# ─── Phase 2: BUILD ──────────────────────────
if [ "$SKIP_BUILD" = false ]; then
  echo -e "\n${BOLD}🔨 Phase 2: Building web app${NC}"
  npm run build
  echo -e "${GREEN}  ✅ Web build complete.${NC}"

  echo -e "\n${BOLD}🔨 Phase 2b: Compiling Electron main process${NC}"
  npx tsc -p electron/tsconfig.json
  echo -e "${GREEN}  ✅ Electron main compiled.${NC}"
else
  echo -e "\n${YELLOW}⚠ Skipping build (--skip-build)${NC}"
fi

# ─── Phase 3: PACKAGE ────────────────────────
echo -e "\n${BOLD}📦 Phase 3: Packaging Electron app${NC}"
echo -e "  Targets: $TARGET\n"

npx electron-builder $TARGET --config.npmRebuild=false --publish never
BUILD_EXIT=$?

if [ $BUILD_EXIT -ne 0 ]; then
  echo -e "\n${RED}${BOLD}❌ Build failed.${NC}"
  exit $BUILD_EXIT
fi

# ─── Summary ─────────────────────────────────
echo -e "\n${GREEN}${BOLD}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}${BOLD}║      🍌  Release v$VERSION Complete!        ║${NC}"
echo -e "${GREEN}${BOLD}╚════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${BOLD}Artifacts:${NC}"
if [ -d release ]; then
  ls -lh release/ | awk '{print "    " $NF " (" $5 ")"}'
fi
echo ""
echo -e "  ${BOLD}To publish on GitHub:${NC}"
echo -e "    ${CYAN}gh release create v$VERSION release/* --title \"BanAI Studio v$VERSION\" --notes \"Release notes here\"${NC}"
echo ""
echo -e "  ${BOLD}Or manually upload from:${NC}"
echo -e "    ${CYAN}open release/${NC}"
echo ""
