/**
 * Line icons — 1px stroke, currentColor, no fills.
 * Kept deliberately plain so UI never competes with the product.
 */

const svg = (paths, size = 20) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"
        stroke="currentColor" stroke-width="1.25" stroke-linecap="round"
        stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const icons = {
  menu: (s) => svg('<path d="M3 7h18M3 12h18M3 17h18"/>', s),
  close: (s) => svg('<path d="M5 5l14 14M19 5L5 19"/>', s),
  search: (s) => svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', s),
  bag: (s) =>
    svg(
      '<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
      s,
    ),
  arrow: (s) => svg('<path d="M4 12h15M13 6l6 6-6 6"/>', s),
  arrowDown: (s) => svg('<path d="M12 4v15M6 13l6 6 6-6"/>', s),
  plus: (s) => svg('<path d="M12 5v14M5 12h14"/>', s),
  minus: (s) => svg('<path d="M5 12h14"/>', s),
  drop: (s) => svg('<path d="M12 3.5s6 6.4 6 10.1A6 6 0 0 1 6 13.6C6 9.9 12 3.5 12 3.5z"/>', s),
  leaf: (s) =>
    svg('<path d="M20 4c0 8.5-4.5 13-11 13H5C5 8.5 10 4 20 4z"/><path d="M14 9L5 20"/>', s),
  wave: (s) => svg('<path d="M3 9c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0M3 15c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0"/>', s),
  shield: (s) => svg('<path d="M12 3.5l7 2.6v5.4c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.1z"/>', s),
  zoom: (s) =>
    svg(
      '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8.5 11h5M11 8.5v5"/>',
      s,
    ),
};

/** Icon by role for the ingredient system. */
export const roleIcon = {
  Comfort: icons.wave,
  Support: icons.shield,
  Hydration: icons.drop,
  Calm: icons.leaf,
};
