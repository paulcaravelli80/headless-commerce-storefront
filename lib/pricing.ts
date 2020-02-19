import type { Money, Product, Variant } from "./bigcommerce/types";

/** A sale price only applies when it is lower than the regular price. */
export function displayPrice(v: Variant): { current: Money; was: Money | null } {
  const onSale = v.salePrice !== null && v.salePrice.value < v.price.value;
  return onSale ? { current: v.salePrice!, was: v.price } : { current: v.price, was: null };
}

/** Before a variant is chosen, show the range across in-stock variants. */
export function priceRange(product: Product): { min: Money; max: Money } | null {
  const prices = product.variants.filter((v) => v.isInStock).map((v) => displayPrice(v).current);
  if (prices.length === 0) return null;
  const sorted = [...prices].sort((a, b) => a.value - b.value);
  return { min: sorted[0], max: sorted[sorted.length - 1] };
}

export const formatMoney = (m: Money, locale = "en-US") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: m.currencyCode }).format(m.value);
