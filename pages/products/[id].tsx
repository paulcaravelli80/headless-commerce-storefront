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

export const getStaticProps: GetStaticProps<{ product: Product }> = async ({ params }) => {
  const id = Number(params?.id);
  if (!Number.isInteger(id)) return { notFound: true };
  const product = await fetchProduct(configFromEnv(), id);
  if (!product) return { notFound: true, revalidate: 60 };
  // Serve the cached page and refresh it in the background at most once a minute.
  return { props: { product }, revalidate: 60 };
};

export default function ProductPage({ product }: { product: Product }) {
  const { selection, choose, variant, price, isAvailable } = useVariantSelection(product);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const range = priceRange(product);
  );
}
