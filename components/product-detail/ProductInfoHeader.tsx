import Link from "next/link";
import type { ProductDetails } from "./productDetailUtils";

interface ProductInfoHeaderProps {
  product: ProductDetails;
  markupPrice: number;
  markupDiscount: number;
}

export function ProductInfoHeader({ product, markupPrice, markupDiscount }: ProductInfoHeaderProps) {
  return (
    <>
      {/* Breadcrumb */}
      <div style={{ marginBottom: "1.25rem" }}>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
          {["Home", "Shop", product.name].map((crumb, i, arr) => (
            <span key={crumb} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Link
                href={i === 0 ? "/" : i === 1 ? "/shop" : "#"}
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "0.8125rem",
                  color: i === arr.length - 1 ? "#1E1E1E" : "rgba(30,30,30,0.5)",
                  textDecoration: "none",
                  fontWeight: i === arr.length - 1 ? 500 : 400,
                }}
              >
                {crumb}
              </Link>
              {i < arr.length - 1 && (
                <span style={{ color: "rgba(30,30,30,0.3)", fontSize: "0.75rem" }}>/</span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Product Title */}
      <h1
        style={{
          fontFamily: "'Playfair Display', sans-serif",
          fontSize: "clamp(2rem, 3.2vw, 2.75rem)",
          fontWeight: 600,
          color: "#1E1E1E",
          letterSpacing: "-0.01em",
          marginBottom: "0.75rem",
          lineHeight: 1.15,
        }}
      >
        {product.name}
      </h1>

      {/* Price */}
      <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem", marginBottom: "0.25rem" }}>
        <span
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "1.75rem",
            fontWeight: 700,
            color: "#1E1E1E",
          }}
        >
          ₹{product.price.toLocaleString("en-IN")}
        </span>
        <span
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "1.125rem",
            color: "rgba(30,30,30,0.35)",
            textDecoration: "line-through",
          }}
        >
          ₹{markupPrice.toLocaleString("en-IN")}
        </span>
        <span
          style={{
            backgroundColor: "#1C3F30",
            color: "#FFFFFF",
            padding: "0.25rem 0.625rem",
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "0.75rem",
            fontWeight: 700,
            borderRadius: "3px",
          }}
        >
          {markupDiscount}% OFF
        </span>
      </div>
      <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.75rem", color: "rgba(30,30,30,0.45)", margin: "0 0 2.25rem 0" }}>
        Taxes Included
      </p>
    </>
  );
}
