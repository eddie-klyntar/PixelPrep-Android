# Decision records

## 0001 — Separate Android project boundary

- **Status:** Accepted
- **Date:** 2026-12-14

PixelPrep Mobile lives in this dedicated Android repository. The existing desktop repository remains untouched. Reuse documented principles and portable domain rules where appropriate, but do not assume desktop Wails services or Windows-specific implementations can be reused.

## 0002 — Expo and React Native foundation

- **Status:** Accepted for the initial foundation
- **Date:** 2026-12-14

Use Expo SDK 59, React Native 0.89, React 19.3, TypeScript and Expo Router, with EAS Build for Android delivery. Start in the managed workflow. Generate native project files only when a tested integration requires them. The image-processing architecture remains open until feasibility work is complete.

## 0003 — Mobile Photo Lab scope

- **Status:** Proposed — owner review required
- **Date:** 2026-12-14

Treat Photo Lab as a distinct mobile workspace and evaluate it through a limited prototype. Do not assume parity with Lightroom or Snapseed, and do not promise RAW/DNG, selective masks or any specific rendering engine. The product owner must approve the first-release feature list and edit model before production implementation. Research and disposable feasibility spikes are permitted while the proposal is under review.

## 0004 — Image-pipeline feasibility before engine selection

- **Status:** Accepted for M1 evaluation; no engine selected
- **Date:** 2026-12-15

Begin M1 with a reproducible local fixture corpus and a dependency-free header inspector. Keep fixture images local and ignored by Git. Compare display/loading and transformation responsibilities separately. Do not select Expo ImageManipulator, Expo Image, Skia or custom Android-native processing until measurements on physical Android devices support the choice. No production image-processing dependency is added by this decision.
