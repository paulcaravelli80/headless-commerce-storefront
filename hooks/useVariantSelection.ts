import { useCallback, useMemo, useState } from "react";
import type { Product } from "../lib/bigcommerce/types";
import { displayPrice } from "../lib/pricing";
import { initialSelection, isValueAvailable, resolveVariant, type Selection } from "../lib/variants";

export function useVariantSelection(product: Product) {
  const [selection, setSelection] = useState<Selection>(() => initialSelection(product));

  const choose = useCallback(
    (optionId: number, valueId: number) => setSelection((prev) => ({ ...prev, [optionId]: valueId })),
    [],
  );
  const variant = useMemo(() => resolveVariant(product, selection), [product, selection]);
  const price = useMemo(() => (variant ? displayPrice(variant) : null), [variant]);
  const isAvailable = useCallback(
    (optionId: number, valueId: number) => isValueAvailable(product, selection, optionId, valueId),
    [product, selection],
  );

  return { selection, choose, variant, price, isAvailable };
}
