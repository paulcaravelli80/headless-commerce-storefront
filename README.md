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

## Design notes

- GraphQL returns field errors with HTTP 200. The client treats them as
  failures, otherwise a product can render with a missing price.
- Variant and pricing rules are pure functions, separate from React, so the
  regression tests are fast and need no browser.
- An option value is disabled when it cannot lead to an in-stock variant.
- A sale price counts only when it is lower than the regular price.
- The Management API token stays on the server. The browser only calls
  `/api/cart`, and the cart id lives in an httpOnly cookie.
- If the cart in the cookie has expired (404), a new cart is created. Other
  errors are not hidden that way.
- Upstream error detail is logged for tracing and not sent to the shopper.

## Setup

Copy `.env.example` to `.env.local` and fill in the store values.

## Limits

- The GraphQL queries were written from the public documentation and were not
  run against a live store. Check them in the store's GraphQL playground.
- No styling; the markup is plain on purpose.
