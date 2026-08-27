/**
 * OREV — application bootstrap.
 *
 * Mounts the persistent chrome (header, drawers, search, footer), registers
 * routes, and hands control to the router. Page modules are loaded on demand
 * so the first paint only carries the home page.
 */

import { $ } from './lib/dom.js';
import { route, setNotFound, start, onNavigate } from './lib/router.js';
import { initAnalytics, trackPageView } from './lib/analytics.js';
import { mountHeader } from './components/header.js';
import { mountFooter } from './components/footer.js';
import { mountMenu, closeMenu } from './components/menu.js';
import { mountSearch, closeSearch } from './components/search.js';
import { mountBag, closeBag } from './components/bag.js';

/* ---- Persistent chrome ---------------------------------------------------- */
mountMenu();
mountSearch();
mountBag();

const header = mountHeader($('#site-header'));
mountFooter($('#site-footer'));

/* ---- Routes ---------------------------------------------------------------- */
route('/', () => import('./pages/home.js'));
route('/shop', () => import('./pages/shop.js'));
route('/shop/:slug', () => import('./pages/product.js'));
route('/philosophy', () => import('./pages/philosophy.js'));
route('/journal', () => import('./pages/journal.js'));
route('/journal/:slug', () => import('./pages/article.js'));
route('/about', () => import('./pages/about.js'));
setNotFound(() => import('./pages/not-found.js'));

/* ---- Ad measurement (no-op until a pixel ID is configured) ---------------- */
initAnalytics();

let firstRender = true;
onNavigate(({ path }) => {
  header.setActive(path);
  document.documentElement.dataset.route = path;

  // The pixel counts the initial load itself; count only what follows.
  if (firstRender) firstRender = false;
  else trackPageView();
});

start($('#view'), {
  onBeforeNavigate: () => {
    closeMenu();
    closeSearch();
    closeBag();
  },
}).then(() => {
  document.body.classList.add('is-ready');
});

/* ---- Offline shell ---------------------------------------------------------- */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* offline support is a nicety; never block the app on it */
    });
  });
}
