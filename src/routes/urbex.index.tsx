import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { pageHead, breadcrumbSchema } from "@/lib/seo";
import { catalogQuery } from "@/lib/catalog";
import { territorySlugs, type CatalogItem } from "@/lib/territories";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/urbex/")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => pageHead({
    path: "/urbex", title: "Lieux abandonnés par région et département – UrbexMaps",
    description: "Tous les territoires urbex : 13 régions, départements français, Belgique, Suisse, Luxembourg, Monaco et Québec, avec le nombre de spots répertoriés.",
    schemas: [breadcrumbSchema([{ name: "Accueil", path: "/" }, { name: "Lieux abandonnés", path: "/urbex" }])],
  }),
  component: UrbexIndex,
  errorComponent: () => <PageShell><p role="alert" className="mx-auto max-w-3xl px-6 py-24">Les territoires n’ont pas pu être chargés.</p></PageShell>,
  notFoundComponent: () => <PageShell><p className="mx-auto max-w-3xl px-6 py-24">Aucun territoire.</p></PageShell>,
});

function Group({ title, items, slugs }: { title: string; items: CatalogItem[]; slugs: Map<string, string> }) {
  return (
    <section className="mt-14">
      <h2 className="text-3xl md:text-4xl">{title}</h2>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(i => (
          <li key={i.id}><Link to="/urbex/$slug" params={{ slug: slugs.get(i.id)! }} className="flex justify-between gap-3 border-b border-border py-3 hover:text-gold">
            <span>{i.code && <span className="eyebrow mr-2">{i.code}</span>}{i.name}</span>
            <span className="text-sm text-muted-foreground">{Number(i.spot_count).toLocaleString("fr-FR")} spots</span>
          </Link></li>
        ))}
      </ul>
    </section>
  );
}

function UrbexIndex() {
  const { data } = useSuspenseQuery(catalogQuery);
  const items = data.items as CatalogItem[];
  const slugs = territorySlugs(items);
  const by = (k: string) => items.filter(i => i.kind === k);
  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <p className="eyebrow">Lieux abandonnés par région</p>
        <h1 className="mt-4 text-5xl md:text-6xl">Carte urbex par territoire</h1>
        <p className="mt-6 max-w-3xl leading-relaxed text-muted-foreground">Retrouvez chaque territoire couvert par UrbexMaps, avec le nombre de spots répertoriés. Les lieux eux-mêmes restent invisibles sans accès ; une fiche ne vaut jamais autorisation d’entrer.</p>
        {data.error ? <p role="alert" className="mt-10">Les territoires n’ont pas pu être chargés.</p> : <>
          <Group title="Régions" items={by("region").sort((a, b) => a.name.localeCompare(b.name, "fr"))} slugs={slugs} />
          <Group title="Départements" items={by("departement").sort((a, b) => (a.code ?? "").localeCompare(b.code ?? ""))} slugs={slugs} />
          <Group title="Pays" items={by("pays").sort((a, b) => a.name.localeCompare(b.name, "fr"))} slugs={slugs} />
        </>}
      </section>
    </PageShell>
  );
}
