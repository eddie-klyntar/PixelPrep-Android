# PixelPrep Mobile — Project Guide

**Status:** M0 foundation is complete. The 0.2.0 Image Operations vertical slice is under implementation and physical-device validation.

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

## Workspace status

| Workspace | Status | Meaning |
| --- | --- | --- |
| Image Operations | Active prototype | Pick one image, preview, rotate, resize within a pixel bound, reset and share/export a copy. |
| Photo Lab | Scope review | Mobile-specific advanced editing proposal; not approved as a complete feature set. |
| Creator Utilities | Planned | Individual tools need prioritisation. |
| Batch Workflows | Planned | Depends on safe file handling and a stable processing pipeline. |

## Image Operations v0.2.0 boundary

The first vertical slice is intentionally small:
- Select one image through Android's system photo picker.
- Display a bounded preview and selected-file information.
- Rotate the current working copy clockwise by 90 degrees.
- Resize the current working copy so its longest edge is at most 2048 pixels.
- Reset the working state to the selected source.
- Share/export the current output through Android's system share sheet.

The selected source is not overwritten. Transformations create new cache files. Sharing hands the current file to Android's Sharesheet; the user chooses a compatible destination. This initial slice does not promise a dedicated gallery-save flow, durable project library, batch operations, crop controls, filters, metadata editing or RAW/DNG support.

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

The initial Image Operations prototype uses SDK-aligned Expo modules for picking, deterministic image manipulation and sharing. This is a bounded prototype choice, not a conclusion that these APIs satisfy every future Photo Lab or batch-processing requirement.

See [M1 Image Pipeline Feasibility](IMAGE_PIPELINE_FEASIBILITY.md) for the candidate comparison and physical-device measurement plan.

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
- [x] Initial single-image picker, preview, rotate, bounded resize, reset and share/export prototype (pending physical-device verification).
- [ ] Verify picker behavior across target Android versions and image formats.
- [ ] Measure large-image memory, latency and output fidelity.
- [ ] Add durable export destination and collision-safe filenames.
- [ ] Add automated behavior tests and error-state coverage.

### M3 — Photo Lab decision and prototype
Review scope first. Then define the edit model and snapshots, prototype a small set of tonal/colour adjustments, compare preview and export parity, and decide which advanced tools belong in which release.

### M4 — Additional workspaces
Prioritise creator utilities, mobile asset-management needs and safe batch operations. Add local AI only for specific, benchmarked use cases.

A milestone is not complete because its screens exist. It needs working behavior, error handling, appropriate tests and a verified Android build.
