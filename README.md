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

## Layout

```
pages/
  index.tsx              landing page
  category/[id].tsx      product grid with cursor pagination
  products/[id].tsx      product page with variant picker and add to cart
  api/cart.ts            server route: add to cart, keeps the cart id in a cookie
components/              VariantPicker, PriceTag, ProductCard
hooks/                   useVariantSelection
lib/
  variants.ts            variant resolution and option availability
  pricing.ts             sale price rule, price range, formatting
  bigcommerce/
    graphql.ts           GraphQL client with timeout and error handling
    queries.ts           product and category queries
    mappers.ts           GraphQL connection shape -> page models
    catalog.ts           fetchProduct, fetchCategoryPage
    cart.ts              create cart, add items, recover from an expired cart
    errors.ts            one error type with operation, status and details
tests/                   41 tests, fetch is replaced by a fake
```
