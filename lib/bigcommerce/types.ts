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
}
