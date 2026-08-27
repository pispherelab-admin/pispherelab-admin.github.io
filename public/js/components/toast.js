/** Small, quiet confirmations. Announced politely to assistive tech. */

import { el } from '../lib/dom.js';

let region = null;

function ensureRegion() {
  if (region) return region;
  region = el('div', {
    class: 'toast-region',
    role: 'status',
    'aria-live': 'polite',
    'aria-atomic': 'false',
  });
  document.body.append(region);
  return region;
}

export function toast(message, { duration = 3200 } = {}) {
  const node = el('div', { class: 'toast' }, message);
  ensureRegion().append(node);

  const dismiss = () => {
    node.classList.add('is-leaving');
    node.addEventListener('animationend', () => node.remove(), { once: true });
    setTimeout(() => node.remove(), 600);
  };
  setTimeout(dismiss, duration);
  return dismiss;
}
