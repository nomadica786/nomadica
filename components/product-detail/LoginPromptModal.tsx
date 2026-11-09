"use client";
import { Heart, ShoppingCart, X } from "lucide-react";

interface LoginPromptModalProps {
  loginPromptType: "cart" | "wishlist";
  setLoginPromptType: (type: "cart" | "wishlist" | null) => void;
  productName: string;
  handleLoginRedirect: () => void;
}

export function LoginPromptModal({
  loginPromptType,
  setLoginPromptType,
  productName,
  handleLoginRedirect,
}: LoginPromptModalProps) {
  return (
    <div
      onClick={() => setLoginPromptType(null)}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(4px)",
        zIndex: 10000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem"
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: "8px",
          maxWidth: "460px",
          width: "100%",
          padding: "2.5rem 2rem",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
          border: "1px solid rgba(0,0,0,0.06)",
          position: "relative",
          textAlign: "center"
        }}
      >
        {/* Close Button */}
        <button
          onClick={() => setLoginPromptType(null)}
          aria-label="Close"
          style={{
            position: "absolute",
            top: "1.25rem",
            right: "1.25rem",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "rgba(30,30,30,0.5)",
            padding: "4px"
          }}
        >
          <X size={20} />
        </button>

        {/* Icon */}
        {loginPromptType === "wishlist" ? (
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              backgroundColor: "#FDF2F2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.25rem",
              color: "#DC2626"
            }}
          >
            <Heart size={26} fill="#DC2626" color="#DC2626" />
          </div>
        ) : (
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              backgroundColor: "#F5F3F0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.25rem",
              color: "#1E1E1E"
            }}
          >
            <ShoppingCart size={24} />
          </div>
        )}

        <h3
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "1.5rem",
            fontWeight: 600,
            color: "#1E1E1E",
            margin: "0 0 0.5rem"
          }}
        >
          {loginPromptType === "wishlist" ? "Sign In to Save to Wishlist" : "Sign In to Add to Bag"}
        </h3>

        <p
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "0.85rem",
            color: "rgba(30,30,30,0.65)",
            lineHeight: "1.6",
            margin: "0 0 1.5rem"
          }}
        >
          {loginPromptType === "wishlist" ? (
            <>
              Please log in to your account to save <strong>{productName}</strong> to your wishlist. Once you sign in, it will be added to your wishlist automatically.
            </>
          ) : (
            <>
              Please log in to your account to add <strong>{productName}</strong> to your shopping bag. Your saved address and preferences will be autofilled automatically during checkout.
            </>
          )}
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <button
            onClick={handleLoginRedirect}
            className="btn-primary"
            style={{
              width: "100%",
              justifyContent: "center",
              padding: "0.85rem",
              fontSize: "0.85rem",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase"
            }}
          >
            Sign In to Continue
          </button>

          <button
            onClick={() => setLoginPromptType(null)}
            style={{
              width: "100%",
              padding: "0.75rem",
              background: "none",
              border: "none",
              fontFamily: "'Montserrat', sans-serif",
              fontSize: "0.8125rem",
              color: "rgba(30,30,30,0.5)",
              cursor: "pointer",
              textDecoration: "underline"
            }}
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
}
