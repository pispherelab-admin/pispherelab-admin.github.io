/**
 * Render smoke test — no browser required.
 *
 * Imports every page module, renders it to a string, and asserts basic
 * structural and brand-safety rules (no invented prices, no medical claims,
 * every image carries alt text).
 *
 * Usage: node scripts/check-render.mjs
 */

const base = new URL('../public/js/', import.meta.url);

// Every product and article is checked, taken from the config rather than a
// hand-kept list, so a renamed slug cannot slip past unrendered.
const { products, journal } = await import(new URL('config/brand.js', base));

const pages = [
  ['home', 'pages/home.js', {}],
  ['shop', 'pages/shop.js', {}],
  ...products.map((product) => [`product:${product.slug}`, 'pages/product.js', { slug: product.slug }]),
  ['product (unknown)', 'pages/product.js', { slug: 'nope' }],
  ['philosophy', 'pages/philosophy.js', {}],
  ['journal', 'pages/journal.js', {}],
  ...journal.map((article) => [`article:${article.slug}`, 'pages/article.js', { slug: article.slug }]),
  ['article (unknown)', 'pages/article.js', { slug: 'nope' }],
  ['about', 'pages/about.js', {}],
  ['not-found', 'pages/not-found.js', {}],
];

/** Copy that must never appear anywhere on the site. */
const BANNED = [
  'whitening', 'whiten', 'miracle', 'acne cure', 'cures ', 'treats acne',
  'dermatologically tested', 'clinically proven', 'cruelty-free', 'vegan',
  'fragrance-free', '% off', 'sale', 'discount', 'reviews)', 'free shipping',
  'available in indonesia', 'usd', 'idr', '$',
];

let failures = 0;
const fail = (message) => { failures += 1; console.error('  FAIL', message); };

for (const [label, path, params] of pages) {
  const module = await import(new URL(path, base));
  const page = module.default;
  let markup = '';
  try {
    markup = page.render(params);
  } catch (error) {
    fail(`${label}: render threw — ${error.message}`);
    continue;
  }

  console.log(`${label.padEnd(20)} ${String(markup.length).padStart(7)} chars`);

  if (!markup.trim()) fail(`${label}: rendered nothing`);
  if (markup.includes('undefined')) fail(`${label}: markup contains "undefined"`);
  if (markup.includes('[object Object]')) fail(`${label}: markup contains "[object Object]"`);

  const lower = markup.toLowerCase();
  for (const term of BANNED) {
    if (lower.includes(term)) fail(`${label}: contains banned copy "${term}"`);
  }

  // Every non-decorative svg must be labelled.
  const imgRoles = markup.match(/role="img"/g) ?? [];
  const labels = markup.match(/role="img" aria-label="[^"]+"/g) ?? [];
  if (imgRoles.length !== labels.length) {
    fail(`${label}: ${imgRoles.length - labels.length} image(s) without an accessible label`);
  }

  // Buttons need an accessible name (text or aria-label).
  const bareButtons = markup.match(/<button[^>]*>\s*<\/button>/g) ?? [];
  if (bareButtons.length) fail(`${label}: ${bareButtons.length} empty button(s)`);
}

console.log('');
if (failures === 0) {
  console.log('All page renders passed.');
} else {
  console.error(`${failures} failure(s).`);
  process.exitCode = 1;
}
