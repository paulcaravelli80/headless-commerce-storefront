import type { Product, Variant } from "./bigcommerce/types";

/** option entityId -> chosen value entityId */
export type Selection = Record<number, number>;

/** The variant matching every option, or null until the selection is complete. */
export function resolveVariant(product: Product, selection: Selection): Variant | null {
  if (product.options.some((o) => selection[o.entityId] === undefined)) return null;
  return (
    product.variants.find((v) =>
      product.options.every((o) => v.optionValues[o.entityId] === selection[o.entityId]),
    ) ?? null
  );
}

/** Can this value still lead to an in-stock variant, given the other choices? */
export function isValueAvailable(product: Product, selection: Selection, optionId: number, valueId: number): boolean {
  const wanted = { ...selection, [optionId]: valueId };
  return product.variants.some(
    (v) => v.isInStock && Object.entries(wanted).every(([o, val]) => v.optionValues[Number(o)] === val),
  );
}

/** A product with a single in-stock variant needs no choice from the shopper. */
export function initialSelection(product: Product): Selection {
  const inStock = product.variants.filter((v) => v.isInStock);
  return inStock.length === 1 ? { ...inStock[0].optionValues } : {};
}
