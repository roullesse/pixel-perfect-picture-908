import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { sitemapPathForLocation, sitemapStaticPaths, sitemapXML, type SitemapEntry } from "@/lib/sitemap";
import { PRODUCTS } from "@/lib/products";
import { SITE_URL } from "@/lib/seo";
import { POSTS } from "@/content/blog";
import { territorySlugs, type CatalogItem } from "@/lib/territories";
import { fetchTerritoryCatalog } from "@/lib/catalog.server";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: { handlers: { GET: async () => {
    const router = await getRouterInstance();
    const catalog = await fetchTerritoryCatalog();
    if (catalog.error) return new Response("Sitemap indisponible", { status: 503, headers: { "Cache-Control": "no-store" } });
    const entries: SitemapEntry[] = sitemapStaticPaths(router).map(path => ({ path }));
    const add = (to: string, params: Record<string, string>, routeId: string, lastmod?: string) => {
      const location = router.buildLocation({ to, params, search: () => ({}), hash: "" } as never);
      const path = sitemapPathForLocation(router, location, routeId);
      if (path) entries.push({ path, ...(lastmod ? { lastmod } : {}) });
    };
    for (const product of PRODUCTS) add("/cartes/$type", { type: product.id }, "/cartes/$type");
    const items = catalog.items as CatalogItem[];
    const slugs = territorySlugs(items);
    // Territoires sans spot : noindex, donc exclus du sitemap.
    for (const t of items) if (Number(t.spot_count) > 0) add("/urbex/$slug", { slug: slugs.get(t.id)! }, "/urbex/$slug", t.latest_spot_at ? t.latest_spot_at.slice(0, 10) : undefined);
    for (const p of POSTS) add("/blog/$slug", { slug: p.slug }, "/blog/$slug", p.updated ?? p.date);
    return new Response(sitemapXML(SITE_URL, entries), { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
  } } },
});
