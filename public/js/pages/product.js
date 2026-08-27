/**
 * Product detail — the most considered page on the site.
 * Flow: image → understand → trust → act.
 *
 * Prices appear only when `pricing.amounts` is filled in; until then the page
 * says so plainly. Nothing here invents stock, delivery dates or test results.
 */

import { $, $$, html, raw } from '../lib/dom.js';
import {
  brand,
  copy,
  ingredients,
  secondaryIngredients,
  getProduct,
  formatPrice,
} from '../config/brand.js';
import { productVisual, productVisualButton } from '../components/product-visual.js';
import { icons, roleIcon } from '../components/icons.js';
import { sectionHead, relatedJournal, mountNewsletter } from '../components/blocks.js';
import { observeReveals } from '../components/reveal.js';
import { bindLightbox } from '../components/lightbox.js';
import { addToBag, openBag } from '../components/bag.js';
import { track, trackCustom } from '../lib/analytics.js';

const defaultVariant = (product) =>
  product.variants.find((variant) => variant.default) ?? product.variants[0];

/* -------------------------------------------------------------------------
   Head
   ------------------------------------------------------------------------- */

function crumbs(product) {
  return html`
    <nav class="shell crumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span aria-hidden="true">/</span>
      <a href="/shop">Shop</a><span aria-hidden="true">/</span>
      <span aria-current="page">${product.name}</span>
    </nav>
  `;
}

function gallery(product) {
  const [first] = product.gallery;
  return html`
    <div class="pdp__gallery">
      <div data-gallery-main>
        ${raw(productVisualButton({ variant: first.variant, alt: first.alt, ratio: '4 / 5', index: 0 }))}
      </div>
      <div class="pdp__thumbs" role="tablist" aria-label="Product images">
        ${product.gallery.map(
          (image, i) => html`
            <button type="button" class="pdp__thumb" role="tab" data-thumb="${i}"
              aria-selected="${i === 0 ? 'true' : 'false'}"
              aria-label="Show image ${i + 1}: ${image.alt}">
              ${raw(productVisual({ variant: image.variant, ratio: '1 / 1', decorative: true }))}
            </button>
          `,
        )}
      </div>
    </div>
  `;
}

function variantPicker(product) {
  const active = defaultVariant(product);
  return html`
    <fieldset class="sizes">
      <legend class="eyebrow">Size</legend>
      <div class="sizes__row" role="radiogroup" aria-label="Size">
        ${product.variants.map((variant) => {
          const price = formatPrice(variant.id);
          return html`
            <button type="button" class="size" role="radio" data-variant="${variant.id}"
              aria-checked="${variant.id === active.id ? 'true' : 'false'}">
              <span class="size__amount">${variant.size}</span>
              <span class="size__label">${variant.label}</span>
              ${price ? html`<span class="size__price">${price}</span>` : ''}
            </button>
          `;
        })}
      </div>
      <p class="meta" data-variant-note>${active.note}</p>
    </fieldset>
  `;
}

function panel(product) {
  const active = defaultVariant(product);
  const price = formatPrice(active.id);

  return html`
    <div class="pdp__panel">
      <div class="stack-sm">
        <p class="pdp__brand">${brand.name}</p>
        <h1 class="h2 pdp__name">${product.name}</h1>
        <p class="lead">${product.subtitle}</p>
      </div>

      <div class="pdp__spec">
        <span data-active-size>${active.size} / ${active.sizeAlt}</span>
        <span>${product.status}</span>
      </div>

      <p class="body">${product.shortIntro}</p>

      ${raw(variantPicker(product))}

      <p class="pdp__price" data-price>${price ?? copy.pricePending}</p>

      <div class="pdp__actions">
        <button type="button" class="btn btn--block" data-add-to-bag>Add to bag</button>
        <button type="button" class="btn btn--ghost btn--block" data-toggle-notify
          aria-expanded="false" aria-controls="notify-form">
          Notify me when available
        </button>

        <form class="pdp__notify" id="notify-form" data-newsletter
          data-newsletter-message="${copy.notifySuccess}"
          data-newsletter-source="Notify me — ${product.name}" hidden novalidate>
          <label class="visually-hidden" for="notify-email">Email address</label>
          <input class="field" id="notify-email" type="email" name="email"
            placeholder="Email address" autocomplete="email" required />
          <button class="btn btn--block" type="submit">Keep me posted</button>
          <p class="newsletter__note" data-newsletter-note>
            One note when Water Veil Cream is ready. Nothing else.
          </p>
        </form>
      </div>

      <div class="pdp__assurance">
        <span>${brand.origin}</span>
        <span>${brand.climate}</span>
      </div>
    </div>
  `;
}

