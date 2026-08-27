/**
 * History-API router.
 *
 * Routes are plain patterns with `:param` segments. Each route module exports
 * `{ title, description, render(params), mount?(root, params) }`.
 * Navigation is instant and the scroll position is restored on back/forward,
 * which is most of what makes the site feel like an app.
 */

const routes = [];
const listeners = new Set();
let current = null;
let outlet = null;
let notFound = null;

const scrollPositions = new Map();

function compile(pattern) {
  const keys = [];
  const source = pattern
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      if (segment.startsWith(':')) {
        keys.push(segment.slice(1));
        return '([^/]+)';
      }
      return segment.replace(/[.*+?^${}()|[\]]/g, (m) => '\\' + m);
    })
    .join('/');
  return { regex: new RegExp('^/' + source + '/?$', 'i'), keys };
}

export function route(pattern, loader) {
  routes.push({ pattern, loader, ...compile(pattern) });
}

export function setNotFound(loader) {
  notFound = loader;
}

export function match(pathname) {
  for (const entry of routes) {
    const result = entry.regex.exec(pathname);
    if (!result) continue;
    const params = Object.fromEntries(
      entry.keys.map((key, i) => [key, decodeURIComponent(result[i + 1])]),
    );
    return { entry, params };
  }
  return null;
}

export function onNavigate(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const currentPath = () => location.pathname;

/** Programmatic navigation. */
export function go(href, { replace = false } = {}) {
  const url = new URL(href, location.origin);
  if (url.origin !== location.origin) {
    location.href = href;
    return;
  }
  const samePage = url.pathname === location.pathname;
  if (!samePage) scrollPositions.set(location.pathname + location.search, window.scrollY);

  history[replace ? 'replaceState' : 'pushState']({}, '', url);
  render({ hash: url.hash, restore: false, samePage });
}

let renderToken = 0;

async function render({ hash = location.hash, restore = false, samePage = false } = {}) {
  const token = (renderToken += 1);
  const path = location.pathname;
  const found = match(path);
  const loader = found ? found.entry.loader : notFound;
  const params = found ? found.params : {};

  let view;
  try {
    view = await loader();
  } catch (error) {
    console.error('Route failed to load', path, error);
    view = await notFound();
  }
  if (token !== renderToken) return; // a newer navigation won

  const page = view.default ?? view;
  current = { path, page, params };

  outlet.innerHTML = page.render(params);
  document.title = page.title ? `${page.title} — OREV` : 'OREV';
  setMeta('description', page.description ?? '');

  page.mount?.(outlet, params);
  for (const fn of listeners) fn({ path, params, page });

  // Scroll behaviour: anchor > restored position > top.
  const target = hash ? document.getElementById(hash.slice(1)) : null;
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (restore && scrollPositions.has(path + location.search)) {
    window.scrollTo({ top: scrollPositions.get(path + location.search), behavior: 'auto' });
  } else if (!samePage) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function setMeta(name, content) {
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.append(tag);
  }
  tag.setAttribute('content', content);
}

/** Intercept in-app links so navigation never reloads the document. */
function onClick(event) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest('a[href]');
  if (!link) return;
  if (link.target === '_blank' || link.hasAttribute('download')) return;
  if (link.dataset.external !== undefined) return;

  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

  const url = new URL(href, location.origin);
  if (url.origin !== location.origin) return;

  event.preventDefault();
  go(url.pathname + url.search + url.hash);
}

export function start(outletEl, { onBeforeNavigate } = {}) {
  outlet = outletEl;

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (link && !event.defaultPrevented) onBeforeNavigate?.();
    onClick(event);
  });

  window.addEventListener('popstate', () => {
    onBeforeNavigate?.();
    render({ restore: true });
  });

  return render({ restore: false });
}

export const getCurrent = () => current;
