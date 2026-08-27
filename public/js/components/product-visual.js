/**
 * OREV product visual — CSS/SVG mock-up.
 *
 * There is no product photography yet, so every product image on the site is
 * drawn here: a matte ivory tube, a translucent soft mineral blue cap and an
 * ink navy OREV wordmark. When real photography arrives, replace the body of
 * `productVisual()` with an <img> and every surface updates at once.
 *
 * Variants: front | closeup | texture | shelf
 */

import { esc } from '../lib/dom.js';
import { brand } from '../config/brand.js';

let seq = 0;
const nextId = () => `pv${(seq += 1)}`;

/* -------------------------------------------------------------------------
   Shared paint
   ------------------------------------------------------------------------- */

function defs(id) {
  return `
  <defs>
    <!-- Matte ivory cylinder: broad, soft falloff, no specular hot spot -->
    <linearGradient id="${id}-body" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#E4DCCD"/>
      <stop offset="9%"   stop-color="#F3EEE4"/>
      <stop offset="30%"  stop-color="#FFFDF9"/>
      <stop offset="55%"  stop-color="#FAF6EE"/>
      <stop offset="80%"  stop-color="#EDE6D9"/>
      <stop offset="100%" stop-color="#DED5C4"/>
    </linearGradient>

    <!-- Translucent mineral blue cap -->
    <linearGradient id="${id}-cap" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#8FB3C2" stop-opacity="0.95"/>
      <stop offset="14%"  stop-color="#C6DEE7" stop-opacity="0.92"/>
      <stop offset="38%"  stop-color="#E7F2F5" stop-opacity="0.86"/>
      <stop offset="66%"  stop-color="#A9C7D3" stop-opacity="0.90"/>
      <stop offset="100%" stop-color="#7EA5B5" stop-opacity="0.96"/>
    </linearGradient>

    <linearGradient id="${id}-capdepth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#FFFFFF" stop-opacity="0.34"/>
      <stop offset="46%"  stop-color="#FFFFFF" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#4E7A8C" stop-opacity="0.24"/>
    </linearGradient>

    <linearGradient id="${id}-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="50%"  stop-color="#FFFFFF" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>

    <radialGradient id="${id}-pool" cx="50%" cy="50%" r="50%">
      <stop offset="0%"   stop-color="#183642" stop-opacity="0.20"/>
      <stop offset="55%"  stop-color="#183642" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="#183642" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="${id}-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%"   stop-color="#E3EFF2" stop-opacity="0.95"/>
      <stop offset="70%"  stop-color="#E3EFF2" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#E3EFF2" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="${id}-daylight" x1="0.1" y1="0" x2="0.75" y2="1">
      <stop offset="0%"   stop-color="#FFFFFF" stop-opacity="0.62"/>
      <stop offset="34%"  stop-color="#FFFFFF" stop-opacity="0.34"/>
      <stop offset="72%"  stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="100%" stop-color="#183642" stop-opacity="0.04"/>
    </linearGradient>

    <!-- The gel: sky blue, and brighter than the mineral cap on purpose. -->
    <radialGradient id="${id}-gel" cx="38%" cy="30%" r="74%">
      <stop offset="0%"   stop-color="#FFFFFF" stop-opacity="0.94"/>
      <stop offset="32%"  stop-color="#D6ECF8" stop-opacity="0.88"/>
      <stop offset="64%"  stop-color="#A5D2EC" stop-opacity="0.80"/>
      <stop offset="100%" stop-color="#7FB6DC" stop-opacity="0.64"/>
    </radialGradient>
  </defs>`;
}

/* -------------------------------------------------------------------------
   The tube
   ------------------------------------------------------------------------- */

/** Tube drawn on a 800x1000 stage: cap 186-352, body 352-892. */
function tube(id, { label = true } = {}) {
  return `
  <g class="pv-tube">
    <!-- cap -->
    <rect x="300" y="186" width="200" height="168" rx="7" fill="url(#${id}-cap)"/>
    <rect x="300" y="186" width="200" height="168" rx="7" fill="url(#${id}-capdepth)"/>
    <rect x="300.5" y="186.5" width="199" height="167" rx="6.5"
          fill="none" stroke="#5E8697" stroke-opacity="0.28"/>
    <rect x="313" y="199" width="174" height="142" rx="4"
          fill="none" stroke="#FFFFFF" stroke-opacity="0.30"/>
    <rect x="332" y="196" width="26" height="150" rx="13" fill="url(#${id}-sheen)" opacity="0.55"/>

    <!-- neck seam -->
    <rect x="300" y="348" width="200" height="6" fill="#183642" opacity="0.10"/>

    <!-- body -->
    <rect x="288" y="352" width="224" height="540" rx="14" fill="url(#${id}-body)"/>
    <rect x="324" y="366" width="30" height="512" rx="15" fill="url(#${id}-sheen)" opacity="0.42"/>
    <rect x="288.5" y="352.5" width="223" height="539" rx="13.5"
          fill="none" stroke="#183642" stroke-opacity="0.09"/>

    ${label ? bodyLabel() : ''}
  </g>`;
}