/* -------------------------------------------------------------------------
   Body sections
   ------------------------------------------------------------------------- */

function reasons(product) {
  return html`
    <section class="section section--tight">
      <div class="shell">
        ${raw(sectionHead({ eyebrow: '01', title: "Why you'll reach for it" }))}
        <div class="pillars">
          ${product.reasons.map(
            (reason, i) => html`
              <div class="pillar" data-reveal data-reveal-delay="${i * 80}">
                <h3 class="h4">${reason.title}</h3>
                <p class="pillar__note">${reason.note}</p>
              </div>
            `,
          )}
        </div>
      </div>
    </section>
  `;
}

function texture(product) {
  return html`
    <section class="section texture">
      <div class="shell split split--reverse">
        <div class="split__media" data-reveal>
          ${raw(
            productVisual({
              variant: 'texture',
              alt: 'The sky-blue gel-cream spreading into a thin, translucent veil.',
              ratio: '1 / 1',
            }),
          )}
        </div>
        <div class="split__body">
          <div class="stack-sm" data-reveal>
            <p class="eyebrow">02</p>
            <h2 class="h2">${product.texture.title}</h2>
          </div>
          <p class="lead serif-quote" data-reveal data-reveal-delay="80"
            style="font-size:var(--t-h3);color:var(--c-ink)">
            “${product.texture.quote}”
          </p>
          <p class="body" data-reveal data-reveal-delay="140">${product.texture.note}</p>
        </div>
      </div>
    </section>
  `;
}

function keyIngredients(product) {
  return html`
    <section class="section">
      <div class="shell">
        ${raw(
          sectionHead({
            eyebrow: '03',
            title: 'Key ingredients',
            note: copy.ingredientsNote,
            split: true,
          }),
        )}
        <div class="ingredients">
          ${ingredients.map(
            (item, i) => html`
              <div class="ingredient" data-reveal data-reveal-delay="${i * 70}">
                <div class="ingredient__top">
                  <h3 class="ingredient__name">${item.name}</h3>
                  <span class="ingredient__icon">${raw((roleIcon[item.role] ?? icons.drop)(22))}</span>
                </div>
                <p class="ingredient__role">${item.role}</p>
                <p class="ingredient__note">${item.note}</p>
              </div>
            `,
          )}
        </div>

        <p class="meta" style="margin-top:var(--s-5);max-width:52ch" data-reveal>
          Also formulated with ${secondaryIngredients.join(' and ')}.
        </p>

        <details class="disclose" data-disclose="full-ingredients" data-reveal>
          <summary>
            <span>Full ingredient list</span>
            <span class="disclose__mark" aria-hidden="true">${raw(icons.plus(18))}</span>
          </summary>
          <div class="disclose__body">
            <p class="inci">${product.fullIngredients.join(', ')}.</p>
            <p class="meta">${product.ingredientNote}</p>
          </div>
        </details>

        <div class="values" style="margin-top:var(--s-6)">
          ${product.formulation.map(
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
  `;
}

function theObject(product) {
  return html`
    <section class="section section--tight">
      <div class="shell split">
        <div class="split__media" data-reveal>
          ${raw(
            productVisual({
              variant: 'closeup',
              alt: 'The matte ivory tube and its translucent mineral blue cap, seen close.',
              ratio: '4 / 5',
            }),
          )}
        </div>
        <div class="split__body">
          <div class="stack-sm" data-reveal>
            <p class="eyebrow">04</p>
            <h2 class="h2">${product.design.title}</h2>
          </div>
          <p class="lead" data-reveal data-reveal-delay="70">${product.design.lead}</p>
          <p class="body" data-reveal data-reveal-delay="120">${product.design.body}</p>
          <div class="spec-table" data-reveal data-reveal-delay="170">
            ${product.design.specs.map(
              (row) => html`
                <div class="spec-table__row">
                  <span class="spec-table__key">${row.key}</span>
                  <span class="spec-table__val">${row.value}</span>
                </div>
              `,
            )}
          </div>
        </div>
      </div>
    </section>
  `;
}

