import type { Product } from "../lib/bigcommerce/types";

export const usd = (value: number) => ({ value, currencyCode: "USD" });
export const SIZE = 10;
export const COLOR = 20;
export const [S, M] = [101, 102];
export const [RED, BLUE] = [201, 202];

export const shirt: Product = {
  entityId: 1,
  name: "Shirt",
  options: [
    { entityId: SIZE, displayName: "Size", values: [{ entityId: S, label: "S" }, { entityId: M, label: "M" }] },
    { entityId: COLOR, displayName: "Color", values: [{ entityId: RED, label: "Red" }, { entityId: BLUE, label: "Blue" }] },
  ],
  variants: [
    { entityId: 11, sku: "S-RED", isInStock: true, price: usd(20), salePrice: usd(15), optionValues: { [SIZE]: S, [COLOR]: RED } },
    { entityId: 12, sku: "S-BLUE", isInStock: false, price: usd(20), salePrice: null, optionValues: { [SIZE]: S, [COLOR]: BLUE } },
    { entityId: 13, sku: "M-RED", isInStock: true, price: usd(22), salePrice: usd(22), optionValues: { [SIZE]: M, [COLOR]: RED } },
  ],
};

/** A fetch double that answers each call with the next (status, body) pair. */
export function fakeFetch(...responses: [number, unknown][]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const impl = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const [status, body] = responses[Math.min(calls.length - 1, responses.length - 1)];
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { impl, calls, bodyOf: (i: number) => JSON.parse(calls[i].init.body as string) };
}

export const edges = <T,>(...items: T[]) => ({ edges: items.map((node) => ({ node })) });
