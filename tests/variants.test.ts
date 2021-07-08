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

describe("isValueAvailable", () => {
  it("disables a value whose variant is out of stock", () => {
    expect(isValueAvailable(shirt, { [SIZE]: S }, COLOR, BLUE)).toBe(false);
  });
  it("disables a value whose combination does not exist", () => {
    expect(isValueAvailable(shirt, { [SIZE]: M }, COLOR, BLUE)).toBe(false);
  });
  it("lets the shopper change an earlier choice", () => {
    // Size S is chosen, but M must stay selectable.
    expect(isValueAvailable(shirt, { [SIZE]: S, [COLOR]: RED }, SIZE, M)).toBe(true);
  });
});

describe("initialSelection", () => {
  it("preselects when exactly one variant is in stock", () => {
    const oneLeft = { ...shirt, variants: shirt.variants.slice(0, 2) };
    expect(initialSelection(oneLeft)).toEqual({ [SIZE]: S, [COLOR]: RED });
  });
  it("leaves the choice open otherwise", () => {
    expect(initialSelection(shirt)).toEqual({});
  });
});