function howToUse(product) {
  return html`
    <section class="section section--tight">
      <div class="shell split split--reverse">
        <div class="split__media" data-reveal>
          ${raw(
            productVisual({
              variant: 'shelf',
              alt: 'The Water Veil Cream standing on a bathroom shelf in soft daylight.',
              ratio: '4 / 5',
            }),
          )}
        </div>
        <div class="split__body">
          <div class="stack-sm" data-reveal>
            <p class="eyebrow">05</p>
            <h2 class="h2">How to use</h2>
          </div>
          <ul class="feature-list" data-reveal data-reveal-delay="80">
            ${product.howToUse.map(
              (step, i) => html`<li><span class="n">0${i + 1}</span><span>${step}</span></li>`,
            )}
          </ul>
        </div>
      </div>
    </section>
  `;
}

function specification(product) {
  return html`
    <section class="section section--tight">
      <div class="shell">
        ${raw(sectionHead({ eyebrow: '06', title: 'Specification' }))}
        <div class="spec-table">
          ${product.specs.map(
            (row, i) => html`
              <div class="spec-table__row" data-reveal data-reveal-delay="${i * 50}">
                <span class="spec-table__key">${row.key}</span>
                <span class="spec-table__val">${row.value}</span>
              </div>
            `,
          )}
          ${product.variants.map(
            (variant) => html`
              <div class="spec-table__row" data-reveal>
                <span class="spec-table__key">${variant.label}</span>
                <span class="spec-table__val">${variant.size} / ${variant.sizeAlt} — ${variant.note}</span>
              </div>
            `,
          )}
        </div>
      </div>
    </section>
  `;
}

function faq(product) {
  return html`
    <section class="section section--tight">
      <div class="shell">
        ${raw(sectionHead({ eyebrow: '07', title: 'Questions' }))}
        <div class="faq">
          ${product.faq.map(
            (item) => html`
              <details class="disclose" data-disclose="faq" data-question="${item.q}">
                <summary>
                  <span>${item.q}</span>
                  <span class="disclose__mark" aria-hidden="true">${raw(icons.plus(18))}</span>
                </summary>
                <div class="disclose__body"><p class="body">${item.a}</p></div>
              </details>
            `,
          )}
        </div>
      </div>
    </section>
  `;
}

function standard(product) {
  return html`
    <section class="section on-dark">
      <div class="shell">
        <div class="section-head" data-reveal>
          <p class="eyebrow">08</p>
          <h2 class="h2">The ${brand.name} standard</h2>
        </div>
        <div class="spec-table">
          ${product.standard.map(
            (row, i) => html`
              <div class="spec-table__row" data-reveal data-reveal-delay="${i * 70}">
                <span class="spec-table__key">${row.key}</span>
                <span class="spec-table__val">${row.value}</span>
              </div>
            `,
          )}
        </div>
      </div>
    </section>
  `;
}

/** Mobile action bar — appears once the main call to action scrolls away. */
function stickyBar(product) {
  const active = defaultVariant(product);
  return html`
    <div class="buybar" data-buybar hidden>
      <div class="buybar__info">
        <span class="buybar__name">${product.name}</span>
        <span class="buybar__size" data-buybar-size>${active.size}</span>
      </div>
      <button type="button" class="btn" data-add-to-bag>Add to bag</button>
    </div>
  `;
}

/* -------------------------------------------------------------------------
   Page
   ------------------------------------------------------------------------- */

