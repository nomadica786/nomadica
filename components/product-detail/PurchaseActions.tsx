"use client";
import { ShoppingCart } from "lucide-react";

interface PurchaseActionsProps {
  quantity: number;
  setQuantity: (q: number) => void;
  cartAdding: boolean;
  handleAddToBag: () => void;
  handleBuyNow: () => void;
}

export function PurchaseActions({
  quantity,
  setQuantity,
  cartAdding,
  handleAddToBag,
  handleBuyNow,
}: PurchaseActionsProps) {
  return (
    <>
      {/* Quantity + Add to Cart */}
      <div style={{ marginBottom: "1rem" }}>
        <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.8125rem", fontWeight: 700, color: "#1E1E1E", textTransform: "uppercase", marginBottom: "0.875rem", letterSpacing: "0.05em" }}>
          QUANTITY
        </p>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              style={{
                width: "46px",
                height: "46px",
                border: "1px solid rgba(30, 30, 30, 0.2)",
                backgroundColor: "#FFFFFF",
                cursor: "pointer",
                fontSize: "1.25rem",
                color: "#1E1E1E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "4px",
                transition: "border-color 0.2s",
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "#1E1E1E"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(30, 30, 30, 0.2)"}
            >
              −
            </button>
            <span
              style={{
                width: "40px",
                textAlign: "center",
                fontFamily: "'Montserrat', sans-serif",
                fontSize: "0.9375rem",
                fontWeight: 600,
                color: "#1E1E1E",
              }}
            >
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              style={{
                width: "46px",
                height: "46px",
                border: "1px solid rgba(30, 30, 30, 0.2)",
                backgroundColor: "#FFFFFF",
                cursor: "pointer",
                fontSize: "1.25rem",
                color: "#1E1E1E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "4px",
                transition: "border-color 0.2s",
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "#1E1E1E"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(30, 30, 30, 0.2)"}
            >
              +
            </button>
          </div>

          <button
            onClick={handleAddToBag}
            disabled={cartAdding}
            style={{
              flex: 1,
              height: "46px",
              backgroundColor: "#C1A886",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              fontFamily: "'Montserrat', sans-serif",
              fontSize: "0.875rem",
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
              opacity: cartAdding ? 0.7 : 1,
              transition: "background-color 0.2s ease",
            }}
            onMouseEnter={(e) => {
              if (!cartAdding) (e.currentTarget as HTMLElement).style.backgroundColor = "#A88E6D";
            }}
            onMouseLeave={(e) => {
              if (!cartAdding) (e.currentTarget as HTMLElement).style.backgroundColor = "#C1A886";
            }}
          >
            <ShoppingCart size={16} />
            {cartAdding ? "ADDING..." : "ADD TO CART"}
          </button>
        </div>
      </div>

      {/* Buy Now */}
      <button
        onClick={handleBuyNow}
        style={{
          width: "100%",
          height: "50px",
          backgroundColor: "#1E1E1E",
          color: "#FFFFFF",
          border: "none",
          borderRadius: "4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Montserrat', sans-serif",
          fontSize: "0.875rem",
          fontWeight: 600,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          cursor: "pointer",
          marginBottom: "2.5rem",
          transition: "background-color 0.2s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = "#000000";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = "#1E1E1E";
        }}
      >
        BUY NOW
      </button>
    </>
  );
}
