# GRANTHARO Architecture

## Decision
Keep the repository's existing shared React application and native shells:
- Vite + React + TypeScript shared UI.
- Zustand application state.
- IndexedDB persistence.
- epub.js and PDF.js rendering adapters.
- Electron Windows shell.
- Capacitor Android shell.
- Vercel static web hosting.
- GitHub Actions native builds.

This avoids discarding the existing Android/Windows scaffolds during foundation work. There is no Node.js application backend.

## Layers
1. Presentation: route pages and reusable components.
2. Application state: Zustand.
3. Domain services: import, asset resolution, annotations, dictionary, translation, TTS, backup.
4. Persistence: IndexedDB metadata and Blob files.
5. Rendering: epub.js, PDF.js, text renderer.
6. Platform shells: browser, Electron, Capacitor.
7. Optional external providers: user-configured AI and online translation.

## Boundaries
| Path | Responsibility |
|---|---|
| `src/main.tsx` | Selects the public landing page at `/` on web; native shells and `/app` load the reader app |
| `src/pages/LandingPage.tsx` | Public marketing, platform downloads, FAQs and web-reader entry |
| `src/App.tsx` | Reader app shell and navigation |
| `src/pages/` | Screens |
| `src/components/` | Reusable UI |
| `src/lib/db.ts` | IndexedDB schema |
| `src/lib/bookFiles.ts` | Durable file storage and runtime URL resolution |
| `src/lib/store.ts` | Zustand state/persistence |
| `src/lib/backup.ts` | Backup boundary |
| `src/lib/ai.ts` | Optional AI adapter |
| `electron/` | Windows host |
| `android/` | Capacitor Android project |
| `.github/workflows/` | Build automation |

## Book file lifecycle
A newly imported file is stored in `bookFiles` under the book ID. Metadata uses a stable `grantharo-file://<id>` reference. Opening the book resolves its Blob and creates a temporary object URL. Closing the reader revokes the URL. The URL is never persisted.

Legacy metadata that only contains a `blob:` URL cannot restore its file bytes after reload; the user must re-import that original file.

## Platform notes
The browser app is static and local-first. Electron uses a hardened BrowserWindow with Node integration disabled. Capacitor packages the shared web app in Android; document picker, share intents, background audio, and other native capabilities need dedicated plugins and device tests.

## Provider boundary
Core reading has no remote service dependency. AI and online translation are optional. Never place provider secrets in public Vite variables or ship them in the client bundle.
