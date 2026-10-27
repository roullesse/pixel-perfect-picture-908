import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { pageHead, assetURL, breadcrumbSchema } from "@/lib/seo";
import { catalogQuery, additionDate } from "@/lib/catalog";
import { findBySlug, parentOf, territorySlugs, departmentsOfRegion, KIND_LABEL, type CatalogItem, type TerritoryKind } from "@/lib/territories";
import { PRODUCTS, SUBSCRIPTION, formatPrice } from "@/lib/products";
import { TERRITORY_TEXTS } from "@/content/territoires";
import { PageShell } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import carteAsset from "@/assets/carte-ancienne.webp.asset.json";
import carteShare from "@/assets/carte-ancienne-share.webp.asset.json";

const priceOf = (kind: string) => PRODUCTS.find(p => p.id === kind)?.price ?? 0;
const fr = (n: number) => Number(n).toLocaleString("fr-FR");
const inName = (t: { kind: string; name: string }) => t.kind === "pays" ? (["Belgique", "Suisse", "France"].includes(t.name) ? `en ${t.name}` : t.name === "Québec" ? "au Québec" : `à ${t.name}`) : `en ${t.name}`;

export function territoryTitle(name: string) {
  const full = `Urbex ${name} : carte des lieux abandonnés – UrbexMaps`;
  if (full.length <= 60) return full;
  const mid = `Urbex ${name} : carte des lieux abandonnés`;
  return mid.length <= 60 ? mid : `Urbex ${name} : lieux abandonnés`;
}

export function territoryDescription(t: Pick<CatalogItem, "kind" | "name" | "spot_count">) {
  const kind = KIND_LABEL[t.kind as TerritoryKind];
  const base = `${fr(t.spot_count)} spots urbex répertoriés ${inName(t)}. Carte ${kind} à vie : ${formatPrice(priceOf(t.kind))}.`;
  const full = `${base} Lieux abandonnés visibles uniquement avec accès.`;
  return full.length <= 155 ? full : base;
}

type Loaded = { t: CatalogItem; slug: string; parent: (CatalogItem & { slug: string }) | null; children: (CatalogItem & { slug: string })[] };

export const Route = createFileRoute("/urbex/$slug")({
  staticData: { sitemap: false },
  loader: async ({ context, params }): Promise<Loaded> => {
    const catalog = await context.queryClient.ensureQueryData(catalogQuery);
    if (catalog.error) throw new Error("Catalogue indisponible");
    const items = catalog.items as CatalogItem[];
    const t = findBySlug(items, params.slug);
    if (!t) throw notFound();
    const slugs = territorySlugs(items);
    const p = parentOf(items, t);
    const kids = t.kind === "region"
      ? items.filter(i => i.kind === "departement" && departmentsOfRegion(t.name).includes(i.code ?? ""))
      : t.kind === "pays" && t.name === "France" ? items.filter(i => i.kind === "region") : [];
    return {
      t, slug: params.slug,
      parent: p ? { ...p, slug: slugs.get(p.id)! } : null,
      children: kids.sort((a, b) => (a.code ?? a.name).localeCompare(b.code ?? b.name, "fr")).map(k => ({ ...k, slug: slugs.get(k.id)! })),
    };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return pageHead({ path: `/urbex/${encodeURIComponent(params.slug)}`, title: "Territoire indisponible – UrbexMaps", description: "Ce territoire urbex n’est pas disponible.", noindex: true });
    const { t, parent } = loaderData;
    const crumbs = [{ name: "Accueil", path: "/" }, { name: "Lieux abandonnés", path: "/urbex" }, ...(parent ? [{ name: parent.name, path: `/urbex/${parent.slug}` }] : []), { name: t.name, path: `/urbex/${params.slug}` }];
    return pageHead({
      path: `/urbex/${params.slug}`, title: territoryTitle(t.name), description: territoryDescription(t),
      image: assetURL(carteShare.url), noindex: Number(t.spot_count) === 0, schemas: [breadcrumbSchema(crumbs)],
    });
  },
  component: TerritoryPage,
  errorComponent: TerritoryError,
  notFoundComponent: () => (
    <PageShell><section className="mx-auto max-w-3xl px-6 py-24 text-center"><h1 className="text-4xl">Territoire introuvable</h1><p className="mt-4 text-muted-foreground">Ce territoire n’existe pas dans notre collection.</p><Link to="/urbex" className="btn-primary mt-8">Voir tous les territoires</Link></section></PageShell>
  ),
});

