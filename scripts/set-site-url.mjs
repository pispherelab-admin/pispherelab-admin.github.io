/**
 * Stamps the live domain into the files that need an absolute URL:
 * index.html (og:url, og:image, canonical), robots.txt and sitemap.xml.
 *
 * Run once after the site has a domain, then redeploy.
 *
 *   node scripts/set-site-url.mjs https://orev.com
 */

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/set-site-url.mjs https://yourdomain.com');
  process.exit(1);
}

let origin;
try {
  const url = new URL(input);
  if (!/^https?:$/.test(url.protocol)) throw new Error('protocol');
  origin = url.origin;
} catch {
  console.error(`Not a valid URL: ${input}`);
  process.exit(1);
}

const path = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));

// Derived from the content config so the sitemap cannot drift from the site.
const { products, journal } = await import('../public/js/config/brand.js');

const ROUTES = [
  ['/', '1.0'],
  ['/shop', '0.9'],
  ...products.map((product) => [`/shop/${product.slug}`, '0.9']),
  ['/philosophy', '0.7'],
  ['/journal', '0.7'],
  ...journal.map((article) => [`/journal/${article.slug}`, '0.5']),
  ['/about', '0.5'],
];

/* ---- index.html ----------------------------------------------------------- */
let html = await readFile(path('index.html'), 'utf8');

const upsert = (pattern, tag) => {
  html = pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `${tag}\n</head>`);
};

upsert(
  /<meta property="og:image" content="[^"]*" \/>/,
  `<meta property="og:image" content="${origin}/assets/og.png" />`,
);
upsert(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${origin}/" />`);
upsert(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${origin}/" />`);

await writeFile(path('index.html'), html, 'utf8');

/* ---- robots.txt ----------------------------------------------------------- */
await writeFile(
  path('robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
  'utf8',
);

/* ---- sitemap.xml ---------------------------------------------------------- */
const urls = ROUTES.map(
  ([route, priority]) =>
    `  <url>\n    <loc>${origin}${route}</loc>\n    <priority>${priority}</priority>\n  </url>`,
).join('\n');

await writeFile(
  path('sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  'utf8',
);

console.log(`Site URL set to ${origin}`);
console.log('  updated  public/index.html   (og:url, og:image, canonical)');
console.log('  updated  public/robots.txt');
console.log('  written  public/sitemap.xml');
console.log('\nRedeploy for the change to take effect.');
