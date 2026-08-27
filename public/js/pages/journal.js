/** Journal index — reads as a magazine, not a promo shelf. */

import { html, raw } from '../lib/dom.js';
import { copy, journal } from '../config/brand.js';
import { articleCard, newsletterBlock, mountNewsletter } from '../components/blocks.js';
import { observeReveals } from '../components/reveal.js';

export default {
  title: 'Journal',
  description:
    'Notes on skin, heat and balance — the OREV journal on climate, ritual and the quieter side of skincare.',

  render() {
    return html`
      <div class="shell">
        <div class="page-intro">
          <p class="eyebrow" data-reveal>Journal</p>
          <h1 class="h1" data-reveal data-reveal-delay="60">${copy.journalTitle}</h1>
          <p class="lead" data-reveal data-reveal-delay="120">${copy.journalNote}</p>
        </div>
      </div>

      <div class="shell section section--tight" style="padding-top:0">
        <div class="journal-grid">
          ${journal.map((article, i) => articleCard(article, { delay: i * 90 }))}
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
