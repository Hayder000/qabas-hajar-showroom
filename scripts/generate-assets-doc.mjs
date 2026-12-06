import fs from 'node:fs';
import path from 'node:path';

const POLY_MANIFEST = path.join(process.cwd(), '.cache', 'polyhaven', 'manifest.json');
const PIXA_MANIFEST = path.join(process.cwd(), '.cache', 'pixabay', 'manifest.json');
const MODELS_REPORT = path.join(process.cwd(), '.cache', 'models-report.json');
const OUT_FILE = path.join(process.cwd(), 'ASSETS.md');

function main() {
  const poly = JSON.parse(fs.readFileSync(POLY_MANIFEST, 'utf8'));
  const pixa = JSON.parse(fs.readFileSync(PIXA_MANIFEST, 'utf8'));
  const report = JSON.parse(fs.readFileSync(MODELS_REPORT, 'utf8'));
  const sizeBySlug = new Map(report.map((r) => [r.slug, r]));

  const lines = [
    '# Asset Registry — Qabas & Hajar (قبس وحجر)',
    '',
    'Every 3D model, studio HDRI, PBR texture set, and lifestyle photograph in this repository is locally hosted (zero runtime API calls or hotlinks).',
    '',
    '## 1. Studio HDRI Lighting (Shared Across All Renders)',
    '',
    `| Source | Slug / ID | Name | Author(s) | License | Link |`,
    `| --- | --- | --- | --- | --- | --- |`,
    `| Poly Haven | \`${poly.hdri.slug}\` | ${poly.hdri.name} | ${poly.hdri.authors.join(', ')} | ${poly.hdri.license} | ${poly.hdri.url} |`,
    '',
    '## 2. Poly Haven 3D Furniture & Lighting Models (13 Assets)',
    '',
    '| Source | Slug / ID | Name | Author(s) | Optimized GLB | Dimensions (m) | License | Link |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
  ];

  for (const m of poly.models) {
    const rep = sizeBySlug.get(m.slug);
    const dims = rep
      ? `${rep.boundsMeters.width} × ${rep.boundsMeters.depth} × ${rep.boundsMeters.height}`
      : '-';
    const size = rep ? `${rep.sizeKb} KB` : '-';
    lines.push(
      `| Poly Haven | \`${m.slug}\` | ${m.name} | ${m.authors.join(', ')} | ${size} | ${dims} | ${m.license} | ${m.url} |`,
    );
  }

  lines.push(
    '',
    '## 3. Poly Haven PBR Textures Used for Bespoke Architectural Luminaires (4 Texture Sets)',
    '',
    '| Source | Slug / ID | Name | Author(s) | License | Link |',
    '| --- | --- | --- | --- | --- | --- |',
  );

  for (const t of poly.textures) {
    lines.push(
      `| Poly Haven | \`${t.slug}\` | ${t.name} | ${t.authors.join(', ')} | ${t.license} | ${t.url} |`,
    );
  }

  lines.push(
    '',
    '### Bespoke Architectural Lighting Models Textured with Poly Haven CC0 Maps (3 Assets)',
    '',
    '| Slug / ID | Description | PBR Texture Slugs Used | Optimized GLB | Dimensions (m) | License |',
    '| --- | --- | --- | --- | --- | --- |',
  );

  const customLightingMeta = [
    [
      'qabas_arc_floor_lamp',
      'Qabas Arc Floor Lamp (marble plinth, arched bronze stem, opal diffuser)',
      '`marble_01`, `metal_plate_02`',
    ],
    [
      'ajloun_stone_table_lamp',
      'Ajloun Stone Table Lamp (limestone cylinder, spun bronze saucer shade)',
      '`beige_wall_001`, `metal_plate_02`',
    ],
    [
      'noor_linear_pendant',
      'Noor Linear Dining Pendant (smoked bronze housing, walnut spine, opal bar)',
      '`metal_plate_02`, `american_walnut_veneer`',
    ],
  ];

  for (const [slug, desc, tex] of customLightingMeta) {
    const rep = sizeBySlug.get(slug);
    const dims = rep
      ? `${rep.boundsMeters.width} × ${rep.boundsMeters.depth} × ${rep.boundsMeters.height}`
      : '-';
    const size = rep ? `${rep.sizeKb} KB` : '-';
    lines.push(`| \`${slug}\` | ${desc} | ${tex} | ${size} | ${dims} | CC0 1.0 |`);
  }

  lines.push(
    '',
    `## 4. Pixabay Interior & Craftsmanship Photography (${pixa.items.length} Assets)`,
    '',
    '| File | Pixabay ID | Theme | Photographer / Author | Dimensions | License | Source URL |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  );

  for (const item of pixa.items) {
    lines.push(
      `| \`${item.file}\` | ${item.id} | ${item.theme} | ${item.author} | ${item.width}×${item.height} | ${item.license} | ${item.pageURL} |`,
    );
  }

  lines.push('');
  fs.writeFileSync(OUT_FILE, lines.join('\n'), 'utf8');
  console.warn(`Generated ASSETS.md (${lines.length} lines).`);
}

main();
