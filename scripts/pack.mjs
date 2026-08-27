/**
 * Packs public/ into orev-deploy.zip for drag-and-drop hosting uploads.
 *
 * Written by hand rather than shelled out to Compress-Archive, which on Windows
 * PowerShell 5.1 stores entry names with backslashes — a non-standard layout
 * that some uploaders unpack as one flat directory.
 *
 * Usage: npm run pack
 */

import { readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { deflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join, relative, sep } from 'node:path';

const SRC = fileURLToPath(new URL('../public', import.meta.url));
const OUT = fileURLToPath(new URL('../orev-deploy.zip', import.meta.url));

/**
 * Host config that must sit at the zip root but not in public/.
 * `_redirects` is the SPA fallback for Cloudflare Pages and Netlify; the
 * Workers CLI deploy rejects it as a redirect loop because wrangler.jsonc
 * already handles SPA routing, so it lives outside the asset directory.
 */
const EXTRA = fileURLToPath(new URL('../deploy', import.meta.url));

/* ---- CRC-32 --------------------------------------------------------------- */
const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c;
  }
  return table;
})();

function crc32(buffer) {
  let crc = -1;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ buffer[i]) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

/* ---- DOS timestamp -------------------------------------------------------- */
function dosStamp(date) {
  const year = Math.max(1980, date.getFullYear());
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1),
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

/* ---- Walk ----------------------------------------------------------------- */
async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

/* ---- Build ---------------------------------------------------------------- */
// Zip entry names always use forward slashes, whatever the platform uses.
const rel = (root, file) => relative(root, file).split(sep).join('/');

const files = [
  ...(await walk(SRC)).sort().map((file) => [file, rel(SRC, file)]),
  ...(await walk(EXTRA).catch(() => [])).sort().map((file) => [file, rel(EXTRA, file)]),
];

const locals = [];
const central = [];
let offset = 0;

for (const [file, name] of files) {
  const nameBuf = Buffer.from(name, 'utf8');
  const raw = await readFile(file);
  const info = await stat(file);
  const { time, date } = dosStamp(info.mtime);

  const deflated = deflateRawSync(raw, { level: 9 });
  // Fall back to storing when compression does not help.
  const useDeflate = deflated.length < raw.length;
  const body = useDeflate ? deflated : raw;
  const method = useDeflate ? 8 : 0;
  const crc = crc32(raw);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0, 6);
  local.writeUInt16LE(method, 8);
  local.writeUInt16LE(time, 10);
  local.writeUInt16LE(date, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18);
  local.writeUInt32LE(raw.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);
  locals.push(local, nameBuf, body);

  const entry = Buffer.alloc(46);
  entry.writeUInt32LE(0x02014b50, 0);
  entry.writeUInt16LE(20, 4);
  entry.writeUInt16LE(20, 6);
  entry.writeUInt16LE(0, 8);
  entry.writeUInt16LE(method, 10);
  entry.writeUInt16LE(time, 12);
  entry.writeUInt16LE(date, 14);
  entry.writeUInt32LE(crc, 16);
  entry.writeUInt32LE(body.length, 20);
  entry.writeUInt32LE(raw.length, 24);
  entry.writeUInt16LE(nameBuf.length, 28);
  entry.writeUInt16LE(0, 30);
  entry.writeUInt16LE(0, 32);
  entry.writeUInt16LE(0, 34);
  entry.writeUInt16LE(0, 36);
  entry.writeUInt32LE(0, 38);
  entry.writeUInt32LE(offset, 42);
  central.push(entry, nameBuf);

  offset += local.length + nameBuf.length + body.length;
}

const centralBuf = Buffer.concat(central);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(0, 4);
eocd.writeUInt16LE(0, 6);
eocd.writeUInt16LE(files.length, 8);
eocd.writeUInt16LE(files.length, 10);
eocd.writeUInt32LE(centralBuf.length, 12);
eocd.writeUInt32LE(offset, 16);
eocd.writeUInt16LE(0, 20);

const zip = Buffer.concat([...locals, centralBuf, eocd]);
await writeFile(OUT, zip);

console.log(`${OUT}`);
console.log(`  ${files.length} files, ${(zip.length / 1024).toFixed(0)} KB`);
