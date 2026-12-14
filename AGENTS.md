# Agent instructions — PixelPrep Mobile

## Project identity

This is the Android-first PixelPrep Mobile application. It is separate from the original desktop PixelPrep repository.

## Non-negotiable boundaries

- Do not modify the original desktop repository as part of mobile work.
- Keep the app native with React Native components. Do not create a WebView wrapper.
- Use TypeScript and Expo SDK-compatible dependencies.
- Prefer Expo APIs and maintained React Native packages before writing custom native code.
- Do not add a cloud dependency to core asset workflows.
- Keep source assets safe; never overwrite user files silently.
- Do not claim a feature works until it has been implemented and verified.

## Product and design

- Follow docs/PROJECT_GUIDE.md and docs/decisions/.
- Treat Photo Lab features as proposed until the owner approves their scope.
- Keep surfaces solid and opaque. No glassmorphism, liquid glass, frosted panels or gratuitous blur/transparency.
- Use shared design tokens from src/theme/tokens.ts.
- Keep screens touch-friendly and responsive to narrow Android devices.

## Engineering

- Separate UI, domain rules, platform adapters and storage.
- Avoid image-processing dependencies before M1 feasibility is complete.
- Validate new dependencies against Expo SDK 59.
- Run npm run typecheck, npm run check:expo and npm run export:android when dependencies are installed.
- Record material architecture and product-scope changes in docs/decisions/.
- Never commit signing keys, credentials or local environment files.
