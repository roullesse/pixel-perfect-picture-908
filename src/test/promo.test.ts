import { describe, expect, it } from "vitest";
import { applyPromo } from "@/lib/coupon";

describe("promo pricing", () => {
  it("20 % on a 25 € Département map: pays 20 €, ambassador earns 20 % = 4 €", () => {
    expect(applyPromo(25, "percent", 20, 20)).toEqual({ discount: 5, final: 20, commission: 4 });
  });
  it("fixed 5 € off a 15 € Région map: pays 10 €, commission 2 €", () => {
    expect(applyPromo(15, "fixed", 5, 20)).toEqual({ discount: 5, final: 10, commission: 2 });
  });
  it("fixed discount never makes the price negative", () => {
    expect(applyPromo(5.5, "fixed", 50, 20)).toEqual({ discount: 5.5, final: 0, commission: 0 });
  });
});
