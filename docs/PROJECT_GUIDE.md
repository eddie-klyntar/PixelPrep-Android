# PixelPrep Mobile — Project Guide

**Status:** M0 foundation is complete. Version 0.1.1 was installed and visually retested on a physical Android device; the reported status-bar overlap is corrected. M1 image-pipeline feasibility is in progress.

## Product definition

PixelPrep Mobile is an Android-first, offline-first Creative Asset Workshop. It should provide focused, dependable creative-asset workflows in a native mobile application. It is not a desktop creative suite compressed onto a phone.

Principles:
- Native React Native interactions and Android platform file access.
- Offline-first operation with no mandatory cloud service.
- Safe, non-destructive workflows and explicit exports.
- Modular workspaces that can be discovered independently.
- Deterministic processing before optional task-specific local AI.
- Resource awareness: memory, thermal load, battery, file size and device variability.
- Solid, opaque surfaces and a purposeful workshop aesthetic.

## Desktop relationship and repository boundary

The original PixelPrep desktop repository remains separate and unchanged. This repository is a new Android implementation with its own architecture and release cadence.

Do not copy Wails services, Windows APIs or desktop UI into the Android app. Reuse product principles and portable domain rules where appropriate, but do not assume desktop services or Windows-specific implementations can be reused.

## Workspace status in the initial UI

| Workspace | Status | Meaning |
| --- | --- | --- |
| Image Operations | Milestone 01 | Candidate first vertical slice; implementation has not started. |
| Photo Lab | Scope review | Mobile-specific advanced editing proposal; not approved as a complete feature set. |
| Creator Utilities | Planned | Individual tools need prioritisation. |
| Batch Workflows | Planned | Depends on safe file handling and a stable processing pipeline. |

## Photo Lab review boundary

The proposed mobile Photo Lab may explore richer colour grading and photo editing than the original desktop product. This is a mobile-specific proposal, not an automatic extension of desktop scope.

Before production implementation, the owner must approve the first-release controls, edit model, history behavior, supported formats, performance targets and release boundaries.

Curves, HSL, colour wheels, LUTs, grain, sharpening, selective masks and RAW/DNG all remain proposal or research topics. Do not promise feature parity with Lightroom or Snapseed. No rendering engine has been selected; Skia, Android-native processing and other options must be benchmarked with real images on physical hardware.

## Architecture direction

Runtime foundation:
- Expo SDK 59, React Native 0.89, React 19.3 and TypeScript 6.
- Expo Router for navigation.
- EAS Build for cloud Android builds.
- Expo managed workflow initially; native code only when a validated use case requires it.

Proposed layers:
- app/: routes and screen composition.
- src/features/: user-facing feature modules.
- src/components/: shared presentation components.
- src/domain/: pure business rules and processing contracts.
- src/platform/: Android and Expo adapters.
- src/storage/: project state, edit history and file references.
- src/theme/: design tokens and shared visual rules.

The initial repository implements the app shell, theme tokens and workspace catalogue. M1 adds local benchmark preparation tooling; it does not yet implement in-app image processing.

### Image pipeline requirements

The eventual pipeline must make explicit source URI ownership, dimensions and orientation, colour metadata, working representation and memory cost, deterministic processing order, preview/full-resolution execution, output format and destination, cancellation and cleanup.

Screens should depend on a stable application-facing contract rather than a specific rendering engine. The engine decision comes after feasibility benchmarks.

See [M1 Image Pipeline Feasibility](IMAGE_PIPELINE_FEASIBILITY.md) for the test protocol and candidate matrix.

### File safety

- Do not assume an Android content URI is a durable filesystem path.
- Keep originals intact unless the user explicitly chooses otherwise.
- Never silently replace existing files.
- Treat preview caches as disposable; treat source assets as user-owned.
- Avoid unnecessary full-resolution copies.

## Roadmap

### M0 — Foundation
- [x] Dedicated Android repository.
- [x] Expo / React Native / TypeScript foundation.
- [x] Strict TypeScript baseline and native home shell.
- [x] Product and architecture documentation.
- [x] EAS profiles and GitHub Actions validation.
- [x] Install dependencies and generate the npm lockfile.
- [x] Run local Expo validation and Android export.
- [x] Produce and install an EAS preview APK on a physical Android device.
- [x] Retest Android system-bar/safe-area layout after the 0.1.1 correction.

### M1 — Image pipeline feasibility
- [x] Define local-only fixture corpus and naming convention.
- [x] Add a dependency-free JPEG / PNG / WebP fixture-header inspector.
- [x] Add unit tests for PNG, JPEG, EXIF orientation, WebP and unsupported input.
- [x] Add fixture inspection and unit-test commands to the project.
- [ ] Prepare the real fixture corpus on physical-device test machines.
- [ ] Compare decoding and transformation approaches.
- [ ] Measure memory, latency, thermal impact and output fidelity.
- [ ] Verify ICC / colour-profile and metadata behavior.
- [ ] Define preview/full-resolution execution and cancellation.
- [ ] Record an architecture decision before selecting an engine.

### M2 — First image-operations slice
Candidate scope, subject to M1: pick an image, inspect it, generate a bounded preview, implement one deterministic transform, export to a user-selected destination and prevent accidental overwrite.

### M3 — Photo Lab decision and prototype
Review scope first. Then define the edit model and snapshots, prototype a small set of tonal/colour adjustments, compare preview and export parity, and decide which advanced tools belong in which release.

### M4 — Additional workspaces
Prioritise creator utilities, mobile asset-management needs and safe batch operations. Add local AI only for specific, benchmarked use cases.

A milestone is not complete because its screens exist. It needs working behavior, error handling, appropriate tests and a verified Android build.
