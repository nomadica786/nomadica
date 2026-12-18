import { Alert } from "@mui/material";
import { productsBackend } from "@/lib/content/products-backend";
import type { AdminProductSummary } from "@/lib/content/products";
import { ProductList } from "../../_components/ProductList";
import { PageHeader } from "../../_components/PageHeader";
import { ShopifyNotConnected } from "../../_components/ShopifyNotConnected";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ missing?: string; q?: string }> }) {
  const { missing, q } = await searchParams;
  const term = (q ?? "").slice(0, 80);
  const backend = await productsBackend();
  let items: AdminProductSummary[] | null = null;
  if (backend) {
    try {
      items = await backend.list(term);
    } catch (err) {
      console.error("Could not load products from Shopify:", err);
    }
  }
  return (
    <>
      <PageHeader title="Products" subtitle="Your Shopify products. Changes made here are saved straight into Shopify and appear in Shopify Admin." />
      {missing && <Alert severity="warning" sx={{ mb: 2 }}>That product no longer exists in Shopify. Here is the current list.</Alert>}
      {!backend ? (
        <ShopifyNotConnected />
      ) : items === null ? (
        <Alert severity="error">Couldn&apos;t load the products from Shopify. Reload the page to try again.</Alert>
      ) : (
        <ProductList items={items} term={term} />
      )}
    </>
  );
}
