/**
 * Search overlay — searches the site's own content (product, journal, pages).
 * No backend: the index is built from the brand config at load.
 */

import { el, html, raw } from '../lib/dom.js';
import { products, journal, philosophy, about } from '../config/brand.js';
import { createOverlay } from './overlay.js';
import { icons } from './icons.js';

let overlay = null;
let panel = null;

const index = [
  ...products.map((product) => ({
    title: `${product.name}`,
    kind: 'Product',
    href: `/shop/${product.slug}`,
    text: [product.subtitle, product.description, product.longDescription, product.size].join(' '),
  })),
  ...journal.map((article) => ({
    title: article.title,
    kind: 'Journal',
    href: `/journal/${article.slug}`,
    text: [article.excerpt, article.category, article.readTime].join(' '),
  })),
  {
    title: 'Our Philosophy',
    kind: 'Page',
    href: '/philosophy',
    text: [philosophy.intro, philosophy.statement, philosophy.chapters.map((c) => c.title).join(' ')].join(' '),
  },
  { title: 'About OREV', kind: 'Page', href: '/about', text: about.intro },
  { title: 'Shop', kind: 'Page', href: '/shop', text: 'All OREV products, Water Veil Cream' },
];

function search(query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return index
    .map((entry) => {
      const haystack = `${entry.title} ${entry.kind} ${entry.text}`.toLowerCase();
      const score = terms.reduce((sum, term) => {
        if (entry.title.toLowerCase().includes(term)) return sum + 3;
        if (haystack.includes(term)) return sum + 1;
        return sum;
      }, 0);
      return { entry, score };
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((hit) => hit.entry);
}

function markup() {
  return html`
    <div class="search" id="search-panel" hidden aria-hidden="true"
      role="dialog" aria-modal="true" aria-label="Search">
      <div class="shell">
        <div class="search__head">
          <input class="search__input" type="search" data-search-input
            placeholder="Search OREV" aria-label="Search OREV"
            autocomplete="off" spellcheck="false" />
          <button type="button" class="icon-btn" data-close aria-label="Close search">
            ${raw(icons.close(22))}
          </button>
        </div>
        <div class="search__results" data-search-results aria-live="polite"></div>
      </div>
    </div>
  `;
}

function paint(query) {
  const results = panel.querySelector('[data-search-results]');
  const trimmed = query.trim();

  if (!trimmed) {
    results.innerHTML = html`
      <p class="meta">Try “Water Veil”, “humidity”, or “philosophy”.</p>
    `;
    return;
  }

  const hits = search(trimmed);
  if (hits.length === 0) {
    results.innerHTML = html`<p class="meta">No results for “${trimmed}”.</p>`;
    return;
  }

  results.innerHTML = hits
    .map(
      (hit) => html`
        <a class="search-hit" href="${hit.href}">
          <strong>${hit.title}</strong>
          <span class="meta">${hit.kind}</span>
        </a>
      `,
    )
    .join('');
}

export function mountSearch() {
  const host = el('div');
  host.innerHTML = markup();
  panel = host.firstElementChild;
  document.body.append(panel);

  const input = panel.querySelector('[data-search-input]');

  overlay = createOverlay({
    panel,
    onOpen: () => {
      input.value = '';
      paint('');
      requestAnimationFrame(() => input.focus());
    },
  });

  panel.querySelector('[data-close]').addEventListener('click', () => overlay.hide());
  input.addEventListener('input', () => paint(input.value));
  panel.addEventListener('click', (event) => {
    if (event.target.closest('a[href]')) overlay.hide();
  });

  return overlay;
}

export const openSearch = () => overlay?.show();
export const closeSearch = () => overlay?.hide();
