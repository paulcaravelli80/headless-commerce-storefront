import type { CategoryPage, Product, ProductSummary } from "./types";

type Edges<T> = { edges: { node: T }[] };

/** Unwraps a GraphQL connection. Tolerates a missing connection, because an
 *  option type without values (a text field, say) simply has none. */
export const nodes = <T,>(connection: Edges<T> | undefined | null): T[] =>
  (connection?.edges ?? []).map((edge) => edge.node);

/* eslint-disable @typescript-eslint/no-explicit-any */
export function toProduct(raw: any): Product {
  return {
    entityId: raw.entityId,
    name: raw.name,
    options: nodes<any>(raw.productOptions)
      // Only multiple-choice options take part in variant selection.
      .filter((o) => o.values)
      .map((o) => ({ entityId: o.entityId, displayName: o.displayName, values: nodes(o.values) })),
    variants: nodes<any>(raw.variants).map((v) => ({
      entityId: v.entityId,
      sku: v.sku,
      isInStock: v.inventory?.isInStock ?? false,
      price: v.prices.price,
      salePrice: v.prices.salePrice ?? null,
      optionValues: Object.fromEntries(
        nodes<any>(v.options).map((o) => [o.entityId, nodes<any>(o.values)[0]?.entityId]),
      ),
    })),
  };
}

export function toCategoryPage(raw: any): CategoryPage {
  const products: ProductSummary[] = nodes<any>(raw.products).map((p) => ({
    entityId: p.entityId,
    name: p.name,
    price: p.prices?.price ?? null, // price can be hidden for guests
    imageUrl: p.defaultImage?.url ?? null,
  }));
  const { hasNextPage, endCursor } = raw.products.pageInfo;
  return { name: raw.name, products, nextCursor: hasNextPage ? endCursor : null };
}
