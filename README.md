# PixelPrep Mobile

**An Android-first, offline-first Creative Asset Workshop.**

PixelPrep Mobile is a native Android application built with Expo, React Native and TypeScript. It is a separate mobile implementation in the broader PixelPrep project family, with its own architecture, delivery cadence and platform-specific decisions.

> **Project status:** M0 foundation APK 0.1.1 has been installed and retested on a physical Android device, including the safe-area correction. M1 image-pipeline feasibility is now in progress. The initial M1 tooling inspects a local fixture corpus; it does not yet implement image editing or processing in the app.

## Product direction

PixelPrep Mobile is intended to bring focused creative-asset workflows into a resource-aware Android application. The product direction prioritises:

- Native Android interactions and platform file access.
- Offline-first operation with no mandatory cloud service.
- Safe, non-destructive workflows and explicit exports.
- Modular workspaces that can be discovered independently.
- Deterministic processing before optional task-specific local AI.
- Solid, opaque surfaces and a purposeful workshop aesthetic.

The mobile product shares the original PixelPrep project's principles, but it is not a port of the desktop codebase. Android-specific capabilities and scope decisions are tracked separately.

## Current foundation

- Expo SDK 59
- React Native 0.89
- React 19.3
- TypeScript with strict checking
- Expo Router and safe-area handling
- EAS Build configuration
- GitHub Actions validation and Android preview APK workflows
- Dependency-free local image fixture inspector and unit tests for M1

The home screen remains a product shell. The listed workspaces are not all functional yet.

## Getting started

### Requirements

- Node.js 22.13 or newer
- npm
- An Android device for physical testing

### Install dependencies

```bash
npm install
```

Commit the generated `package-lock.json`. CI and EAS Build use the committed lockfile for reproducible installs.

### Validate the project

```bash
npm run check:expo
npm run typecheck
npm run test:unit
npm run export:android
```

### Prepare and inspect image fixtures

See [benchmarks/fixtures/README.md](benchmarks/fixtures/README.md) for the local fixture set. Fixture binaries are intentionally ignored by Git.

```bash
npm run inspect:image-fixtures
```

This reads image headers and reports dimensions, JPEG EXIF orientation, duplicate hashes and theoretical decoded pixel-buffer sizes. It does not decode images or measure Android memory. See [M1 Image Pipeline Feasibility](docs/IMAGE_PIPELINE_FEASIBILITY.md) for the full protocol.

## Android APK through GitHub Actions

The repository contains two separate workflows:

- **Android CI** runs on pushes and pull requests. It checks dependencies, TypeScript, unit tests and the Android JavaScript bundle.
- **Android Preview APK** is manually triggered from GitHub Actions (or by pushing an `apk-v*` tag). It asks EAS Build to compile an installable Android APK and uploads the APK as a workflow artifact.

The APK is for direct device testing. The production profile creates an Android App Bundle (AAB) for a future store release; it is not used for the phone smoke-test loop.

### One-time Expo/EAS setup

EAS Build compiles the native Android app on Expo's cloud builders. This does not require Android Studio, a local Android SDK, JDK or Gradle on your Windows PC.

1. Install the project dependencies locally and generate the lockfile:

   ```bash
   npm install
   ```

2. Link this repository to an Expo Services project:

   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init
   ```

   This adds `extra.eas.projectId` (and the project owner) to `app.json`. Commit and push the updated `app.json` and `package-lock.json`.

3. Run the first preview build interactively once:

   ```bash
   npx eas-cli@latest build --platform android --profile preview
   ```

   This is still a cloud build. Complete any first-time Android signing/keystore prompts so EAS can store the build credentials for later non-interactive CI builds. Keep the keystore and credentials in EAS; never commit them.

4. Create an Expo personal access token at [Expo Access Tokens](https://expo.dev/settings/access-tokens). Treat it like a password. Add it to this GitHub repository as a secret named `EXPO_TOKEN` under **Settings → Secrets and variables → Actions → Repository secrets**.

5. Confirm `package-lock.json`, the EAS project ID in `app.json`, and the `EXPO_TOKEN` secret are all in place.

### Build an APK

1. Open the repository's **Actions** tab.
2. Select **Android Preview APK**.
3. Choose **Run workflow** on the `main` branch.
4. Wait for the run to complete successfully.
5. Open the completed run and download the `PixelPrep-Android-preview-...` artifact.
6. Extract `PixelPrep-preview.apk` and install it on your Android phone.

The APK artifact is retained for 14 days. The build run also records the EAS build ID and source commit.

See [Physical-device testing](docs/PHONE_TESTING.md) for the foundation smoke-test checklist.

## Project structure

```text
app/                    Expo Router routes and layouts
src/
  components/           Shared native UI components
  features/             Product feature areas
  theme/                Design tokens and visual foundations
scripts/                Local benchmark utilities and tests
benchmarks/             Local-only image fixtures and result templates
docs/
  decisions/            Recorded platform and architecture decisions
.github/workflows/      Continuous integration and APK builds
```

## Scope and governance

The original desktop repository remains separate and unchanged. Do not copy Wails services, Windows-specific APIs or desktop UI code into this repository.

The advanced Photo Lab direction is under product review. Its presence in planning or the starter UI does not mean that a full Lightroom-style feature set, RAW development, selective masking or any particular rendering engine has been approved or implemented. See the [Project Guide](docs/PROJECT_GUIDE.md), [M1 feasibility plan](docs/IMAGE_PIPELINE_FEASIBILITY.md) and [decision records](docs/decisions/README.md).

## Development principles

- Keep the application genuinely native; do not wrap a web app in a WebView.
- Prefer small, testable feature modules and clear boundaries between UI, domain logic and platform services.
- Never overwrite source assets silently.
- Keep originals intact unless the user explicitly chooses otherwise.
- Measure image pipeline memory use, performance and export fidelity on real Android hardware.
- Add native modules only when the use case and Expo integration path are justified.
- Record material scope and architecture changes in decision records.

## License

No license has been selected yet. All rights reserved by default; do not assume this repository grants permission to reuse or redistribute its contents.
