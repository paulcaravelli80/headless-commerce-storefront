import type { NextApiRequest, NextApiResponse } from "next";
import { addToCart, managementConfigFromEnv, validateLines, type ManagementConfig } from "../../lib/bigcommerce/cart";
import { StorefrontError } from "../../lib/bigcommerce/errors";

const CART_COOKIE = "cart_id";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

/** Built as a factory so tests can pass a fake config and fetch. */
export function createCartHandler(getConfig: () => ManagementConfig, fetchImpl: typeof fetch = fetch) {
  return async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ error: "method not allowed" });
    }
    try {
      const lines = validateLines(req.body?.lines);
      const cart = await addToCart(getConfig(), req.cookies[CART_COOKIE], lines, fetchImpl);
      // httpOnly: scripts on the page cannot read or swap the cart id.
      res.setHeader(
        "Set-Cookie",
        `${CART_COOKIE}=${cart.cartId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${THIRTY_DAYS}`,
      );
      return res.status(200).json(cart);
    } catch (err) {
      if (err instanceof StorefrontError) {
        // Log the upstream detail for tracing; send the shopper only what they can act on.
        console.error(JSON.stringify({ operation: err.operation, status: err.status, details: err.details }));
        const status = err.status === 422 ? 422 : 502;
        return res.status(status).json({ error: status === 422 ? err.message : "cart service unavailable" });
      }
      throw err;
    }
  };
}

export default createCartHandler(managementConfigFromEnv);
