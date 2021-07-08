import { describe, expect, it } from "vitest";
import { initialSelection, isValueAvailable, resolveVariant } from "../lib/variants";
import { BLUE, COLOR, M, RED, S, SIZE, shirt } from "./fixtures";

describe("resolveVariant", () => {
  it("returns null until every option is chosen", () => {
    expect(resolveVariant(shirt, { [SIZE]: S })).toBeNull();
  });
  it("resolves the variant for a complete selection", () => {
    expect(resolveVariant(shirt, { [SIZE]: S, [COLOR]: RED })?.sku).toBe("S-RED");
  });
  it("returns null for a combination the catalog does not sell", () => {
    expect(resolveVariant(shirt, { [SIZE]: M, [COLOR]: BLUE })).toBeNull();
  });
  it("resolves the only variant of a product without options", () => {
    const simple = { ...shirt, options: [], variants: [{ ...shirt.variants[0], optionValues: {} }] };
    expect(resolveVariant(simple, {})?.entityId).toBe(11);
  });
});
  });
});
