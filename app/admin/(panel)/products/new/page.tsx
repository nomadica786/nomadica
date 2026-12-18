import { productsBackend } from "@/lib/content/products-backend";
import { ProductEditor } from "../../../_components/ProductEditor";
import { ShopifyNotConnected } from "../../../_components/ShopifyNotConnected";

export default async function NewProductPage() {
  const backend = await productsBackend();
  if (!backend) return <ShopifyNotConnected />;
  return <ProductEditor product={null} />;
}
