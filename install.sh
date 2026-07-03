#!/usr/bin/env bash
set -euo pipefail

# ╔═══════════════════════════════════════════════╗
# ║           BanAI — One-Click Install           ║
# ╚═══════════════════════════════════════════════╝

BOLD='\033[1m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo ""
echo -e "${CYAN}${BOLD}  ╔══════════════════════════════════════╗${NC}"
echo -e "${CYAN}${BOLD}  ║        🍌  BanAI  Studio            ║${NC}"
echo -e "${CYAN}${BOLD}  ║  AI-Driven Creative Design Studio    ║${NC}"
echo -e "${CYAN}${BOLD}  ╚══════════════════════════════════════╝${NC}"
echo ""

# ─── Detect OS ───────────────────────────────────────
OS="$(uname -s)"
ARCH="$(uname -m)"

case "$OS" in
  Darwin*)   OS_NAME="macOS" ;;
  Linux*)    OS_NAME="Linux" ;;
  CYGWIN*|MINGW*|MSYS*) OS_NAME="Windows" ;;
  *)         OS_NAME="Unknown" ;;
esac

echo -e "${BOLD}🔍 System:${NC} $OS_NAME ($ARCH)"

# ─── Check prerequisites ─────────────────────────────
PREREQ_OK=true

if ! command -v node &>/dev/null; then
  echo -e "${RED}  ✖ Node.js is not installed${NC}"
  echo "    → Install from: https://nodejs.org (v18+)"
  PREREQ_OK=false
else
  NODE_VER=$(node -v | sed 's/v//' | cut -d. -f1)
  if [ "$NODE_VER" -lt 18 ]; then
    echo -e "${YELLOW}  ⚠ Node.js $(node -v) detected (v18+ recommended)${NC}"
  else
    echo -e "${GREEN}  ✓ Node.js $(node -v)${NC}"
  fi
fi

if ! command -v npm &>/dev/null; then
  echo -e "${RED}  ✖ npm is not installed${NC}"
  PREREQ_OK=false
else
  echo -e "${GREEN}  ✓ npm $(npm -v)${NC}"
fi

if ! $PREREQ_OK; then
  echo ""
  echo -e "${RED}${BOLD}❌ Missing prerequisites. Please install them and re-run.${NC}"
  exit 1
fi

# ─── Clone / detect project ──────────────────────────
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$SCRIPT_DIR"

if [ ! -f "$PROJECT_DIR/package.json" ]; then
  echo ""
  echo -e "${BOLD}📦 Cloning BanAI...${NC}"
  git clone https://github.com/jimmylv/awesome-nano-banana.git "$PROJECT_DIR" 2>/dev/null || {
    echo -e "${RED}Failed to clone. Check internet connection.${NC}"
    exit 1
  }
  cd "$PROJECT_DIR"
else
  cd "$PROJECT_DIR"
  echo -e "${GREEN}  ✓ Project found${NC}"
fi

# ─── Install dependencies ────────────────────────────
echo ""
echo -e "${BOLD}📦 Installing dependencies...${NC}"
npm install --loglevel=error 2>&1 | tail -1
echo -e "${GREEN}  ✓ Dependencies installed${NC}"

# ─── Build for production ────────────────────────────
echo ""
echo -e "${BOLD}🔨 Building for production...${NC}"
npm run build 2>&1 | tail -3
echo -e "${GREEN}  ✓ Build complete${NC}"

# ─── Environment setup ───────────────────────────────
if [ ! -f .env ]; then
  echo ""
  echo -e "${BOLD}🔑 Setting up environment...${NC}"
  if [ -f .env.example ]; then
    cp .env.example .env
    echo -e "${YELLOW}  ⚠ Please edit .env and add your GEMINI_API_KEY${NC}"
  fi
fi

# ─── Create launcher ─────────────────────────────────
echo ""
echo -e "${BOLD}🚀 Creating launcher...${NC}"

LAUNCHER_SCRIPT="$PROJECT_DIR/banai"

case "$OS_NAME" in
  macOS|Linux)
    cat > "$LAUNCHER_SCRIPT" << 'LAUNCHER'
#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "🍌 Starting BanAI Studio..."
echo "   → http://localhost:3000"
echo ""
NODE_ENV=production npx tsx server.ts
LAUNCHER
    chmod +x "$LAUNCHER_SCRIPT"
    echo -e "${GREEN}  ✓ Created: ./banai (run with ./banai)${NC}"

    # Create desktop entry for Linux
    if [ "$OS_NAME" = "Linux" ]; then
      DESKTOP_FILE="$HOME/.local/share/applications/banai.desktop"
      mkdir -p "$(dirname "$DESKTOP_FILE")"
      cat > "$DESKTOP_FILE" << EOF
[Desktop Entry]
Name=BanAI Studio
Comment=AI-Driven Creative Design Studio
Exec=$LAUNCHER_SCRIPT
Terminal=true
Type=Application
Categories=Graphics;Office;
EOF
      echo -e "${GREEN}  ✓ Created desktop entry${NC}"
    fi

    # Create macOS app shortcut
    if [ "$OS_NAME" = "macOS" ]; then
      echo -e "${GREEN}  💡 Tip: Add alias to your shell:${NC}"
      echo "       echo 'alias banai=\"$LAUNCHER_SCRIPT\"' >> ~/.zshrc"
    fi
    ;;

  Windows)
    cat > "$LAUNCHER_SCRIPT.cmd" << 'LAUNCHER'
@echo off
cd /d "%~dp0"
echo 🍌 Starting BanAI Studio...
echo    → http://localhost:3000
echo.
npx tsx server.ts
pause
LAUNCHER
    echo -e "${GREEN}  ✓ Created: banai.cmd${NC}"
    ;;
esac

# ─── Summary ─────────────────────────────────────────
echo ""
echo -e "${CYAN}${BOLD}╔══════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}${BOLD}║              🍌  Installation Complete!              ║${NC}"
echo -e "${CYAN}${BOLD}╚══════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${BOLD}Start BanAI:${NC}"
echo -e "    ${GREEN}./banai${NC}              (from this directory)"
echo ""
echo -e "  ${BOLD}Open in browser:${NC}"
echo -e "    ${GREEN}http://localhost:3000${NC}"
echo ""
echo -e "  ${BOLD}Get an API key:${NC}"
echo -e "    ${CYAN}https://aistudio.google.com/apikey${NC}"
echo ""
echo -e "  ${BOLD}Set your key:${NC}"
echo -e "    ${YELLOW}export GEMINI_API_KEY=your_key_here${NC}"
echo -e "    ${YELLOW}Or edit .env in the project root${NC}"
echo ""
echo -e "  ${BOLD}Quick start:${NC}"
echo -e "    ${GREEN}GEMINI_API_KEY=sk-xxx ./banai${NC}"
echo ""
