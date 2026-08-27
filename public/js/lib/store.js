/**
 * Bag state — prototype only.
 *
 * Holds the lines a visitor has collected so the drawer feels real. There is
 * deliberately no price, tax, shipping or checkout logic: none of that is
 * confirmed, so none of it is modelled here.
 *
 * Persisted per browser so a reload does not lose the bag.
 */

const KEY = 'orev.bag.v1';
const MAX_QTY = 9;

const listeners = new Set();
let lines = load();

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((line) => line && typeof line.slug === 'string' && typeof line.id === 'string')
      .map((line) => ({
        id: line.id,
        slug: line.slug,
        variantId: String(line.variantId ?? ''),
        name: String(line.name ?? ''),
        subtitle: String(line.subtitle ?? ''),
        size: String(line.size ?? ''),
        qty: clampQty(Number(line.qty) || 1),
      }));
  } catch {
    return [];
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* private mode or storage disabled — the bag simply stays in memory */
  }
}

function clampQty(n) {
  return Math.min(MAX_QTY, Math.max(1, Math.round(n)));
}

function emit() {
  persist();
  for (const fn of listeners) fn(getLines());
}

export function subscribe(fn) {
  listeners.add(fn);
  fn(getLines());
  return () => listeners.delete(fn);
}

export const getLines = () => lines.map((line) => ({ ...line }));
export const count = () => lines.reduce((sum, line) => sum + line.qty, 0);
export const isEmpty = () => lines.length === 0;

/** A bag line is one product in one size. */
export const lineId = (slug, variantId) => `${slug}:${variantId}`;

export function add(product, variant, qty = 1) {
  const id = lineId(product.slug, variant.id);
  const existing = lines.find((line) => line.id === id);

  if (existing) {
    existing.qty = clampQty(existing.qty + qty);
  } else {
    lines = [
      ...lines,
      {
        id,
        slug: product.slug,
        variantId: variant.id,
        name: product.name,
        subtitle: product.subtitle,
        size: variant.size,
        qty: clampQty(qty),
      },
    ];
  }
  emit();
}

export function setQty(id, qty) {
  const line = lines.find((item) => item.id === id);
  if (!line) return;
  if (qty < 1) return remove(id);
  line.qty = clampQty(qty);
  emit();
}

export function remove(id) {
  lines = lines.filter((line) => line.id !== id);
  emit();
}

export function clear() {
  lines = [];
  emit();
}

export { MAX_QTY };
