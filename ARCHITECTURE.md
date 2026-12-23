# Grantharo — Architecture

## Overview

Single-page web application (Vite + React + TypeScript) designed as the shared core for Windows, Android, and Web targets. Local-first by default: IndexedDB persistence, no backend, no login.

## Layer diagram

```
┌─────────────────────────────────────────┐
│              Pages (routes)             │
│  Home • Library • Reader • Settings     │
└─────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────┐
│           Layout Shell                  │
│  Sidebar (navigation) • TopBar (toolbar)│
└─────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────┐
│           State (Zustand store)         │
│  books, collections, annotations,       │
│  vocabulary, settings, sessions         │
└─────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────┐
│     Persistence (IndexedDB via idb)     │
│  6 object stores with secondary indexes │
└─────────────────────────────────────────┘
```

## Data flow

1. User imports a file in Library → `addBook` → `putBook` in IndexedDB → store updates → UI re-renders.
2. User opens a book → `setActiveBook` → route to Reader → Reader reads book from store.
3. User changes settings → `updateSettings` → persists to IndexedDB → Reader/Home apply theme/typography.
4. User annotates → `addAnnotation` → IndexedDB → Notebook page lists annotations.

## Design system

- Background: `#F7F1E3` (warm paper)
- Surface: `#EDE3CE`
- Text: `#2C241E`
- Accent: `#9E5A3A` (espresso)
- Fonts: Inter (UI), Merriweather (reading serif)

## Known gaps (not yet implemented)

- EPUB parsing / rendering (currently placeholder canvas)
- PDF.js integration (dependency installed, not wired)
- Text-to-speech (UI only; `speechSynthesis` not wired)
- Dictionary / translation (providers configured in settings, not wired)
- AI assistant (provider architecture in settings, not wired)
- Backup export/import (buttons present, logic not written)
- Native Windows / Android wrappers (Rust toolchain unavailable in this env)

## Platform notes

- Web: fully functional SPA, deployable to Vercel via `npm run build`.
- Windows/Android: requires Tauri (Rust) or Electron/Flutter tooling not present here.
