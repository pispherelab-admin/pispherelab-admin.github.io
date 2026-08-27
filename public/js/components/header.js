/** Announcement bar + sticky site header. */

import { $, $$, html, raw } from '../lib/dom.js';
import { brand, nav } from '../config/brand.js';
import { logo } from './logo.js';
import { icons } from './icons.js';
import { openMenu } from './menu.js';
import { openSearch } from './search.js';
import { openBag } from './bag.js';
import * as store from '../lib/store.js';

function markup() {
  return html`
    <div class="announce">${brand.announcement}</div>
    <header class="header" data-header>
      <div class="shell header__inner">
        <div class="header__left">
          <button type="button" class="icon-btn header__menu-btn" data-open-menu
            aria-label="Open menu" aria-controls="menu-drawer" aria-expanded="false">
            ${raw(icons.menu(20))}
          </button>
          <nav class="nav-desktop" aria-label="Primary">
            ${nav.primary.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
        </div>

        <div class="header__center">${raw(logo({ size: '1.0625rem' }))}</div>

        <div class="header__right">
          <button type="button" class="icon-btn" data-open-search
            aria-label="Search" aria-controls="search-panel" aria-expanded="false">
            ${raw(icons.search(20))}
          </button>
          <button type="button" class="icon-btn" data-open-bag
            aria-label="Open bag" aria-controls="bag-drawer" aria-expanded="false">
            ${raw(icons.bag(20))}
            <span class="icon-btn__count" data-bag-badge hidden>0</span>
          </button>
        </div>
      </div>
    </header>
  `;
}

export function mountHeader(root) {
  root.innerHTML = markup();

  const header = $('[data-header]', root);
  $('[data-open-menu]', root).addEventListener('click', openMenu);
  $('[data-open-search]', root).addEventListener('click', openSearch);
  $('[data-open-bag]', root).addEventListener('click', openBag);

  // Sticky treatment: thin, translucent ivory once the page moves.
  const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const badge = $('[data-bag-badge]', root);
  store.subscribe(() => {
    const total = store.count();
    badge.textContent = String(total);
    badge.hidden = total === 0;
    $('[data-open-bag]', root).setAttribute(
      'aria-label',
      total === 0 ? 'Open bag' : `Open bag, ${total} item${total === 1 ? '' : 's'}`,
    );
  });

  return {
    /** Mark the active primary link on every navigation. */
    setActive(path) {
      $$('.nav-desktop a', root).forEach((link) => {
        const href = link.getAttribute('href');
        const active = path === href || (href !== '/' && path.startsWith(href));
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    },
  };
}
