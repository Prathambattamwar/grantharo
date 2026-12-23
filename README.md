# Grantharo

Cross-platform ebook reader and personal knowledge workspace for Windows, Android, and the Web.

## Status

**Phase 1 — Foundation** (in progress): project scaffolding, local-first database, library, reader shell, settings, and typography controls.

## What works today (web)

- **Library** — import EPUB/PDF/TXT/HTML/MD via file picker, grid/list view, search, status filter, import progress tracking.
- **Reader** — paginated reading canvas with page navigation, per-book typography (font size), four themes (Light/Dark/Sepia/Warm Paper), reading-position indicator, fullscreen toggle.
- **Settings** — reading appearance (theme, font size, line height, alignment), TTS (on/off, rate), dictionary & translation providers, optional AI provider config, backup/import entry points.
- **Home** — continue reading, recently added, favorites, recently finished, library stats.
- **Local-first** — all data (books, annotations, vocabulary, settings, reading sessions) stored in IndexedDB via `idb`. No backend, no login, no mandatory network.

## Tech stack

- Vite + React 18 + TypeScript
- Tailwind CSS (custom design system: warm paper #F7F1E3, text #2C241E, accent #9E5A3A)
- Zustand for state
- idb (IndexedDB) for local persistence
- Lucide React for icons
- pdfjs-dist available for PDF rendering (integration pending)

## Architecture

Grantharo is a single-page web application. Core layers:

- `src/lib/db.ts` — IndexedDB schema (books, collections, annotations, vocabulary, settings, reading sessions)
- `src/lib/store.ts` — Zustand store with async persistence actions
- `src/pages/` — route-level pages (Home, Library, Reader, Settings)
- `src/components/layout/` — Sidebar, TopBar shell
- `src/types/index.ts` — domain types (Book, Annotation, VocabularyWord, UserSettings, etc.)

## Platform support (planned, not yet built)

| Platform | Target | Status |
|----------|--------|--------|
| Web (PWA) | Vite build → Vercel | Working |
| Windows | Electron or Tauri (Rust not available in this env) | Not started |
| Android | Flutter or Capacitor | Not started |

**Blocker:** The original spec calls for Tauri v2 + Rust, but no Rust toolchain is available in this build environment. The web core is built in Node/TypeScript so it can ship now; native wrappers require Rust or Flutter tooling to be installed.

## Getting started

```bash
cd Grantharo
npm install        # install dependencies
npm run dev        # start dev server on :5173
npm run build      # production build to /dist
npm run preview    # serve production build locally
```

## License

MIT — original code, original branding. Not a fork of Readest.
