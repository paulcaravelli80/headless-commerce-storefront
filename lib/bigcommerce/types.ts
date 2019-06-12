export interface Money {
  value: number;
  currencyCode: string;
}

export interface Variant {
  entityId: number;
  sku: string;
  isInStock: boolean;
  price: Money;
  salePrice: Money | null;
  /** option entityId -> selected value entityId */
  optionValues: Record<number, number>;
}

export interface ProductOption {
  entityId: number;
  displayName: string;
  values: { entityId: number; label: string }[];
}

export interface Product {
  entityId: number;
  name: string;
  options: ProductOption[];
  variants: Variant[];
}

export interface ProductSummary {
  entityId: number;
  name: string;
  price: Money | null;
  imageUrl: string | null;
}

export interface CategoryPage {
  name: string;
  products: ProductSummary[];
  /** Cursor for the next page, or null on the last page. */
  nextCursor: string | null;
}

export interface CartLine {
  productId: number;
  variantId: number;
  quantity: number;
}
