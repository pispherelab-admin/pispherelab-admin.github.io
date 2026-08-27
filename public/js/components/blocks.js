/** Reusable page blocks shared across views. */

import { $$, html, raw } from '../lib/dom.js';
import { copy, journal } from '../config/brand.js';
import { productVisual } from './product-visual.js';
import { icons } from './icons.js';
import { toast } from './toast.js';
import { track } from '../lib/analytics.js';

export function sectionHead({ eyebrow, title, note, link, split = false } = {}) {
  return html`
    <div class="section-head ${split ? 'section-head--split' : ''}" data-reveal>
      <div class="stack-sm">
        ${eyebrow ? html`<p class="eyebrow">${eyebrow}</p>` : ''}
        ${title ? html`<h2 class="h2">${title}</h2>` : ''}
      </div>
      ${note || link
        ? html`<div class="stack">
            ${note ? html`<p class="lead">${note}</p>` : ''}
            ${link
              ? html`<a class="link" href="${link.href}">${link.label}
                  <span class="arrow">${raw(icons.arrow(16))}</span></a>`
              : ''}
          </div>`
        : ''}
    </div>
  `;
}

export function articleCard(article, { delay = 0 } = {}) {
  return html`
    <a class="card article-card" href="/journal/${article.slug}"
      data-reveal data-reveal-delay="${delay}">
      <span class="card__media">
        ${raw(productVisual({ variant: article.visual, alt: article.alt, ratio: '4 / 3', decorative: true }))}
      </span>
      <span class="stack-sm">
        <span class="article-card__meta meta">
          <span>${article.category}</span><span class="dot"></span><span>${article.readTime}</span>
        </span>
        <span class="card__title">${article.title}</span>
        <span class="body" style="font-size:var(--t-small)">${article.excerpt}</span>
      </span>
    </a>
  `;
}

export function journalGrid(items = journal, { limit = 3 } = {}) {
  return html`
    <div class="journal-grid">
      ${items.slice(0, limit).map((article, i) => articleCard(article, { delay: i * 90 }))}
    </div>
  `;
}

/** Related reading strip, used at the foot of the PDP and article pages. */
export function relatedJournal(excludeSlug) {
  const items = journal.filter((article) => article.slug !== excludeSlug).slice(0, 3);
  if (items.length === 0) return '';
  return html`
    <section class="section section--tight">
      <div class="shell">
        ${raw(
          sectionHead({
            eyebrow: 'Journal',
            title: 'Related reading',
            link: { href: '/journal', label: 'All notes' },
            split: true,
          }),
        )}
        ${raw(journalGrid(items, { limit: 3 }))}
      </div>
    </section>
  `;
}

export function newsletterBlock() {
  return html`
    <section class="section" id="join">
      <div class="shell">
        <div class="newsletter">
          <div class="stack" data-reveal>
            <p class="eyebrow">Launch list</p>
            <h2 class="h2" style="max-width:16ch">${copy.newsletterTitle}</h2>
            <p class="lead" style="max-width:42ch">${copy.newsletterNote}</p>
          </div>
          <form class="newsletter__form" data-newsletter novalidate data-reveal data-reveal-delay="80">
            <label class="visually-hidden" for="newsletter-email">Email address</label>
            <input class="field" id="newsletter-email" type="email" name="email"
              placeholder="Email address" autocomplete="email" required />
            <button class="btn" type="submit">Join the ritual</button>
            <p class="newsletter__note" data-newsletter-note>
              One note when Water Veil Cream is ready. Nothing else.
            </p>
          </form>
        </div>
      </div>
    </section>
  `;
}

/** Wire every newsletter form inside `root`. */
export function mountNewsletter(root) {
  $$('[data-newsletter]', root).forEach((form) => {
    const input = form.querySelector('input[type="email"]');
    const note = form.querySelector('[data-newsletter-note]');
    const original = note?.textContent;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = input.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

      if (!valid) {
        input.setAttribute('aria-invalid', 'true');
        if (note) note.textContent = 'Please enter a valid email address.';
        input.focus();
        return;
      }

      const message = form.dataset.newsletterMessage || copy.newsletterSuccess;
      input.removeAttribute('aria-invalid');
      input.value = '';
      if (note) {
        note.textContent = message;
        setTimeout(() => { note.textContent = original; }, 6000);
      }
      toast(message);
      track('Lead', { content_name: form.dataset.newsletterSource || 'Launch list' });
    });
  });
}
