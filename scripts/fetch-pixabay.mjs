import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const LIFESTYLE_DIR = path.join(process.cwd(), 'public', 'images', 'lifestyle');
const CACHE_DIR = path.join(process.cwd(), '.cache', 'pixabay');
const TARGET_COUNT = 20;

// Verified clean architectural, interior, and craft Pixabay IDs + replacement queries
const EXCLUDED_IDS = new Set([
  1336497, // ancient Greek pottery
  1868274, // 2015 calendar
  2094718, // dark narrow hallway
  362568, // bright orange hotel lobby
  5054946, // bright red office lobby chair
  4753661, // restaurant beer/meat signage
  5635015, // showroom warehouse
  1837150, // retro diner checkered floor
  332207, // bright showroom floor
]);

const BANNED_TAGS =
  /(restaurant|cafe|diner|bar|beer|meat|office|red|hotel lobby|vintage|clock|kitchen|bath|garden)/i;

function readEnvKey() {
  if (process.env.PIXABAY_API_KEY) {
    return process.env.PIXABAY_API_KEY.trim();
  }
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    throw new Error('Missing .env file with PIXABAY_API_KEY');
  }
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (trimmed.startsWith('PIXABAY_API_KEY=')) {
      return trimmed
        .slice('PIXABAY_API_KEY='.length)
        .trim()
        .replace(/^["']|["']$/g, '');
    }
  }
  throw new Error('PIXABAY_API_KEY not found in .env');
}

const QUERIES = [
  { q: 'minimalist living room wooden furniture', theme: 'living' },
  { q: 'modern armchair interior warm light', theme: 'seating' },
  { q: 'modern wooden dining table interior', theme: 'dining' },
  { q: 'woodworking carpenter workshop joinery', theme: 'craft' },
  { q: 'scandinavian living room oak furniture', theme: 'living' },
  { q: 'minimalist pendant lamp dining room', theme: 'lighting' },
  { q: 'beige minimalist sofa living room', theme: 'seating' },
  { q: 'travertine marble stone interior texture', theme: 'material' },
  { q: 'oak wood plank craft workshop', theme: 'craft' },
  { q: 'modern minimalist hallway wooden console', theme: 'storage' },
];

async function fetchPixabayHits(apiKey, query) {
  const url = new URL('https://pixabay.com/api/');
  url.searchParams.set('key', apiKey);
  url.searchParams.set('q', query);
  url.searchParams.set('image_type', 'photo');
  url.searchParams.set('orientation', 'horizontal');
  url.searchParams.set('min_width', '1280');
  url.searchParams.set('per_page', '12');
  url.searchParams.set('safesearch', 'true');

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Pixabay API error ${res.status} for query "${query}"`);
  }
  const data = await res.json();
  return data.hits || [];
}

async function main() {
  const apiKey = readEnvKey();
  fs.mkdirSync(LIFESTYLE_DIR, { recursive: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });

  const collected = new Map();

  for (const { q, theme } of QUERIES) {
    if (collected.size >= TARGET_COUNT) break;
    const hits = await fetchPixabayHits(apiKey, q);
    for (const hit of hits) {
      if (collected.size >= TARGET_COUNT) break;
      if (collected.has(hit.id) || EXCLUDED_IDS.has(hit.id)) continue;
      if (!hit.largeImageURL || BANNED_TAGS.test(hit.tags || '')) continue;
      collected.set(hit.id, {
        id: hit.id,
        theme,
        pageURL: hit.pageURL,
        author: hit.user,
        authorId: hit.user_id,
        tags: hit.tags,
        license: 'Pixabay Content License',
        sourceUrl: hit.largeImageURL,
      });
    }
  }

  if (collected.size < TARGET_COUNT) {
    throw new Error(`Only collected ${collected.size} Pixabay photos, expected ${TARGET_COUNT}`);
  }

  // Clear old lifestyle-*.webp files before saving curated set
  for (const f of fs.readdirSync(LIFESTYLE_DIR)) {
    if (f.endsWith('.webp')) fs.unlinkSync(path.join(LIFESTYLE_DIR, f));
  }

  const manifest = [];
  let index = 1;
  for (const item of collected.values()) {
    const filename = `lifestyle-${String(index).padStart(2, '0')}.webp`;
    const outPath = path.join(LIFESTYLE_DIR, filename);

    const res = await fetch(item.sourceUrl);
    if (!res.ok) {
      throw new Error(`Failed downloading Pixabay image ${item.id}: HTTP ${res.status}`);
    }
    const rawBuf = Buffer.from(await res.arrayBuffer());
    await sharp(rawBuf)
      .resize(1200, 800, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 75, effort: 6 })
      .toFile(outPath);

    const meta = await sharp(outPath).metadata();
    manifest.push({
      file: `/images/lifestyle/${filename}`,
      id: item.id,
      theme: item.theme,
      author: item.author,
      pageURL: item.pageURL,
      tags: item.tags,
      width: meta.width,
      height: meta.height,
      license: item.license,
    });
    console.warn(`Saved ${filename} (Pixabay #${item.id}, ${item.theme}: ${item.tags})`);
    index += 1;
  }

  fs.writeFileSync(
    path.join(CACHE_DIR, 'manifest.json'),
    JSON.stringify({ fetchedAt: new Date().toISOString(), items: manifest }, null, 2),
    'utf8',
  );
  console.warn(`Pixabay fetch complete: ${manifest.length} local WebP photos.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
