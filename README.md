# OREV — Reveal Your Origin

Brand commerce site for **OREV**, a Korean skincare brand made for hot, humid days.
First product: **Water Veil Cream**, a lightweight barrier gel cream (50 ml).

Built the way the rest of this machine's projects are built: **vanilla ES modules,
token-driven CSS, zero dependencies**, served by a small Node static server.

---

## Run it

```bash
cd dev/orev
npm start            # http://localhost:4173   (PORT=4183 npm start to change)
```

No build step, no install step. Node 20+.

To put it on a public URL that stays up when this machine is off, see
[DEPLOY.md](DEPLOY.md) — static hosting, custom domain, and the Meta Pixel.

## Checks

```bash
npm run check                                  # renders every page in Node, no browser
npm run check:visual        http://localhost:4173 ./shots   # screenshots + layout/a11y audit
npm run check:interactions  http://localhost:4173 ./shots   # drawers, search, lightbox, routing
```

The last two drive headless Chrome over the DevTools Protocol using Node's built-in
`WebSocket` — still no dependencies. They need the server running, and Chrome at the
default Windows path (override with `CHROME_PATH`).

`npm run check` also enforces the brand-safety rules: it fails the build if any page
renders a price, a discount, a review count, or medical/whitening language.

---

## Structure

```
server.js                     zero-dep static server, SPA fallback
public/
  index.html                  app shell
  manifest.webmanifest        installable, app-like
  sw.js                       network-first offline shell
  styles/
    tokens.css                colour, type, space, motion — the design system
    base.css                  reset, typography, buttons, fields, reveal
    components.css            header, drawers, search, toast, lightbox, cards, footer
    pages.css                 hero, pillars, split, ingredients, PDP, article
  js/
    app.js                    bootstrap: chrome + routes
    config/brand.js           ALL copy, product data, journal, nav, colour tokens
    lib/dom.js                html`` template (auto-escaping), focus trap, scroll lock
    lib/router.js             History-API router, lazy page modules
    lib/store.js              bag state (localStorage)
    components/               logo, product-visual, header, footer, menu, bag,
                              search, lightbox, toast, reveal, blocks, icons
    pages/                    home, shop, product, philosophy, journal, article,
                              about, not-found
scripts/                      dev-only checks (not shipped to the browser)
```

### Where to change things

| Want to change | Edit |
| --- | --- |
| Any brand copy, product detail, journal article | `public/js/config/brand.js` |
| Colours, type scale, spacing, motion | `public/styles/tokens.css` |
| The logo | `public/js/components/logo.js` |
| The product imagery | `public/js/components/product-visual.js` |

`brand.js` and `tokens.css` hold the same colour values; change both together.

---

## Screens

| Route | Page |
| --- | --- |
| `/` | Home — announcement, hero, Calm/Balance/Glow, product focus, texture, ingredients, philosophy band, journal, newsletter |
| `/shop` | Shop — one product, given room |
| `/shop/water-veil-cream` | Product detail — gallery + lightbox, why you'll reach for it, texture, ingredients, how to use, the OREV standard, related reading |
| `/philosophy` | Our Philosophy |
| `/journal` | Journal index |
| `/journal/:slug` | Article |
| `/about` | About + contact |
| any other path | 404 |

Bag drawer, menu drawer and search open over any page.

---

## Deliberately not built

These are prototype-level or absent **because the underlying facts are not confirmed**.
Do not fill them in with plausible-looking values.

- **Prices, discounts, taxes, shipping.** The bag says "Pricing announced at launch"
  and checkout is disabled. No commerce backend exists.
- **Login, payment, orders.** Not implemented.
- **Stock, delivery dates, country availability.** Nothing claims where OREV can be
  bought. There is no "Available in Indonesia" badge.
- **Reviews and ratings.** None invented.
- **Certifications.** No vegan / cruelty-free / fragrance-free / dermatologically
  tested claims, and no clinical numbers or ingredient percentages.
- **Newsletter delivery.** The form validates the address, confirms with a toast, and
  sends nothing anywhere.

## Placeholders to replace

| Placeholder | Where |
| --- | --- |
| Product photography — currently a CSS/SVG mock-up (matte ivory tube, translucent mineral blue cap, ink navy wordmark) | `components/product-visual.js` |
| Instagram link (`#`) | `config/brand.js` → `nav.footer` |
| `hello@orev.example`, `press@orev.example` | `config/brand.js` → `about.contact` |
| Journal article dates (March–May 2026) | `config/brand.js` → `journal` |
| Newsletter endpoint | `components/blocks.js` → `mountNewsletter` |

When photography arrives, swap the body of `productVisual()` for an `<img>` with
`loading="lazy"` and `decoding="async"`; every surface picks it up at once, since the
gallery, cards, bag thumbnails and lightbox all call that one function.

---

## Notes on the build

- **Mobile first.** Every component is written for small screens, then widened.
  Body text never drops below 15px; nothing on the page renders under 12px.
- **Accessibility.** Skip link, visible focus rings, focus traps and Escape on every
  overlay, `aria-current` on the active nav item, labelled icon buttons, described
  product imagery, `aria-live` confirmations. The audit script fails on unlabelled
  images, unnamed buttons and horizontal overflow.
- **Motion.** Opacity and a short translate on scroll, plus a small hero parallax.
  `prefers-reduced-motion` disables all of it, and content is never left hidden if the
  observer is unavailable.
- **Performance.** No framework, no fonts beyond two Google families, page modules
  loaded on demand, imagery drawn as inline SVG so there are no image requests at all.
