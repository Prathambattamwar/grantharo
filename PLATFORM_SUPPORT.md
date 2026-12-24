# Platform Support

## Web
Vite static build on Vercel. IndexedDB is origin/browser-profile scoped. Browser site-data deletion may remove local books and study data.

## Windows
Electron packages the same UI. Keep `contextIsolation: true` and `nodeIntegration: false`. Validate installer upgrade/uninstall, file associations, drag/drop, local persistence, and external-link handling.

## Android
Capacitor packages the shared UI in a WebView. Document picker, share intents, background audio, and other mobile capabilities need native plugin integration and physical-device testing. Browser SpeechSynthesis is not a guarantee of screen-locked background playback.

## Build prerequisites
Use Node 24+ for Capacitor 9 builds, a compatible JDK/Gradle/Android Gradle Plugin, Android SDK, and Windows runners for Windows installer generation. Update this support table only after target-device acceptance tests.
