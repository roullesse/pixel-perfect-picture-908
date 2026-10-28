import { describe, expect, it } from "vitest";
import { ACCEPTED_PAYMENT_METHODS, PAYMENT_METHODS } from "@/lib/products";

describe("Publicly advertised payment methods", () => {
  it("lists only PayPal then Solana on public pages, in that order", () => {
    expect(ACCEPTED_PAYMENT_METHODS.map((m) => m.id)).toEqual(["paypal", "sol"]);
    expect(ACCEPTED_PAYMENT_METHODS.map((m) => m.label)).toEqual(["PayPal", "Crypto — Solana (SOL)"]);
  });
  it("never advertises card payment as accepted", () => {
    const text = ACCEPTED_PAYMENT_METHODS.map((m) => m.label).join(" ").toLowerCase();
    expect(text).not.toContain("stripe");
    expect(text).not.toContain("bancaire");
  });
  it("keeps the payment page's own method list untouched", () => {
    expect(PAYMENT_METHODS.map((m) => m.id)).toEqual(["paypal", "sol", "stripe"]);
  });
});
