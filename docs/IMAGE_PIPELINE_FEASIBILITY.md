# M1 — Image Pipeline Feasibility

**Status:** In progress. No rendering or processing engine has been selected.

**Track:** v0.2.0 engineering workstream. The installed application remains v0.1.1 until a user-visible application update is ready; this initial M1 work adds local benchmark tooling and protocol, not a new editing feature.

## 1. Objective

Establish which Android image-loading, decoding and transformation approach can support PixelPrep's first reliable image workflow within realistic device memory, latency, output-quality and maintenance limits.

M1 is an evidence-gathering phase. It must produce repeatable measurements and an architecture decision before M2 builds the first user-facing Image Operations workflow.

## 2. Non-goals

M1 does not:
- Build a general photo editor or commit to Photo Lab scope.
- Promise RAW/DNG, masks, curves, HSL, LUTs or Lightroom/Snapseed parity.
- Select Skia, Expo ImageManipulator or custom Kotlin as the production engine in advance.
- Add a mandatory cloud-processing service.
- Upload fixture photos or benchmark results containing private file paths.
- Treat compressed file size or a theoretical pixel-buffer estimate as actual process memory.

## 3. Baseline and candidate approaches

The first comparison should separate image display/loading from image transformation; these are related but different responsibilities.

| Candidate | Role to evaluate | Questions |
| --- | --- | --- |
| React Native core `Image` | Minimal native display baseline | Decode behavior, bounded rendering, format coverage, memory and URI handling |
| Expo Image (`expo-image`) | Image display / loading candidate | Android Glide behavior, caching, supported formats, transitions and memory retention |
| Expo ImageManipulator | Deterministic transform candidate | Decode/downsample behavior, resize/rotate/flip/crop, encode outputs, metadata and peak memory |
| Android-native decode / transform adapter | Native performance candidate if needed | Control over ImageDecoder / BitmapFactory, content URIs, cancellation, colour and metadata |
| React Native Skia | Advanced rendering candidate if measurements justify it | Startup / binary cost, large image memory, CPU/GPU behavior, output fidelity and Expo integration |

No candidate is selected by this table. A display component must not be treated as a full processing engine.

### Expo SDK 59 compatibility notes

The versioned Expo SDK 59 documentation provides SDK-aligned modules for:
- `expo-image-picker` for selecting images through the system media UI.
- `expo-image-manipulator` for rotate, flip, resize and crop operations.
- `expo-image` for image loading and display; its Android implementation uses Glide.

These are candidates for a controlled prototype, not approved production dependencies. Before adding one, install only the SDK-compatible version with `npx expo install`, inspect the native permissions and configuration changes, regenerate the lockfile and build an EAS preview.

## 4. Test corpus

The local fixture specification is maintained in [benchmarks/fixtures/README.md](../benchmarks/fixtures/README.md). The corpus should cover:
- Small, ordinary 12 MP and high-resolution 48 MP JPEGs.
- A JPEG with EXIF orientation 6.
- Transparent PNG.
- Lossless WebP.
- A wide panorama / high pixel-count image.

Use controlled, non-sensitive fixtures. Keep the binary images local; do not commit them. Record a SHA-256 for each exact fixture so candidate results are compared against the same input.

## 5. Initial tooling delivered

The dependency-free local inspector is:
- `scripts/image-fixture-inspector.mjs`
- `scripts/image-fixture-inspector.test.mjs`

Commands:

```powershell
npm run test:unit
npm run inspect:image-fixtures
```

The inspector reads PNG IHDR dimensions, JPEG SOF dimensions and JPEG EXIF orientation, plus WebP VP8 / VP8L / VP8X dimensions. It reports exact duplicate fixtures by SHA-256.

The decoded pixel-buffer estimate uses:

```text
RGBA8 bytes = display width × display height × 4
RGBA-F16 bytes = display width × display height × 8
```

For scale, a 4000 × 3000 image has a theoretical 45.8 MiB RGBA8 pixel buffer; an 8000 × 6000 image has a theoretical 183.1 MiB RGBA8 buffer. This is not measured peak memory. Decoders, temporary transform buffers, caches, GPU allocations and simultaneous copies can increase actual process memory.

The inspector only reads headers. It does not decode or fully validate image data, parse ICC profiles, or replace device tests.

## 6. Repeatable device protocol

For every candidate and fixture:

1. Record device model, Android version, RAM tier, SoC, app build and fixture SHA-256.
2. Confirm stored dimensions, display dimensions and EXIF orientation.
3. Run one cold load and record it separately.
4. Perform three warm-up runs, then at least five measured runs.
5. Measure decode, preview generation, transform and encode as separate operations where possible.
6. Keep target dimensions, quality and output format identical across candidates.
7. Record elapsed time, process memory before / peak / after, output bytes and errors.
8. Reopen the output and verify dimensions, orientation, alpha, colour and metadata behavior.
9. Confirm the original source remains unchanged.
10. Repeat on a second physical Android device before making a broad compatibility claim.

Do not compare a cold cache result for one candidate against a warm cache result for another. Record thermal conditions and allow the device to cool between sustained stress runs.

Use Android process PSS / native / graphics memory where available. If Platform Tools are already available, `adb shell dumpsys meminfo com.eddieklyntar.pixelprep` can provide a process snapshot. Do not install the full Android Studio / SDK toolchain solely for this initial fixture-inspection stage; memory profiling setup can be evaluated separately.

## 7. Measurement and acceptance gates

| Gate | Evidence required | Exit condition |
| --- | --- | --- |
| M1-A: Corpus | Fixture manifest, dimensions, orientation, file sizes and hashes | All required fixtures are present and reproducible |
| M1-B: Input / decode | Supported formats, content URI behavior, orientation handling, decode latency and memory | No unexplained orientation errors or uncontrolled full-size decode |
| M1-C: Transform | Resize / rotate / crop / encode parity and cancellation | Deterministic output and no source overwrite |
| M1-D: Fidelity | Output dimensions, alpha, ICC / colour, EXIF / metadata behavior | Known limitations documented; no silent fidelity loss |
| M1-E: Device behavior | Repeated results across two physical Android devices | No crash / OOM in agreed fixture matrix; acceptable latency and memory headroom |
| M1-F: Decision | Candidate comparison with evidence and trade-offs | Architecture decision recorded before M2 implementation |

M1 does not have a numeric performance target yet. Set targets after collecting device capabilities and baseline measurements, rather than inventing thresholds without hardware evidence.

## 8. Decision rule

Choose the simplest maintained approach that passes the fixture and device gates. Prefer Expo-compatible modules when their measured behavior is adequate. Escalate to a native adapter or Skia only when a documented requirement cannot be met by the simpler baseline and the binary, build, memory and maintenance costs are justified.

The resulting application-facing interface must keep source URI ownership, metadata, preview generation, transform requests, cancellation, export destination and errors separate from the selected engine.

## 9. References

- [Expo SDK 59 — ImagePicker](https://docs.expo.dev/versions/v59.0.0/sdk/imagepicker/)
- [Expo SDK 59 — ImageManipulator](https://docs.expo.dev/versions/v59.0.0/sdk/imagemanipulator/)
- [Expo SDK 59 — Image](https://docs.expo.dev/versions/v59.0.0/sdk/image/)
- [Android Developers — Optimize bitmap memory](https://developer.android.com/topic/performance/memory/bitmaps)
- [Android Developers — Loading large bitmaps efficiently](https://developer.android.com/topic/performance/graphics/load-bitmap.html)
