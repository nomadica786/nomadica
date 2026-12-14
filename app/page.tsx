// app/page.tsx
//
// Home page. A server component so it can set its own title and canonical URL;
// the interactive page itself is a client component.
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo/metadata";
import HomeClient from "@/components/home/HomeClient";
import { getHomeBanners } from "@/lib/shopify/content";

export const metadata: Metadata = constructMetadata({
  title: "Nomadica | Premium Travel Lifestyle Apparel & Adventure Wear",
  description:
    "Discover premium travel-inspired apparel, adventure wear, and lifestyle essentials crafted for explorers, creators, and modern nomads.",
  path: "/",
});

// Banners are edited in Shopify Admin; the page re-reads them at most once a minute.
export const revalidate = 60;

export default async function HomePage() {
  const banners = await getHomeBanners();
  return <HomeClient banners={banners} />;
}