function bodyLabel() {
  return `
    <g class="pv-label" fill="#183642">
      <text x="393" y="574" text-anchor="middle"
            font-family="Inter, system-ui, sans-serif" font-size="48"
            font-weight="500" letter-spacing="14">${esc(brand.name)}</text>
      <text x="398" y="612" text-anchor="middle" opacity="0.52"
            font-family="Inter, system-ui, sans-serif" font-size="13"
            font-weight="400" letter-spacing="4.4">WATER VEIL CREAM</text>
      <line x1="352" y1="644" x2="448" y2="644" stroke="#183642" stroke-opacity="0.16"/>
      <text x="399" y="678" text-anchor="middle" opacity="0.40"
            font-family="Inter, system-ui, sans-serif" font-size="11"
            letter-spacing="3">BARRIER GEL CREAM</text>
      <text x="400" y="848" text-anchor="middle" opacity="0.42"
            font-family="Inter, system-ui, sans-serif" font-size="12"
            letter-spacing="2.2">50 ml  /  1.69 fl. oz.</text>
    </g>`;
}

/* -------------------------------------------------------------------------
   Scenes
   ------------------------------------------------------------------------- */

function sceneFront(id) {
  return `
    <ellipse cx="400" cy="470" rx="330" ry="330" fill="url(#${id}-halo)"/>
    <ellipse cx="400" cy="902" rx="252" ry="34" fill="url(#${id}-pool)"/>
    <ellipse cx="400" cy="898" rx="150" ry="16" fill="#A9C7D3" opacity="0.26"/>
    ${tube(id)}`;
}

function sceneCloseup(id) {
  // Same object, cropped from the cap seam down across the wordmark.
  return `
    <ellipse cx="400" cy="440" rx="320" ry="300" fill="url(#${id}-halo)"/>
    ${tube(id)}`;
}

function sceneShelf(id) {
  return `
    <!-- wall -->
    <rect x="0" y="0" width="800" height="1000" fill="#F5F1EA"/>
    <!-- daylight falling across the wall, soft-edged rather than a hard shape -->
    <rect x="0" y="0" width="800" height="1000" fill="url(#${id}-daylight)"/>
    <ellipse cx="600" cy="200" rx="320" ry="280" fill="url(#${id}-halo)" opacity="0.7"/>

    <!-- shelf -->
    <rect x="0" y="754" width="800" height="7" fill="#183642" opacity="0.14"/>
    <rect x="0" y="761" width="800" height="26" fill="#183642" opacity="0.045"/>
    <rect x="0" y="787" width="800" height="213" fill="#183642" opacity="0.02"/>

    <!-- cast shadows -->
    <ellipse cx="392" cy="756" rx="118" ry="12" fill="#183642" opacity="0.12"/>
    <path d="M330 750 L560 750 L640 758 L330 758 Z" fill="#183642" opacity="0.05"/>

    <!-- an unbranded companion vessel, kept nearly silent -->
    <rect x="560" y="596" width="112" height="158" rx="10" fill="#EDE7DC" opacity="0.85"/>
    <rect x="576" y="566" width="80" height="34" rx="6" fill="#A9C7D3" opacity="0.45"/>
    <rect x="574" y="606" width="14" height="136" rx="7" fill="#FFFFFF" opacity="0.5"/>

    <!-- the product -->
    <g transform="translate(94 271) scale(0.542)">${tube(id)}</g>`;
}

