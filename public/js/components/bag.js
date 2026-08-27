/**
 * Bag drawer — prototype.
 *
 * Add, change quantity, remove. No prices, no shipping, no checkout: the
 * commercial side is not confirmed, so the drawer says so plainly instead of
 * inventing numbers.
 */

import { el, html, raw } from '../lib/dom.js';
import { copy } from '../config/brand.js';
import * as store from '../lib/store.js';
import { createOverlay } from './overlay.js';
import { icons } from './icons.js';
import { productVisual } from './product-visual.js';
import { toast } from './toast.js';
import { track } from '../lib/analytics.js';

let overlay = null;
let panel = null;

function lineMarkup(line) {
  return html`
    <li class="bag-line" data-line="${line.id}">
      <span class="bag-line__thumb">
        ${raw(productVisual({ variant: 'front', ratio: '3 / 4', decorative: true }))}
      </span>
      <span class="stack-sm">
        <a class="bag-line__name" href="/shop/${line.slug}">${line.name}</a>
        <span class="bag-line__sub">${line.subtitle} · ${line.size}</span>
        <span
          style="display:flex;align-items:center;gap:var(--s-4);margin-top:var(--s-3)"
        >
          <span class="qty">
            <button type="button" data-step="-1"
              aria-label="Decrease quantity of ${line.name}">${raw(icons.minus(16))}</button>
            <output aria-label="Quantity of ${line.name}">${line.qty}</output>
            <button type="button" data-step="1"
              aria-label="Increase quantity of ${line.name}">${raw(icons.plus(16))}</button>
          </span>
          <button type="button" class="link link--quiet" data-remove
            aria-label="Remove ${line.name} from bag">Remove</button>
        </span>
      </span>
    </li>
  `;
}

function emptyMarkup() {
  return html`
    <div class="empty-state">
      <p class="h4">Your bag is empty.</p>
      <p class="body">
        Water Veil Cream is the first OREV ritual. Have a look, and add it here
        to keep it in view.
      </p>
      <a class="btn btn--ghost" href="/shop/water-veil-cream">View the cream</a>
    </div>
  `;
}

function paint(lines) {
  if (!panel) return;
  const body = panel.querySelector('[data-bag-body]');
  const foot = panel.querySelector('[data-bag-foot]');
  const countEl = panel.querySelector('[data-bag-count]');

  countEl.textContent = lines.length === 0 ? '' : `${store.count()} item${store.count() === 1 ? '' : 's'}`;

  body.innerHTML = lines.length
    ? `<ul class="stack">${lines.map(lineMarkup).join('')}</ul>`
    : emptyMarkup();

  foot.innerHTML = lines.length
    ? html`
        <p class="meta">${copy.pricePending}</p>
        <button type="button" class="btn btn--block" disabled>Checkout</button>
        <p class="meta">Checkout opens when OREV launches.</p>
      `
    : '';
}

function markup() {
  return html`
    <aside class="drawer drawer--right" id="bag-drawer" hidden aria-hidden="true"
      role="dialog" aria-modal="true" aria-label="Your bag">
      <div class="drawer__head">
        <h2 class="drawer__title">Your bag <span class="meta" data-bag-count></span></h2>
        <button type="button" class="icon-btn" data-close aria-label="Close bag">
          ${raw(icons.close(20))}
        </button>
      </div>
      <div class="drawer__body" data-bag-body></div>
      <div class="drawer__foot" data-bag-foot></div>
    </aside>
  `;
}

export function mountBag() {
  const host = el('div');
  host.innerHTML = markup();
  panel = host.firstElementChild;
  document.body.append(panel);

  overlay = createOverlay({ panel });

  panel.querySelector('[data-close]').addEventListener('click', () => overlay.hide());

  panel.addEventListener('click', (event) => {
    const row = event.target.closest('[data-line]');
    if (!row) return;
    const id = row.dataset.line;

    const stepBtn = event.target.closest('[data-step]');
    if (stepBtn) {
      const line = store.getLines().find((item) => item.id === id);
      if (line) store.setQty(id, line.qty + Number(stepBtn.dataset.step));
      return;
    }
    if (event.target.closest('[data-remove]')) store.remove(id);
  });

  store.subscribe(paint);
  return overlay;
}

export const openBag = () => overlay?.show();
export const closeBag = () => overlay?.hide();

/** Add a product in a chosen size, and confirm it without moving the visitor. */
export function addToBag(product, variant, qty = 1) {
  store.add(product, variant, qty);
  toast(copy.bagAdded);
  track('AddToCart', {
    content_type: 'product',
    content_ids: [store.lineId(product.slug, variant.id)],
    content_name: `${product.name} · ${variant.size}`,
  });
}
