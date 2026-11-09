"use client";
import { useState } from "react";
import { AccordionItem } from "./AccordionItem";

export function ProductAccordions() {
  const [openAccordion, setOpenAccordion] = useState<Record<string, boolean>>({
    details: false,
    sizeChart: false,
    shipping: false,
    usage: false,
  });

  const toggleAccordion = (key: string) => {
    setOpenAccordion(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div style={{ borderTop: "1px solid rgba(30, 30, 30, 0.1)" }}>
      <AccordionItem
        title="Product Details"
        isOpen={openAccordion.details}
        onToggle={() => toggleAccordion("details")}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
          <div>Unisex T-Shirts</div>
          <div>100% Cotton</div>
          <div>Premium quality</div>
          <div>Soft, breathable fabric</div>
          <div>Durable print that lasts</div>
        </div>
      </AccordionItem>

      <AccordionItem
        title="Size Chart"
        isOpen={openAccordion.sizeChart}
        onToggle={() => toggleAccordion("sizeChart")}
      >
        <div style={{ paddingTop: "0.5rem" }}>
          <img
            src="/Size_Chart.jpg"
            alt="Size Chart"
            style={{ width: "100%", height: "auto", borderRadius: "4px" }}
          />
        </div>
      </AccordionItem>

      <AccordionItem
        title="Shipping & Delivery"
        isOpen={openAccordion.shipping}
        onToggle={() => toggleAccordion("shipping")}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
          <div>Orders are processed within 2–3 business days</div>
          <div>Delivery within 5–7 business days</div>
          <div>3-days return policy</div>
        </div>
      </AccordionItem>

      <AccordionItem
        title="Usage Instructions"
        isOpen={openAccordion.usage}
        onToggle={() => toggleAccordion("usage")}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
          <div>Wash the T-shirt inside out</div>
          <div>Do not twist or wring the t-shirt while drying (this may damage the print)</div>
          <div>Do not tumble dry</div>
          <div>Iron inside out and do not use iron directly on the print</div>
        </div>
      </AccordionItem>
    </div>
  );
}
