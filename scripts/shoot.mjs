/**
 * Dev-only visual check. Renders every page at mobile and desktop widths,
 * saves a full-height screenshot, and reports horizontal overflow, unlabelled
 * images, unnamed buttons and text below 12px.
 *
 * Usage: node scripts/shoot.mjs [baseUrl] [outDir]
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchChrome, wait } from './cdp.mjs';

const [, , BASE = 'http://localhost:4183', OUT = './shots'] = process.argv;

const PAGES = [
  ['home', '/'],
  ['shop', '/shop'],
  ['pdp', '/shop/water-veil-cream'],
  ['philosophy', '/philosophy'],
  ['journal', '/journal'],
  // The richest article: headings, a list and a closing note.
  ['article', '/journal/what-skin-barrier-means'],
  ['about', '/about'],
];

const VIEWPORTS = [
  ['mobile', 390, 844, 2, 0.5],
  ['desktop', 1440, 900, 1, 0.34],
];

/** Walk the page so scroll-triggered reveals fire before we capture. */
const SCROLL_PASS = `(async () => {
  // The site scrolls smoothly by default; jump instantly so each step lands.
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';

  const step = window.innerHeight * 0.7;
  for (let y = 0; y < root.scrollHeight; y += step) {
    window.scrollTo({ top: y, behavior: 'auto' });
    await new Promise(r => setTimeout(r, 120));
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
  await new Promise(r => setTimeout(r, 1000));

  root.style.scrollBehavior = previous;
  return true;
})()`;

const AUDIT = `(() => {
  const wide = document.documentElement.scrollWidth - window.innerWidth;
  const unlabelledImages = [...document.querySelectorAll('svg[role="img"]')]
      .filter(n => !n.getAttribute('aria-label')).length;
  const unnamedButtons = [...document.querySelectorAll('button')]
      .filter(b => !b.getAttribute('aria-label') && !b.textContent.trim()).length;
  const tinyText = [...document.querySelectorAll('p, li, a, span')]
      .filter(n => n.children.length === 0 && n.textContent.trim().length > 12)
      .filter(n => parseFloat(getComputedStyle(n).fontSize) < 12).length;
  const hidden = document.querySelectorAll('[data-reveal]:not(.is-revealed)').length;
  return {
    overflow: wide > 1 ? wide : 0,
    unlabelledImages,
    unnamedButtons,
    tinyText,
    hidden,
    height: document.documentElement.scrollHeight,
  };
})()`;

const problems = [];
const browser = await launchChrome();

try {
  await mkdir(OUT, { recursive: true });

  for (const [vpName, width, height, dsf, scale] of VIEWPORTS) {
    await browser.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: dsf,
      mobile: vpName === 'mobile',
    });

    for (const [name, path] of PAGES) {
      await browser.send('Page.navigate', { url: BASE + path });
      await wait(1400);
      await browser.evaluate(SCROLL_PASS, { awaitPromise: true });

      const audit = await browser.evaluate(AUDIT);

      const shot = await browser.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width, height: Math.min(audit.height, 9000), scale },
      });
      await writeFile(join(OUT, `${name}-${vpName}.png`), Buffer.from(shot.data, 'base64'));

      const flags = [];
      if (audit.overflow) flags.push(`h-overflow ${audit.overflow}px`);
      if (audit.unlabelledImages) flags.push(`${audit.unlabelledImages} unlabelled image(s)`);
      if (audit.unnamedButtons) flags.push(`${audit.unnamedButtons} unnamed button(s)`);
      if (audit.tinyText) flags.push(`${audit.tinyText} text node(s) under 12px`);
      if (audit.hidden) flags.push(`${audit.hidden} element(s) still unrevealed`);
      if (flags.length) problems.push(`${name} @ ${vpName}: ${flags.join(', ')}`);

      console.log(
        `${(name + ' @ ' + vpName).padEnd(24)} ${String(audit.height).padStart(6)}px  ${
          flags.length ? 'ISSUES: ' + flags.join(', ') : 'ok'
        }`,
      );
    }
  }
} finally {
  await browser.close();
}

console.log('');
if (problems.length) {
  console.error(`${problems.length} issue(s) found.`);
  process.exitCode = 1;
} else {
  console.log('No layout or accessibility issues detected.');
}
