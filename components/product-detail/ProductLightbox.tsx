"use client";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { getShopifyImageUrl } from "@/lib/images/shopifyImage";

interface ProductLightboxProps {
  lightboxImages: string[];
  lightboxVariantIndex: number;
  activeDisplayImage: string;
  productName: string;
  handleCloseLightbox: () => void;
  handlePrevLightbox: () => void;
  handleNextLightbox: () => void;
}

export function ProductLightbox({
  lightboxImages,
  lightboxVariantIndex,
  activeDisplayImage,
  productName,
  handleCloseLightbox,
  handlePrevLightbox,
  handleNextLightbox,
}: ProductLightboxProps) {
  return (
    <div
      onClick={() => handleCloseLightbox()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
      }}
    >
      {/* Close (Cross) Icon in Top Right */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleCloseLightbox();
        }}
        aria-label="Close image popup"
        style={{
          position: "absolute",
          top: "24px",
          right: "24px",
          width: "48px",
          height: "48px",
          borderRadius: "50%",
          backgroundColor: "rgba(255, 255, 255, 0.12)",
          border: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: "#FFFFFF",
          zIndex: 10001,
          transition: "background-color 0.2s ease, transform 0.2s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255, 255, 255, 0.25)";
          (e.currentTarget as HTMLElement).style.transform = "scale(1.08)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255, 255, 255, 0.12)";
          (e.currentTarget as HTMLElement).style.transform = "scale(1)";
        }}
      >
        <X size={28} color="#FFFFFF" strokeWidth={2.5} />
      </button>

      {/* Chevron Previous Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          handlePrevLightbox();
        }}
        aria-label="Previous color variant"
        style={{
          position: "absolute",
          left: "24px",
          top: "50%",
          transform: "translateY(-50%)",
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          backgroundColor: "rgba(255, 255, 255, 0.15)",
          border: "1px solid rgba(255, 255, 255, 0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: "#FFFFFF",
          zIndex: 10001,
          backdropFilter: "blur(8px)",
          transition: "background-color 0.2s ease, transform 0.2s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255, 255, 255, 0.3)";
          (e.currentTarget as HTMLElement).style.transform = "translateY(-50%) scale(1.08)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255, 255, 255, 0.15)";
          (e.currentTarget as HTMLElement).style.transform = "translateY(-50%) scale(1)";
        }}
      >
        <ChevronLeft size={36} color="#FFFFFF" strokeWidth={2.5} />
      </button>

      {/* Chevron Next Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleNextLightbox();
        }}
        aria-label="Next color variant"
        style={{
          position: "absolute",
          right: "24px",
          top: "50%",
          transform: "translateY(-50%)",
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          backgroundColor: "rgba(255, 255, 255, 0.15)",
          border: "1px solid rgba(255, 255, 255, 0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: "#FFFFFF",
          zIndex: 10001,
          backdropFilter: "blur(8px)",
          transition: "background-color 0.2s ease, transform 0.2s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255, 255, 255, 0.3)";
          (e.currentTarget as HTMLElement).style.transform = "translateY(-50%) scale(1.08)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255, 255, 255, 0.15)";
          (e.currentTarget as HTMLElement).style.transform = "translateY(-50%) scale(1)";
        }}
      >
        <ChevronRight size={36} color="#FFFFFF" strokeWidth={2.5} />
      </button>

      {/* Center Content Container: Occupies the whole space */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          maxWidth: "92vw",
          maxHeight: "92vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          userSelect: "none",
        }}
      >
        <img
          key={lightboxImages[lightboxVariantIndex] || activeDisplayImage}
          src={getShopifyImageUrl(
            lightboxImages[lightboxVariantIndex] || activeDisplayImage,
            1600
          )}
          alt={productName}
          style={{
            maxHeight: "90vh",
            maxWidth: "90vw",
            width: "auto",
            height: "auto",
            objectFit: "contain",
            borderRadius: "8px",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.7)",
            display: "block",
          }}
        />
      </div>
    </div>
  );
}
