/** Journal article. Editorial layout, generous measure, no product hard-sell. */

import { html, raw } from '../lib/dom.js';
import { getArticle } from '../config/brand.js';
import { productVisual } from '../components/product-visual.js';
import { relatedJournal, mountNewsletter } from '../components/blocks.js';
import { observeReveals } from '../components/reveal.js';

function block(node) {
  if (node.type === 'h2') return html`<h2>${node.text}</h2>`;
  if (node.type === 'pull') return html`<p class="article__pull">${node.text}</p>`;
  if (node.type === 'list') {
    return html`<ul class="article__list">${node.items.map((item) => html`<li>${item}</li>`)}</ul>`;
  }
  // A quiet aside — used to say plainly where a question stops being ours.
  if (node.type === 'note') return html`<p class="article__note">${node.text}</p>`;
  return html`<p>${node.text}</p>`;
}

export default {
  title: 'Journal',
  description: '',

  render(params) {
    const article = getArticle(params.slug);
    if (!article) {
      return html`
        <div class="shell notfound">
          <h1 class="h2">That note is not here.</h1>
          <a class="btn btn--ghost" href="/journal">Back to the journal</a>
        </div>
      `;
    }

    this.title = article.title;
    this.description = article.excerpt;

    return html`
      <nav class="shell crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/journal">Journal</a><span aria-hidden="true">/</span>
        <span aria-current="page">${article.category}</span>
      </nav>

      <article class="shell section" style="padding-top:var(--s-4)">
        <div class="article">
          <header class="article__head">
            <p class="meta" data-reveal>${article.category} · ${article.readTime} · ${article.date}</p>
            <h1 class="h2" data-reveal data-reveal-delay="60">${article.title}</h1>
            <p class="lead" data-reveal data-reveal-delay="120">${article.excerpt}</p>
          </header>

          <div data-reveal data-reveal-delay="160">
            ${raw(
              productVisual({
                variant: article.visual,
                alt: article.alt,
                ratio: '16 / 9',
                fit: 'meet',
              }),
            )}
          </div>

          <div class="article__body" data-reveal>
            ${article.body.map(block)}
          </div>
        </div>
      </article>

      ${raw(relatedJournal(article.slug))}
    `;
  },

  mount(root) {
    observeReveals(root);
    mountNewsletter(root);
  },
};
