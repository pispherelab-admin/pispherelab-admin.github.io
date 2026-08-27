/**
 * Interaction check: exercises the bag drawer, menu, search, lightbox,
 * newsletter form and client-side routing in a real browser.
 *
 * Usage: node scripts/check-interactions.mjs [baseUrl] [outDir]
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchChrome, wait } from './cdp.mjs';

const [, , BASE = 'http://localhost:4183', OUT = './shots'] = process.argv;

let failures = 0;
const check = (name, ok, detail = '') => {
  if (ok) console.log(`  ok    ${name}`);
  else {
    failures += 1;
    console.error(`  FAIL  ${name}${detail ? ' — ' + detail : ''}`);
  }
};

const browser = await launchChrome();
await mkdir(OUT, { recursive: true });

/**
 * Viewport screenshot. No `clip`: a clip is interpreted in page coordinates,
 * which would capture the top of the document rather than what is on screen —
 * and fixed-position overlays would land in the wrong place.
 */
const shot = async (name) => {
  const data = await browser.send('Page.captureScreenshot', { format: 'png' });
  await writeFile(join(OUT, `interaction-${name}.png`), Buffer.from(data.data, 'base64'));
};

const click = (selector) =>
  browser.evaluate(`(() => {
    const node = document.querySelector(${JSON.stringify(selector)});
    if (!node) return false;
    node.click();
    return true;
  })()`);

