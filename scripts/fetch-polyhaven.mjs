import fs from 'node:fs';
import path from 'node:path';

const USER_AGENT = 'QabasHajarShowroomDemo/1.0 (+https://github.com/Hayder000/qabas-hajar)';
const HEADERS = { 'User-Agent': USER_AGENT };

const CACHE_DIR = path.join(process.cwd(), '.cache', 'polyhaven');
const MODELS_CACHE_DIR = path.join(CACHE_DIR, 'models');
const TEXTURES_CACHE_DIR = path.join(CACHE_DIR, 'textures');
const HDRI_DIR = path.join(process.cwd(), 'public', 'hdri');

export const POLYHAVEN_MODEL_SLUGS = [
  // Seating (4)
  'mid_century_lounge_chair',
  'modern_arm_chair_01',
  'dining_chair_02',
  'Ottoman_01',
  // Tables (4)
  'coffee_table_round_01',
  'modern_coffee_table_01',
  'modern_coffee_table_02',
  'side_table_01',
  // Storage (4)
  'modern_wooden_cabinet',
  'drawer_cabinet',
  'steel_frame_shelves_03',
  'wooden_display_shelves_01',
  // Lighting (1 contemporary match from Poly Haven)
  'modern_ceiling_lamp_01',
];

export const POLYHAVEN_HDRI_SLUG = 'studio_small_09';

export const POLYHAVEN_TEXTURE_SLUGS = [
  'marble_01',
  'beige_wall_001',
  'metal_plate_02',
  'american_walnut_veneer',
];

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function downloadFile(url, destPath) {
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 0) {
    return;
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`Failed download ${url}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buf);
}

async function downloadGltfPackage(slug, targetDir, resolution = '1k') {
  const filesData = await fetchJson(`https://api.polyhaven.com/files/${slug}`);
  const gltfRes =
    filesData?.gltf?.[resolution]?.gltf ||
    filesData?.gltf?.['1k']?.gltf ||
    filesData?.gltf?.['2k']?.gltf;
  if (!gltfRes) {
    throw new Error(`No glTF format found for ${slug}`);
  }
  const rootName = path.basename(new URL(gltfRes.url).pathname);
  await downloadFile(gltfRes.url, path.join(targetDir, rootName));

  for (const [relPath, entry] of Object.entries(gltfRes.include || {})) {
    const cleanRel = relPath.replace(/^\/+/, '');
    await downloadFile(entry.url, path.join(targetDir, cleanRel));
  }

  return path.join(targetDir, rootName);
}

async function main() {
  fs.mkdirSync(MODELS_CACHE_DIR, { recursive: true });
  fs.mkdirSync(TEXTURES_CACHE_DIR, { recursive: true });
  fs.mkdirSync(HDRI_DIR, { recursive: true });

  console.warn('Fetching Poly Haven asset metadata via API...');
  const [allModels, allHdris, allTextures] = await Promise.all([
    fetchJson('https://api.polyhaven.com/assets?t=models'),
    fetchJson('https://api.polyhaven.com/assets?t=hdris'),
    fetchJson('https://api.polyhaven.com/assets?t=textures'),
  ]);

  const manifest = {
    fetchedAt: new Date().toISOString(),
    models: [],
    hdri: null,
    textures: [],
  };

  for (const slug of POLYHAVEN_MODEL_SLUGS) {
    const info = allModels[slug];
    if (!info) {
      throw new Error(`Model slug not found in Poly Haven API: ${slug}`);
    }
    const modelDir = path.join(MODELS_CACHE_DIR, slug);
    const gltfPath = await downloadGltfPackage(slug, modelDir, '1k');
    manifest.models.push({
      slug,
      name: info.name,
      authors: Object.keys(info.authors || {}),
      categories: info.categories || [],
      polycount: info.polycount || 0,
      dimensions: info.dimensions || null,
      license: 'CC0 1.0',
      url: `https://polyhaven.com/a/${slug}`,
      localGltf: path.relative(process.cwd(), gltfPath),
    });
    console.warn(`Fetched model: ${slug}`);
  }

  // Shared Studio HDRI
  const hdriInfo = allHdris[POLYHAVEN_HDRI_SLUG];
  if (!hdriInfo) {
    throw new Error(`HDRI not found: ${POLYHAVEN_HDRI_SLUG}`);
  }
  const hdriFiles = await fetchJson(`https://api.polyhaven.com/files/${POLYHAVEN_HDRI_SLUG}`);
  const hdr1k = hdriFiles?.hdri?.['1k']?.hdr;
  if (!hdr1k) {
    throw new Error(`1k HDR not found for ${POLYHAVEN_HDRI_SLUG}`);
  }
  const hdriDest = path.join(HDRI_DIR, `${POLYHAVEN_HDRI_SLUG}_1k.hdr`);
  await downloadFile(hdr1k.url, hdriDest);
  manifest.hdri = {
    slug: POLYHAVEN_HDRI_SLUG,
    name: hdriInfo.name,
    authors: Object.keys(hdriInfo.authors || {}),
    license: 'CC0 1.0',
    url: `https://polyhaven.com/a/${POLYHAVEN_HDRI_SLUG}`,
    localPath: path.relative(process.cwd(), hdriDest),
  };
  console.warn(`Fetched shared studio HDRI: ${POLYHAVEN_HDRI_SLUG}`);

  // PBR Textures for architectural lighting luminaires
  for (const slug of POLYHAVEN_TEXTURE_SLUGS) {
    const info = allTextures[slug];
    if (!info) {
      throw new Error(`Texture slug not found: ${slug}`);
    }
    const texDir = path.join(TEXTURES_CACHE_DIR, slug);
    const gltfPath = await downloadGltfPackage(slug, texDir, '1k');
    manifest.textures.push({
      slug,
      name: info.name,
      authors: Object.keys(info.authors || {}),
      license: 'CC0 1.0',
      url: `https://polyhaven.com/a/${slug}`,
      localGltf: path.relative(process.cwd(), gltfPath),
    });
    console.warn(`Fetched PBR texture set: ${slug}`);
  }

  fs.writeFileSync(
    path.join(CACHE_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8',
  );
  console.warn('Poly Haven fetch complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
