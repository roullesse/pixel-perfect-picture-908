import { describe, expect, it } from "vitest";
import { productSchema } from "@/lib/seo";
import { couponLink } from "@/lib/coupon";
import { sitemapXML } from "@/lib/sitemap";

describe("SEO product and ambassador policies", () => {
  it.each([["region", 15], ["departement", 25], ["pays", 35], ["subscription", 5.5]])("publishes the correct %s offer price", (kind, price) => {
    expect(productSchema(String(kind), "")["offers"]).toMatchObject({ price, priceCurrency: "EUR" });
  });
  it("creates an ambassador link on the public site with the selected destination and code", () => {
    expect(couponLink(" julien20 ", "/cartes/departement")).toBe("https://urbexmaps.online/cartes/departement?code=JULIEN20");
  });
  it("omits unsupported last-modified timestamps", () => {
    expect(sitemapXML("https://urbexmaps.online", [{ path: "/abonnement" }])).not.toContain("lastmod");
  });
});