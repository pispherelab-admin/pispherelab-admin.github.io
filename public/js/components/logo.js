/**
 * OREV wordmark.
 *
 * The logo lives here and nowhere else — swap this file (or the `brand.name`
 * value it reads) and every surface follows. Set as text rather than an image
 * so it stays crisp, selectable and accessible at any size.
 */

import { brand } from '../config/brand.js';
import { html, raw } from '../lib/dom.js';

/**
 * @param {object}  [options]
 * @param {string}  [options.size]     any CSS length, e.g. '1rem'
 * @param {boolean} [options.withMark] show the small descriptor beneath
 * @param {string}  [options.href]     wrap in a link; pass null for a plain span
 */
export function logo({ size = '1rem', withMark = false, href = '/' } = {}) {
  const inner = html`
    <span class="logo__word">${brand.name}</span>
    ${withMark ? html`<span class="logo__mark">${brand.meaning}</span>` : ''}
  `;

  if (href) {
    return html`<a class="logo" href="${href}" style="--logo-size:${size}"
      aria-label="${brand.name} — home">${raw(inner)}</a>`;
  }
  return html`<span class="logo" style="--logo-size:${size}">${raw(inner)}</span>`;
}
