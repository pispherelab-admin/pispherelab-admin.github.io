/**
 * Shared open/close machinery for the drawers and the search panel:
 * scrim, scroll lock, focus trap, Escape, and transition-aware teardown.
 */

import { el, lockScroll, unlockScroll, trapFocus } from '../lib/dom.js';

export function createOverlay({ panel, onOpen, onClose, scrim = true } = {}) {
  let scrimNode = null;
  let release = null;
  let open = false;

  function show() {
    if (open) return;
    open = true;

    if (scrim) {
      scrimNode = el('div', { class: 'scrim' });
      scrimNode.addEventListener('click', hide);
      document.body.append(scrimNode);
      requestAnimationFrame(() => scrimNode.classList.add('is-open'));
    }

    panel.hidden = false;
    lockScroll();
    requestAnimationFrame(() => panel.classList.add('is-open'));
    release = trapFocus(panel, { onEscape: hide });
    panel.setAttribute('aria-hidden', 'false');
    onOpen?.();
  }

  function hide() {
    if (!open) return;
    open = false;

    release?.();
    release = null;
    unlockScroll();
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    scrimNode?.classList.remove('is-open');

    const scrimToRemove = scrimNode;
    scrimNode = null;
    setTimeout(() => {
      scrimToRemove?.remove();
      if (!open) panel.hidden = true;
    }, 340);

    onClose?.();
  }

  return {
    show,
    hide,
    toggle: () => (open ? hide() : show()),
    get isOpen() {
      return open;
    },
  };
}
