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
}
