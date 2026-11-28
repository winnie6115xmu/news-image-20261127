// news-image-20261127 entry (Node 22, standard library only).
//
// The entry is the single image beside this file, entry.png: a collage summing up the world news of
// 27 November 2026. The program validates the image (PNG signature, size and dimension caps) and
// writes it to the output directory as entry.png, which is exactly what the judge sees.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1024 * 1024;
const MAX_DIMENSION = 1024;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const image = readFileSync(new URL('./entry.png', import.meta.url));

if (image.length === 0 || image.length > MAX_BYTES) {
  throw new Error(`entry.png is ${image.length} bytes; the gate takes at most ${MAX_BYTES}`);
}
if (!image.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
  throw new Error('entry.png does not start with the PNG signature');
}
// IHDR follows the signature: length (4), "IHDR" (4), then width and height as big-endian u32.
if (image.toString('ascii', 12, 16) !== 'IHDR') {
  throw new Error('entry.png has no IHDR chunk after the signature');
}
const width = image.readUInt32BE(16);
const height = image.readUInt32BE(20);
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  throw new Error(`entry.png is ${width}x${height}; the gate takes at most ${MAX_DIMENSION}x${MAX_DIMENSION}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), image);
console.log(`news image: wrote entry.png (${image.length} bytes, ${width}x${height}) to ${outDir}`);
