import { articlesBackend } from "@/lib/content/articles-backend";
import { ArticleEditor } from "../../../_components/ArticleEditor";
import { ShopifyNotConnected } from "../../../_components/ShopifyNotConnected";

export default async function NewArticlePage() {
  const backend = await articlesBackend();
  if (!backend) return <ShopifyNotConnected />;
  return <ArticleEditor article={null} />;
}
