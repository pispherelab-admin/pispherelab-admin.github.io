/** Our Philosophy — the emotional centre of the site. */

import { html, raw } from '../lib/dom.js';
import { brand, philosophy, note } from '../config/brand.js';
import { productVisual } from '../components/product-visual.js';
import { newsletterBlock, mountNewsletter } from '../components/blocks.js';
import { observeReveals } from '../components/reveal.js';

export default {
  title: 'Our Philosophy',
  description:
    'OREV begins with the belief that skincare should make real skin feel more like itself.',

  render() {
    const [first, second] = philosophy.statement.split('\n');

    return html`
      <section class="section on-dark philosophy-band">
        <div class="shell">
          <div class="philosophy-band__inner">
            <p class="eyebrow" data-reveal>${brand.meaning}</p>
            <h1 class="h2 philosophy-band__statement" data-reveal data-reveal-delay="80">
              ${first}<br />${second}
            </h1>
            <p class="lead" data-reveal data-reveal-delay="160">${philosophy.intro}</p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="shell split split--sticky-media">
          <div class="split__media" data-reveal>
            ${raw(
              productVisual({
                variant: 'texture',
                alt: 'A translucent, water-like texture catching soft daylight.',
                ratio: '4 / 5',
              }),
            )}
          </div>
          <div class="split__body">
            ${philosophy.chapters.map(
              (chapter, i) => html`
                <div class="stack" data-reveal data-reveal-delay="${i * 80}">
                  <h2 class="h3">${chapter.title}</h2>
                  ${chapter.body.map((paragraph) => html`<p class="body">${paragraph}</p>`)}
                </div>
              `,
            )}
          </div>
        </div>
      </section>

      <section class="section section--tight texture">
        <div class="shell">
          <div class="article" style="max-width:var(--w-text)">
            <div class="stack-sm" data-reveal>
              <p class="eyebrow">${note.eyebrow}</p>
              <h2 class="h2">${note.title}</h2>
            </div>
            <p class="lead" data-reveal data-reveal-delay="70">${note.lead}</p>
            <div class="article__body">
              ${note.body.map(
                (paragraph, i) => html`
                  <p data-reveal data-reveal-delay="${i * 60}">${paragraph}</p>
                `,
              )}
              <p class="article__pull" data-reveal>${note.closing}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--tight">
        <div class="shell">
          <div class="section-head" data-reveal>
            <p class="eyebrow">What we hold to</p>
            <h2 class="h2">Four words we keep coming back to.</h2>
          </div>
          <div class="values">
            ${philosophy.values.map(
              (value, i) => html`
                <div class="value" data-reveal data-reveal-delay="${i * 70}">
                  <span class="value__k">${value.key}</span>
                  <span class="body">${value.value}</span>
                </div>
              `,
            )}
          </div>
        </div>
      </section>

      <section class="section section--tight texture">
        <div class="shell" style="display:grid;gap:var(--s-5);justify-items:start">
          <p class="h2 serif-quote" style="max-width:20ch" data-reveal>
            ${brand.philosophyShort}
          </p>
          <a class="btn" href="/shop/water-veil-cream" data-reveal data-reveal-delay="80">
            See the first product
          </a>
        </div>
      </section>

      ${raw(newsletterBlock())}
    `;
  },

  mount(root) {
    observeReveals(root);
    mountNewsletter(root);
  },
};
