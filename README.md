# GRANTHARO
### Read deeply. Keep what matters.

GRANTHARO is an independent, local-first reading and personal knowledge workspace for web, Windows, and Android. It is developed independently and is not a Readest fork.

> **Build status:** Active development, not yet production-complete. See [FEATURES.md](FEATURES.md) and [ROADMAP.md](ROADMAP.md).

## Principles
- No mandatory account or cloud backend.
- Local reading and study data by default.
- No paid API required for core reading.
- Original code, product identity, and brand assets.
- Honest feature status; a screen alone is not a completed feature.

## Current stack
- React 18, TypeScript, Vite
- Zustand and IndexedDB via `idb`
- epub.js for EPUB, PDF.js for PDF
- Electron for Windows
- Capacitor for Android
- Vercel for web hosting
- GitHub Actions for builds

## Local development
Requirements: Node.js 24+, npm; Android Studio and Android SDK for Android builds.

```bash
npm ci
npm run dev
npm run build
npm run preview
```

Windows:
```bash
npm run electron:build
```

Android:
```bash
npx cap sync android
cd android
./gradlew assembleDebug
```
On Windows use `gradlew.bat assembleDebug`.

## Data
Metadata and annotations are stored in IndexedDB. Newly imported original files are stored as Blob records in the `bookFiles` store. Temporary object URLs are created only while a reader is open. Clearing browser site data can remove the local library; make a backup first.

## Platform status
| Platform | Technology | State |
|---|---|---|
| Web | Vite | Primary development target |
| Windows | Electron | Packaging scaffold; CI validation required |
| Android | Capacitor | Native scaffold; CI/device validation required |

Vercel hosts the public product website at `/` and the browser reader at `/app`. GitHub Actions builds native artefacts; Vercel does not host native installers. The Windows preview installer is currently available as a ZIP workflow artifact; the Android APK is still under build validation.

## Documentation
[Architecture](ARCHITECTURE.md) · [Features](FEATURES.md) · [Design](DESIGN_SYSTEM.md) · [Database](DATABASE_SCHEMA.md) · [Provider boundaries](API_DESIGN.md) · [Platforms](PLATFORM_SUPPORT.md) · [Security](SECURITY.md) · [Build and release](BUILD_AND_RELEASE.md) · [Contributing](CONTRIBUTING.md) · [Roadmap](ROADMAP.md) · [Diagrams](docs/diagrams/)

Code is intended to use MIT licensing; third-party dependencies retain their own licences.
