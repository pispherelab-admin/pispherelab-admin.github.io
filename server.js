// OREV — zero-dependency static server with SPA fallback.
// Usage: npm start   (PORT env optional, default 4173)

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Serves public/ by default. Point SERVE_DIR at dist to check a built copy
// exactly as a static host would serve it.
const HERE = fileURLToPath(new URL('.', import.meta.url));
const ROOT = join(HERE, process.env.SERVE_DIR || 'public');
const PORT = Number(process.env.PORT) || 4173;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

/** Resolve a URL pathname to a file inside ROOT, or null if it escapes. */
function resolvePath(pathname) {
  const decoded = decodeURIComponent(pathname.split('?')[0]);
  const rel = normalize(decoded).split(/[\\/]+/).filter(Boolean).join(sep);
  const full = join(ROOT, rel);
  if (!full.startsWith(ROOT + sep) && full !== ROOT) return null;
  return full;
}

async function readIfFile(path) {
  try {
    const info = await stat(path);
    if (!info.isFile()) return null;
    return { body: await readFile(path), info };
  } catch {
    return null;
  }
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD' });
    return res.end();
  }

  // A malformed request line (`//`, a bare authority) must not take the
  // process down.
  let pathname;
  try {
    pathname = new URL(req.url, 'http://localhost').pathname;
  } catch {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('Bad request');
  }

  const target = resolvePath(pathname);
  if (!target) {
    res.writeHead(400);
    return res.end('Bad request');
  }

  let file = await readIfFile(target);
  if (!file) file = await readIfFile(join(target, 'index.html'));

  // SPA fallback: unknown routes without a file extension render the app shell.
  const isAsset = Boolean(extname(target));
  if (!file && !isAsset) file = await readIfFile(join(ROOT, 'index.html'));

  if (!file) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('404 Not found');
  }

  const type = TYPES[extname(target).toLowerCase()] || 'application/octet-stream';
  const immutable = /\.(woff2|png|jpg|webp|avif|svg|ico)$/i.test(target);
  res.writeHead(200, {
    'content-type': isAsset ? type : 'text/html; charset=utf-8',
    'content-length': file.body.length,
    'cache-control': immutable ? 'public, max-age=86400' : 'no-cache',
    'x-content-type-options': 'nosniff',
  });
  res.end(req.method === 'HEAD' ? undefined : file.body);
});

server.listen(PORT, () => {
  console.log(`OREV  ->  http://localhost:${PORT}`);
});