try {
  await browser.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });

  await browser.send('Page.navigate', { url: BASE + '/' });
  await wait(1600);

  /* ---- overlays must start out of the way -------------------------------- */
  console.log('\nInitial state');
  check(
    'search overlay does not block the page',
    await browser.evaluate(`(() => {
      const mid = document.elementFromPoint(195, 400);
      return !mid || !mid.closest('.search, .drawer');
    })()`),
    'an overlay is intercepting clicks',
  );
  check(
    'drawers and search are hidden',
    await browser.evaluate(
      `['#bag-drawer', '#menu-drawer', '#search-panel'].every(s => document.querySelector(s)?.hidden === true)`,
    ),
  );

  /* ---- menu drawer -------------------------------------------------------- */
  console.log('\nMenu drawer');
  check('opens', await click('[data-open-menu]'));
  await wait(500);
  check(
    'is visible and focus moved inside',
    await browser.evaluate(
      `!document.querySelector('#menu-drawer').hidden &&
       document.querySelector('#menu-drawer').classList.contains('is-open') &&
       document.querySelector('#menu-drawer').contains(document.activeElement)`,
    ),
  );
  await shot('menu');
  await browser.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await browser.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await wait(500);
  check(
    'is hidden again after Escape',
    await browser.evaluate(`document.querySelector('#menu-drawer').hidden === true`),
  );

  /* ---- search ------------------------------------------------------------- */
  console.log('\nSearch');
  check('opens', await click('[data-open-search]'));
  await wait(450);
  await browser.evaluate(`(() => {
    const input = document.querySelector('[data-search-input]');
    input.value = 'humidity';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await wait(250);
  const hits = await browser.evaluate(`document.querySelectorAll('.search-hit').length`);
  check('returns results for "humidity"', hits > 0, `got ${hits}`);
  await shot('search');
  await click('#search-panel [data-close]');
  await wait(450);

  /* ---- product detail ------------------------------------------------------ */
  console.log('\nProduct detail');
  await browser.send('Page.navigate', { url: BASE + '/shop/water-veil-cream' });
  await wait(1600);

  check(
    'full size is selected by default',
    await browser.evaluate(
      `document.querySelector('[data-variant="wvc-50"]').getAttribute('aria-checked') === 'true'`,
    ),
  );

  check('trial size can be chosen', await click('[data-variant="wvc-15"]'));
  await wait(250);
  check(
    'choosing a size updates the selection and the spec line',
    await browser.evaluate(`
      document.querySelector('[data-variant="wvc-15"]').getAttribute('aria-checked') === 'true' &&
      document.querySelector('[data-variant="wvc-50"]').getAttribute('aria-checked') === 'false' &&
      document.querySelector('[data-active-size]').textContent.includes('15 ml')
    `),
  );

  check(
    'the full ingredient list is available',
    await browser.evaluate(`(() => {
      const d = document.querySelector('[data-disclose="full-ingredients"]');
      d.open = true;
      return d.textContent.includes('Aqua') && d.textContent.includes('Ceramide NP');
    })()`),
  );

  check(
    'questions expand',
    await browser.evaluate(`(() => {
      const d = document.querySelector('[data-disclose="faq"]');
      d.open = true;
      return d.querySelector('.disclose__body').textContent.trim().length > 40;
    })()`),
  );

  check(
    'the action bar is hidden while the panel button is in reach',
    await browser.evaluate(`document.querySelector('[data-buybar]').hidden === true`),
  );

  // Regression: a jump past the anchor must still reveal the bar. An
  // IntersectionObserver reports transitions only, and a jump has none.
  await browser.evaluate(`(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 2600);
    return true;
  })()`);
  await wait(400);
  check(
    'the action bar appears after jumping past the panel',
    await browser.evaluate(`document.querySelector('[data-buybar]').hidden === false`),
  );
  await browser.evaluate(`window.scrollTo(0, 0); true`);
  await wait(300);

  check(
    'no invented figures on the page',
    await browser.evaluate(
      `!/\\b\\d{1,3}\\s?%|\\bclinically\\b|\\bproven\\b|\\bdermatologically tested\\b/i.test(document.body.textContent)`,
    ),
  );

  /* ---- bag ---------------------------------------------------------------- */
  console.log('\nBag');
  check('add to bag exists', await click('.pdp__actions [data-add-to-bag]'));
  await wait(600);
  check(
    'drawer opens with one line, in the size that was chosen',
    await browser.evaluate(`
      document.querySelectorAll('#bag-drawer .bag-line').length === 1 &&
      document.querySelector('#bag-drawer .bag-line').textContent.includes('15 ml')
    `),
  );
  check(
    'header badge shows 1',
    await browser.evaluate(`document.querySelector('[data-bag-badge]').textContent === '1'`),
  );
  await shot('bag');

  await click('#bag-drawer [data-step="1"]');
  await wait(300);
  check(
    'quantity increases to 2',
    await browser.evaluate(`document.querySelector('#bag-drawer .qty output').textContent === '2'`),
  );

  check(
    'no price is shown anywhere in the bag',
    await browser.evaluate(
      `!/[$€£¥]|\\bIDR\\b|\\bUSD\\b/.test(document.querySelector('#bag-drawer').textContent)`,
    ),
  );

  await click('#bag-drawer [data-remove]');
  await wait(300);
  check(
    'remove empties the bag',
    await browser.evaluate(
      `document.querySelectorAll('#bag-drawer .bag-line').length === 0 &&
       document.querySelector('[data-bag-badge]').hidden === true`,
    ),
  );
  await click('#bag-drawer [data-close]');
  await wait(450);

  /* ---- notify panel ------------------------------------------------------- */
  console.log('\nNotify + newsletter');
  check(
    'notify form starts collapsed',
    await browser.evaluate(`document.querySelector('#notify-form').hidden === true`),
  );
  await click('[data-toggle-notify]');
  await wait(300);
  check(
    'notify form expands',
    await browser.evaluate(`document.querySelector('#notify-form').hidden === false`),
  );
  await browser.evaluate(`(() => {
    const form = document.querySelector('#notify-form');
    form.querySelector('input').value = 'someone@example.com';
    form.requestSubmit();
    return true;
  })()`);
  await wait(400);
  check(
    'submitting shows a confirmation toast',
    await browser.evaluate(`document.querySelectorAll('.toast').length > 0`),
  );

  /* ---- lightbox ----------------------------------------------------------- */
  console.log('\nLightbox');
  check('main image opens the lightbox', await click('[data-lightbox]'));
  await wait(500);
  check(
    'lightbox is open and traps focus',
    await browser.evaluate(
      `!!document.querySelector('.lightbox.is-open') &&
       document.querySelector('.lightbox').contains(document.activeElement)`,
    ),
  );
  await shot('lightbox');
  await browser.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await browser.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await wait(500);
  check('lightbox closes on Escape', await browser.evaluate(`!document.querySelector('.lightbox')`));

  /* ---- routing ------------------------------------------------------------ */
  console.log('\nRouting');
  const before = await browser.evaluate(`performance.getEntriesByType('navigation').length`);
  await browser.evaluate(`(() => {
    document.querySelector('a[href="/journal"], a[href^="/journal/"]').click();
    return true;
  })()`);
  await wait(900);
  check(
    'in-app link navigates without a reload',
    (await browser.evaluate(`performance.getEntriesByType('navigation').length`)) === before &&
      (await browser.evaluate(`location.pathname.startsWith('/journal')`)),
  );
  check(
    'document title updates',
    (await browser.evaluate(`document.title.includes('OREV')`)) === true,
  );

  await browser.send('Page.navigate', { url: BASE + '/definitely-not-a-page' });
  await wait(1300);
  check(
    'unknown route renders the 404 view',
    await browser.evaluate(`document.body.textContent.includes('has not been revealed')`),
  );
} finally {
  await browser.close();
}

console.log('');
if (failures) {
  console.error(`${failures} interaction failure(s).`);
  process.exitCode = 1;
} else {
  console.log('All interaction checks passed.');
}
