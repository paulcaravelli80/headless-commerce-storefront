/**
 * Cart operations through the REST Management API. Server side only: the
 * X-Auth-Token must never reach the browser, so these are called from
 * pages/api/cart.ts and nowhere else.
 */
import { StorefrontError } from "./errors";
import type { CartLine } from "./types";

export interface ManagementConfig {
  storeHash: string;
  authToken: string;
  channelId: number;
}

export interface CartResult {
  cartId: string;
  checkoutUrl: string;
}

export function managementConfigFromEnv(): ManagementConfig {
  const { BC_STORE_HASH, BC_AUTH_TOKEN, BC_CHANNEL_ID } = process.env;
  if (!BC_STORE_HASH || !BC_AUTH_TOKEN) throw new Error("BC_STORE_HASH and BC_AUTH_TOKEN must be set");
  return { storeHash: BC_STORE_HASH, authToken: BC_AUTH_TOKEN, channelId: Number(BC_CHANNEL_ID ?? 1) };
}

export function validateLines(lines: unknown): CartLine[] {
  const ok =
    Array.isArray(lines) &&
    lines.length > 0 &&
    lines.every(
      (l) =>
        Number.isInteger(l?.productId) &&
        Number.isInteger(l?.variantId) &&
        Number.isInteger(l?.quantity) &&
        l.quantity >= 1 &&
        l.quantity <= 99,
    );
  if (!ok) throw new StorefrontError("each line needs productId, variantId and quantity 1-99", 422, "ValidateCart");
  return lines as CartLine[];
}

const toLineItems = (lines: CartLine[]) =>
  lines.map((l) => ({ product_id: l.productId, variant_id: l.variantId, quantity: l.quantity }));

async function send(
  api: ManagementConfig,
  operation: string,
  path: string,
  payload: unknown,
  fetchImpl: typeof fetch,
): Promise<CartResult> {
  const url = `https://api.bigcommerce.com/stores/${api.storeHash}/v3/${path}?include=redirect_urls`;
  const res = await fetchImpl(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", "X-Auth-Token": api.authToken },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new StorefrontError(body.title ?? res.statusText, res.status, operation, body);
  return { cartId: body.data.id, checkoutUrl: body.data.redirect_urls.checkout_url };
}

export function createCart(api: ManagementConfig, lines: CartLine[], fetchImpl: typeof fetch = fetch) {
  const payload = { channel_id: api.channelId, line_items: toLineItems(validateLines(lines)) };
  return send(api, "CreateCart", "carts", payload, fetchImpl);
}

export function addCartItems(
  api: ManagementConfig,
  cartId: string,
  lines: CartLine[],
  fetchImpl: typeof fetch = fetch,
) {
  const payload = { line_items: toLineItems(validateLines(lines)) };
  return send(api, "AddCartItems", `carts/${encodeURIComponent(cartId)}/items`, payload, fetchImpl);
}

/** Adds to the shopper's cart, or starts a new one when the old cart is gone
 *  (carts expire, and a stale cookie must not block the purchase). */
export async function addToCart(
  api: ManagementConfig,
  cartId: string | undefined,
  lines: CartLine[],
  fetchImpl: typeof fetch = fetch,
): Promise<CartResult> {
  if (cartId) {
    try {
      return await addCartItems(api, cartId, lines, fetchImpl);
    } catch (err) {
      if (!(err instanceof StorefrontError) || err.status !== 404) throw err;
    }
  }
  return createCart(api, lines, fetchImpl);
}
