/**
 * Renders the 1200x630 social / ad preview card to public/assets/og.png.
 *
 * Built from the same brand config and product mock-up as the site, so the
 * card never drifts from the page it links to.
 *
 * Usage: node scripts/make-og.mjs
 */

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { launchChrome, wait } from './cdp.mjs';

const { brand } = await import('../public/js/config/brand.js');
const { productVisual } = await import('../public/js/components/product-visual.js');

const OUT = fileURLToPath(new URL('../public/assets/og.png', import.meta.url));
const TEMP = join(tmpdir(), `orev-og-${process.pid}.html`);

const page = `<!doctype html>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400&family=Inter:wght@400;500&display=swap">
<style>
  * { box-sizing: border-box; margin: 0; }
  body {
    width: 1200px; height: 630px;
    display: grid; grid-template-columns: 1.15fr 0.85fr; align-items: center;
    background: #F5F1EA; color: #183642;
    font-family: Inter, system-ui, sans-serif;
    padding: 0 0 0 88px; overflow: hidden; position: relative;
  }
  body::before {
    content: ""; position: absolute; width: 900px; height: 900px;
    top: -280px; right: -260px; border-radius: 50%;
    background: radial-gradient(circle, rgba(227,239,242,.95) 0%, rgba(227,239,242,0) 64%);
  }
  .copy { position: relative; display: grid; gap: 26px; }
  .word { font-size: 26px; font-weight: 500; letter-spacing: .34em; text-indent: .34em; }
  .line { font-family: "Cormorant Garamond", serif; font-weight: 300; font-size: 92px; line-height: 1.02; }
  .sub { font-size: 24px; line-height: 1.5; color: rgba(24,54,66,.64); max-width: 22ch; }
  .foot { font-size: 15px; letter-spacing: .16em; text-transform: uppercase; color: rgba(24,54,66,.48); }
  .media { position: relative; height: 630px; display: grid; place-items: center; }
  .media .visual { width: 460px; display: block; aspect-ratio: 4/5; }
  .media svg { width: 100%; height: 100%; display: block; }
</style>
<div class="copy">
  <div class="word">${brand.name}</div>
  <div class="line">${brand.tagline}</div>
  <div class="sub">${brand.promise}</div>
  <div class="foot">${brand.climate} &nbsp;·&nbsp; ${brand.origin}</div>
</div>
<div class="media">
  ${productVisual({ variant: 'front', ratio: '4 / 5', bg: 'transparent', decorative: true })}
</div>`;

await writeFile(TEMP, page, 'utf8');

const browser = await launchChrome({ port: 9351 });
try {
  await browser.send('Emulation.setDeviceMetricsOverride', {
    width: 1200,
    height: 630,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await browser.send('Page.navigate', { url: 'file:///' + TEMP.replaceAll('\\', '/') });
  await wait(2200); // let the webfonts land

  const shot = await browser.send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 },
  });
  await writeFile(OUT, Buffer.from(shot.data, 'base64'));
  console.log(`Wrote ${OUT}`);
} finally {
  await browser.close();
}
