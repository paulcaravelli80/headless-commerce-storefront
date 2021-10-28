# 04 - Headless storefront

## Purpose

A Next.js storefront on top of BigCommerce APIs: browse a category, open a
product, choose a variant, add it to the cart and continue to checkout. The
catalog is read through the GraphQL Storefront API. The cart is written
through the REST Management API from a server-side route.

## Resume bullets covered

| Bullet | Where |
|---|---|
| React and Next.js features for catalog browsing, variant selection, cart and checkout | `pages/`, `components/`, `hooks/` |
| Integrated catalog and pricing data; traced inconsistent product information and failed responses | `lib/bigcommerce/catalog.ts`, `mappers.ts`, `graphql.ts`, `errors.ts` |
| REST and GraphQL integrations with regression coverage for variants, pricing rules and checkout | `lib/variants.ts`, `lib/pricing.ts`, `lib/bigcommerce/cart.ts`, `tests/` |
| Data-loading delays and page performance | `pages/products/[id].tsx` (static generation with revalidation), `pages/category/[id].tsx` (CDN cache header), `graphql.ts` (timeout) |
