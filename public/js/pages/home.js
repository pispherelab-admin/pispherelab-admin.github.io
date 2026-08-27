/** Home — a brand landing, not a product grid. */

import { $$, html, raw, reducedMotion } from '../lib/dom.js';
import {
  brand,
  copy,
  pillars,
  ingredients,
  philosophy,
  note,
  routine,
  textureSteps,
  getProduct,
} from '../config/brand.js';
import { productVisual } from '../components/product-visual.js';
import { icons, roleIcon } from '../components/icons.js';
import { sectionHead, journalGrid, newsletterBlock, mountNewsletter } from '../components/blocks.js';
import { observeReveals } from '../components/reveal.js';

const product = getProduct('water-veil-cream');

/* ---- B. Hero -------------------------------------------------------------- */
function hero() {
  return html`
    <section class="shell hero">
      <div class="hero__copy">
        <h1>
          <span class="hero__logo" data-reveal>${brand.name}</span>
          <span class="h1 hero__line" data-reveal data-reveal-delay="70">${brand.tagline}</span>
        </h1>
        <p class="lead hero__sub" data-reveal data-reveal-delay="140">
          Lightweight skincare designed for hot, humid days.
        </p>
        <div class="hero__actions" data-reveal data-reveal-delay="210">
          <a class="btn" href="/shop/${product.slug}">Discover Water Veil Cream</a>
          <a class="link" href="/philosophy">Our philosophy
            <span class="arrow">${raw(icons.arrow(16))}</span></a>
        </div>
      </div>

      <div class="hero__media" data-reveal data-reveal-delay="120">
        <div data-parallax>
          ${raw(
            productVisual({
              variant: 'front',
              alt: `${brand.name} ${product.name}, a matte ivory tube with a translucent mineral blue cap, on a warm ivory ground.`,
              ratio: '4 / 5',
              bg: 'transparent',
            }),
          )}
        </div>
      </div>

      <p class="hero__scroll">${brand.climate}</p>
    </section>
  `;
}

/* ---- C. Made for real skin ------------------------------------------------- */
function pillarsSection() {
  return html`
    <section class="section section--tight">
      <div class="shell">
        ${raw(
          sectionHead({
            eyebrow: 'Skin first',
            title: copy.homeMessagesTitle,
            note: copy.homeMessagesNote,
            split: true,
          }),
        )}
        <div class="pillars">
          ${pillars.map(
            (pillar, i) => html`
              <div class="pillar" data-reveal data-reveal-delay="${i * 90}">
                <span class="pillar__index">0${i + 1}</span>
                <h3 class="pillar__word">${pillar.word}</h3>
                <p class="pillar__note">${pillar.note}</p>
              </div>
            `,
          )}
        </div>
      </div>
    </section>
  `;
}

