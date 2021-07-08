import { describe, expect, it } from "vitest";
import { addToCart, createCart, validateLines } from "../lib/bigcommerce/cart";
import { fakeFetch } from "./fixtures";

const api = { storeHash: "abc123", authToken: "secret", channelId: 1 };
const line = { productId: 1, variantId: 11, quantity: 2 };
const cartBody = (id: string) => ({ data: { id, redirect_urls: { checkout_url: `https://store.example/checkout/${id}` } } });

describe("validateLines", () => {
  it.each([
    ["no lines", []],
    ["zero quantity", [{ ...line, quantity: 0 }]],
    ["fractional quantity", [{ ...line, quantity: 1.5 }]],
    ["absurd quantity", [{ ...line, quantity: 5000 }]],
    ["missing variant", [{ productId: 1, quantity: 1 }]],
    ["not an array", "1,11,2"],
  ])("rejects %s", (_name, lines) => {
    expect(() => validateLines(lines)).toThrow(/quantity 1-99/);
  });
});

describe("createCart", () => {
  it("posts line items and returns the checkout redirect", async () => {
    const f = fakeFetch([201, cartBody("cart-1")]);
    expect(await createCart(api, [line], f.impl)).toEqual({
      cartId: "cart-1", checkoutUrl: "https://store.example/checkout/cart-1",
    });
    expect(f.calls[0].url).toBe("https://api.bigcommerce.com/stores/abc123/v3/carts?include=redirect_urls");
    expect((f.calls[0].init.headers as Record<string, string>)["X-Auth-Token"]).toBe("secret");
    expect(f.bodyOf(0)).toEqual({ channel_id: 1, line_items: [{ product_id: 1, variant_id: 11, quantity: 2 }] });
  });

  it("rejects invalid lines before calling the API", async () => {
    const f = fakeFetch([201, cartBody("cart-1")]);
    await expect(async () => createCart(api, [{ ...line, quantity: 0 }], f.impl)).rejects.toThrow();
    expect(f.calls).toHaveLength(0);
  });

  it("keeps the API error body for tracing", async () => {
    const f = fakeFetch([422, { title: "variant is out of stock", status: 422 }]);
    await expect(createCart(api, [line], f.impl)).rejects.toMatchObject({
      status: 422, operation: "CreateCart", details: { title: "variant is out of stock" },
    });
  });
});

describe("addToCart", () => {
  it("adds to the existing cart when there is one", async () => {
    const f = fakeFetch([201, cartBody("cart-1")]);
    await addToCart(api, "cart-1", [line], f.impl);
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0].url).toContain("/v3/carts/cart-1/items?include=redirect_urls");
    expect(f.bodyOf(0)).toEqual({ line_items: [{ product_id: 1, variant_id: 11, quantity: 2 }] });
  });

  it("starts a new cart when the old one has expired", async () => {
    const f = fakeFetch([404, { title: "cart not found" }], [201, cartBody("cart-2")]);
    const cart = await addToCart(api, "expired", [line], f.impl);
    expect(cart.cartId).toBe("cart-2");
    expect(f.calls.map((c) => new URL(c.url).pathname)).toEqual([
      "/stores/abc123/v3/carts/expired/items",
      "/stores/abc123/v3/carts",
    ]);
  });

  it("does not hide other failures behind a new cart", async () => {
    const f = fakeFetch([500, { title: "internal error" }]);
    await expect(addToCart(api, "cart-1", [line], f.impl)).rejects.toMatchObject({ status: 500 });
    expect(f.calls).toHaveLength(1);
  });
});
