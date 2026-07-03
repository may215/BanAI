#!/usr/bin/env bash
set -euo pipefail

# ════════════════════════════════════════════════
#  BanAI Studio — Release Builder
#  Uses electron-packager (reliable on all platforms)
#  Uploads artifacts to GitHub Releases via API
# ════════════════════════════════════════════════

BOLD='\033[1m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

VERSION=$(node -p "require('./package.json').version")
RELEASE_DIR="release"

echo -e "${CYAN}${BOLD}"
echo "  ╔══════════════════════════════════════╗"
echo "  ║     🍌 BanAI Studio v$VERSION Release    ║"
echo "  ╚══════════════════════════════════════╝"
echo -e "${NC}"

# ─── Parse args ──────────────────────────────
SKIP_BUILD=false
DO_MAC=false
DO_MAC_ARM=false
DO_WIN=false
DO_LINUX=false
DO_UPLOAD=false

for arg in "$@"; do
  case "$arg" in
    --skip-build) SKIP_BUILD=true ;;
    --mac)        DO_MAC=true ;;
    --mac-arm64)  DO_MAC_ARM=true ;;
    --win)        DO_WIN=true ;;
    --linux)      DO_LINUX=true ;;
    --all)
      DO_MAC=true
      DO_MAC_ARM=true
      DO_WIN=false  # can't build windows on mac
      DO_LINUX=false
      ;;
    --upload)     DO_UPLOAD=true ;;
    --help|-h)
      echo "Usage: ./scripts/release.sh [options]"
      echo ""
      echo "Options:"
      echo "  --all           Build for macOS Intel + ARM (best on this machine)"
      echo "  --mac           macOS (Intel)"
      echo "  --mac-arm64     macOS (Apple Silicon)"
      echo "  --upload        Upload artifacts to GitHub Releases"
      echo "  --upload-only   Just upload existing artifacts, don't rebuild"
      echo "  --skip-build    Skip web build step"
      echo "  --help          Show this help"
      exit 0
      ;;
    --upload-only)
      DO_UPLOAD=true
      SKIP_BUILD=true
      ;;
  esac
done

if ! $DO_MAC && ! $DO_MAC_ARM && ! $DO_WIN && ! $DO_LINUX && ! $DO_UPLOAD; then
  echo -e "  ${YELLOW}No target specified. Building for macOS ARM (current platform).${NC}"
  DO_MAC_ARM=true
fi

RELEASE_NOTES="RELEASE_NOTES_v${VERSION}.md"

# ─── Phase 1: BUILD ──────────────────────────
if [ "$SKIP_BUILD" = false ]; then
  echo -e "\n${BOLD}🔨 Building web app...${NC}"
  npm run build 2>&1 | tail -1

  echo -e "\n${BOLD}🔨 Compiling Electron main process...${NC}"
  npx tsc -p electron/tsconfig.json 2>&1 | tail -1

  echo -e "${GREEN}  ✅ Build complete.${NC}"
else
  echo -e "\n${YELLOW}⚠ Skipping build.${NC}"
fi

# ─── Phase 2: PACKAGE ────────────────────────
# We use electron-packager because electron-builder has issues on Apple Silicon.
# electron-packager is simpler and more reliable across platforms.

PACKAGE_FILES=()

do_package() {
  local platform="$1"
  local arch="$2"
  local label="$3"
  local zip_name="BanAI-Studio-${platform}-${arch}.zip"

  echo -e "\n${BOLD}📦 Packaging for $label...${NC}"

  npx electron-packager . BanAI-Studio \
    --platform="$platform" \
    --arch="$arch" \
    --out="$RELEASE_DIR" \
    --overwrite \
    --prune=true \
    --ignore="\.git|\.github|node_modules/\.cache|scripts|test|tests|src/tests" \
    --app-version="$VERSION" \
    --app-copyright="BanAI Studio" \
    --darwin-dark-mode-support 2>&1 | tail -1

  local app_dir="$RELEASE_DIR/BanAI-Studio-${platform}-${arch}"
  if [ -d "$app_dir" ]; then
    echo -e "  ${GREEN}✅ Packaged: $app_dir${NC}"

    # Create zip
    echo -e "  📦 Creating zip..."
    ditto -c -k --keepParent "$app_dir/BanAI-Studio.app" "$RELEASE_DIR/$zip_name" 2>/dev/null || \
      zip -r "$RELEASE_DIR/$zip_name" "$app_dir" -x "*.DS_Store" >/dev/null 2>&1

    echo -e "  ${GREEN}✅ Zip: $RELEASE_DIR/$zip_name${NC}"
    PACKAGE_FILES+=("$RELEASE_DIR/$zip_name")
    rm -rf "$app_dir"
  else
    echo -e "  ${RED}❌ Package not found at $app_dir${NC}"
  fi
}

