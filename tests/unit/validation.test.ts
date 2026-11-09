import crypto from "crypto";
import { describe, expect, it } from "vitest";
import { CheckoutError, readShipping, verifySignature } from "@/lib/checkout/validation";

const SECRET = "test_secret";
const sign = (orderId: string, paymentId: string) =>
  crypto.createHmac("sha256", SECRET).update(`${orderId}|${paymentId}`).digest("hex");

describe("verifySignature", () => {
  it("accepts a correct Razorpay signature", () => {
    expect(verifySignature("order_1", "pay_1", sign("order_1", "pay_1"), SECRET)).toBe(true);
  });

  it("rejects a signature for a different payment", () => {
    expect(verifySignature("order_1", "pay_2", sign("order_1", "pay_1"), SECRET)).toBe(false);
  });

  it("rejects malformed signatures without throwing", () => {
    expect(verifySignature("order_1", "pay_1", "short", SECRET)).toBe(false);
    expect(verifySignature("order_1", "pay_1", "", SECRET)).toBe(false);
  });
});

describe("readShipping", () => {
  const valid = {
    email: "  Traveler@Example.com ",
    firstName: "Asha",
    lastName: "Rao",
    address1: "12 MG Road",
    city: "Chennai",
    province: "Tamil Nadu",
    zip: "600001",
  };

  it("trims and normalises valid details", () => {
    const details = readShipping(valid);
    expect(details.email).toBe("traveler@example.com");
    expect(details.address2).toBe("");
  });

  it("rejects an invalid email", () => {
    expect(() => readShipping({ ...valid, email: "not-an-email" })).toThrow(CheckoutError);
  });

  it("rejects a PIN code that is not 6 digits", () => {
    expect(() => readShipping({ ...valid, zip: "1234" })).toThrow(/PIN code/);
  });

  it("rejects missing required fields", () => {
    expect(() => readShipping({ ...valid, city: "" })).toThrow(/city/);
  });

  it("ignores non-string values", () => {
    expect(() => readShipping({ ...valid, firstName: { $ne: "" } })).toThrow(/firstName/);
  });
});
