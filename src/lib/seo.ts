import type { FaqItem } from "@/lib/faq";
import { PRODUCTS, SUBSCRIPTION } from "@/lib/products";
import defaultShare from "@/assets/hero-share.webp.asset.json";

export const SITE_URL = "https://urbexmaps.online";
export const INSTAGRAM_URL = "https://www.instagram.com/urbex.maps.fr/";
export const CONTACT_EMAIL = "pub.phantomblack@gmail.com";
export const assetURL = (path: string) => new URL(path, SITE_URL).href;
/** Image de partage par défaut (1200x630). */
export const DEFAULT_SHARE_IMAGE = assetURL(defaultShare.url);

type Schema = Record<string, unknown>;
type PageSEO = { path: string; title: string; description: string; image?: string; type?: string; noindex?: boolean; schemas?: Schema[]; preload?: string; preloadSrcSet?: string; preloadSizes?: string };

export function pageHead({ path, title, description, image = DEFAULT_SHARE_IMAGE, type = "website", noindex = false, schemas = [], preload, preloadSrcSet, preloadSizes }: PageSEO) {
  const url = new URL(path, SITE_URL).href;
  return {
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: type }, { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title }, { name: "twitter:description", content: description },
      { property: "og:image", content: image }, { name: "twitter:image", content: image }, { property: "og:image:width", content: "1200" }, { property: "og:image:height", content: "630" },
      ...(noindex ? [{ name: "robots", content: "noindex, follow" }] : []),
    ],
    links: [
      { rel: "canonical", href: url },
      ...(preload ? [{ rel: "preload", as: "image", href: preload, fetchPriority: "high" as const, ...(preloadSrcSet ? { imageSrcSet: preloadSrcSet, imageSizes: preloadSizes ?? "100vw" } : {}) }] : []),
    ],
    scripts: schemas.map(schema => ({ type: "application/ld+json", children: JSON.stringify(schema).replace(/</g, "\\u003c") })),
  };
}

export const siteSchemas: Schema[] = [
  { "@context": "https://schema.org", "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "UrbexMaps", url: SITE_URL, sameAs: [INSTAGRAM_URL], contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: CONTACT_EMAIL, availableLanguage: "fr" } },
  { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "UrbexMaps", url: SITE_URL, inLanguage: "fr", publisher: { "@id": `${SITE_URL}/#organization` } },
];

export const faqSchema = (items: readonly FaqItem[]): Schema => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: items.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
});

export function breadcrumbSchema(items: { name: string; path: string }[]): Schema {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: new URL(it.path, SITE_URL).href })),
  };
}

export function articleSchema(a: { slug: string; title: string; description: string; date: string; updated?: string; image?: string; author?: { name: string; url?: string } }): Schema {
  return {
    "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description,
    datePublished: a.date, dateModified: a.updated ?? a.date, image: a.image ?? DEFAULT_SHARE_IMAGE,
    inLanguage: "fr", mainEntityOfPage: `${SITE_URL}/blog/${a.slug}`,
    author: a.author ? { "@type": "Person", name: a.author.name, ...(a.author.url ? { url: a.author.url } : {}) } : { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function productSchema(kind: string, description: string, image?: string): Schema {
  const product = PRODUCTS.find(p => p.id === kind);
  const subscription = kind === "subscription";
  if (!product && !subscription) throw new Error("Unknown product");
  const path = subscription ? "/abonnement" : `/cartes/${kind}`;
  return {
    "@context": "https://schema.org", "@type": "Product", "@id": `${SITE_URL}${path}#product`,
    name: subscription ? "Abonnement local UrbexMaps" : product?.name,
    description, url: `${SITE_URL}${path}`, ...(image ? { image } : {}),
    brand: { "@type": "Brand", name: "UrbexMaps" },
    offers: {
      "@type": "Offer", url: `${SITE_URL}${path}`, priceCurrency: "EUR",
      price: subscription ? SUBSCRIPTION.price : product?.price,
      ...(subscription ? { priceSpecification: { "@type": "UnitPriceSpecification", price: SUBSCRIPTION.price, priceCurrency: "EUR", unitText: "mois", billingDuration: "P1M" } } : {}),
      availability: "https://schema.org/InStock",
      seller: { "@id": `${SITE_URL}/#organization` },
    },
  };
}