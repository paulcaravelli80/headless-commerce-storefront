import type { GetServerSideProps } from "next";
import Link from "next/link";
import { ProductCard } from "../../components/ProductCard";
import { fetchCategoryPage } from "../../lib/bigcommerce/catalog";
import { configFromEnv } from "../../lib/bigcommerce/graphql";
import type { CategoryPage } from "../../lib/bigcommerce/types";

interface Props {
  id: number;
  page: CategoryPage;
}

// Server-rendered because the cursor comes from the query string. The page
// is cached at the CDN for a short time instead of in the Next.js build.
export const getServerSideProps: GetServerSideProps<Props> = async ({ params, query, res }) => {
  const id = Number(params?.id);
  if (!Number.isInteger(id)) return { notFound: true };
  const after = typeof query.after === "string" ? query.after : null;
  const page = await fetchCategoryPage(configFromEnv(), id, { first: 12, after });
  if (!page) return { notFound: true };
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  return { props: { id, page } };
};

export default function Category({ id, page }: Props) {
  return (
    <main>
      <h1>{page.name}</h1>
      {page.products.length === 0 ? (
        <p>No products in this category yet.</p>
      ) : (
        <ul>
          {page.products.map((p) => (
            <ProductCard key={p.entityId} product={p} />
          ))}
        </ul>
      )}
      {page.nextCursor && (
        <Link href={{ pathname: `/category/${id}`, query: { after: page.nextCursor } }}>Next page</Link>
      )}
    </main>
  );
}
