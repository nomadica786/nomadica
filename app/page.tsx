"use client";
import { useEffect, useState } from "react";
import { TrendingUp, Star } from "lucide-react";
import { api } from "@/components/api/api";
import { groupProducts } from "@/utils/productGroup";
import { ProductCarouselSection } from "@/components/shop/ProductCarouselSection";
import { HeroSection } from "@/components/home/HeroSection";
import { ImageBanner } from "@/components/home/ImageBanner";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { CollectionsSection } from "@/components/home/CollectionsSection";
import { TickerStrip } from "@/components/home/TickerStrip";
import { JournalSection } from "@/components/home/JournalSection";
import { AboutSection } from "@/components/home/AboutSection";
import { JourneyBanner } from "@/components/home/JourneyBanner";

// Lightweight cache helpers (typed generically)
const getCached = <T,>(key: string, fallback: T): T => {
  return fallback;
};

const setCached = <T,>(_key: string, _data: T): void => {
  // mark as used to satisfy linter
  void _key;
  void _data;
};

export default function HomePage() {
  const [collections, setCollections] = useState<any[]>(() => getCached("collections", []));
  const [newArrivals, setNewArrivals] = useState<any[]>(() => getCached("new_arrivals", []));
  const [bestSellers, setBestSellers] = useState<any[]>(() => getCached("best_sellers", []));
  const [collectionProducts, setCollectionProducts] = useState<Record<string, any[]>>(() => getCached("collection_products", {}));
  const [collectionConfigs, setCollectionConfigs] = useState<any[]>(() => getCached("collection_configs", []));
  const [journalArticles, setJournalArticles] = useState<any[]>(() => getCached("journal", []));
  const [mockups, setMockups] = useState<Record<string, string>>(() => getCached("product_type_mockups", {}));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        // Fetch Mockup images from Shopify / Fallbacks
        let mockupLookup = getCached("product_type_mockups", {});
        try {
          const res = await api.mockups.get();
          mockupLookup = res?.mockups || {};
          setCached("product_type_mockups", mockupLookup);
        } catch (err) {
          console.error("Failed to load mockups:", err);
        }
        setMockups(mockupLookup);

        // 1. Fetch Collections list
        let cols: any[] = getCached("collections", []);
        try {
          const res = await api.collections.list();
          cols = res?.collections?.edges?.map((edge: any) => edge.node) || [];
          setCached("collections", cols);
        } catch (err) {
          console.error("Failed to load collections:", err);
        }
        setCollections(cols);

        // 2. Fetch all products to extract New Arrivals, Best Sellers, and filter standard categories
        let allProds: any[] = getCached("all_products", []);
        try {
          const res = await api.products.list(100);
          allProds = res?.products?.edges?.map((edge: any) => {
            const node = edge.node;
            const price = parseFloat(node.variants?.edges?.[0]?.node?.price?.amount || '0');
            return {
              id: node.id,
              name: node.title,
              price: price,
              originalPrice: price * 1.3,
              image: node.images?.edges?.[0]?.node?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4b4266?w=600&q=80',
              badge: node.badge,
              category: node.productType || node.category || 'Tops',
              productType: node.productType || node.category || 'Tops',
              productTypeConfig: node.productTypeConfig,
              metafieldProductType: node.metafieldProductType,
              productTypeConfiguration: node.productTypeConfiguration,
              variants: node.variants,
              images: node.images,
              handle: node.handle,
              createdAt: node.createdAt || '',
            };
          }) || [];
          setCached("all_products", allProds);
        } catch (err) {
          console.error("Failed to load products:", err);
        }

        const groupedAll = groupProducts(allProds, mockupLookup);

        // New Arrivals: newest 8
        const arrivals = [...groupedAll].sort((a: any, b: any) => {
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }).slice(0, 8);
        setNewArrivals(arrivals);
        setCached("new_arrivals", arrivals);

        // Best Sellers: filtered or first 8
        const bSellersFiltered = groupedAll.filter((p: any) => p.badge?.toLowerCase() === 'best seller');
        const bSellers = bSellersFiltered.length > 0 ? bSellersFiltered.slice(0, 8) : groupedAll.slice(0, 8);
        setBestSellers(bSellers);
        setCached("best_sellers", bSellers);

        // 3. Resolve the 5 dynamic collection spots
        const fallbackHandles = ['travel-quotes', 'tops', 'bottoms', 'outerwear', 'knits'];
        const resolvedConfigs = [];
        for (let i = 0; i < 5; i++) {
          const colNode = cols[i];
          const handle = colNode ? colNode.handle : fallbackHandles[i];
          const title = colNode ? colNode.title : handle.charAt(0).toUpperCase() + handle.slice(1);
          resolvedConfigs.push({ handle, title });
        }
        setCollectionConfigs(resolvedConfigs);
        setCached("collection_configs", resolvedConfigs);

        // Fetch products for each of the 5 collections
        const colProductsMap: Record<string, any[]> = {};
        for (const config of resolvedConfigs) {
          let prods: any[] | null = getCached<any[] | null>(`coll_${config.handle}`, null);
          if (!prods) {
            try {
              const res = await api.collections.getByHandle(config.handle, 10);
              const edges = res?.collectionByHandle?.products?.edges || [];
              if (edges.length > 0) {
                prods = edges.map((edge: any) => {
                  const node = edge.node;
                  const price = parseFloat(node.variants?.edges?.[0]?.node?.price?.amount || '0');
                  return {
                    id: node.id,
                    name: node.title,
                    price: price,
                    originalPrice: price * 1.3,
                    image: node.images?.edges?.[0]?.node?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4b4266?w=600&q=80',
                    badge: node.badge,
                    category: node.productType || node.category || 'Tops',
                    productType: node.productType || node.category || 'Tops',
                    productTypeConfig: node.productTypeConfig,
                    metafieldProductType: node.metafieldProductType,
                    productTypeConfiguration: node.productTypeConfiguration,
                    variants: node.variants,
                    images: node.images,
                    handle: node.handle,
                    createdAt: node.createdAt || '',
                  };
                });
              } else {
                prods = allProds.filter((p: any) => p.category?.toLowerCase() === config.handle.toLowerCase());
              }
              setCached(`coll_${config.handle}`, prods);
            } catch (err) {
              console.error(`Error loading collection products for ${config.handle}:`, err);
              prods = allProds.filter((p: any) => p.category?.toLowerCase() === config.handle.toLowerCase());
            }
          }
          colProductsMap[config.handle] = groupProducts(prods || [], mockupLookup).slice(0, 5);
        }
        setCollectionProducts(colProductsMap);
        setCached("collection_products", colProductsMap);

        let articles = getCached("journal", []);
        try {
          const res = await fetch('/api/journal?limit=3');
          const data = await res.json();
          articles = data?.articles || [];
          setCached("journal", articles);
        } catch (err) {
          console.error("Failed to load journal articles:", err);
        }
        setJournalArticles(articles);

      } catch (error) {
        console.error("General homepage data fetch failure:", error);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div>
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Collections Section */}
      <CollectionsSection collections={collections} loading={loading} />

      {/* 3. New Arrivals Section */}
      <ProductCarouselSection
        icon={Star}
        title="New Arrivals"
        products={newArrivals}
        loading={loading}
        viewAllLink="/shop/new-arrivals"
        viewAllText="VIEW ALL"
      />

      {/* 4. Best Sellers Section */}
      <ProductCarouselSection
        icon={TrendingUp}
        title="Bestsellers"
        products={bestSellers}
        loading={loading}
        viewAllLink="/shop/best-sellers"
        viewAllText="VIEW ALL"
        backgroundColor="#FFFFFF"
      />

      {/* 5. Banner Section 1 */}
      <ImageBanner
        image="/youtube shorts banner 1.jpg"
        href="/brand/story"
      />
      <TickerStrip />

      {/* 6. Collection 1 Section */}
      {collectionConfigs[2] && (
        <ProductCarouselSection
          title={collectionConfigs[2].title}
          products={collectionProducts[collectionConfigs[2].handle] || []}
          loading={loading}
          viewAllLink={`/collections/${encodeURIComponent(collectionConfigs[2].handle)}`}
          viewAllText="VIEW ALL"
          backgroundColor="#FFFFFF"
        />
      )}

      {/* 7. Collection 2 Section */}
      {collectionConfigs[4] && (
        <ProductCarouselSection
          title={collectionConfigs[4].title}
          products={collectionProducts[collectionConfigs[4].handle] || []}
          loading={loading}
          viewAllLink={`/collections/${encodeURIComponent(collectionConfigs[4].handle)}`}
          viewAllText="VIEW ALL"
        />
      )}

      {/* 8. Testimonials Section */}
      <TestimonialsSection bgTint={true} />

      {/* 9. Collection 3 Section */}
      {collectionConfigs[0] && (
        <ProductCarouselSection
          title={collectionConfigs[0].title}
          products={collectionProducts[collectionConfigs[0].handle] || []}
          loading={loading}
          viewAllLink={`/collections/${encodeURIComponent(collectionConfigs[0].handle)}`}
          viewAllText="VIEW ALL"
          backgroundColor="#FFFFFF"
        />
      )}

      {/* 10. Collection 4 Section */}
      {collectionConfigs[3] && (
        <ProductCarouselSection
          title={collectionConfigs[3].title}
          products={collectionProducts[collectionConfigs[3].handle] || []}
          loading={loading}
          viewAllLink={`/collections/${encodeURIComponent(collectionConfigs[3].handle)}`}
          viewAllText="VIEW ALL"
          backgroundImage="/beach-bg.png"
        />
      )}

      {/* 11. Banner Section 2 */}
      <ImageBanner
        image="/Home-Banner2.png"
        href="/"
      />

      {/* 12. Collection 5 Section */}
      {collectionConfigs[1] && (
        <ProductCarouselSection
          title={collectionConfigs[1].title}
          products={collectionProducts[collectionConfigs[1].handle] || []}
          loading={loading}
          viewAllLink={`/collections/${encodeURIComponent(collectionConfigs[1].handle)}`}
          viewAllText="VIEW ALL"
          backgroundColor="#FFFFFF"
        />
      )}

      {/* 13. Blogs Section */}
      <JournalSection journalArticles={journalArticles} loading={loading} />


      {/* 14. About Nomadica Section */}
      <AboutSection />

      {/* 15. Journey Banner Section */}
      <JourneyBanner />
    </div>
  );
}
