/**
 * Meta (Facebook) Pixel.
 *
 * Off by default. Nothing loads, and no request leaves the page, until a real
 * pixel ID is set in config/brand.js -> analytics.metaPixelId.
 *
 * The site is a single-page app, so the pixel's own automatic PageView only
 * fires once. `trackPageView()` is called again on every in-app navigation.
 */

import { analytics } from '../config/brand.js';

let ready = false;

/** Load the pixel and record the first page view. Returns true if enabled. */
export function initAnalytics() {
  const id = (analytics.metaPixelId ?? '').trim();
  if (!id) return false;

  /* Meta's standard loader snippet. */
  (function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', id);
  window.fbq('track', 'PageView');
  ready = true;
  return true;
}

export function trackPageView() {
  if (ready) window.fbq('track', 'PageView');
}

/**
 * Standard Meta event. Parameters stay free of price and currency, since no
 * pricing is confirmed — only what the visitor actually looked at or did.
 */
export function track(event, params) {
  if (ready) window.fbq('track', event, params);
}

/**
 * Custom event, for funnel steps Meta has no standard name for — which size
 * was chosen, whether the ingredient list was opened, which question was read.
 * These are the signals that separate real intent from curiosity in an ad test.
 */
export function trackCustom(event, params) {
  if (ready) window.fbq('trackCustom', event, params);
}

export const isTracking = () => ready;
