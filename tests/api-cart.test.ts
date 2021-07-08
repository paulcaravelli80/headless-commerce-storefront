import type { NextApiRequest, NextApiResponse } from "next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createCartHandler } from "../pages/api/cart";
import { fakeFetch } from "./fixtures";

const config = () => ({ storeHash: "abc123", authToken: "secret", channelId: 1 });
const lines = [{ productId: 1, variantId: 11, quantity: 1 }];
const ok = [201, { data: { id: "cart-9", redirect_urls: { checkout_url: "https://store.example/checkout" } } }] as [number, unknown];

function call(handler: ReturnType<typeof createCartHandler>, req: Partial<NextApiRequest>) {
  const out = { status: 0, body: undefined as any, headers: {} as Record<string, string> };
  const res = {
    setHeader: (name: string, value: string) => ((out.headers[name] = value), res),
    status: (code: number) => ((out.status = code), res),
    json: (body: unknown) => ((out.body = body), res),
  } as unknown as NextApiResponse;
  return handler({ method: "POST", cookies: {}, body: {}, ...req } as NextApiRequest, res).then(() => out);
}

afterEach(() => vi.restoreAllMocks());

describe("POST /api/cart", () => {
  it("creates a cart and stores its id in an httpOnly cookie", async () => {
    const f = fakeFetch(ok);
    const out = await call(createCartHandler(config, f.impl), { body: { lines } });
    expect(out.status).toBe(200);
    expect(out.body).toEqual({ cartId: "cart-9", checkoutUrl: "https://store.example/checkout" });
    expect(out.headers["Set-Cookie"]).toMatch(/^cart_id=cart-9; .*HttpOnly; Secure; SameSite=Lax/);
  });

  it("adds to the cart named by the cookie", async () => {
    const f = fakeFetch(ok);
    await call(createCartHandler(config, f.impl), { body: { lines }, cookies: { cart_id: "cart-9" } });
    expect(f.calls[0].url).toContain("/carts/cart-9/items");
  });

  it("rejects other methods", async () => {
    const out = await call(createCartHandler(config, fakeFetch(ok).impl), { method: "GET" });
    expect(out.status).toBe(405);
    expect(out.headers.Allow).toBe("POST");
  });

  it("returns 422 for a bad body without calling the API", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const f = fakeFetch(ok);
    const out = await call(createCartHandler(config, f.impl), { body: { lines: [{ productId: 1 }] } });
    expect(out.status).toBe(422);
    expect(f.calls).toHaveLength(0);
  });

  it("logs upstream detail but does not leak it to the shopper", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const f = fakeFetch([500, { title: "database shard 7 unavailable" }]);
    const out = await call(createCartHandler(config, f.impl), { body: { lines } });
    expect(out.status).toBe(502);
    expect(out.body).toEqual({ error: "cart service unavailable" });
    expect(log.mock.calls[0][0]).toContain("database shard 7 unavailable");
  });
});
