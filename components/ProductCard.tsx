import Link from "next/link";
import type { ProductSummary } from "../lib/bigcommerce/types";
import { formatMoney } from "../lib/pricing";

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <li>
      <Link href={`/products/${product.entityId}`}>
        {/* Fixed dimensions reserve the space, so the grid does not shift while images load. */}
        {product.imageUrl && <img src={product.imageUrl} alt="" width={320} height={320} loading="lazy" />}
        <span>{product.name}</span>
      </Link>
      {product.price && <span> {formatMoney(product.price)}</span>}
    </li>
  );
}