/* ---- D. Product focus ------------------------------------------------------ */
function productFocus() {
  return html`
    <section class="section">
      <div class="shell split">
        <div class="split__media" data-reveal>
          ${raw(
            productVisual({
              variant: 'closeup',
              alt: 'Close-up of the Water Veil Cream tube shoulder and its translucent mineral blue cap.',
              ratio: '4 / 5',
            }),
          )}
        </div>

        <div class="split__body">
          <div class="stack-sm" data-reveal>
            <p class="eyebrow">${brand.name} · ${product.size}</p>
            <h2 class="h2">${product.name}</h2>
            <p class="lead">${brand.promise}</p>
          </div>

          <p class="body" data-reveal data-reveal-delay="70">${product.description}</p>

          <ul class="feature-list" data-reveal data-reveal-delay="140">
            ${product.highlights.map(
              (item, i) => html`<li><span class="n">0${i + 1}</span><span>${item}</span></li>`,
            )}
          </ul>

          <div data-reveal data-reveal-delay="200">
            <a class="btn" href="/shop/${product.slug}">Explore the cream</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

/* ---- E. Texture ------------------------------------------------------------ */
function textureSection() {
  return html`
    <section class="section texture">
      <div class="shell">
        <div class="texture__grid">
          <div data-reveal>
            ${raw(
              productVisual({
                variant: 'texture',
                alt: 'A translucent swatch of the gel-cream spreading thin, catching soft light.',
                ratio: '5 / 4',
              }),
            )}
          </div>
          <div class="stack-lg" data-reveal data-reveal-delay="110">
            <h2 class="h2 texture__quote">${copy.textureLine}</h2>
            <p class="lead">${copy.textureSubline}</p>
            <ol class="steps">
              ${textureSteps.map(
                (item) => html`
                  <li class="step">
                    <span class="step__n">${item.step}</span>
                    <span class="step__body">
                      <span class="step__title">${item.title}</span>
                      <span class="step__note">${item.note}</span>
                    </span>
                  </li>
                `,
              )}
            </ol>
          </div>
        </div>
      </div>
    </section>
  `;
}

/* ---- F. Ingredient system --------------------------------------------------- */
function ingredientSection() {
  return html`
    <section class="section">
      <div class="shell">
        ${raw(
          sectionHead({
            eyebrow: 'Ingredients',
            title: copy.ingredientsTitle,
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
      </div>
    </section>
  `;
}

/* ---- F2. The routine ---------------------------------------------------------- */
function routineSection() {
  return html`
    <section class="section section--tight">
      <div class="shell">
        ${raw(
          sectionHead({
            eyebrow: routine.eyebrow,
            title: routine.title,
            note: routine.lead,
            split: true,
          }),
        )}
        <ol class="steps steps--row">
          ${routine.steps.map(
            (item, i) => html`
              <li class="step" data-reveal data-reveal-delay="${i * 80}">
                <span class="step__n">0${i + 1}</span>
                <span class="step__body">
                  <span class="step__title">${item.title}</span>
                  <span class="step__note">${item.note}</span>
                </span>
              </li>
            `,
          )}
        </ol>
      </div>
    </section>
  `;
}

/* ---- F3. Our note --------------------------------------------------------------- */
function founderNote() {
  return html`
    <section class="section section--tight">
      <div class="shell split split--sticky-body">
        <div class="split__body">
          <div class="stack-sm" data-reveal>
            <p class="eyebrow">${note.eyebrow}</p>
            <h2 class="h2">${note.title}</h2>
          </div>
          <p class="lead" data-reveal data-reveal-delay="70">${note.lead}</p>
          <div data-reveal data-reveal-delay="140">
            <a class="link" href="/philosophy">Read the whole note
              <span class="arrow">${raw(icons.arrow(16))}</span></a>
          </div>
        </div>
        <div class="split__media">
          <div class="stack-lg">
            ${note.body.map(
              (paragraph, i) => html`
                <p class="body" data-reveal data-reveal-delay="${i * 70}">${paragraph}</p>
              `,
            )}
            <p class="serif-quote" style="font-size:var(--t-h4);color:var(--c-ink)"
              data-reveal data-reveal-delay="220">${note.closing}</p>
          </div>
        </div>
      </div>
    </section>
  `;
}

/* ---- G. Philosophy band ------------------------------------------------------ */
function philosophyBand() {
  const [first, second] = philosophy.statement.split('\n');
  return html`
    <section class="section on-dark philosophy-band">
      <div class="shell">
        <div class="philosophy-band__inner">
          <p class="eyebrow" data-reveal>${brand.meaning}</p>
          <h2 class="h2 philosophy-band__statement" data-reveal data-reveal-delay="80">
            ${first}<br />${second}
          </h2>
          <p class="lead" data-reveal data-reveal-delay="160">${philosophy.intro}</p>
          <div data-reveal data-reveal-delay="220">
            <a class="btn btn--light" href="/philosophy">Our Philosophy</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

/* ---- H. Journal --------------------------------------------------------------- */
function journalSection() {
  return html`
    <section class="section">
      <div class="shell">
        ${raw(
          sectionHead({
            eyebrow: 'Journal',
            title: copy.journalTitle,
            note: copy.journalNote,
            link: { href: '/journal', label: 'Read the journal' },
            split: true,
          }),
        )}
        ${raw(journalGrid())}
      </div>
    </section>
  `;
}

/* ---- Parallax ------------------------------------------------------------------ */
function mountParallax(root) {
  const layers = $$('[data-parallax]', root);
  if (layers.length === 0 || reducedMotion()) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    // Detached after a navigation: stop listening rather than leaking.
    if (!document.contains(layers[0])) {
      window.removeEventListener('scroll', onScroll);
      return;
    }
    const shift = Math.min(window.scrollY * 0.06, 28);
    layers.forEach((layer) => {
      layer.style.transform = `translate3d(0, ${-shift}px, 0)`;
    });
  };

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  update();
}

export default {
  title: 'Reveal Your Origin',
  description: brand.seoDescription,

  render() {
    return html`
      ${raw(hero())}
      ${raw(pillarsSection())}
      ${raw(productFocus())}
      ${raw(textureSection())}
      ${raw(ingredientSection())}
      ${raw(routineSection())}
      ${raw(founderNote())}
      ${raw(philosophyBand())}
      ${raw(journalSection())}
      ${raw(newsletterBlock())}
    `;
  },

  mount(root) {
    observeReveals(root);
    mountNewsletter(root);
    mountParallax(root);
    // The hero reveals immediately rather than waiting for a scroll.
    $$('.hero [data-reveal]', root).forEach((node) =>
      requestAnimationFrame(() => node.classList.add('is-revealed')),
    );
  },
};
