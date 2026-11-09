const testimonials = [
  {
    name: "Priya S.",
    review: "Absolutely love my tee! The quality is exceptional and the design is stunning. Gets compliments everywhere I go. The fabric is incredibly soft and breathable, perfect for everyday wear.",
    verified: true
  },
  {
    name: "Arjun K.",
    review: "Finally found travel-themed shirts that don't look cheesy! The fabric is soft, print quality is perfect. Ordered three more!",
    verified: true
  },
  {
    name: "Kevin D.",
    review: "Great quality and fast shipping. This is my new favorite tee. Love supporting a brand that celebrates travel!",
    verified: true
  },
  {
    name: "Rohan P.",
    review: "Bought this for a trip and it was the perfect conversation starter. Everyone wanted to know where I got it. The material holds up really well even after multiple washes.",
    verified: false
  }
];

export function TestimonialsSection({ bgTint }: { bgTint?: boolean } = {}) {
  return (
    <section
      className="testimonials-section"
      style={{
        position: "relative",
        width: "100%",
        height: "700px",
        backgroundImage: "url('/testimonials-bg.jpg')",
        backgroundColor: bgTint ? "#F5F3F0" : "transparent",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        alignItems: "center",
        padding: "4rem 1.5rem",
        boxSizing: "border-box",
        overflow: "hidden"
      }}
    >
      <style>{`
        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
          width: 100%;
          max-width: 800px;
        }
        .testimonial-card {
          background-color: #FFFFFF;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          border: 1px solid rgba(30,30,30,0.03);
          box-sizing: border-box;
          transition: transform 0.4s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.4s cubic-bezier(0.25, 1, 0.5, 1);
          transform: translateY(0);
        }
        .testimonial-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
        }
        @media (max-width: 991px) {
          .testimonials-grid {
            max-width: 100%;
          }
        }
        @media (max-width: 768px) {
          .testimonials-section {
            height: auto !important;
            min-height: auto !important;
            padding: 3rem 1rem !important;
          }
          .testimonials-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div style={{ maxWidth: "1400px", width: "100%", margin: "0 auto" }}>
        {/* Title */}
        <h2
          style={{
            fontFamily: "'Playfair Display', sans-serif",
            fontSize: "clamp(2.25rem, 4vw, 2.75rem)",
            fontWeight: 600,
            color: "#1E1E1E",
            letterSpacing: "-0.02em",
            marginBottom: "2.5rem",
            textAlign: "left"
          }}
        >
          What Travelers Say
        </h2>

        {/* 2x2 Grid */}
        <div className="testimonials-grid">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="testimonial-card"
            >
              {/* Stars */}
              <div style={{ display: "flex", gap: "2px", marginBottom: "0.75rem" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="#388E3C"
                    stroke="#388E3C"
                    strokeWidth="1"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>

              {/* Review Text */}
              <p
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "0.875rem",
                  lineHeight: "1.6",
                  color: "rgba(30, 30, 30, 0.8)",
                  fontStyle: "italic",
                  margin: "0 0 1rem 0",
                }}
              >
                &quot;{t.review}&quot;
              </p>

              {/* Author & Verification */}
              <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
                <span
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: "0.875rem",
                    fontWeight: 700,
                    color: "#1E1E1E"
                  }}
                >
                  {t.name}
                </span>
                {t.verified && (
                  <span
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: "0.75rem",
                      color: "rgba(30, 30, 30, 0.4)",
                      marginTop: "2px"
                    }}
                  >
                    Verified Purchase
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
