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
  });
});
