# Build and Release

## Web
```bash
npm ci
npm run build
npm run preview
```
Vercel should run `npm ci`, `npm run build`, output `dist`. `vercel.json` provides SPA fallback routing only.

## Windows
```bash
npm ci
npm run build
npx electron-builder --win nsis --x64 --publish never
```
Output is under `release/`. Test the installer on a clean Windows machine before publishing.

## Android
```bash
npm ci
npx cap sync android
cd android
./gradlew assembleDebug
```
The debug APK is sideloadable for testing; it is not a Play Store release signing setup.

## Automation
- `.github/workflows/verify.yml`: TypeScript + Vite build.
- `.github/workflows/native-release.yml`: Windows installer and Android debug APK; version tags create GitHub Releases.

```bash
git tag v0.1.0
git push origin v0.1.0
```

Free-plan quotas for Vercel and GitHub Actions can change. No paid runtime provider is mandatory for core reading.
