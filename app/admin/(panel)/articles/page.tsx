import { Alert } from "@mui/material";
import { articlesBackend } from "@/lib/content/articles-backend";
import type { AdminArticleSummary } from "@/lib/content/articles";
import { ArticleList } from "../../_components/ArticleList";
import { PageHeader } from "../../_components/PageHeader";
import { ShopifyNotConnected } from "../../_components/ShopifyNotConnected";

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ missing?: string }> }) {
  const { missing } = await searchParams;
  const backend = await articlesBackend();
  let items: AdminArticleSummary[] | null = null;
  if (backend) {
    try {
      items = await backend.list();
    } catch (err) {
      console.error("Could not load articles from Shopify:", err);
    }
  }
  return (
    <>
      <PageHeader title="Articles" subtitle="Stories for the website's Journal page. Saved straight into your Shopify blog." />
      {missing && <Alert severity="warning" sx={{ mb: 2 }}>That article no longer exists in Shopify. Here is the current list.</Alert>}
      {!backend ? (
        <ShopifyNotConnected />
      ) : items === null ? (
        <Alert severity="error">Couldn&apos;t load the articles from Shopify. Reload the page to try again. If it keeps failing, check the Shopify app has the read_content and write_content access (see Settings).</Alert>
      ) : (
        <ArticleList items={items} />
      )}
    </>
  );
}
