import fs from 'node:fs';
import path from 'node:path';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://qabas-hajar.pages.dev').replace(
  /\/+$/,
  '',
);

const staticRoutes = [
  '/',
  '/catalog/',
  '/about/',
  '/delivery-returns/',
  '/contact/',
  '/wishlist/',
  '/compare/',
  '/checkout/',
];

const catalogFile = path.join(process.cwd(), 'src', 'data', 'catalog.ts');
const productSlugs = [];

if (fs.existsSync(catalogFile)) {
  const source = fs.readFileSync(catalogFile, 'utf8');
  const slugMatches = source.matchAll(/slug:\s*'([a-z0-9-_]+)'/gi);
  for (const match of slugMatches) {
    if (match[1]) {
      productSlugs.push(match[1]);
    }
  }
}

const allRoutes = [
  ...staticRoutes,
  ...Array.from(new Set(productSlugs)).map((slug) => `/products/${slug}/`),
];

const lastMod = new Date().toISOString().split('T')[0];

const entries = [];
for (const route of allRoutes) {
  const suffix = route === '/' ? '/' : route;
  for (const locale of ['ar', 'en']) {
    entries.push(
      `  <url>\n` +
        `    <loc>${siteUrl}/${locale}${suffix}</loc>\n` +
        `    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar${suffix}" />\n` +
        `    <xhtml:link rel="alternate" hreflang="en" href="${siteUrl}/en${suffix}" />\n` +
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}/ar${suffix}" />\n` +
        `    <lastmod>${lastMod}</lastmod>\n` +
        `  </url>`,
    );
  }
}

const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
  `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  `${entries.join('\n')}\n` +
  `</urlset>\n`;

fs.mkdirSync(path.join(process.cwd(), 'public'), { recursive: true });
fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'), xml, 'utf8');
