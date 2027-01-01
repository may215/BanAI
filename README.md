<p align="center">
  <img src="public/icon.png" alt="BanAI Logo" width="120" height="120" />
</p>

<h1 align="center">🍌 BanAI Studio</h1>

<p align="center">
  <strong>AI-Driven Creative Design Studio</strong>
  <br />
  Transform any image with <strong>100+ style templates</strong> powered by Google Gemini AI
  <br />
  <sub>Canvas editor · Layer management · Smart guides · Export</sub>
</p>

<p align="center">
  <a href="#-features">Features</a> ·
  <a href="#-quick-start">Quick Start</a> ·
  <a href="#-installation">Installation</a> ·
  <a href="#-usage">Usage</a> ·
  <a href="#-keyboard-shortcuts">Shortcuts</a> ·
  <a href="#-architecture">Architecture</a> ·
  <a href="#-development">Development</a> ·
  <a href="#-testing">Testing</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-~5.8-3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Gemini_AI-2.5_Flash-4285F4" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT License" />
  <img src="https://img.shields.io/badge/tests-91_✓-4CE346" alt="91 tests passing" />
</p>

<br />

## 🎨 Screenshots

| Empty Canvas & AI Panel | 100+ Style Templates | Layout Presets |
|:---:|:---:|:---:|
| ![Empty Canvas](assets/screenshots/01-canvas-empty.png) | ![Style Templates](assets/screenshots/02-templates.png) | ![Layouts](assets/screenshots/03-layouts.png) |

| Layer Manager | AI Settings | AI Image Studio |
|:---:|:---:|:---:|
| ![Layers](assets/screenshots/04-layers.png) | ![Settings](assets/screenshots/05-settings.png) | ![AI Image Studio](assets/screenshots/06-ai-studio.png) |

<br />

## 🖼️ Example Style Outputs

See what BanAI can do — these are real outputs generated with the same reference image through different style templates:

