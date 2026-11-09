// components/orders/CancelOrderDialog.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { CANCEL_NOTE_MAX, CANCEL_REASONS } from "@/lib/orders/cancellation";

export interface CancelDialogOrder {
  id: string;
  orderNumber: string;
  total: number;
  isPrepaid: boolean;
}

interface Props {
  order: CancelDialogOrder;
  onClose: () => void;
  /** Sends the cancel request; throws with a customer-facing message on failure. */
  onConfirm: (reason: string, note: string) => Promise<void>;
}

const font = "'Montserrat', sans-serif";

export function CancelOrderDialog({ order, onClose, onConfirm }: Props) {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);

  // Close on Escape (unless a request is in flight) and keep focus inside the dialog.
  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const submit = async () => {
    if (!reason) {
      setError("Please choose a reason.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onConfirm(reason, note);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel this order. Please try again.");
      setBusy(false);
    }
  };

  const amount = `₹${order.total.toLocaleString("en-IN")}`;

  return (
    <div
      onClick={() => !busy && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        zIndex: 1000,
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-order-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: "8px",
          width: "100%",
          maxWidth: "460px",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "1.75rem",
          boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
          outline: "none",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
          <h2 id="cancel-order-title" style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.35rem", fontWeight: 600, margin: 0, color: "#1E1E1E" }}>
            Cancel order {order.orderNumber}?
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            style={{ background: "none", border: "none", cursor: busy ? "default" : "pointer", padding: 4, color: "rgba(30,30,30,0.6)" }}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontFamily: font, fontSize: "0.85rem", lineHeight: 1.6, color: "rgba(30,30,30,0.75)", margin: "0 0 1.25rem" }}>
          {order.isPrepaid
            ? `You paid online, so we will refund ${amount} to your original payment method. Refunds usually arrive within 5–7 working days.`
            : "This is a cash-on-delivery order, so there is nothing to pay or refund."}
        </p>

        <fieldset style={{ border: "none", padding: 0, margin: "0 0 1rem" }}>
          <legend style={{ fontFamily: font, fontSize: "0.8rem", fontWeight: 600, color: "#1E1E1E", marginBottom: "0.6rem" }}>
            Why are you cancelling?
          </legend>
          <div style={{ display: "grid", gap: "0.4rem" }}>
            {CANCEL_REASONS.map((r) => (
              <label
                key={r.value}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  padding: "0.6rem 0.75rem",
                  border: `1px solid ${reason === r.value ? "#C4B5A0" : "rgba(0,0,0,0.1)"}`,
                  backgroundColor: reason === r.value ? "rgba(196,181,160,0.08)" : "transparent",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontFamily: font,
                  fontSize: "0.85rem",
                  color: "#1E1E1E",
                }}
              >
                <input
                  type="radio"
                  name="cancel-reason"
                  value={r.value}
                  checked={reason === r.value}
                  onChange={() => {
                    setReason(r.value);
                    setError("");
                  }}
                  disabled={busy}
                  style={{ accentColor: "#6B4E37" }}
                />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label style={{ display: "block", fontFamily: font, fontSize: "0.8rem", fontWeight: 600, color: "#1E1E1E", marginBottom: "0.4rem" }}>
          Anything else we should know? <span style={{ fontWeight: 400, color: "rgba(30,30,30,0.5)" }}>(optional)</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, CANCEL_NOTE_MAX))}
            disabled={busy}
            rows={3}
            style={{
              display: "block",
              width: "100%",
              marginTop: "0.4rem",
              padding: "0.6rem 0.75rem",
              border: "1px solid rgba(0,0,0,0.12)",
              borderRadius: "4px",
              fontFamily: font,
              fontSize: "0.85rem",
              fontWeight: 400,
              resize: "vertical",
              boxSizing: "border-box",
            }}
          />
        </label>

        {error && (
          <p role="alert" style={{ fontFamily: font, fontSize: "0.8rem", color: "rgb(180,60,60)", margin: "0.75rem 0 0", lineHeight: 1.5 }}>
            {error}
          </p>
        )}

        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end", marginTop: "1.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            style={{
              padding: "0.65rem 1.25rem",
              backgroundColor: "#FFFFFF",
              border: "1px solid rgba(0,0,0,0.15)",
              borderRadius: "4px",
              fontFamily: font,
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "#1E1E1E",
              cursor: busy ? "default" : "pointer",
            }}
          >
            Keep order
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            style={{
              padding: "0.65rem 1.25rem",
              backgroundColor: busy ? "rgba(185,28,28,0.6)" : "#B91C1C",
              border: "none",
              borderRadius: "4px",
              fontFamily: font,
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "#FFFFFF",
              cursor: busy ? "default" : "pointer",
            }}
          >
            {busy ? "Cancelling…" : "Cancel order"}
          </button>
        </div>
      </div>
    </div>
  );
}
