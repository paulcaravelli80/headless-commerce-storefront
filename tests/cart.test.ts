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
  });
});
