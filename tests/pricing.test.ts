import { describe, expect, it } from "vitest";
import { displayPrice, formatMoney, priceRange } from "../lib/pricing";
import { shirt, usd } from "./fixtures";

describe("displayPrice", () => {
  it("shows the sale price with the regular price struck through", () => {
    expect(displayPrice(shirt.variants[0])).toEqual({ current: usd(15), was: usd(20) });
  });
  it("ignores a sale price that is not lower than the regular price", () => {
    expect(displayPrice(shirt.variants[2])).toEqual({ current: usd(22), was: null });
  });
  it("uses the regular price when there is no sale price", () => {
    expect(displayPrice(shirt.variants[1])).toEqual({ current: usd(20), was: null });
  });
});

describe("priceRange", () => {
  it("spans in-stock variants only, using sale prices", () => {
    expect(priceRange(shirt)).toEqual({ min: usd(15), max: usd(22) });
  });
  it("is null when nothing is in stock", () => {
    const soldOut = { ...shirt, variants: shirt.variants.map((v) => ({ ...v, isInStock: false })) };
    expect(priceRange(soldOut)).toBeNull();
  });
});

describe("formatMoney", () => {
  it("formats by currency and locale", () => {
    expect(formatMoney(usd(1234.5))).toBe("$1,234.50");
    expect(formatMoney({ value: 1234.5, currencyCode: "EUR" }, "de-DE")).toMatch(/^1\.234,50\s\u20ac$/);
  });
});
