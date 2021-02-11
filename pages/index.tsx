import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Headless storefront</h1>
      <p>
        Open a category, for example <Link href="/category/23">/category/23</Link>, or a product, for example{" "}
        <Link href="/products/111">/products/111</Link>. The ids depend on your store.
      </p>
    </main>
  );
}
