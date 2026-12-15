# 0004 — Image-pipeline feasibility before engine selection

- **Status:** Accepted for M1 evaluation; no engine selected
- **Date:** 2026-12-15
- **Context:** The M0 Android shell is running on physical hardware. The project needs a reliable image workflow, but no device benchmark data exists yet and image processing can create substantial memory pressure.
- **Decision:** Start M1 with a reproducible local fixture corpus, a dependency-free image-header inspector and a repeatable device protocol. Evaluate image display/loading and image transformation as separate responsibilities. Keep binary fixtures local and excluded from Git.
- **Not decided:** This does not select Expo Image, Expo ImageManipulator, React Native Skia or custom Kotlin/Android decoding. It does not approve Photo Lab feature scope or add a production image-processing dependency.
- **Consequences:** Candidate comparisons must use identical fixtures and operations; measurements must include output fidelity and real device memory, not compressed file size alone. An architecture decision is required before M2 implementation.
