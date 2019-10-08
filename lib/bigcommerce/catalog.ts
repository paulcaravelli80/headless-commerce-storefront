import { storefrontQuery, type StorefrontConfig } from "./graphql";
import { toCategoryPage, toProduct } from "./mappers";
import { CATEGORY_QUERY, PRODUCT_QUERY } from "./queries";
import type { CategoryPage, Product } from "./types";

export async function fetchProduct(
  cfg: StorefrontConfig,
  entityId: number,
  fetchImpl: typeof fetch = fetch,
): Promise<Product | null> {
  const data = await storefrontQuery<any>(cfg, "ProductPage", PRODUCT_QUERY, { entityId }, fetchImpl);
  return data?.site?.product ? toProduct(data.site.product) : null;
}

export async function fetchCategoryPage(
  cfg: StorefrontConfig,
  entityId: number,
  opts: { first?: number; after?: string | null } = {},
  fetchImpl: typeof fetch = fetch,
): Promise<CategoryPage | null> {
  const variables = { entityId, first: opts.first ?? 12, after: opts.after ?? null };
  const data = await storefrontQuery<any>(cfg, "CategoryPage", CATEGORY_QUERY, variables, fetchImpl);
  return data?.site?.category ? toCategoryPage(data.site.category) : null;
}
