import { describe, expect, it } from "vitest";
import { fetchCategoryPage, fetchProduct } from "../lib/bigcommerce/catalog";
import { StorefrontError } from "../lib/bigcommerce/errors";
import { resolveVariant } from "../lib/variants";
import { S, SIZE, edges, fakeFetch, usd } from "./fixtures";

const cfg = { graphqlUrl: "https://store.example/graphql", token: "t" };

const rawProduct = {
  entityId: 1,
  name: "Shirt",
  productOptions: edges(
    { entityId: SIZE, displayName: "Size", values: edges({ entityId: S, label: "S" }) },
    { entityId: 30, displayName: "Engraving" }, // text field: no values connection
  ),
  variants: edges({
    entityId: 11,
    sku: "S",
    inventory: { isInStock: true },
    prices: { price: usd(20), salePrice: null },
    options: edges({ entityId: SIZE, values: edges({ entityId: S }) }),
  }),
};
  });
});
