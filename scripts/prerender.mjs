/**
 * Pre-render every route to a real HTML file.
 *
 * Static hosts serve a file per path. Without this, /shop/water-veil-cream is
 * a 404 with the app shell as the body — the page looks right to a visitor,
 * but the status code is wrong and Meta's link scraper will not read og tags
 * off a 404. That breaks the preview on exactly the ad that matters.
 *
 * Each file carries its own title, description and og tags, and the page's
 * markup is inlined so the content exists before JavaScript runs.
 *
 * Reads public/ and writes dist/ — never in place. public/index.html is the
 * template, so writing the rendered home page back over it would leave the
 * next run rendering into an already-rendered shell.
 *
 * Usage: node scripts/prerender.mjs [siteUrl]
 */

import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const SITE = (process.argv[2] ?? '').replace(/\/$/, '');
const PUBLIC = fileURLToPath(new URL('../public', import.meta.url));
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const EXTRA = fileURLToPath(new URL('../deploy', import.meta.url));
const base = new URL('../public/js/', import.meta.url);

const { products, journal } = await import(new URL('config/brand.js', base));

const ROUTES = [
  { path: '/', module: 'pages/home.js', params: {} },
  { path: '/shop', module: 'pages/shop.js', params: {} },
  ...products.map((p) => ({ path: `/shop/${p.slug}`, module: 'pages/product.js', params: { slug: p.slug } })),
  { path: '/philosophy', module: 'pages/philosophy.js', params: {} },
  { path: '/journal', module: 'pages/journal.js', params: {} },
  ...journal.map((a) => ({ path: `/journal/${a.slug}`, module: 'pages/article.js', params: { slug: a.slug } })),
  { path: '/about', module: 'pages/about.js', params: {} },
  { path: '/404', module: 'pages/not-found.js', params: {}, file: '404.html' },
];

const template = await readFile(join(PUBLIC, 'index.html'), 'utf8');

// Start from a clean copy of the source tree, then lay the rendered pages on top.
await rm(DIST, { recursive: true, force: true });
await cp(PUBLIC, DIST, { recursive: true });
await cp(EXTRA, DIST, { recursive: true }).catch(() => {});

/** Replace a tag's content, or insert the tag before </head> if absent. */
function setTag(html, pattern, replacement) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace('</head>', `${replacement}\n</head>`);
}

function buildPage({ title, description, body, path }) {
  let html = template;

  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  html = setTag(
    html,
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${description}" />`,
  );
  html = setTag(
    html,
    /<meta property="og:title" content="[^"]*" \/>/,
    `<meta property="og:title" content="${title}" />`,
  );
  html = setTag(
    html,
    /<meta property="og:description" content="[^"]*" \/>/,
    `<meta property="og:description" content="${description}" />`,
  );

  if (SITE) {
    const url = `${SITE}${path === '/' ? '/' : path}`;
    html = setTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
    html = setTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
    // Meta will not resolve a relative og:image when it scrapes a link.
    html = html.replace(
      /<meta property="og:image" content="\/([^"]*)" \/>/,
      `<meta property="og:image" content="${SITE}/$1" />`,
    );
  }

  // Scroll reveals start transparent; without JS they would never appear.
  html = html.replace(
    '</head>',
    '<noscript><style>[data-reveal]{opacity:1!important;transform:none!important}</style></noscript>\n</head>',
  );

  return html.replace(
    /(<main id="view" tabindex="-1">)[\s\S]*?(<\/main>)/,
    (_, open, close) => `${open}\n${body}\n${close}`,
  );
}

const escapeAttr = (value) =>
  String(value ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

let written = 0;

for (const route of ROUTES) {
  const module = await import(new URL(route.module, base));
  const page = module.default;
  const body = String(page.render(route.params));

  const html = buildPage({
    title: escapeAttr(page.title ? `${page.title} — OREV` : 'OREV — Reveal Your Origin'),
    description: escapeAttr(page.description || ''),
    body,
    path: route.path,
  });

  const target = route.file ? join(DIST, route.file) : join(DIST, route.path, 'index.html');
  await mkdir(join(target, '..'), { recursive: true });
  await writeFile(target, html, 'utf8');

  written += 1;
  console.log(`${route.path.padEnd(46)} ${(html.length / 1024).toFixed(0)} KB`);
}

console.log(`\nPre-rendered ${written} routes${SITE ? ` for ${SITE}` : ' (no site URL — og:url and canonical left alone)'}.`);
