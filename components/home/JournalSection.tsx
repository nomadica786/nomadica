"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getShopifyImageUrl } from "@/lib/images/shopifyImage";

const getCategoryLabel = (tags: string[]) => {
  if (!tags || tags.length === 0) return "Travel Tips";
  const tagList = tags.map(t => t.toLowerCase());
  if (tagList.includes("guides") || tagList.includes("guide")) return "Destination Guides";
  if (tagList.includes("adventure") || tagList.includes("hiking") || tagList.includes("stories")) return "Adventure Stories";
  if (tagList.includes("perspectives") || tagList.includes("tips") || tagList.includes("ideas")) return "Travel Tips";
  if (tagList.includes("destinations") || tagList.includes("japan") || tagList.includes("italy") || tagList.includes("switzerland") || tagList.includes("usa")) return "Destination Guides";
  return "Travel Tips";
};

interface JournalSectionProps {
  journalArticles: any[];
  loading: boolean;
}

export function JournalSection({ journalArticles, loading }: JournalSectionProps) {
  return (
    <section style={{ backgroundColor: "var(--sand)", padding: "6rem 1.5rem", borderBottom: "1px solid rgba(30,30,30,0.05)" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "3rem",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', sans-serif", fontSize: "clamp(2rem, 3.5vw, 2.5rem)", fontWeight: 600, color: "#1E1E1E", letterSpacing: "-0.01em" }}>
              Travel Articles & Inspiration
            </h2>
          </div>
          <Link href="/journal" style={{ textDecoration: "none" }}>
            <button
              style={{
                backgroundColor: "#c4a77d",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "4px",
                padding: "0.65rem 1.25rem",
                fontFamily: "'Montserrat', sans-serif",
                fontSize: "0.75rem",
                fontWeight: 600,
                letterSpacing: "0.08em",
                cursor: "pointer",
                transition: "background-color 0.3s ease, opacity 0.3s ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#b0936b"; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#c4a77d"; }}
            >
              VIEW ALL
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {journalArticles.length === 0 && loading
            ? [1, 2, 3].map((i) => (
                <div key={i} style={{ aspectRatio: "16/10", backgroundColor: "#F0F0F0", borderRadius: "8px", animation: "shimmer 1.5s infinite" }} />
              ))
            : journalArticles.map((art: any) => (
                <Link key={art.id} href={`/journal/${art.handle}`} style={{ textDecoration: "none", display: "block" }}>
                  <div className="journal-card">
                    <div className="journal-card-image-wrap" style={{ aspectRatio: "16/10", position: "relative", width: "100%", overflow: "hidden" }}>
                      <Image
                        src={getShopifyImageUrl(art.image?.url, 600) || "https://images.unsplash.com/photo-1594938298603-c8148c4b4266?w=600&q=80"}
                        alt={art.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        style={{ objectFit: "cover" }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          top: "1.25rem",
                          left: "1.25rem",
                          backgroundColor: "rgba(196, 167, 125, 0.85)",
                          color: "#FFFFFF",
                          padding: "0.35rem 0.75rem",
                          borderRadius: "3px",
                          fontFamily: "'Montserrat', sans-serif",
                          fontSize: "0.7rem",
                          fontWeight: 500,
                          letterSpacing: "0.02em",
                          zIndex: 10,
                        }}
                      >
                        {getCategoryLabel(art.tags)}
                      </div>
                    </div>
                    <div className="journal-card-body">
                      <h3
                        style={{
                          fontFamily: "'Montserrat', sans-serif",
                          fontSize: "1.25rem",
                          fontWeight: 400,
                          color: "#111111",
                          marginBottom: "0.75rem",
                          lineHeight: 1.4,
                        }}
                      >
                        {art.title}
                      </h3>
                      <p
                        style={{
                          fontFamily: "'Montserrat', sans-serif",
                          fontSize: "0.875rem",
                          color: "rgba(30,30,30,0.6)",
                          lineHeight: 1.6,
                          marginBottom: "1.25rem",
                        }}
                        className="line-clamp-2"
                      >
                        {art.excerpt}
                      </p>
                      <div
                        style={{
                          fontFamily: "'Montserrat', sans-serif",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          color: "#c4a77d",
                          letterSpacing: "0.05em",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.25rem",
                          textTransform: "uppercase",
                        }}
                      >
                        READ MORE <ArrowRight size={12} style={{ color: "#c4a77d" }} />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
}