export default {
  title: 'Water Veil Cream',
  description:
    'OREV Water Veil Cream — a lightweight sky-blue barrier gel cream for hot, humid days. 15 ml and 50 ml.',

  render(params) {
    const product = getProduct(params.slug);
    if (!product) {
      return html`
        <div class="shell notfound">
          <h1 class="h2">We could not find that product.</h1>
          <a class="btn btn--ghost" href="/shop">Back to shop</a>
        </div>
      `;
    }

    this.title = product.name;

    return html`
      ${raw(crumbs(product))}
      <div class="shell pdp">
        ${raw(gallery(product))}
        ${raw(panel(product))}
      </div>
      ${raw(reasons(product))}
      ${raw(texture(product))}
      ${raw(keyIngredients(product))}
      ${raw(theObject(product))}
      ${raw(howToUse(product))}
      ${raw(specification(product))}
      ${raw(faq(product))}
      ${raw(standard(product))}
      ${raw(relatedJournal())}
      ${raw(stickyBar(product))}
    `;
  },

  mount(root, params) {
    const product = getProduct(params.slug);
    if (!product) return;

    observeReveals(root);
    mountNewsletter(root);

    let variant = defaultVariant(product);

    track('ViewContent', {
      content_type: 'product',
      content_ids: [product.slug],
      content_name: `${brand.name} ${product.name}`,
    });

    /* ---- Gallery ---------------------------------------------------------- */
    const main = $('[data-gallery-main]', root);
    const thumbs = $$('[data-thumb]', root);

    const show = (index) => {
      const image = product.gallery[index];
      main.innerHTML = productVisualButton({
        variant: image.variant,
        alt: image.alt,
        ratio: '4 / 5',
        index,
      });
      bindLightbox(main, product.gallery);
      thumbs.forEach((thumb, i) =>
        thumb.setAttribute('aria-selected', i === index ? 'true' : 'false'),
      );
    };

    thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => show(i)));
    bindLightbox(main, product.gallery);

    /* ---- Size ------------------------------------------------------------- */
    const sizeButtons = $$('[data-variant]', root);
    const priceEl = $('[data-price]', root);
    const activeSizeEl = $('[data-active-size]', root);
    const variantNote = $('[data-variant-note]', root);
    const buybarSize = $('[data-buybar-size]', root);

    const selectVariant = (id, { silent = false } = {}) => {
      const next = product.variants.find((item) => item.id === id);
      if (!next) return;
      variant = next;

      sizeButtons.forEach((button) =>
        button.setAttribute('aria-checked', button.dataset.variant === id ? 'true' : 'false'),
      );
      priceEl.textContent = formatPrice(id) ?? copy.pricePending;
      activeSizeEl.textContent = `${next.size} / ${next.sizeAlt}`;
      variantNote.textContent = next.note;
      buybarSize.textContent = next.size;

      if (!silent) trackCustom('SelectSize', { size: next.size, variant: next.id });
    };

    sizeButtons.forEach((button) =>
      button.addEventListener('click', () => selectVariant(button.dataset.variant)),
    );
    selectVariant(variant.id, { silent: true });

    /* ---- Add to bag ------------------------------------------------------- */
    $$('[data-add-to-bag]', root).forEach((button) =>
      button.addEventListener('click', () => {
        addToBag(product, variant);
        openBag();
      }),
    );

    /* ---- Notify ----------------------------------------------------------- */
    const notifyToggle = $('[data-toggle-notify]', root);
    const notifyForm = $('#notify-form', root);

    notifyToggle.addEventListener('click', () => {
      const open = notifyForm.hidden;
      notifyForm.hidden = !open;
      notifyToggle.setAttribute('aria-expanded', String(open));
      if (open) notifyForm.querySelector('input')?.focus();
    });

    // Validation and the confirmation live in mountNewsletter; once the field
    // has been cleared by a successful submit, fold the panel away again.
    notifyForm.addEventListener('submit', () => {
      setTimeout(() => {
        if (!notifyForm.querySelector('input').value) {
          notifyForm.hidden = true;
          notifyToggle.setAttribute('aria-expanded', 'false');
        }
      }, 0);
    });

    /* ---- Funnel signals ---------------------------------------------------- */
    $$('[data-disclose]', root).forEach((details) =>
      details.addEventListener('toggle', () => {
        if (!details.open) return;
        if (details.dataset.disclose === 'faq') {
          trackCustom('OpenQuestion', { question: details.dataset.question });
        } else {
          trackCustom('ViewFullIngredients');
        }
      }),
    );

    /* ---- Sticky action bar -------------------------------------------------- */
    // Evaluated from the anchor's position rather than with IntersectionObserver:
    // an observer only reports *changes*, so a jump past the anchor — an anchor
    // link, a restored scroll position, a fast flick — never fires a callback and
    // the bar would stay hidden.
    const buybar = $('[data-buybar]', root);
    const anchor = $('.pdp__actions', root);
    let barTicking = false;

    const syncBar = () => {
      barTicking = false;
      if (!document.contains(anchor)) {
        window.removeEventListener('scroll', onBarScroll);
        window.removeEventListener('resize', onBarScroll);
        return;
      }
      buybar.hidden = anchor.getBoundingClientRect().bottom > 0;
    };

    function onBarScroll() {
      if (barTicking) return;
      barTicking = true;
      requestAnimationFrame(syncBar);
    }

    window.addEventListener('scroll', onBarScroll, { passive: true });
    window.addEventListener('resize', onBarScroll, { passive: true });
    syncBar();
  },
};