| Ghibli Style | Pixar 3D Style | Double Exposure |
|:---:|:---:|:---:|
| ![Ghibli](https://bibigpt-apps.chatvid.ai/chatimg/gemini-retry-X0RI3ZzR8ycbFfn-1fHDY.png) | ![Pixar](https://bibigpt-apps.chatvid.ai/chatimg/gemini-fuxTM5hVn0yk_YDur6hZR.png) | ![Double Exposure](https://bibigpt-apps.chatvid.ai/chatimg/gemini-retry-uWAtByJ544cdR5nBjMM3H.png) |

| Funko Pop Figure | Steampunk Mechanical | Chibi Sticker Pack |
|:---:|:---:|:---:|
| ![Funko Pop](https://bibigpt-apps.chatvid.ai/chatimg/gemini-retry-jCu4umK_f5nXmIbJCXh8U.png) | ![Steampunk](https://bibigpt-apps.chatvid.ai/chatimg/gemini-NwKHSkobGZuQuaTfzYnkk.png) | ![Chibi](https://bibigpt-apps.chatvid.ai/chatimg/gemini-bO9aE1WYvho9xC8XEFiTX.png) |

| 3D Papercraft Pop-up | Lego Cityscape | Miniature Cyberpunk |
|:---:|:---:|:---:|
| ![Papercraft](https://bibigpt-apps.chatvid.ai/chatimg/gemini-retry-dHSoKQFhVLIqAdUKxXzwQ.png) | ![Lego](https://bibigpt-apps.chatvid.ai/chatimg/gemini-retry-Nc-vAhaIHqHisicziRUQ5.png) | ![Cyberpunk](https://bibigpt-apps.chatvid.ai/chatimg/gemini-retry-d4mtCy2DuZk2bkXiDMoOS.png) |

| 8-Bit Pixel Icon | Retro Poster | Glowing Lines Anatomy |
|:---:|:---:|:---:|
| ![Pixel](https://bibigpt-apps.chatvid.ai/chatimg/gemini-H0E8EqQ10jrbe0d8q7137.png) | ![Retro](https://bibigpt-apps.chatvid.ai/chatimg/gemini-thZejMgX0PGR1nPyj1Z3t.png) | ![Anatomy](https://bibigpt-apps.chatvid.ai/chatimg/gemini-ukn_aztzA4yTNGNF1QCTl.png) |

> 💡 These are example outputs from the awesome-nano-banana collection. When you run BanAI with your own images and the GEMINI_API_KEY, you'll get unique results based on your input.

<br />

## ✨ Features

### 🧠 **AI Image Generation**
Generate images from text prompts using Google Gemini 2.5 Flash Image, OpenAI DALL-E, or local models. Optional reference images with smart editing tools.

### 🎭 **100+ Style Templates**
One-click style transfer — Ghibli, Pixar, Funko Pop, Double Exposure, Steampunk, Chibi, 3D Render, Cyberpunk, Oil Painting, and 90+ more. Each template comes with a professionally crafted prompt.

### 🎨 **Canvas Editor**
Full-featured design canvas with:
- **Pan** — middle-click, Space+drag, or Alt+click
- **Zoom** — Ctrl/Cmd+scroll wheel (10%–300%)
- **Smart Guides** — auto-snap to canvas center, edges, and sibling elements
- **Grid & Texture overlays** for precise alignment

### 📐 **Layout Presets**
10 pre-built layout structures: Bento Box, Website Hero, Split Screen, Moodboard, Magazine Cover, Mobile UI, Comic Strip, Brochure, Polaroid Stack, Instagram Carousel.

### 🧩 **Layer Management**
Reorder, lock, hide/show, delete, and duplicate layers. Multi-select with Shift-click for batch operations.

### 📏 **Element Editing**
- **Resize** with 8 drag handles
- **Position** (X/Y), **Rotation**, **Opacity**
- **Text elements** with font family, size, color, weight, alignment
- **Image elements** with fit modes (Cover/Contain/Fill)
- **Blend modes** (Multiply, Screen, Overlay, etc.)

### ⌨️ **Keyboard Shortcuts**
Full keyboard-driven workflow — see [shortcuts section](#-keyboard-shortcuts).

### 🔄 **Undo/Redo**
50-entry undo history. Never lose your work.

### 💾 **Auto-Save**
Canvas state persists to `localStorage`. Your work survives page refreshes.

### 📤 **Export**
Export your full canvas composition (elements + background) as high-resolution PNG via `html-to-image`.

### ⚙️ **Multi-Provider AI**
- **Google Gemini** (default) — free tier available
- **OpenAI** — DALL-E integration
- **Local** — connect to any OpenAI-compatible endpoint (Stable Diffusion, etc.)

<br />

## 🚀 Quick Start

```bash
# One-line install (macOS / Linux)
curl -fsSL https://raw.githubusercontent.com/jimmylv/awesome-nano-banana/main/install.sh | bash

# Or clone and run
git clone https://github.com/jimmylv/awesome-nano-banana.git
cd awesome-nano-banana
npm install

# Set your API key
export GEMINI_API_KEY=your_key_here

# Start the dev server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** 🎉

<br />

## 📦 Installation

### macOS / Linux

```bash
# Prerequisites: Node.js 18+ and npm
./install.sh
```

The install script will:
1. Check prerequisites
2. Install dependencies
3. Build for production
4. Create a `./banai` launcher script
5. (Linux) Create a desktop entry

### Windows

```bash
# Prerequisites: Node.js 18+ and npm
npm install
npm run build
npm start
```

### Docker

```bash
# Build and run
docker compose up -d

# Or build manually
docker build -t banai-studio .
docker run -p 3000:3000 -e GEMINI_API_KEY=your_key banai-studio
```

### Desktop App (Electron)

```bash
# Install dependencies first
npm install

# Development mode (runs alongside dev server)
npm run electron:dev

# Build standalone app
npm run electron:build
# → macOS: release/BanAI Studio-1.0.0.dmg
# → Windows: release/BanAI Studio Setup 1.0.0.exe
# → Linux: release/BanAI Studio-1.0.0.AppImage
```

<br />

## 🖱️ Usage

### Batch Style Generation

```bash
# Run all 100+ templates on an image
GEMINI_API_KEY=sk-xxx npx tsx scripts/batch-run.ts ./my-photo.jpg

# Smoke test (first 3 templates, no API key)
npx tsx scripts/batch-run.ts ./my-photo.jpg --smoke

# Resume from a specific index
GEMINI_API_KEY=sk-xxx npx tsx scripts/batch-run.ts ./my-photo.jpg --start 44 --concurrent 3
```

All generated images and a visual HTML report are saved to `./batch-output/`.

### Running Tests

```bash
# All unit + component + integration tests
npm test

# With coverage
npm run test:coverage

# E2E tests with Playwright (requires app running)
npm run test:e2e
```

<br />

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Delete` / `Backspace` | Remove selected element(s) |
| `Escape` | Deselect all / Close context menu |
| `Ctrl+Z` | Undo |
| `Ctrl+Shift+Z` | Redo |
| `Ctrl+D` | Duplicate selected element |
| `Ctrl+Scroll` | Zoom in/out |
| `Space + Drag` | Pan canvas |
| `Middle Click + Drag` | Pan canvas |
| `Alt + Click + Drag` | Pan canvas |
| `Shift + Click` | Multi-select elements |
| `Ctrl+=` / `Ctrl+-` | Zoom in / Zoom out |
| `Ctrl+0` | Reset zoom to 100% |

<br />

## 🏗️ Architecture

```
BanAI/
├── src/
│   ├── components/          # UI components
│   │   ├── CanvasArea.tsx   # Main canvas (orchestrates hooks + sub-components)
│   │   ├── CanvasElementView.tsx  # Individual element rendering
│   │   ├── ContextMenu.tsx  # Right-click context menu
│   │   ├── LeftPanel.tsx    # Panel router (delegates to tab components)
│   │   ├── InspectorPanel.tsx  # Right-side properties panel
│   │   ├── TopNavBar.tsx    # Top navigation bar
│   │   ├── SideNavBar.tsx   # Sidebar tab navigation
│   │   ├── FooterBar.tsx    # Status bar
│   │   ├── SettingsModal.tsx # AI provider configuration
│   │   └── tabs/            # Extracted tab panels
│   │       ├── AIPanel.tsx
│   │       ├── TemplatesPanel.tsx
│   │       ├── LayoutsPanel.tsx
│   │       └── ElementsPanel.tsx
│   ├── hooks/               # Custom React hooks
│   │   ├── useCanvasPan.ts
│   │   ├── useCanvasZoom.ts
│   │   ├── useElementDrag.ts
│   │   └── useSmartGuides.ts
│   ├── contexts/            # State management
│   │   ├── ElementsContext.tsx  # Elements + undo/redo + persistence
│   │   ├── UIContext.tsx       # Canvas/UI state + localStorage
│   │   ├── AIContext.tsx       # AI state + generation history
│   │   └── ToastContext.tsx    # Toast notifications
│   ├── utils/               # Utilities
│   │   └── compressImage.ts # Canvas API image compression
│   ├── cases.json            # 100+ style templates
│   └── layoutTemplates.json  # 10 layout presets
├── server.ts                # Express + Vite + Gemini API
├── electron/                # Desktop app wrapper
│   └── main.ts
├── scripts/                 # Utility scripts
│   ├── batch-run.ts         # Batch style generation
│   ├── screenshots.ts       # README screenshot generation
│   └── create-icon.mjs      # App icon generator
├── Dockerfile               # Container deployment
└── docker-compose.yml
```

### Data Flow

```
User uploads image → SideNavBar reads as dataURL → CanvasElement added to ElementsContext
                                          ↓
User selects template → prompt sent to AIPanel
                                          ↓
POST /api/generate-image → Gemini/OpenAI/Local → response
                                          ↓
Generated image added to ElementsContext + AIContext history
                                          ↓
User can: drag, resize, rotate, blend, apply effects via canvas
                                          ↓
Export → html-to-image captures full canvas composition as PNG
```

<br />

## 🧪 Testing

| Layer | Tool | Tests |
|-------|------|-------|
| Unit (hooks, utils) | Vitest | 16 tests |
| Component | Vitest + React Testing Library | 35 tests |
| Context | Vitest + React Testing Library | 14 tests |
| Integration | Vitest | 8 tests |
| E2E | Playwright | 13 tests (browser) |
| **Total** | | **91 tests** |

<br />

## 🛠️ Development

```bash
# Start dev server with hot reload
npm run dev

# Type checking
npm run lint

# Build for production
npm run build

# Generate screenshots for README
npm run screenshots

# Batch generate all style templates
GEMINI_API_KEY=sk-xxx npm run batch:generate ./my-image.jpg
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite 6 |
| Styling | Tailwind CSS 4 + Material Design 3 Dark Theme |
| Icons | Lucide React |
| Animation | Motion |
| Backend | Express.js |
| AI | Google Gemini 2.5 Flash / OpenAI / Local |
| Desktop | Electron |
| Container | Docker |
| Testing | Vitest + React Testing Library + Playwright |

<br />

## 📄 License

MIT © BanAI Studio

---

<p align="center">
  <sub>Built with ❤️ by the BanAI community</sub>
  <br />
  <sub>Powered by <a href="https://ai.google.dev/">Google Gemini AI</a></sub>
</p>

---

<table align="center" border="0" cellpadding="6" cellspacing="0">
  <tr>
    <td align="center">
      <a href="https://meshiv.app/" title="משיב — מענה ומעקב לפניות לקוחות בוואטסאפ">
        <img src="https://raw.githubusercontent.com/may215/agent-deck/feat/agent-deck-lean-e2e/docs/banners/meshiv.svg" alt="משיב — מענה ומעקב לפניות לקוחות בוואטסאפ · meshiv.app" width="420" height="110" />
      </a>
    </td>
    <td align="center">
      <a href="https://optiflow.co.il/" title="OptiFlow — אוטומציות AI לעסקים בישראל">
        <img src="https://raw.githubusercontent.com/may215/agent-deck/feat/agent-deck-lean-e2e/docs/banners/optiflow.svg" alt="OptiFlow — אוטומציות AI לעסקים בישראל · optiflow.co.il" width="420" height="110" />
      </a>
    </td>
  </tr>
</table>
