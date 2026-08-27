/**
 * Dev-only: renders a JS-driven reference site and dumps its readable content
 * so its information architecture can be studied.
 *
 * Usage: node scripts/extract-reference.mjs <baseUrl> [outFile]
 */

import { writeFile } from 'node:fs/promises';
import { launchChrome, wait } from './cdp.mjs';

const [, , BASE, OUT = 'reference.txt'] = process.argv;
if (!BASE) {
  console.error('Usage: node scripts/extract-reference.mjs <baseUrl> [outFile]');
  process.exit(1);
}

const EXTRACT = `(() => {
  const parts = [];
  const seen = new Set();

  const walk = (node) => {
    for (const child of node.children) {
      const tag = child.tagName.toLowerCase();
      if (['script', 'style', 'svg', 'noscript'].includes(tag)) continue;

      const direct = [...child.childNodes]
        .filter(n => n.nodeType === 3)
        .map(n => n.textContent.replace(/\\s+/g, ' ').trim())
        .filter(Boolean)
        .join(' ');

      if (direct) {
        const key = tag + '|' + direct;
        if (!seen.has(key)) {
          seen.add(key);
          const label = /^h[1-6]$/.test(tag) ? tag.toUpperCase()
            : tag === 'a' ? 'LINK'
            : tag === 'button' ? 'BUTTON'
            : tag === 'li' ? 'LI'
            : '';
          parts.push((label ? '[' + label + '] ' : '') + direct);
        }
      }
      walk(child);
    }
  };
  walk(document.body);

  const links = [...document.querySelectorAll('a[href]')]
    .map(a => a.getAttribute('href'))
    .filter(h => h && !h.startsWith('http') && !h.startsWith('mailto') && h !== '#');

  return {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content ?? '',
    text: parts.join('\\n'),
    links: [...new Set(links)],
  };
})()`;

const browser = await launchChrome({ port: 9361 });
const visited = new Set();
const queue = ['/'];
const pages = [];

try {
  await browser.send('Emulation.setDeviceMetricsOverride', {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
  });

  while (queue.length && pages.length < 15) {
    const path = queue.shift();
    if (visited.has(path)) continue;
    visited.add(path);

    await browser.send('Page.navigate', { url: new URL(path, BASE).href });
    await wait(2600);

    let data;
    try {
      data = await browser.evaluate(EXTRACT);
    } catch (error) {
      console.error(`  ! ${path}: ${error.message}`);
      continue;
    }

    pages.push({ path, ...data });
    console.log(`${path.padEnd(40)} ${data.text.length} chars, ${data.links.length} links`);

    for (const link of data.links) {
      const clean = link.split('#')[0].split('?')[0];
      if (clean && !visited.has(clean)) queue.push(clean);
    }
  }
} finally {
  await browser.close();
}

const report = pages
  .map(
    (page) =>
      `${'='.repeat(72)}\nROUTE: ${page.path}\nTITLE: ${page.title}\nDESCRIPTION: ${page.description}\n${'='.repeat(72)}\n\n${page.text}\n`,
  )
  .join('\n');

await writeFile(OUT, report, 'utf8');
console.log(`\nWrote ${OUT} (${pages.length} pages, ${report.length} chars)`);
