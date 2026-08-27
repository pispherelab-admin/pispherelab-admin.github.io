/** 404. */

import { html } from '../lib/dom.js';
import { observeReveals } from '../components/reveal.js';

export default {
  title: 'Page not found',
  description: 'The page you were looking for is not here.',

  render() {
    return html`
      <div class="shell notfound">
        <p class="eyebrow" data-reveal>404</p>
        <h1 class="h1" data-reveal data-reveal-delay="60">This page has not been revealed.</h1>
        <p class="lead" data-reveal data-reveal-delay="120">
          The link may be old, or the page may not exist yet.
        </p>
        <div style="display:flex;gap:var(--s-3);flex-wrap:wrap" data-reveal data-reveal-delay="180">
          <a class="btn" href="/">Back home</a>
          <a class="btn btn--ghost" href="/shop/water-veil-cream">Water Veil Cream</a>
        </div>
      </div>
    `;
  },

  mount(root) {
    observeReveals(root);
  },
};
