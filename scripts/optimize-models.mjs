import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions';
import { center, dedup, getBounds, prune, weld } from '@gltf-transform/functions';
import sharp from 'sharp';
import { POLYHAVEN_MODEL_SLUGS } from './fetch-polyhaven.mjs';

const TARGET_BYTES = 800 * 1024;
const HARD_MAX_BYTES = 1500 * 1024;

const MODELS_CACHE_DIR = path.join(process.cwd(), '.cache', 'polyhaven', 'models');
const CUSTOM_LIGHTING_DIR = path.join(process.cwd(), '.cache', 'custom-lighting');
const PUBLIC_MODELS_DIR = path.join(process.cwd(), 'public', 'models');
const DECODERS_DIR = path.join(process.cwd(), 'public', 'decoders', 'draco');
const CACHE_REPORT_PATH = path.join(process.cwd(), '.cache', 'models-report.json');

const CUSTOM_SLUGS = ['qabas_arc_floor_lamp', 'ajloun_stone_table_lamp', 'noor_linear_pendant'];

function copyDracoDecoders() {
  const srcDir = path.join(
    process.cwd(),
    'node_modules',
    'three',
    'examples',
    'jsm',
    'libs',
    'draco',
    'gltf',
  );
  fs.mkdirSync(DECODERS_DIR, { recursive: true });
  for (const file of ['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
    fs.copyFileSync(path.join(srcDir, file), path.join(DECODERS_DIR, file));
  }
  console.warn('Copied self-hosted Draco decoders to public/decoders/draco/');
}

function findInputFile(slug) {
  if (CUSTOM_SLUGS.includes(slug)) {
    return path.join(CUSTOM_LIGHTING_DIR, `${slug}.glb`);
  }
  const dir = path.join(MODELS_CACHE_DIR, slug);
  const gltfFile = fs.readdirSync(dir).find((f) => f.endsWith('.gltf') || f.endsWith('.glb'));
  if (!gltfFile) throw new Error(`Missing source glTF for ${slug}`);
  return path.join(dir, gltfFile);
}

async function compressTexturesWithSharp(doc, maxDim) {
  const textures = doc.getRoot().listTextures();
  if (textures.length > 0) {
    doc.createExtension(EXTTextureWebP).setRequired(false);
  }
  for (const tex of textures) {
    const img = tex.getImage();
    if (!img) continue;
    const pipeline = sharp(Buffer.from(img)).resize(maxDim, maxDim, {
      fit: 'inside',
      withoutEnlargement: true,
    });
    const outBuf = await pipeline.webp({ quality: maxDim <= 512 ? 78 : 82 }).toBuffer();
    tex.setImage(outBuf).setMimeType('image/webp');
  }
}

function getCliBin() {
  const binName = process.platform === 'win32' ? 'gltf-transform.cmd' : 'gltf-transform';
  return path.join(process.cwd(), 'node_modules', '.bin', binName);
}

async function optimizeSingleModel(slug) {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const inputPath = findInputFile(slug);
  const tmpStage = path.join(process.cwd(), '.cache', 'tmp-opt');
  fs.mkdirSync(tmpStage, { recursive: true });

  const outGlb = path.join(PUBLIC_MODELS_DIR, `${slug}.glb`);
  const cli = getCliBin();

  for (const texSize of [1024, 512, 384]) {
    const doc = await io.read(inputPath);
    await doc.transform(dedup(), prune(), weld({ tolerance: 0.0001 }), center({ pivot: 'below' }));
    await compressTexturesWithSharp(doc, texSize);

    const stagedGlb = path.join(tmpStage, `${slug}.staged.glb`);
    await io.write(stagedGlb, doc);

    execFileSync(cli, ['draco', stagedGlb, outGlb], {
      stdio: 'pipe',
      shell: process.platform === 'win32',
    });

    const sizeBytes = fs.statSync(outGlb).size;
    if (sizeBytes <= TARGET_BYTES || texSize === 384) {
      if (sizeBytes > HARD_MAX_BYTES) {
        throw new Error(
          `Model ${slug}.glb exceeds hard budget (${Math.round(sizeBytes / 1024)} KB > 1500 KB)`,
        );
      }

      // Compute clean bounding box from staged doc (same geometry coordinates)
      const root = doc.getRoot();
      const scene = root.listScenes()[0];
      const sceneBounds = getBounds(scene);
      const minX = sceneBounds.min[0];
      const minY = sceneBounds.min[1];
      const minZ = sceneBounds.min[2];
      const maxX = sceneBounds.max[0];
      const maxY = sceneBounds.max[1];
      const maxZ = sceneBounds.max[2];

      const materials = root.listMaterials().map((m) => m.getName() || 'default');
      return {
        slug,
        sizeKb: Math.round(sizeBytes / 1024),
        texSize,
        materials,
        boundsMeters: {
          width: Number((maxX - minX).toFixed(3)),
          height: Number((maxY - minY).toFixed(3)),
          depth: Number((maxZ - minZ).toFixed(3)),
          min: [Number(minX.toFixed(3)), Number(minY.toFixed(3)), Number(minZ.toFixed(3))],
          max: [Number(maxX.toFixed(3)), Number(maxY.toFixed(3)), Number(maxZ.toFixed(3))],
        },
      };
    }
  }
  throw new Error(`Failed optimizing ${slug}`);
}

async function main() {
  fs.mkdirSync(PUBLIC_MODELS_DIR, { recursive: true });
  copyDracoDecoders();

  const allSlugs = [...POLYHAVEN_MODEL_SLUGS, ...CUSTOM_SLUGS];
  const report = [];

  for (const slug of allSlugs) {
    const info = await optimizeSingleModel(slug);
    report.push(info);
    console.warn(
      `Optimized ${slug}.glb => ${info.sizeKb} KB (tex:${info.texSize}px, dims:${info.boundsMeters.width}x${info.boundsMeters.depth}x${info.boundsMeters.height}m)`,
    );
  }

  fs.writeFileSync(CACHE_REPORT_PATH, JSON.stringify(report, null, 2), 'utf8');
  console.warn(`All ${report.length} models optimized cleanly.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
