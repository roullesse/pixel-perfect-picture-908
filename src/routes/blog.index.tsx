import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead, breadcrumbSchema } from "@/lib/seo";
import { POSTS } from "@/content/blog";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  head: () => pageHead({
    path: "/blog", title: "Blog urbex : loi, matériel et méthodes – UrbexMaps",
    description: "Conseils pour une exploration urbaine prudente et légale : cadre juridique en France, matériel pour débuter, méthodes pour trouver un spot près de chez soi.",
    schemas: [breadcrumbSchema([{ name: "Accueil", path: "/" }, { name: "Blog", path: "/blog" }])],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-6 py-16 md:py-24">
        <p className="eyebrow">Le journal</p>
        <h1 className="mt-4 text-5xl md:text-6xl">Blog urbex</h1>
        <p className="mt-6 leading-relaxed text-muted-foreground">Des guides pour explorer avec prudence, discrétion et respect de la loi. Les exemples de visites concernent uniquement des sites accueillant du public.</p>
        <ul className="mt-12 border-t border-border">
          {POSTS.map(p => (
            <li key={p.slug} className="border-b border-border py-8">
              <h2 className="font-serif text-3xl"><Link to="/blog/$slug" params={{ slug: p.slug }} className="hover:text-gold">{p.title}</Link></h2>
              <p className="mt-3 text-muted-foreground">{p.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
