/** Tiny DOM + template helpers shared by every view. */

/** Escape a value for safe interpolation into markup. */
export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Markup that is already safe to insert.
 *
 * Extends String so it behaves like one everywhere (innerHTML assignment,
 * Array.join, concatenation) while still being recognisable to `html`, which
 * inserts it verbatim instead of escaping it.
 */
class Markup extends String {}

/**
 * Tagged template that escapes interpolations by default.
 * Arrays are joined; nested html`` results and raw() values pass through.
 */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i += 1) {
    out += render(values[i]) + strings[i + 1];
  }
  return new Markup(out);
}

/** Mark a trusted string (an SVG, an attribute fragment) as insertable. */
export function raw(value) {
  return new Markup(value ?? '');
}

function render(value) {
  if (value === null || value === undefined || value === false) return '';
  if (value instanceof Markup) return value.toString();
  if (Array.isArray(value)) return value.map(render).join('');
  return esc(value);
}

export const $ = (selector, scope = document) => scope.querySelector(selector);
export const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

/** Create an element with attributes and children in one call. */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter(Boolean));
  return node;
}

/** Prefers-reduced-motion, read live. */
export const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------
   Focus management for drawers / overlays
   ------------------------------------------------------------------------- */

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function focusableWithin(root) {
  return $$(FOCUSABLE, root).filter(
    (node) => node.offsetParent !== null || node === document.activeElement,
  );
}

/**
 * Trap Tab focus inside a container until the returned function is called.
 * Restores focus to the previously active element on release.
 */
export function trapFocus(container, { onEscape } = {}) {
  const previous = document.activeElement;

  const onKeydown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onEscape?.();
      return;
    }
    if (event.key !== 'Tab') return;

    const items = focusableWithin(container);
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !container.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  document.addEventListener('keydown', onKeydown, true);

  const initial = focusableWithin(container)[0] ?? container;
  requestAnimationFrame(() => initial.focus?.());

  return () => {
    document.removeEventListener('keydown', onKeydown, true);
    if (previous instanceof HTMLElement && document.contains(previous)) {
      previous.focus();
    }
  };
}

/** Lock body scroll without a layout jump from the disappearing scrollbar. */
let lockCount = 0;
export function lockScroll() {
  lockCount += 1;
  if (lockCount > 1) return;
  const gap = window.innerWidth - document.documentElement.clientWidth;
  document.body.style.paddingRight = gap > 0 ? `${gap}px` : '';
  document.body.classList.add('is-locked');
}
export function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount > 0) return;
  document.body.style.paddingRight = '';
  document.body.classList.remove('is-locked');
}
