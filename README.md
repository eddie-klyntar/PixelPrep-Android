# PixelPrep Mobile

**An Android-first, offline-first Creative Asset Workshop.**

PixelPrep Mobile is a native Android application built with Expo, React Native and TypeScript. It is a separate mobile implementation in the broader PixelPrep project family, with its own architecture, delivery cadence and platform-specific decisions.

> **Project status:** M0 foundation is complete. The v0.2.0 Image Operations prototype introduces single-image selection, preview, 90° rotation, bounded resize, reset and system-share export. It is an initial vertical slice; batch processing and advanced editing are not implemented.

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
- Local-only image fixture inspector and M1 benchmark protocol
- First native Image Operations workflow using the system photo picker, Expo ImageManipulator and Android share sheet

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

### Use Image Operations

1. Open PixelPrep and tap **Image Operations**.
2. Choose one image from the Android system photo picker.
3. Review the working preview, original dimensions and source file information.
4. Rotate the image by 90 degrees or resize its longest edge to fit within 2048 pixels.
5. Reset to the selected original at any time.
6. Use **Share / export copy** to open Android's share sheet and choose a destination app.

The selected source is never overwritten. Transformations create a new working file in the app cache. The first prototype exports through Android's share sheet; it does not yet provide a dedicated PixelPrep gallery album or a project library.

### Prepare and inspect image fixtures

See [benchmarks/fixtures/README.md](benchmarks/fixtures/README.md) for the local fixture set. Fixture binaries are intentionally ignored by Git.

```bash
npm run inspect:image-fixtures
```

The inspector reads image headers and reports dimensions, JPEG EXIF orientation, duplicate hashes and theoretical decoded pixel-buffer sizes. It does not decode images or measure Android memory. See [M1 Image Pipeline Feasibility](docs/IMAGE_PIPELINE_FEASIBILITY.md) for the benchmark protocol.

## Android APK through EAS Build

The preview profile creates an installable APK for direct device testing. Build it with:

```bash
npx eas-cli@latest build --platform android --profile preview
```

EAS Build performs Android compilation on Expo's cloud builders. No local Android Studio, SDK, JDK or Gradle installation is required.

The repository also includes GitHub Actions workflows for validation and optional automated APK builds. GitHub Actions are not required for manual EAS builds.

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