function TerritoryError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <PageShell><section role="alert" className="mx-auto max-w-3xl px-6 py-24 text-center"><h1 className="text-4xl">Ce territoire n’a pas pu se charger</h1><button className="btn-primary mt-8" onClick={() => { router.invalidate(); reset(); }}>Réessayer</button></section></PageShell>
  );
}

function TerritoryPage() {
  const { t, parent, children, slug } = Route.useLoaderData();
  const kind = t.kind as TerritoryKind;
  const count = Number(t.spot_count);
  const paragraphs = TERRITORY_TEXTS[slug] ?? [
    `${t.name} compte actuellement ${fr(count)} spot${count > 1 ? "s" : ""} urbex répertorié${count > 1 ? "s" : ""} sur UrbexMaps${t.latest_spot_at ? `, avec un dernier ajout le ${additionDate(t.latest_spot_at)}` : ""}. Les lieux abandonnés de ce territoire — bâtiments industriels, demeures, édifices religieux ou équipements publics désaffectés — restent invisibles tant que vous n'avez pas l'accès correspondant.`,
    "Chaque fiche porte un statut : Vérifié, À vérifier ou Fermé. Une fiche n'est jamais une autorisation d'entrer : respectez la propriété privée, demandez les autorisations nécessaires, ne forcez aucun accès et consultez notre charte avant toute sortie.",
  ];

  return (
    <PageShell mobileCta>
      <section className="relative isolate flex min-h-[50svh] items-end overflow-hidden">
        <img src={carteAsset.url} alt={`Carte ancienne illustrant les lieux abandonnés ${inName(t)}`} width={1600} height={1008} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-6xl px-6 pb-12 text-primary-foreground md:pb-16">
          <nav aria-label="Fil d'Ariane" className="text-xs uppercase tracking-[0.2em] opacity-90">
            <Link to="/" className="hover:underline">Accueil</Link> · <Link to="/urbex" className="hover:underline">Lieux abandonnés</Link>
            {parent && <> · <Link to="/urbex/$slug" params={{ slug: parent.slug }} className="hover:underline">{parent.name}</Link></>}
          </nav>
          <h1 className="mt-4 text-5xl md:text-7xl">Urbex {t.name}</h1>
          <p className="mt-4 text-lg opacity-90">{fr(count)} spots répertoriés{t.latest_spot_at ? ` · Dernier ajout : ${additionDate(t.latest_spot_at)}` : ""}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-12 md:grid-cols-[2fr_1fr] md:py-20">
        <div>
          <h2 className="text-3xl md:text-4xl">Les lieux abandonnés {inName(t)}</h2>
          <div className="mt-6 space-y-5 leading-relaxed text-muted-foreground">{paragraphs.map(p => <p key={p.slice(0, 24)}>{p}</p>)}</div>
          <p className="mt-6 text-sm"><Link to="/disclaimer" className="underline">Lire notre charte de l’explorateur</Link></p>
        </div>
        <aside className="h-fit border border-border bg-card p-6">
          <h2 className="font-serif text-2xl">Carte {KIND_LABEL[kind]} {t.name}</h2>
          <p className="mt-2 text-sm text-muted-foreground">Accès à vie, nouveaux spots inclus.</p>
          {count > 0
            ? <Button asChild className="mt-5 min-h-12 w-full"><Link to="/paiement" search={{ produit: kind, territoire: t.id }}>Acheter · {formatPrice(priceOf(kind))}</Link></Button>
            : <p className="mt-5 text-sm text-muted-foreground">À venir — achat non proposé pour le moment.</p>}
          <ul className="mt-6 space-y-2 text-sm">
            <li><Link to="/cartes/$type" params={{ type: kind }} className="underline">Toutes les cartes {KIND_LABEL[kind]}</Link></li>
            <li><Link to="/abonnement" className="underline">Abonnement local : {SUBSCRIPTION.radiusKm} km autour de chez vous, {formatPrice(SUBSCRIPTION.price)}/mois</Link></li>
            {parent && <li><Link to="/urbex/$slug" params={{ slug: parent.slug }} className="underline">Urbex {parent.name}</Link></li>}
          </ul>
        </aside>
      </section>

      {children.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-12">
          <h2 className="text-3xl">{t.kind === "region" ? `Départements de la région ${t.name}` : "Régions de France"}</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {children.map(c => (
              <li key={c.id}><Link to="/urbex/$slug" params={{ slug: c.slug }} className="flex justify-between border border-border bg-card p-4 hover:border-gold">
                <span className="font-serif text-xl">{c.code && <span className="eyebrow mr-2">{c.code}</span>}{c.name}</span>
                <span className="text-sm text-muted-foreground">{fr(c.spot_count)} spots</span>
              </Link></li>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  );
}
