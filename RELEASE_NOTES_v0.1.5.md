# 🍌 BanAI Studio v0.1.5

**AI-Driven Creative Design Studio** — Transform any image with 100+ style templates powered by Google Gemini AI.

## 📥 Downloads

| Platform | Architecture | File |
|----------|-------------|------|
| macOS | Intel | `BanAI-Studio-mac-x64.dmg` |
| macOS | Apple Silicon | `BanAI-Studio-mac-arm64.dmg` |
| Windows | x86_64 | `BanAI-Studio-win-x64.exe` |
| Linux | x86_64 | `BanAI-Studio-linux-x64.AppImage` |

## 🚀 Quick Start

```bash
# 1. Download the file for your OS
# 2. macOS: open the .dmg, drag to Applications
#    Windows: run the .exe installer
#    Linux: chmod +x *.AppImage && ./BanAI*.AppImage

# 3. Get a free Gemini API key:
#    https://aistudio.google.com/apikey

# 4. Set it and launch:
GEMINI_API_KEY=your_key_here ./BanAI\ Studio.app/Contents/MacOS/BanAI\ Studio
```

Or run without any API key using the built-in Puter.js provider (15+ free models).

## ✨ What's New

- **100+ Style Templates** — Ghibli, Pixar, Funko Pop, Double Exposure, Steampunk and more
- **AI Image Generation** — Google Gemini, OpenAI DALL-E, or Puter.js (free, no signup)
- **Canvas Editor** — pan, zoom (10%–300%), smart guides, grid & texture overlays
- **Layer Management** — reorder, lock, hide, duplicate, multi-select
- **Element Editing** — resize handles, rotation, opacity, blend modes, text controls
- **Undo/Redo** — 50-entry history with Ctrl+Z / Ctrl+Shift+Z
- **Magic Prompt** — floating bar for on-canvas AI edits
- **Export** — full canvas composition as high-resolution PNG
- **Persistent Storage** — canvas state auto-saves to localStorage
- **API Settings** — Google, OpenAI, Local, or Puter.js (zero setup)

## 🖱️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Delete` / `Backspace` | Remove element |
| `Escape` | Deselect / Close menu |
| `Ctrl+Z` / `Ctrl+Shift+Z` | Undo / Redo |
| `Ctrl+D` | Duplicate element |
| `Ctrl+Scroll` | Zoom |
| `Space + Drag` / `Middle Click` | Pan canvas |
| `Shift + Click` | Multi-select |

## 🛠 Installation Methods

### One-click install (macOS/Linux)
```bash
curl -fsSL https://raw.githubusercontent.com/may215/BanAI/main/install.sh | bash
```

### Docker
```bash
docker run -p 3000:3000 -e GEMINI_API_KEY=your_key ghcr.io/may215/banai-studio
```

### From source
```bash
git clone https://github.com/may215/BanAI.git
cd BanAI
npm install
GEMINI_API_KEY=your_key npm run dev
```

## 🔑 API Key

Get a free Gemini API key: https://aistudio.google.com/apikey

Or use **Puter.js** (built-in, no signup needed) — select "Puter" in Settings → Provider.

## 📦 What's Included

- Electron desktop app (macOS/Windows/Linux)
- Web server (Express + Vite)
- 100+ curated style prompts
- 10 layout presets
- Full test suite (91 tests)

---

*Built with React 19, TypeScript, Vite 6, Tailwind CSS 4, and Google Gemini AI*
