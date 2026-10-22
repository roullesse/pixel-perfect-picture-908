import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { sitemapPathForLocation, sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";
import { PRODUCTS } from "@/lib/products";
import { SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: { handlers: { GET: async () => {
    const router = await getRouterInstance();
    const entries = sitemapStaticPaths(router).map(path => ({ path }));
    for (const product of PRODUCTS) {
      const location = router.buildLocation({ to: "/cartes/$type", params: { type: product.id }, search: () => ({}), hash: "" });
      const path = sitemapPathForLocation(router, location, "/cartes/$type");
      if (path) entries.push({ path });
    }
    if (!entries.length) return new Response("Sitemap indisponible", { status: 503, headers: { "Cache-Control": "no-store" } });
    return new Response(sitemapXML(SITE_URL, entries), { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
  } } },
});