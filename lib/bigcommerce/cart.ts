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
}
