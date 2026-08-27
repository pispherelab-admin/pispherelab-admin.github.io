/**
 * Scroll reveal — opacity and a short translate, nothing more.
 *
 * Elements opt in with `data-reveal`; an optional `data-reveal-delay`
 * (in ms) staggers siblings. Reduced-motion users get the content
 * immediately with no transition.
 */

import { $$, reducedMotion } from '../lib/dom.js';

let observer = null;

function ensureObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  return observer;
}

/** Observe every `[data-reveal]` inside `root` (call after each render). */
export function observeReveals(root = document) {
  const targets = $$('[data-reveal]:not(.is-revealed)', root);

  // Never let an animation hide content: if the observer is unavailable or the
  // visitor prefers less motion, show everything straight away.
  if (reducedMotion() || typeof IntersectionObserver === 'undefined') {
    targets.forEach((node) => node.classList.add('is-revealed'));
    return;
  }

  const io = ensureObserver();
  targets.forEach((node) => {
    const delay = node.dataset.revealDelay;
    if (delay) node.style.setProperty('--reveal-delay', `${delay}ms`);
    // Anything already in view on load reveals on the next frame.
    io.observe(node);
  });
}
