import type { Money } from "../lib/bigcommerce/types";
import { formatMoney } from "../lib/pricing";

export function PriceTag({ current, was }: { current: Money; was: Money | null }) {
  return (
    <p>
      {was && <s aria-label="regular price">{formatMoney(was)}</s>} <strong>{formatMoney(current)}</strong>
    </p>
  );
}
