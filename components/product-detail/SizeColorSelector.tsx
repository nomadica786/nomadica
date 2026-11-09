"use client";
import { parseProduct } from "@/utils/productGroup";
import type { ProductDetails } from "./productDetailUtils";

const isWhiteColor = (colorHex: string) => {
  if (!colorHex) return false;
  const normalized = colorHex.trim().toLowerCase();
  return normalized === "#ffffff" || normalized === "white" || normalized === "#fff";
};

interface SizeColorSelectorProps {
  product: ProductDetails;
  selectedSize: string;
  setSelectedSize: (size: string) => void;
  uniqueColorVariations: any[];
  activeVariant: any;
  hoveredSwatchId: string | null;
  isVariantActive: (v: any) => boolean;
  handleColorSelect: (v: any, idx: number) => void;
  setHoveredColorImage: (img: string | null) => void;
  setHoveredSwatchId: (id: string | null) => void;
}

export function SizeColorSelector({
  product,
  selectedSize,
  setSelectedSize,
  uniqueColorVariations,
  activeVariant,
  hoveredSwatchId,
  isVariantActive,
  handleColorSelect,
  setHoveredColorImage,
  setHoveredSwatchId,
}: SizeColorSelectorProps) {
  return (
    <>
      {/* Size */}
      <div style={{ marginBottom: "2.25rem" }}>
        <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.8125rem", fontWeight: 700, color: "#1E1E1E", textTransform: "uppercase", marginBottom: "0.875rem", letterSpacing: "0.05em" }}>
          SIZE
        </p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {["XS - 36", "S - 38", "M - 40", "L - 42", "XL - 44", "XXL - 46"].map((size) => {
            const isSelected = selectedSize === size;
            return (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                style={{
                  height: "44px",
                  padding: "0 1.25rem",
                  border: isSelected ? "1.5px solid #C1A886" : "1px solid rgba(30, 30, 30, 0.4)",
                  backgroundColor: isSelected ? "#C1A886" : "#FFFFFF",
                  color: isSelected ? "#FFFFFF" : "#1E1E1E",
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  borderRadius: "4px",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color */}
      <div style={{ marginBottom: "2.25rem" }}>
        <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.8125rem", fontWeight: 700, color: "#1E1E1E", textTransform: "uppercase", marginBottom: "0.875rem", letterSpacing: "0.05em" }}>
          COLOR: <span style={{ fontWeight: 400, color: "rgba(30,30,30,0.6)" }}>
            {hoveredSwatchId
              ? uniqueColorVariations.find((v) => v.id === hoveredSwatchId)?.colorName
              : (activeVariant?.colorName || parseProduct({ name: product.rawName }).colorName)}
          </span>
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
          {uniqueColorVariations.map((v, idx) => {
            const isCurrent = isVariantActive(v);
            const isHovered = hoveredSwatchId === v.id;
            return (
              <button
                key={v.id || idx}
                onClick={() => handleColorSelect(v, idx)}
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  backgroundColor: v.colorHex,
                  border: isWhiteColor(v.colorHex) ? "1px solid rgba(30,30,30,0.2)" : "1px solid rgba(0,0,0,0.08)",
                  outline: isCurrent ? "2px solid #1E1E1E" : (isHovered ? "2px solid rgba(30,30,30,0.4)" : "none"),
                  outlineOffset: "3px",
                  cursor: "pointer",
                  padding: 0,
                  transform: isCurrent ? "scale(1.08)" : (isHovered ? "scale(1.1)" : "scale(1)"),
                  transition: "transform 0.2s ease, outline 0.2s ease",
                  boxShadow: isCurrent ? "0 2px 8px rgba(0,0,0,0.15)" : "0 1px 4px rgba(0,0,0,0.1)",
                }}
                title={v.colorName}
                onMouseEnter={() => {
                  setHoveredSwatchId(v.id);
                  setHoveredColorImage(v.image);
                }}
                onMouseLeave={() => {
                  setHoveredSwatchId(null);
                  setHoveredColorImage(null);
                }}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
