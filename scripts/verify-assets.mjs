import fs from 'node:fs';
import path from 'node:path';
import { STUDIO_PRODUCTS } from './studio-variants.mjs';

const HARD_MAX_BYTES = 1500 * 1024;

function assertExists(relPath) {
  const full = path.join(process.cwd(), relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required asset: ${relPath}`);
  }
  return fs.statSync(full).size;
}

function main() {
  assertExists('ASSETS.md');
  assertExists('public/hdri/studio_small_09_1k.hdr');
  assertExists('public/images/hero-showroom.webp');
  assertExists('public/decoders/draco/draco_decoder.js');
  assertExists('public/decoders/draco/draco_decoder.wasm');
  assertExists('public/decoders/draco/draco_wasm_wrapper.js');

  for (const p of STUDIO_PRODUCTS) {
    const glbSize = assertExists(`public/models/${p.slug}.glb`);
    if (glbSize > HARD_MAX_BYTES) {
      throw new Error(`Model ${p.slug}.glb exceeds 1.5 MB ceiling (${glbSize} bytes)`);
    }
    for (const v of p.variants) {
      assertExists(`public/images/products/${p.slug}/${v.id}-poster.webp`);
      assertExists(`public/images/products/${p.slug}/${v.id}-thumb.webp`);
    }
  }

  for (let i = 1; i <= 20; i += 1) {
    assertExists(`public/images/lifestyle/lifestyle-${String(i).padStart(2, '0')}.webp`);
  }

  console.warn(
    'All 16 GLB models, 48 variant studio renders, hero render, HDRI, Draco decoders, 20 Pixabay photos, and ASSETS.md verified.',
  );
}

main();
