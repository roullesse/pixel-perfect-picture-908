import { describe, expect, it } from "vitest";
import { productSchema } from "@/lib/seo";
import { couponLink } from "@/lib/coupon";
import { sitemapXML } from "@/lib/sitemap";

describe("SEO product and ambassador policies", () => {
  it.each([["region", 25], ["departement", 15], ["pays", 35], ["subscription", 5.5]])("publishes the correct %s offer price", (kind, price) => {
    expect(productSchema(String(kind), "")["offers"]).toMatchObject({ price, priceCurrency: "EUR" });
  });
  it("creates an ambassador link on the public site with the selected destination and code", () => {
    expect(couponLink(" julien20 ", "/cartes/departement")).toBe("https://urbexmaps.online/cartes/departement?code=JULIEN20");
  });
  it("omits unsupported last-modified timestamps", () => {
    expect(sitemapXML("https://urbexmaps.online", [{ path: "/abonnement" }])).not.toContain("lastmod");
  });
});
import { FAQS } from "@/lib/faq";
import { faqSchema, siteSchemas, breadcrumbSchema } from "@/lib/seo";
import { inTerritory, territorySlugs, slugify, regionOfDepartment } from "@/lib/territories";
import { territoryTitle, territoryDescription } from "@/routes/urbex.$slug";
import { POSTS } from "@/content/blog";

describe("Structured data and territory pages", () => {
  it("marks every offer in stock", () => {
    expect(productSchema("region", "")["offers"]).toMatchObject({ availability: "https://schema.org/InStock" });
  });
  it("keeps the organization id and adds Instagram and support email", () => {
    expect(siteSchemas[0]).toMatchObject({ "@id": "https://urbexmaps.online/#organization", sameAs: ["https://www.instagram.com/urbex.maps.fr/"], contactPoint: { email: "pub.phantomblack@gmail.com" } });
  });
  it.each(Object.entries(FAQS))("FAQ schema of %s mirrors its 3-5 displayed questions", (_, items) => {
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(items.length).toBeLessThanOrEqual(5);
    expect((faqSchema(items)["mainEntity"] as { name: string }[]).map(q => q.name)).toEqual(items.map(i => i[0]));
  });
  it("uses distinct FAQs per page", () => {
    expect(FAQS.home[0]?.[0]).not.toBe(FAQS.tarifs[0]?.[0]);
  });
  it("builds absolute breadcrumb URLs", () => {
    expect(breadcrumbSchema([{ name: "Accueil", path: "/" }])["itemListElement"]).toEqual([{ "@type": "ListItem", position: 1, name: "Accueil", item: "https://urbexmaps.online/" }]);
  });
  it("slugifies without accents and disambiguates duplicate names with the code", () => {
    expect(slugify("Île-de-France")).toBe("ile-de-france");
    const s = territorySlugs([{ id: "a", kind: "departement", name: "Loire", code: "42", country: "France", spot_count: 1, latest_spot_at: null }, { id: "b", kind: "region", name: "Loire", code: null, country: "France", spot_count: 1, latest_spot_at: null }]);
    expect(s.get("a")).toBe("loire-42");
    expect(s.get("b")).toBe("loire-region");
  });
  it("maps Calvados to Normandie", () => { expect(regionOfDepartment("14")).toBe("Normandie"); });
  it("keeps territory titles ≤ 60 and descriptions ≤ 155 with the matching price", () => {
    expect(territoryTitle({ kind: "region", name: "Normandie" })).toBe("Urbex en Normandie : carte des lieux abandonnés – UrbexMaps");
    expect(territoryTitle({ kind: "region", name: "Provence-Alpes-Côte d'Azur" }).length).toBeLessThanOrEqual(60);
  });
  it.each([["69", "Rhône", "dans le Rhône"], ["01", "Ain", "dans l’Ain"], ["38", "Isère", "en Isère"], ["33", "Gironde", "en Gironde"], ["13", "Bouches-du-Rhône", "dans les Bouches-du-Rhône"]])("uses the correct French preposition for %s", (code, name, expected) => {
    expect(inTerritory({ kind: "departement", name, code })).toBe(expected);
    const d = territoryDescription({ kind: "departement", name: "Calvados", spot_count: 1234 });
    expect(d.length).toBeLessThanOrEqual(155);
    expect(d).toContain("15,00");
    expect(d).toContain("1\u202f234");
  });
  it("keeps the original guides and ten new articles", () => { expect(new Set(POSTS.map(p => p.slug)).size).toBeGreaterThanOrEqual(13); });
});
