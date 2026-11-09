"use client";
import { ChevronDown } from "lucide-react";

export const AccordionItem = ({
  title,
  isOpen,
  onToggle,
  children
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) => {
  return (
    <div style={{ borderBottom: "1px solid rgba(30, 30, 30, 0.1)" }}>
      <button
        onClick={onToggle}
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1.125rem 0",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontFamily: "'Montserrat', sans-serif",
          fontSize: "0.875rem",
          fontWeight: 600,
          color: "#1E1E1E",
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          textAlign: "left"
        }}
      >
        {title}
        <ChevronDown
          size={16}
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0)",
            transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            color: "#1E1E1E"
          }}
        />
      </button>
      <div
        style={{
          display: "grid",
          gridTemplateRows: isOpen ? "1fr" : "0fr",
          transition: "grid-template-rows 300ms cubic-bezier(0.4, 0, 0.2, 1)",
          overflow: "hidden"
        }}
      >
        <div style={{ minHeight: "0px" }}>
          <div style={{ paddingBottom: "1.25rem", color: "rgba(30,30,30,0.7)", fontFamily: "'Montserrat', sans-serif", fontSize: "0.875rem", lineHeight: "1.6" }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
