import { collectionsBackend } from "@/lib/content/collections-backend";
import { CollectionEditor } from "../../../_components/CollectionEditor";
import { ShopifyNotConnected } from "../../../_components/ShopifyNotConnected";

export default async function NewCollectionPage() {
  const backend = await collectionsBackend();
  if (!backend) return <ShopifyNotConnected />;
  return <CollectionEditor collection={null} />;
}
