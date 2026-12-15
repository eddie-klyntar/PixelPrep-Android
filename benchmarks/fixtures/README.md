# Local image benchmark fixtures

This directory is reserved for the M1 image-pipeline test corpus.

**Fixture files are intentionally ignored by Git.** They stay on the developer's machine and are not uploaded with commits. Do not place personal, confidential or client images in a public repository.

## Recommended fixture set

Create or obtain non-sensitive test images with these characteristics. The filenames are suggestions; the inspector scans all nested JPEG, PNG and WebP files.

| Suggested filename | Format | Stored dimensions | Purpose |
| --- | --- | ---: | --- |
| `jpeg-small-1920x1080.jpg` | JPEG | 1920 × 1080 | Small baseline and preview behavior |
| `jpeg-12mp-4000x3000.jpg` | JPEG | 4000 × 3000 | Common high-resolution photo |
| `jpeg-48mp-8000x6000.jpg` | JPEG | 8000 × 6000 | High-memory decode and transform case |
| `jpeg-exif-rotate-6-4032x3024.jpg` | JPEG | 4032 × 3024 | EXIF orientation 6; display axes should swap |
| `png-alpha-3000x3000.png` | PNG | 3000 × 3000 | Transparency and lossless output |
| `webp-lossless-4096x4096.webp` | WebP | 4096 × 4096 | WebP decode and output |
| `jpeg-wide-12000x4000.jpg` | JPEG | 12000 × 4000 | Panorama / large pixel count |

The dimensions in this table describe the intended fixtures, not files shipped in this repository. The JPEG orientation fixture should store 4032 × 3024 pixels and carry EXIF orientation value 6.

## Inspect the corpus

From the repository root:

```powershell
npm run inspect:image-fixtures
```

An alternate local folder can be supplied directly:

```powershell
node scripts/image-fixture-inspector.mjs "D:\PixelPrep-Test-Fixtures"
```

The inspector:
- Recursively finds files with JPEG, PNG and WebP extensions.
- Reads image headers to report stored and display dimensions.
- Reads JPEG EXIF orientation when present and reports orientation-adjusted display dimensions.
- Reports compressed file size and theoretical RGBA8 (4 bytes per pixel) / RGBA-F16 (8 bytes per pixel) pixel-buffer estimates.
- Computes SHA-256 hashes to flag exact duplicate files.
- Reports malformed or unsupported files as errors.

**Important limitations:** this is a header inspector, not a decoder or image validator. It does not prove that every image can be fully decoded. It does not parse ICC profiles, all metadata blocks, animation frames or WebP EXIF orientation. Memory figures are arithmetic estimates only; they are not measured Android process memory.

Keep original fixture files unchanged. Use copies for any external conversion or editing operation.
