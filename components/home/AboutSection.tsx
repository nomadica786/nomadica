"use client";
import Link from "next/link";
import Image from "next/image";

export function AboutSection() {
  return (
    <section style={{ backgroundColor: "#F5F3F0", padding: "clamp(2rem, 1vw, 6rem) 1.5rem" }}>
      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center"
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
        {/* Left Column: Image */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "clamp(250px, 34vw, 570px)",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          <Image
            src="/About-us.jpg"
            alt="About Nomadica"
            fill
            sizes="(max-width: 768px) 80vw, 40vw"
            style={{ objectFit: "cover" }}
            priority
          />
        </div>

        {/* Right Column: Content */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <h2
            style={{
              fontFamily: "'Playfair Display', sans-serif",
              fontSize: "clamp(2rem, 3.5vw, 2.5rem)",
              fontWeight: 600,
              color: "#1E1E1E",
              lineHeight: 1.4,
              letterSpacing: "-0.01em",
              margin: 0,
            }}
          >
            About Nomadica
          </h2>

          <p
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: "0.95rem",
              color: "rgba(30, 30, 30, 0.7)",
              lineHeight: 1.8,
              margin: 0,
            }}
          >
            Born from a passion for travel and timeless design, Nomadica celebrates the spirit of exploration through premium apparel. Each piece is thoughtfully crafted to reflect the beauty of destinations, wildlife, and adventures that inspire us to wander.
          </p>

          <p
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: "0.95rem",
              color: "rgba(30, 30, 30, 0.7)",
              lineHeight: 1.8,
              margin: 0,
              marginBottom: "0.5rem",
            }}
          >
            We believe in quality over quantity, sustainability over fast fashion, and designs that tell stories.
          </p>

          {/* List Features */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", marginBottom: "1rem" }}>
            {/* Item 1 */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "1.5rem",
                paddingLeft: "1rem",
                borderLeft: "2px solid #c4a77d",
              }}
            >
              <span
                style={{
                  flex: "0 0 155px",
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "1.2rem",
                  fontWeight: 600,
                  color: "#1E1E1E",
                  lineHeight: 1.2,
                }}
              >
                Premium Quality
              </span>
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "0.9rem",
                  color: "rgba(30, 30, 30, 0.6)",
                  lineHeight: 1.4,
                }}
              >
                Soft, durable fabrics that feel as good as they look
              </span>
            </div>

            {/* Item 2 */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "1.5rem",
                paddingLeft: "1rem",
                borderLeft: "2px solid #c4a77d",
              }}
            >
              <span
                style={{
                  flex: "0 0 160px",
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "1.2rem",
                  fontWeight: 600,
                  color: "#1E1E1E",
                  lineHeight: 1.2,
                }}
              >
                Unique Designs
              </span>
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "0.9rem",
                  color: "rgba(30, 30, 30, 0.6)",
                  lineHeight: 1.4,
                }}
              >
                Original artwork celebrating travel and adventure
              </span>
            </div>
          </div>

          <div>
            <Link href="/brand/about" style={{ textDecoration: "none" }}>
              <button
                style={{
                  backgroundColor: "#c4a77d",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "4px",
                  padding: "0.85rem 2rem",
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  cursor: "pointer",
                  transition: "background-color 0.3s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#b0936b"; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#c4a77d"; }}
              >
                LEARN MORE ABOUT US
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
