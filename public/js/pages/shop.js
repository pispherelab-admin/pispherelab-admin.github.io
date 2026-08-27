/** Shop — one product, given room, rather than a grid of many. */

import { html, raw } from '../lib/dom.js';
import { brand, products, copy } from '../config/brand.js';
import { productVisual } from '../components/product-visual.js';
import { icons } from '../components/icons.js';
import { newsletterBlock, mountNewsletter } from '../components/blocks.js';
import { observeReveals } from '../components/reveal.js';

function tile(product, index) {
  return html`
    <a class="card product-tile" href="/shop/${product.slug}"
      data-reveal data-reveal-delay="${index * 80}">
      <span class="card__media">
        ${raw(
          productVisual({
            variant: index % 2 === 0 ? 'front' : 'shelf',
            alt: `${product.name} — ${product.subtitle}.`,
            ratio: '4 / 5',
            decorative: true,
          }),
        )}
      </span>
      <span class="stack-sm">
        <span class="product-tile__row">
          <span class="card__title">${product.name}</span>
          <span class="product-tile__status">${product.status}</span>
        </span>
        <span class="body" style="font-size:var(--t-small)">${product.subtitle} · ${product.size}</span>
        <span class="link" style="margin-top:var(--s-2)">View product
          <span class="arrow">${raw(icons.arrow(16))}</span></span>
      </span>
    </a>
  `;
}

export default {
  title: 'Shop',
  description:
    'Shop OREV — Water Veil Cream, a lightweight barrier gel cream made for hot, humid days.',

  render() {
    return html`
      <div class="shell">
        <div class="page-intro shop-hero">
          <p class="eyebrow" data-reveal>Shop</p>
          <h1 class="h1" data-reveal data-reveal-delay="60">${copy.shopTitle}</h1>
          <p class="lead" data-reveal data-reveal-delay="120">${copy.shopNote}</p>
        </div>
      </div>

      <div class="shell section section--tight" style="padding-top:0">
        <div class="shop-grid">
          ${products.map((product, i) => tile(product, i))}
        </div>

        <div class="pending" data-reveal>
          <p class="h4">${copy.shopPendingTitle}</p>
          <p class="body">${copy.shopPendingNote}</p>
          <p class="meta">${copy.pricePending}</p>
        </div>
      </div>

      ${raw(newsletterBlock())}
    `;
  },

  mount(root) {
    observeReveals(root);
    mountNewsletter(root);
  },
};
