/** Mobile navigation drawer. */

import { el, html, raw } from '../lib/dom.js';
import { brand, nav } from '../config/brand.js';
import { createOverlay } from './overlay.js';
import { icons } from './icons.js';

let overlay = null;

function markup() {
  return html`
    <nav class="drawer drawer--left" id="menu-drawer" hidden aria-hidden="true"
      role="dialog" aria-modal="true" aria-label="Main menu">
      <div class="drawer__head">
        <span class="drawer__title">Menu</span>
        <button type="button" class="icon-btn" data-close aria-label="Close menu">
          ${raw(icons.close(20))}
        </button>
      </div>
      <div class="drawer__body">
        <div class="menu-list">
          ${nav.primary.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
        </div>
      </div>
      <div class="drawer__foot">
        <p class="meta">${brand.tagline}</p>
        <p class="meta">${brand.climate}</p>
      </div>
    </nav>
  `;
}

export function mountMenu() {
  const host = el('div');
  host.innerHTML = markup();
  const panel = host.firstElementChild;
  document.body.append(panel);

  overlay = createOverlay({ panel });
  panel.querySelector('[data-close]').addEventListener('click', () => overlay.hide());
  panel.addEventListener('click', (event) => {
    if (event.target.closest('a[href]')) overlay.hide();
  });

  return overlay;
}

export const openMenu = () => overlay?.show();
export const closeMenu = () => overlay?.hide();
