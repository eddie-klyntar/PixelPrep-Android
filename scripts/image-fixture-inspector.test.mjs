import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectImageBuffer } from './image-fixture-inspector.mjs';

function makePng(width, height) {
  const buffer = Buffer.alloc(24);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(buffer, 0);
  buffer.write('IHDR', 12, 'ascii');
  buffer.writeUInt32BE(width, 16);
  buffer.writeUInt32BE(height, 20);
  return buffer;
}

function makeJpeg(width, height, orientation = null) {
  const segments = [];
  if (orientation !== null) {
    const exif = Buffer.alloc(32);
    exif.write('Exif\0\0', 0, 'binary');
    exif.write('II', 6, 'ascii');
    exif.writeUInt16LE(42, 8);
    exif.writeUInt32LE(8, 10);
    exif.writeUInt16LE(1, 14);
    exif.writeUInt16LE(0x0112, 16);
    exif.writeUInt16LE(3, 18);
    exif.writeUInt32LE(1, 20);
    exif.writeUInt16LE(orientation, 24);
    exif.writeUInt32LE(0, 28);
    const app1 = Buffer.alloc(4 + exif.length);
    app1[0] = 0xff;
    app1[1] = 0xe1;
    app1.writeUInt16BE(exif.length + 2, 2);
    exif.copy(app1, 4);
    segments.push(app1);
  }

  const sof = Buffer.from([
    0xff, 0xc0, 0x00, 0x11, 0x08,
    (height >> 8) & 0xff, height & 0xff,
    (width >> 8) & 0xff, width & 0xff,
    0x03, 0x01, 0x11, 0x00, 0x02, 0x11, 0x00, 0x03, 0x11, 0x00,
  ]);
  return Buffer.concat([Buffer.from([0xff, 0xd8]), ...segments, sof, Buffer.from([0xff, 0xd9])]);
}

function makeWebpVp8x(width, height) {
  const buffer = Buffer.alloc(30);
  buffer.write('RIFF', 0, 'ascii');
  buffer.write('WEBP', 8, 'ascii');
  buffer.write('VP8X', 12, 'ascii');
  buffer.writeUIntLE(width - 1, 24, 3);
  buffer.writeUIntLE(height - 1, 27, 3);
  return buffer;
}

test('reads PNG dimensions and RGBA buffer estimates', () => {
  const result = inspectImageBuffer(makePng(3000, 2000));
  assert.equal(result.format, 'PNG');
  assert.equal(result.width, 3000);
  assert.equal(result.height, 2000);
  assert.equal(result.rgba8Bytes, 24_000_000);
  assert.equal(result.rgbaF16Bytes, 48_000_000);
});

test('reads JPEG dimensions when EXIF is absent', () => {
  const result = inspectImageBuffer(makeJpeg(4000, 3000));
  assert.equal(result.format, 'JPEG');
  assert.equal(result.width, 4000);
  assert.equal(result.height, 3000);
  assert.equal(result.orientation, 1);
  assert.equal(result.orientationSource, 'not present (treated as 1)');
});

test('applies EXIF orientation when reporting display dimensions', () => {
  const result = inspectImageBuffer(makeJpeg(4032, 3024, 6));
  assert.equal(result.width, 4032);
  assert.equal(result.height, 3024);
  assert.equal(result.orientation, 6);
  assert.equal(result.displayWidth, 3024);
  assert.equal(result.displayHeight, 4032);
});

test('reads WebP VP8X canvas dimensions', () => {
  const result = inspectImageBuffer(makeWebpVp8x(4096, 3072));
  assert.equal(result.format, 'WebP');
  assert.equal(result.width, 4096);
  assert.equal(result.height, 3072);
});

test('rejects an unknown file', () => {
  assert.throws(() => inspectImageBuffer(Buffer.from('not an image')), /Unrecognised or unsupported/);
});