$DO_MAC      && do_package "darwin" "x64" "macOS Intel"
$DO_MAC_ARM  && do_package "darwin" "arm64" "macOS Apple Silicon"

# ─── Phase 3: UPLOAD ─────────────────────────
do_upload() {
  local tag="v${VERSION}"
  local notes_file="$RELEASE_NOTES"

  echo -e "\n${BOLD}🚀 Uploading to GitHub Releases...${NC}"

  # Check for token
  GH_TOKEN="${GH_TOKEN:-${GITHUB_TOKEN:-}}"
  if [ -z "$GH_TOKEN" ]; then
    echo -e "  ${YELLOW}No GH_TOKEN or GITHUB_TOKEN found.${NC}"
    echo -e "  Upload manually from: ${CYAN}open $RELEASE_DIR${NC}"
    echo -e "  At: https://github.com/may215/BanAI/releases/new?tag=$tag"
    return
  fi

  # Find release ID for this tag
  RELEASE_ID=$(curl -s -H "Authorization: Bearer $GH_TOKEN" \
    "https://api.github.com/repos/may215/BanAI/releases/tags/$tag" | \
    python3 -c "import sys,json; print(json.load(sys.stdin).get('id',''))" 2>/dev/null || echo "")

  if [ -z "$RELEASE_ID" ]; then
    echo -e "  ${YELLOW}No existing release for $tag. Creating...${NC}"
    NOTES_CONTENT=$(cat "$notes_file" 2>/dev/null || echo "BanAI Studio $tag")
    RESP=$(curl -s -X POST -H "Authorization: Bearer $GH_TOKEN" \
      -H "Content-Type: application/json" \
      "https://api.github.com/repos/may215/BanAI/releases" \
      -d "{\"tag_name\":\"$tag\",\"name\":\"BanAI Studio $tag\",\"body\":$(echo "$NOTES_CONTENT" | python3 -c "import sys,json; print(json.dumps(sys.stdin.read()))"),\"draft\":false,\"prerelease\":false}")
    RELEASE_ID=$(echo "$RESP" | python3 -c "import sys,json; print(json.load(sys.stdin).get('id',''))" 2>/dev/null || echo "")
    echo -e "  ${GREEN}✅ Release created (ID: $RELEASE_ID)${NC}"
  else
    echo -e "  ${GREEN}✅ Found existing release (ID: $RELEASE_ID)${NC}"
  fi

  if [ -z "$RELEASE_ID" ]; then
    echo -e "  ${RED}❌ Failed to get release ID${NC}"
    return
  fi

  # Upload each file
  for file in "${PACKAGE_FILES[@]}"; do
    [ ! -f "$file" ] && continue
    local filename=$(basename "$file")
    echo -e "  📤 Uploading $filename..."
    curl -s -X POST -H "Authorization: Bearer $GH_TOKEN" \
      -H "Content-Type: application/octet-stream" \
      "https://uploads.github.com/repos/may215/BanAI/releases/$RELEASE_ID/assets?name=$filename" \
      --data-binary @"$file" >/dev/null
    echo -e "  ${GREEN}  ✅ Uploaded $filename${NC}"
  done
}

$DO_UPLOAD && do_upload

# ─── Summary ─────────────────────────────────
echo -e "\n${GREEN}${BOLD}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}${BOLD}║      🍌  Release v$VERSION Complete!        ║${NC}"
echo -e "${GREEN}${BOLD}╚════════════════════════════════════════════╝${NC}"
echo ""
if [ ${#PACKAGE_FILES[@]} -gt 0 ]; then
  echo -e "  ${BOLD}Artifacts:${NC}"
  for f in "${PACKAGE_FILES[@]}"; do
    ls -lh "$f" | awk '{printf "    %s (%s)\n", $NF, $5}'
  done
fi
echo ""
if ! $DO_UPLOAD || [ -z "${GH_TOKEN:-}" ]; then
  echo -e "  ${BOLD}To publish on GitHub:${NC}"
  echo -e "    ${CYAN}./scripts/release.sh --upload${NC}"
  echo -e "  Or upload manually from:"
  echo -e "    ${CYAN}open $RELEASE_DIR${NC}"
fi
echo ""