function sceneTexture(id) {
  // A swatch of gel-cream pressed onto a surface: thick in the middle,
  // thinning to nothing at the edges. Glass and water, not droplet CGI.
  const swatch = `M 132 486
      C 136 384 226 300 352 282
      C 470 265 596 296 662 372
      C 726 446 720 556 646 626
      C 566 702 424 738 304 712
      C 194 688 128 592 132 486 Z`;

  return `
    <rect x="0" y="0" width="800" height="1000" fill="#E3EFF2"/>
    <ellipse cx="400" cy="500" rx="380" ry="360" fill="#FFFFFF" opacity="0.42"/>

    <!-- the thin outer film, where it has almost disappeared -->
    <ellipse cx="400" cy="502" rx="336" ry="272" fill="#FFFFFF" opacity="0.34"/>
    <ellipse cx="404" cy="508" rx="300" ry="240" fill="#A5D2EC" opacity="0.18"/>

    <!-- the swatch itself -->
    <path d="${swatch}" fill="url(#${id}-gel)"/>
    <path d="${swatch}" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.5"/>

    <!-- a second lobe where it has been pushed outward -->
    <path d="M 486 638
             C 574 606 664 636 692 700
             C 718 760 664 816 578 820
             C 496 824 442 782 444 724
             C 446 682 462 648 486 638 Z"
          fill="url(#${id}-gel)" opacity="0.72"/>

    <!-- refracted light inside the gel -->
    <path d="M 244 452 C 300 380 396 344 486 358" stroke="#FFFFFF" stroke-opacity="0.66"
          stroke-width="16" stroke-linecap="round" fill="none"/>
    <path d="M 226 556 C 250 508 292 476 340 464" stroke="#FFFFFF" stroke-opacity="0.32"
          stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M 592 566 C 634 524 646 470 632 424" stroke="#FFFFFF" stroke-opacity="0.28"
          stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M 330 676 C 400 700 472 694 528 664" stroke="#FFFFFF" stroke-opacity="0.24"
          stroke-width="6" stroke-linecap="round" fill="none"/>

    <!-- the drag marks where it was spread thin -->
    <ellipse cx="230" cy="812" rx="150" ry="30" fill="#A5D2EC" opacity="0.26"
             transform="rotate(-7 230 812)"/>
    <ellipse cx="592" cy="252" rx="132" ry="26" fill="#A5D2EC" opacity="0.20"
             transform="rotate(-11 592 252)"/>
    <circle cx="676" cy="334" r="20" fill="#FFFFFF" opacity="0.40"/>
    <circle cx="716" cy="382" r="10" fill="#FFFFFF" opacity="0.32"/>
    <circle cx="150" cy="700" r="14" fill="#FFFFFF" opacity="0.30"/>`;
}

const SCENES = {
  front: { viewBox: '0 0 800 1000', draw: sceneFront, bg: 'var(--c-bg)' },
  closeup: { viewBox: '256 292 288 360', draw: sceneCloseup, bg: 'var(--c-bg)' },
  texture: { viewBox: '0 0 800 1000', draw: sceneTexture, bg: 'var(--c-wash)' },
  shelf: { viewBox: '0 0 800 1000', draw: sceneShelf, bg: 'var(--c-bg)' },
};

/* -------------------------------------------------------------------------
   Public API
   ------------------------------------------------------------------------- */

/**
 * @param {object}  [options]
 * @param {string}  [options.variant] front | closeup | texture | shelf
 * @param {string}  [options.alt]     accessible description
 * @param {string}  [options.ratio]   CSS aspect-ratio, e.g. '1 / 1'
 * @param {string}  [options.class]   extra class names
 * @param {string}  [options.bg]      override the ground, e.g. 'transparent'
 * @param {string}  [options.fit]     'slice' crops to fill; 'meet' fits the whole
 *                                    scene inside the frame (use for wide crops)
 * @param {boolean} [options.decorative] render as aria-hidden decoration
 */
export function productVisual({
  variant = 'front',
  alt = '',
  ratio = '4 / 5',
  class: cls = '',
  bg,
  fit = 'slice',
  decorative = false,
} = {}) {
  const scene = SCENES[variant] ?? SCENES.front;
  const id = nextId();
  const a11y = decorative
    ? 'aria-hidden="true" focusable="false"'
    : `role="img" aria-label="${esc(alt)}"`;

  return `<span class="visual ${esc(cls)}"
    style="--visual-ratio:${esc(ratio)};--visual-bg:${esc(bg ?? scene.bg)}">
    <svg viewBox="${scene.viewBox}"
      preserveAspectRatio="xMidYMid ${fit === 'meet' ? 'meet' : 'slice'}" ${a11y}>
      ${defs(id)}
      ${scene.draw(id)}
    </svg></span>`;
}

/** The same visual wrapped in a zoom button for the lightbox. */
export function productVisualButton(options = {}) {
  const { alt = '', index = 0 } = options;
  return `<button type="button" class="visual--button" data-lightbox="${index}"
    aria-label="Enlarge image: ${esc(alt)}">
    ${productVisual({ ...options, decorative: true })}
  </button>`;
}
