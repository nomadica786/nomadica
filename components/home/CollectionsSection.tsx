import Link from "next/link";
import Image from "next/image";
import { getShopifyImageUrl } from "@/lib/images/shopifyImage";

interface CollectionsSectionProps {
  collections: any[];
  loading: boolean;
}

export function CollectionsSection({ collections, loading }: CollectionsSectionProps) {
  return (
    <section
      style={{
        position: "relative",
        backgroundImage: "linear-gradient(#faf9f7a6, #faf9f7a6), url('/Map.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        padding: "2.5rem 1.5rem",
        borderBottom: "1px solid rgba(30,30,30,0.05)",
      }}
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <div style={{ textAlign: "left", marginBottom: "2rem" }}>
          <h2 style={{ fontFamily: "'Playfair Display', sans-serif", fontSize: "clamp(2rem, 2.5vw, 3.5rem)", fontWeight: 700, color: "#1E1E1E", letterSpacing: "-0.04em", textAlign: "left" }}>
            Discover by <br className="md:hidden" /> Collections
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
          {collections.length === 0 && loading
            ? [1, 2, 3, 4, 5].map((i) => (
                <div key={i} style={{ aspectRatio: "1/1", backgroundColor: "#F0F0F0", borderRadius: "8px", animation: "shimmer 1.5s infinite" }} />
              ))
            : (() => {
                const desiredOrder = [
                  "destination-collection",
                  "wildlife-and-safari",
                  "adventure-and-trekking-collections",
                  "travel-quotes",
                  "beach-vibes"
                ];

                const collectionMeta: Record<string, { title: string; description: string }> = {
                  "destination-collection": {
                    title: "Destination Collection",
                    description: "Iconic cities and landmarks from around the world",
                  },
                  "wildlife-and-safari": {
                    title: "Wildlife & Safari Collection",
                    description: "Majestic animals and nature-inspired designs",
                  },
                  "adventure-and-trekking-collections": {
                    title: "Adventure & Trekking Collection",
                    description: "Mountain peaks and outdoor expedition themes",
                  },
                  "travel-quotes": {
                    title: "Travel Quotes Collection",
                    description: "Inspiring words for the wandering soul",
                  },
                  "beach-vibes": {
                    title: "Beach Vibes Collection",
                    description: "Coastal living and ocean-inspired designs",
                  },
                };

                const sortedCollections = [...collections].sort((a, b) => {
                  const indexA = desiredOrder.indexOf(a.handle);
                  const indexB = desiredOrder.indexOf(b.handle);
                  const valA = indexA === -1 ? 999 : indexA;
                  const valB = indexB === -1 ? 999 : indexB;
                  return valA - valB;
                });

                return sortedCollections.map((col: any) => {
                  const meta = collectionMeta[col.handle] || {
                    title: col.title,
                    description: col.description || "Explore our premium selection",
                  };

                  return (
                    <Link key={col.id} href={`/collections/${encodeURIComponent(col.handle)}`} style={{ textDecoration: "none", display: "block" }}>
                      <div style={{ position: "relative", aspectRatio: "1/1", overflow: "hidden", borderRadius: "8px" }} className="img-hover-zoom">
                        <Image
                          src={getShopifyImageUrl(col.image?.url, 600) || "https://images.unsplash.com/photo-1594938298603-c8148c4b4266?w=600&q=80"}
                          alt={meta.title}
                          fill
                          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
                          style={{ objectFit: "cover" }}
                        />
                      </div>
                      <div style={{ textAlign: "center", marginTop: "0.75rem", padding: "0 0.5rem" }}>
                        <h3 style={{ fontFamily: "'Playfair Display', sans-serif", fontSize: "clamp(0.95rem, 1.2vw, 1.125rem)", fontWeight: 600, color: "#1E1E1E", marginBottom: "0.25rem" }}>
                          {meta.title}
                        </h3>
                        <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "clamp(0.75rem, 1vw, 0.8125rem)", color: "rgba(30,30,30,0.6)", lineHeight: "1.4" }}>
                          {meta.description}
                        </p>
                      </div>
                    </Link>
                  );
                });
              })()}
        </div>
      </div>
    </section>
  );
}
