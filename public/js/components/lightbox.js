/** Image lightbox: click to enlarge, arrows or swipe to move, Esc to close. */

import { el, lockScroll, unlockScroll, trapFocus } from '../lib/dom.js';
import { productVisual } from './product-visual.js';
import { icons } from './icons.js';

let openInstance = null;

export function openLightbox(images, startIndex = 0) {
  if (openInstance) openInstance.close();

  let index = Math.max(0, Math.min(startIndex, images.length - 1));

  const frame = el('div', { class: 'lightbox__frame' });
  const caption = el('p', { class: 'lightbox__caption' });
  const close = el('button', {
    class: 'icon-btn lightbox__close',
    type: 'button',
    'aria-label': 'Close image viewer',
    html: icons.close(22),
  });

  const root = el(
    'div',
    { class: 'lightbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Product images' },
    frame,
    caption,
    close,
  );

  function paint() {
    const image = images[index];
    frame.innerHTML = productVisual({
      variant: image.variant,
      alt: image.alt,
      ratio: '1 / 1',
    });
    caption.textContent =
      images.length > 1 ? `${image.alt} (${index + 1} of ${images.length})` : image.alt;
  }

  function move(step) {
    if (images.length < 2) return;
    index = (index + step + images.length) % images.length;
    paint();
  }

  const onKey = (event) => {
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  };

  let startX = null;
  root.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 48) move(dx < 0 ? 1 : -1);
    startX = null;
  });

  root.addEventListener('click', (event) => {
    if (event.target === root) instance.close();
  });
  close.addEventListener('click', () => instance.close());
  document.addEventListener('keydown', onKey);

  paint();
  document.body.append(root);
  lockScroll();
  requestAnimationFrame(() => root.classList.add('is-open'));
  const release = trapFocus(root, { onEscape: () => instance.close() });

  const instance = {
    close() {
      if (openInstance !== instance) return;
      openInstance = null;
      document.removeEventListener('keydown', onKey);
      release();
      unlockScroll();
      root.classList.remove('is-open');
      setTimeout(() => root.remove(), 320);
    },
  };
  openInstance = instance;
  return instance;
}

/** Wire every `[data-lightbox]` button inside `root` to the gallery. */
export function bindLightbox(root, images) {
  root.querySelectorAll('[data-lightbox]').forEach((button) => {
    button.addEventListener('click', () => {
      openLightbox(images, Number(button.dataset.lightbox) || 0);
    });
  });
}
