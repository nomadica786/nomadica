import { Alert, AlertTitle } from "@mui/material";

/** Shown on the store pages until the Shopify Admin API token is added. */
export function ShopifyNotConnected() {
  return (
    <Alert severity="info">
      <AlertTitle>Shopify isn&apos;t connected yet</AlertTitle>
      To manage the store here, the store owner creates an app in Shopify Admin (Settings → Apps → Develop apps)
      with the access listed on the Settings page (products, inventory, locations, publications, orders and customers), then adds its Admin API access token to the website settings as
      SHOPIFY_ADMIN_ACCESS_TOKEN. Until then, the store is managed in Shopify Admin.
    </Alert>
  );
}
