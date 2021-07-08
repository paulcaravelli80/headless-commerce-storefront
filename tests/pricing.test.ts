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
  });
});
