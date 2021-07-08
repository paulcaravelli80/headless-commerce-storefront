import { describe, expect, it } from "vitest";
import { fetchCategoryPage, fetchProduct } from "../lib/bigcommerce/catalog";
import { StorefrontError } from "../lib/bigcommerce/errors";
import { resolveVariant } from "../lib/variants";
import { S, SIZE, edges, fakeFetch, usd } from "./fixtures";

const cfg = { graphqlUrl: "https://store.example/graphql", token: "t" };

const rawProduct = {
  entityId: 1,
  name: "Shirt",
  productOptions: edges(
    { entityId: SIZE, displayName: "Size", values: edges({ entityId: S, label: "S" }) },
    { entityId: 30, displayName: "Engraving" }, // text field: no values connection
  ),
  variants: edges({
    entityId: 11,
    sku: "S",
    inventory: { isInStock: true },
    prices: { price: usd(20), salePrice: null },
    options: edges({ entityId: SIZE, values: edges({ entityId: S }) }),
  }),
};

describe("fetchProduct", () => {
  it("sends the query with variables and the bearer token", async () => {
    const f = fakeFetch([200, { data: { site: { product: rawProduct } } }]);
    await fetchProduct(cfg, 1, f.impl);
    expect(f.calls[0].url).toBe(cfg.graphqlUrl);
    expect((f.calls[0].init.headers as Record<string, string>).Authorization).toBe("Bearer t");
    expect(f.bodyOf(0).variables).toEqual({ entityId: 1 });
  });

  it("maps the connection shape to the page model", async () => {
    const f = fakeFetch([200, { data: { site: { product: rawProduct } } }]);
    const product = await fetchProduct(cfg, 1, f.impl);
    expect(product?.variants[0]).toEqual({
      entityId: 11, sku: "S", isInStock: true, price: usd(20), salePrice: null, optionValues: { [SIZE]: S },
    });
    // The text-field option is not part of variant selection.
    expect(product?.options.map((o) => o.displayName)).toEqual(["Size"]);
    expect(resolveVariant(product!, { [SIZE]: S })?.entityId).toBe(11);
  });

  it("treats GraphQL errors in a 200 response as a failure", async () => {
    const f = fakeFetch([200, { data: { site: { product: null } }, errors: [{ message: "price unavailable" }] }]);
    await expect(fetchProduct(cfg, 1, f.impl)).rejects.toThrow(/ProductPage failed \(200\): price unavailable/);
  });

  it("reports the HTTP status of a failed response", async () => {
    const f = fakeFetch([401, {}]);
    await expect(fetchProduct(cfg, 1, f.impl)).rejects.toMatchObject({ status: 401, operation: "ProductPage" });
  });

  it("wraps a network failure in the same error type", async () => {
    const failing = (async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    await expect(fetchProduct(cfg, 1, failing)).rejects.toBeInstanceOf(StorefrontError);
  });

  it("returns null for a product that does not exist", async () => {
    const f = fakeFetch([200, { data: { site: { product: null } } }]);
    expect(await fetchProduct(cfg, 999, f.impl)).toBeNull();
  });
});

describe("fetchCategoryPage", () => {
  const rawCategory = (hasNextPage: boolean) => ({
    name: "Shirts",
    products: {
      pageInfo: { hasNextPage, endCursor: "cursor-12" },
      ...edges(
        { entityId: 1, name: "Shirt", prices: { price: usd(20) }, defaultImage: { url: "https://cdn.example/1.jpg" } },
        { entityId: 2, name: "Hidden price", prices: null, defaultImage: null },
      ),
    },
  });

  it("passes the cursor and returns the next one", async () => {
    const f = fakeFetch([200, { data: { site: { category: rawCategory(true) } } }]);
    const page = await fetchCategoryPage(cfg, 23, { first: 2, after: "cursor-0" }, f.impl);
    expect(f.bodyOf(0).variables).toEqual({ entityId: 23, first: 2, after: "cursor-0" });
    expect(page?.nextCursor).toBe("cursor-12");
  });

  it("has no next cursor on the last page", async () => {
    const f = fakeFetch([200, { data: { site: { category: rawCategory(false) } } }]);
    expect((await fetchCategoryPage(cfg, 23, {}, f.impl))?.nextCursor).toBeNull();
  });

  it("tolerates products without a price or an image", async () => {
    const f = fakeFetch([200, { data: { site: { category: rawCategory(false) } } }]);
    const page = await fetchCategoryPage(cfg, 23, {}, f.impl);
    expect(page?.products[1]).toEqual({ entityId: 2, name: "Hidden price", price: null, imageUrl: null });
  });
});
