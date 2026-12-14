# PixelPrep Mobile

**An Android-first, offline-first Creative Asset Workshop.**

PixelPrep Mobile is a native Android application built with Expo, React Native and TypeScript. It is a separate mobile implementation in the broader PixelPrep project family, with its own architecture, delivery cadence and platform-specific decisions.

> **Project status:** Foundation bootstrap (M0). The app shell is being established; image-processing capabilities are not yet implemented.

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
- Expo Router
- EAS Build configuration
- GitHub Actions validation workflow

The initial screen is a product shell, not a claim that the listed workspaces are already functional.

## Getting started

### Requirements

- Node.js 22.13 or newer (LTS recommended)
- npm
- An Android device or emulator
- Expo Go for the initial JavaScript-only shell, or an EAS development build when native modules are introduced

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npx expo start
```

Open the project on an Android device using the QR code, or press `a` when an Android emulator is running.

### Validate the project

```bash
npm run typecheck
npx expo install --check
npx expo export --platform android
```

## EAS Build

The repository includes development, preview and production build profiles in `eas.json`.

Before the first cloud build:

1. Create or select the PixelPrep Mobile project in your Expo account.
2. Run `npx eas-cli@latest build:configure` or configure the project with the EAS CLI.
3. Link the local project to the Expo project and add the generated EAS project ID to the app configuration where required.
4. Start a preview build with `npx eas-cli@latest build --platform android --profile preview`.

No signing credentials or secrets belong in this repository.

## Project structure

```text
app/                    Expo Router routes and layouts
src/
  components/           Shared native UI components
  features/             Product feature areas
  theme/                Design tokens and visual foundations
docs/
  decisions/            Recorded platform and product decisions
.github/workflows/      Continuous integration
```

## Scope and governance

The original desktop repository remains separate and unchanged. Do not copy Wails services, Windows-specific APIs or desktop UI code into this repository.

The advanced Photo Lab direction is under product review. Its presence in planning or the starter UI does not mean that a full Lightroom-style feature set, RAW development, selective masking or any particular rendering engine has been approved or implemented. See [Product scope](docs/PRODUCT_SCOPE.md), [Roadmap](docs/ROADMAP.md) and the decision records under [docs/decisions](docs/decisions/).

## Development principles

- Keep the application genuinely native; do not wrap a web app in a WebView.
- Prefer small, testable feature modules and clear boundaries between UI, domain logic and platform services.
- Never overwrite source assets silently.
- Keep originals intact unless the user explicitly chooses otherwise.
- Measure image pipeline memory use, performance and export fidelity on real Android hardware.
- Add native modules only when the use case and Expo integration path are justified.
- Record material scope and architecture changes as decision records.

## License

No license has been selected yet. All rights reserved by default; do not assume this repository grants permission to reuse or redistribute its contents.
