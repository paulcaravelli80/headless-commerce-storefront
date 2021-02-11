import type { GetStaticPaths, GetStaticProps } from "next";
import { useState } from "react";
import { PriceTag } from "../../components/PriceTag";
import { VariantPicker } from "../../components/VariantPicker";
import { useVariantSelection } from "../../hooks/useVariantSelection";
import { fetchProduct } from "../../lib/bigcommerce/catalog";
import { configFromEnv } from "../../lib/bigcommerce/graphql";
import type { Product } from "../../lib/bigcommerce/types";
import { formatMoney, priceRange } from "../../lib/pricing";

// No product is built ahead of time; each is rendered on first request and
// then served from cache. The build does not need to reach the store.
export const getStaticPaths: GetStaticPaths = async () => ({ paths: [], fallback: "blocking" });
  );
}
