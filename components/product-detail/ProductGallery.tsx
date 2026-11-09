"use client";
import Image from "next/image";
import { Heart } from "lucide-react";
import { getShopifyImageUrl } from "@/lib/images/shopifyImage";
import type { ProductDetails } from "./productDetailUtils";

interface ProductGalleryProps {
  product: ProductDetails;
  hasMockup: boolean;
  isViewingMockup: boolean;
  hoveredColorImage: string | null;
  hoveredSwatchId: string | null;
  uniqueColorVariations: any[];
  activeDisplayImage: string;
  wishlisted: boolean;
  isVariantActive: (v: any) => boolean;
  handleColorSelect: (v: any, idx: number) => void;
  setHoveredColorImage: (img: string | null) => void;
  setHoveredSwatchId: (id: string | null) => void;
  onMockupClick: () => void;
  onOpenLightbox: () => void;
  handleWishlistToggle: () => void;
}

export function ProductGallery({
  product,
  hasMockup,
  isViewingMockup,
  hoveredColorImage,
  hoveredSwatchId,
  uniqueColorVariations,
  activeDisplayImage,
  wishlisted,
  isVariantActive,
  handleColorSelect,
  setHoveredColorImage,
  setHoveredSwatchId,
  onMockupClick,
  onOpenLightbox,
  handleWishlistToggle,
}: ProductGalleryProps) {
  return (
    <div
      className="product-detail-sticky-left"
      style={{
        display: "flex",
        gap: "1.25rem",
        alignItems: "flex-start",
        width: "100%",
      }}
    >
      {/* Vertical Thumbnail Strip: Mockup photo first, then all available color variants */}
      <div
        className="hide-scrollbar"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.625rem",
          width: "64px",
          flexShrink: 0,
          maxHeight: "calc(100vh - 130px)",
          overflowY: "auto",
        }}
      >
        {/* Mockup photo is only shown if product has a mockup */}
        {hasMockup && product.images && product.images[0] && (
          <button
            onClick={onMockupClick}
            style={{
              width: "64px",
              height: "auto",
              aspectRatio: "3/4",
              overflow: "hidden",
              borderRadius: "6px",
              border: (isViewingMockup && !hoveredColorImage) ? "2px solid #C1A886" : "1px solid rgba(30, 30, 30, 0.2)",
              cursor: "pointer",
              padding: 0,
              background: "#FFFFFF",
              position: "relative",
              transition: "border-color 0.2s ease, transform 0.2s ease",
              flexShrink: 0,
            }}
            title="Lifestyle mockup photo"
            onMouseEnter={(e) => {
              if (!isViewingMockup || !!hoveredColorImage) (e.currentTarget as HTMLElement).style.borderColor = "#1E1E1E";
            }}
            onMouseLeave={(e) => {
              if (!isViewingMockup || !!hoveredColorImage) (e.currentTarget as HTMLElement).style.borderColor = "rgba(30, 30, 30, 0.2)";
            }}
          >
            <Image
              src={getShopifyImageUrl(product.images[0], 160)}
              alt="Lifestyle mockup"
              fill
              sizes="64px"
              style={{ objectFit: "cover" }}
            />
          </button>
        )}

        {/* All available color variants */}
        {uniqueColorVariations.map((v, idx) => {
          const isCurrentProduct = isVariantActive(v);
          const isSelected = (isCurrentProduct && !isViewingMockup && !hoveredColorImage) || hoveredSwatchId === v.id;

          return (
            <button
              key={v.id || idx}
              onClick={() => handleColorSelect(v, idx)}
              onMouseEnter={() => {
                setHoveredColorImage(v.image);
                setHoveredSwatchId(v.id);
              }}
              onMouseLeave={() => {
                setHoveredColorImage(null);
                setHoveredSwatchId(null);
              }}
              style={{
                width: "64px",
                height: "auto",
                aspectRatio: "3/4",
                overflow: "hidden",
                borderRadius: "6px",
                border: isSelected ? "2px solid #C1A886" : "1px solid rgba(30, 30, 30, 0.2)",
                boxShadow: isSelected ? "0 0 0 1px #C1A886" : "none",
                cursor: "pointer",
                padding: 0,
                background: "#FFFFFF",
                position: "relative",
                transition: "border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease",
                flexShrink: 0,
              }}
              title={v.colorName}
            >
              <Image
                src={getShopifyImageUrl(v.image, 160)}
                alt={v.colorName}
                fill
                sizes="64px"
                style={{ objectFit: "cover" }}
              />
            </button>
          );
        })}
      </div>

      {/* Main Image */}
      <div style={{ flexGrow: 1, minWidth: 0 }}>
        <div
          onClick={onOpenLightbox}
          style={{
            position: "relative",
            aspectRatio: "3/4",
            maxHeight: "calc(100vh - 130px)",
            overflow: "hidden",
            backgroundColor: "#FFFFFF",
            borderRadius: "10px",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.06)",
            cursor: "zoom-in",
          }}
          title="Click to expand"
        >
          <Image
            src={getShopifyImageUrl(activeDisplayImage, 1000)}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 700px"
            style={{ objectFit: "cover", transition: "opacity 0.3s ease" }}
          />

          {/* Floating Bestseller Badge */}
          <div
            style={{
              position: "absolute",
              top: "16px",
              left: "16px",
              backgroundColor: "#1E1E1E",
              color: "#FFFFFF",
              fontFamily: "'Montserrat', sans-serif",
              fontSize: "0.6875rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              padding: "0.35rem 0.75rem",
              borderRadius: "4px",
              zIndex: 5,
            }}
          >
            {product.badge || "BESTSELLER"}
          </div>

          {/* Floating Wishlist Heart Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleWishlistToggle();
            }}
            style={{
              position: "absolute",
              top: "16px",
              right: "16px",
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
              zIndex: 5,
              transition: "transform 0.2s ease"
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "scale(1.1)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "scale(1)";
            }}
            aria-label="Toggle wishlist"
          >
            <Heart
              size={20}
              fill={wishlisted ? "#E53935" : "none"}
              color={wishlisted ? "#E53935" : "#1E1E1E"}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
