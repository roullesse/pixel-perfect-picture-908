import { describe, expect, it, vi } from "vitest";
import { matchesArea, paidStats, track } from "@/lib/funnel";

describe("Catalogue public", () => {
  const area = { name: "Rhône-Alpes", code: "69", spot_count: 7 };
  it("accepte les accents, espaces et codes", () => {
    for (const q of ["rhone alpes", "Rhône", " 69 ", ""])
      expect(matchesArea(area, q)).toBe(true);
    expect(matchesArea(area, "Paris")).toBe(false);
  });
  it("écarte les territoires vides", () => {
    expect(matchesArea({ ...area, spot_count: "0" }, "")).toBe(false);
  });
});

describe("Ventes", () => {
  it("ne compte que les montants validés", () => {
    expect(
      paidStats([
        { status: "paid", amount: 5.5 },
        { status: "paid", amount: 12.3 },
        { status: "pending", amount: 35 },
        { status: "rejected", amount: 25 },
      ]),
    ).toEqual({ count: 2, total: 17.8, average: 8.9 });
  });
  it("évite une moyenne artificielle", () => {
    expect(paidStats([]).average).toBeNull();
  });
  it("ne transmet que l’étape et le produit dans la page", () => {
    const listener = vi.fn();
    window.addEventListener("urbex:funnel", listener, { once: true });
    track("payment_declared", "pays");
    expect(listener.mock.calls[0]?.[0].detail).toEqual({
      step: "payment_declared",
      product: "pays",
    });
  });
});
