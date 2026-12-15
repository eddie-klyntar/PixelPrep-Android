#!/usr/bin/env node

/**
 * Local-only image fixture inspector for PixelPrep M1.
 * Reads image headers; it does not decode pixels or benchmark Android processing.
 * Decoded-memory figures are theoretical pixel-buffer estimates, not measured RSS.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SUPPORTED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const SOF_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7,
  0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

function assertRange(buffer, offset, length, label) {
  if (offset < 0 || length < 0 || offset + length > buffer.length) {
    throw new Error(`Truncated image while reading ${label}`);
  }
}

function readUInt24LE(buffer, offset) {
  assertRange(buffer, offset, 3, '24-bit integer');
  return buffer[offset] | (buffer[offset + 1] << 8) | (buffer[offset + 2] << 16);
}

function parsePng(buffer) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(signature)) return null;
  if (buffer.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('PNG does not begin with an IHDR chunk');
  }
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  if (!width || !height) throw new Error('PNG has invalid zero dimensions');
  return { format: 'PNG', width, height, orientation: 1, orientationSource: 'not present / not read' };
}

function parseExifOrientation(segment) {
  // APP1 payload: Exif\0\0, followed by a TIFF header.
  if (segment.length < 14 || segment.toString('ascii', 0, 6) !== 'Exif\0\0') return null;
  const tiffStart = 6;
  const byteOrder = segment.toString('ascii', tiffStart, tiffStart + 2);
  const littleEndian = byteOrder === 'II';
  if (!littleEndian && byteOrder !== 'MM') return null;

  const read16 = (offset) => {
    assertRange(segment, offset, 2, 'EXIF short');
    return littleEndian ? segment.readUInt16LE(offset) : segment.readUInt16BE(offset);
  };
  const read32 = (offset) => {
    assertRange(segment, offset, 4, 'EXIF long');
    return littleEndian ? segment.readUInt32LE(offset) : segment.readUInt32BE(offset);
  };

  if (read16(tiffStart + 2) !== 42) return null;
  const ifdStart = tiffStart + read32(tiffStart + 4);
  assertRange(segment, ifdStart, 2, 'EXIF IFD entry count');
  const entryCount = read16(ifdStart);

  for (let index = 0; index < entryCount; index += 1) {
    const entryOffset = ifdStart + 2 + index * 12;
    assertRange(segment, entryOffset, 12, 'EXIF IFD entry');
    if (read16(entryOffset) === 0x0112) {
      const type = read16(entryOffset + 2);
      const count = read32(entryOffset + 4);
      if (type !== 3 || count < 1) return null;
      const value = read16(entryOffset + 8);
      return value >= 1 && value <= 8 ? value : null;
    }
  }
  return null;
}

function parseJpeg(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  let offset = 2;
  let orientation = null;

  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    while (offset < buffer.length && buffer[offset] === 0xff) offset += 1;
    if (offset >= buffer.length) break;
    const marker = buffer[offset];
    offset += 1;

    // Standalone markers have no length field.
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      continue;
    }

    assertRange(buffer, offset, 2, 'JPEG segment length');
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2) throw new Error('JPEG contains an invalid segment length');
    assertRange(buffer, offset, segmentLength, 'JPEG segment');
    const payloadStart = offset + 2;
    const payloadLength = segmentLength - 2;

    if (marker === 0xe1 && orientation === null) {
      orientation = parseExifOrientation(buffer.subarray(payloadStart, payloadStart + payloadLength));
    }

    if (SOF_MARKERS.has(marker)) {
      if (payloadLength < 5) throw new Error('JPEG SOF segment is incomplete');
      const height = buffer.readUInt16BE(payloadStart + 1);
      const width = buffer.readUInt16BE(payloadStart + 3);
      if (!width || !height) throw new Error('JPEG has invalid zero dimensions');
      const exifOrientation = orientation ?? 1;
      const swapsAxes = exifOrientation >= 5 && exifOrientation <= 8;
      return {
        format: 'JPEG',
        width,
        height,
        orientation: exifOrientation,
        orientationSource: orientation === null ? 'not present (treated as 1)' : 'EXIF',
        displayWidth: swapsAxes ? height : width,
        displayHeight: swapsAxes ? width : height,
      };
    }
    offset += segmentLength;
  }
  throw new Error('JPEG dimensions not found in a supported Start Of Frame segment');
}

function parseWebp(buffer) {
  if (buffer.length < 30 || buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    return null;
  }
  const chunkType = buffer.toString('ascii', 12, 16);
  const payload = 20;
  let width;
  let height;

  if (chunkType === 'VP8X') {
    width = readUInt24LE(buffer, payload + 4) + 1;
    height = readUInt24LE(buffer, payload + 7) + 1;
  } else if (chunkType === 'VP8 ') {
    assertRange(buffer, payload, 10, 'WebP VP8 frame header');
    if (buffer[payload + 3] !== 0x9d || buffer[payload + 4] !== 0x01 || buffer[payload + 5] !== 0x2a) {
      throw new Error('WebP VP8 frame signature is invalid');
    }
    width = buffer.readUInt16LE(payload + 6) & 0x3fff;
    height = buffer.readUInt16LE(payload + 8) & 0x3fff;
  } else if (chunkType === 'VP8L') {
    assertRange(buffer, payload, 5, 'WebP VP8L header');
    if (buffer[payload] !== 0x2f) throw new Error('WebP VP8L signature is invalid');
    const b1 = buffer[payload + 1];
    const b2 = buffer[payload + 2];
    const b3 = buffer[payload + 3];
    const b4 = buffer[payload + 4];
    width = 1 + (((b2 & 0x3f) << 8) | b1);
    height = 1 + (((b4 & 0x0f) << 10) | (b3 << 2) | (b2 >> 6));
  } else {
    throw new Error(`Unsupported WebP first chunk: ${chunkType}`);
  }

  if (!width || !height) throw new Error('WebP has invalid zero dimensions');
  return { format: 'WebP', width, height, orientation: 1, orientationSource: 'not read' };
}

export function inspectImageBuffer(buffer) {
  const parsed = parsePng(buffer) ?? parseJpeg(buffer) ?? parseWebp(buffer);
  if (!parsed) throw new Error('Unrecognised or unsupported image format');
  const displayWidth = parsed.displayWidth ?? parsed.width;
  const displayHeight = parsed.displayHeight ?? parsed.height;
  const pixels = displayWidth * displayHeight;
  return {
    ...parsed,
    displayWidth,
    displayHeight,
    pixels,
    rgba8Bytes: pixels * 4,
    rgbaF16Bytes: pixels * 8,
  };
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KiB', 'MiB', 'GiB'];
  let value = bytes / 1024;
  let unit = units[0];
  for (let index = 1; index < units.length && value >= 1024; index += 1) {
    value /= 1024;
    unit = units[index];
  }
  return `${value.toFixed(2)} ${unit}`;
}

async function collectFiles(directory) {
  const output = [];
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) output.push(...await collectFiles(fullPath));
    else if (entry.isFile() && SUPPORTED_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) output.push(fullPath);
  }
  return output;
}

async function run() {
  const fixturesDirectory = path.resolve(process.argv[2] ?? 'benchmarks/fixtures');
  let directoryInfo;
  try {
    directoryInfo = await stat(fixturesDirectory);
  } catch {
    console.log(`Fixture directory not found: ${fixturesDirectory}`);
    console.log('Create it and add local JPEG, PNG and WebP benchmark fixtures. No images are downloaded by this tool.');
    return;
  }
  if (!directoryInfo.isDirectory()) throw new Error(`Not a directory: ${fixturesDirectory}`);

  const files = await collectFiles(fixturesDirectory);
  if (files.length === 0) {
    console.log(`No JPEG, PNG or WebP fixtures found in ${fixturesDirectory}`);
    console.log('See benchmarks/fixtures/README.md for the fixture set and naming convention.');
    return;
  }

  const hashes = new Map();
  const rows = [];
  for (const file of files) {
    try {
      const buffer = await readFile(file);
      const info = inspectImageBuffer(buffer);
      const hash = createHash('sha256').update(buffer).digest('hex');
      const duplicateOf = hashes.get(hash) ?? null;
      if (!duplicateOf) hashes.set(hash, path.relative(fixturesDirectory, file));
      rows.push({
        file: path.relative(fixturesDirectory, file),
        format: info.format,
        sourceDimensions: `${info.width}x${info.height}`,
        displayDimensions: `${info.displayWidth}x${info.displayHeight}`,
        orientation: info.orientation,
        fileSizeBytes: buffer.length,
        rgba8Bytes: info.rgba8Bytes,
        rgbaF16Bytes: info.rgbaF16Bytes,
        duplicateOf,
        error: null,
      });
    } catch (error) {
      rows.push({ file: path.relative(fixturesDirectory, file), error: error instanceof Error ? error.message : String(error) });
    }
  }

  console.log(`\nImage fixture inspection: ${fixturesDirectory}`);
  console.table(rows.map((row) => ({
    file: row.file,
    format: row.format ?? '',
    sourceDimensions: row.sourceDimensions ?? '',
    displayDimensions: row.displayDimensions ?? '',
    orientation: row.orientation ?? '',
    fileSize: row.fileSizeBytes === undefined ? '' : formatBytes(row.fileSizeBytes),
    rgba8Estimate: row.rgba8Bytes === undefined ? '' : formatBytes(row.rgba8Bytes),
    rgbaF16Estimate: row.rgbaF16Bytes === undefined ? '' : formatBytes(row.rgbaF16Bytes),
    duplicateOf: row.duplicateOf ?? '',
    error: row.error ?? '',
  })));

  const validRows = rows.filter((row) => !row.error);
  const failures = rows.length - validRows.length;
  const totalFileBytes = validRows.reduce((sum, row) => sum + row.fileSizeBytes, 0);
  const largestDecodedEstimate = validRows.reduce((max, row) => Math.max(max, row.rgba8Bytes), 0);
  console.log(`Inspected: ${validRows.length}; errors: ${failures}; duplicates: ${validRows.filter((row) => row.duplicateOf).length}`);
  console.log(`Total compressed fixture size: ${formatBytes(totalFileBytes)}`);
  console.log(`Largest single RGBA8 pixel-buffer estimate: ${formatBytes(largestDecodedEstimate)}`);
  console.log('Estimates are arithmetic only; actual native memory must be measured on Android.');
  if (failures > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  run().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
