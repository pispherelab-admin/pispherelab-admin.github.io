/** About / Contact. */

import { html, raw } from '../lib/dom.js';
import { about, brand } from '../config/brand.js';
import { productVisual } from '../components/product-visual.js';
import { sectionHead, newsletterBlock, mountNewsletter } from '../components/blocks.js';
import { observeReveals } from '../components/reveal.js';

export default {
  title: 'About',
  description: about.intro,

  render() {
    return html`
      <div class="shell">
        <div class="page-intro">
          <p class="eyebrow" data-reveal>About</p>
          <h1 class="h1" data-reveal data-reveal-delay="60">${brand.tagline}</h1>
          <p class="lead" data-reveal data-reveal-delay="120">${about.intro}</p>
        </div>
      </div>

      <section class="section section--tight" style="padding-top:0">
        <div class="shell split split--reverse">
          <div class="split__media" data-reveal>
            ${raw(
              productVisual({
                variant: 'shelf',
                alt: 'The Water Veil Cream on a quiet bathroom shelf in daylight.',
                ratio: '4 / 5',
              }),
            )}
          </div>
          <div class="split__body">
            ${about.story.map(
              (paragraph, i) => html`
                <p class="body" data-reveal data-reveal-delay="${i * 70}">${paragraph}</p>
              `,
            )}
            <div data-reveal data-reveal-delay="220">
              <a class="link" href="/philosophy">Read our philosophy</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--tight">
        <div class="shell">
          ${raw(
            sectionHead({
              eyebrow: 'Straight answers',
              title: about.notYet.title,
              note: about.notYet.lead,
              split: true,
            }),
          )}
          <div class="values">
            ${about.notYet.items.map(
              (item, i) => html`
                <div class="value" data-reveal data-reveal-delay="${i * 60}">
                  <span class="value__k">${item.key}</span>
                  <span class="body">${item.value}</span>
                </div>
              `,
            )}
          </div>
        </div>
      </section>

      <section class="section section--tight" id="contact">
        <div class="shell">
          <div class="section-head" data-reveal>
            <p class="eyebrow">Contact</p>
            <h2 class="h2">Say hello.</h2>
          </div>
          <div class="contact-grid">
            ${about.contact.map(
              (item, i) => html`
                <div class="stack-sm" data-reveal data-reveal-delay="${i * 70}">
                  <p class="eyebrow">${item.label}</p>
                  <a class="link link--quiet" href="${item.href}"
                    style="font-size:var(--t-body)">${item.value}</a>
                  ${item.placeholder
                    ? html`<p class="meta">Placeholder — live details published at launch.</p>`
                    : ''}
                </div>
              `,
            )}
          </div>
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
