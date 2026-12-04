import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { pageHead, breadcrumbSchema, articleSchema } from "@/lib/seo";
import { findPost, POSTS } from "@/content/blog";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: true },
  loader: async ({ params }) => {
    const post = findPost(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return pageHead({ path: `/blog/${encodeURIComponent(params.slug)}`, title: "Article indisponible – UrbexMaps", description: "Cet article n’est pas disponible.", noindex: true });
    const p = loaderData;
    return pageHead({
      path: `/blog/${p.slug}`, title: `${p.title} – UrbexMaps`, description: p.description, type: "article",
      schemas: [articleSchema(p), breadcrumbSchema([{ name: "Accueil", path: "/" }, { name: "Blog", path: "/blog" }, { name: p.title, path: `/blog/${p.slug}` }])],
    });
  },
  component: Article,
  errorComponent: () => <PageShell><p role="alert" className="mx-auto max-w-3xl px-6 py-24">Cet article n’a pas pu se charger.</p></PageShell>,
  notFoundComponent: () => <PageShell><section className="mx-auto max-w-3xl px-6 py-24 text-center"><h1 className="text-4xl">Article introuvable</h1><Link to="/blog" className="btn-primary mt-8">Voir le blog</Link></section></PageShell>,
});

const frDate = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

function Article() {
  const p = Route.useLoaderData();
  const related = POSTS.filter(r => r.slug !== p.slug);
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <nav aria-label="Fil d'Ariane" className="eyebrow"><Link to="/blog">Blog</Link></nav>
        <h1 className="mt-4 text-4xl md:text-5xl">{p.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Publié le {frDate(p.date)} · Mis à jour le {frDate(p.updated ?? p.date)}</p>
        <div className="gold-rule mt-8" />
        <div className="prose-legal mt-8">
          <p>{p.intro}</p>
          {p.sections.map(s => (
            <section key={s.h2}>
              <h2>{s.h2}</h2>
              {s.paragraphs?.map(t => <p key={t.slice(0, 30)}>{t}</p>)}
              {s.h3?.map(h => <div key={h.title}><h3>{h.title}</h3>{h.paragraphs.map(t => <p key={t.slice(0, 30)}>{t}</p>)}</div>)}
              {s.list && <ul>{s.list.map(i => <li key={i}>{i}</li>)}</ul>}
            </section>
          ))}
        </div>
        <aside className="mt-12 border-t border-border pt-8">
          <h2 className="font-serif text-2xl">Pour aller plus loin</h2>
          <ul className="mt-4 space-y-2">{p.links.map(l => <li key={l.to}>{l.to.startsWith("/blog/")
            ? <Link to="/blog/$slug" params={{ slug: l.to.slice(6) }} className="underline">{l.label}</Link>
            : <Link to={l.to as never} className="underline">{l.label}</Link>}</li>)}</ul>
        </aside>
        {related.length > 0 && (
          <aside className="mt-12 border-t border-border pt-8">
            <h2 className="font-serif text-2xl">Articles liés</h2>
            <ul className="mt-4 space-y-2">{related.map(r => <li key={r.slug}><Link to="/blog/$slug" params={{ slug: r.slug }} className="underline">{r.title}</Link></li>)}</ul>
          </aside>
        )}
      </article>
    </PageShell>
  );
}
