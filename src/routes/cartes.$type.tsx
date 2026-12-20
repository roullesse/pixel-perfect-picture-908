import { track, matchesArea } from "@/lib/funnel";
import { FAQS } from "@/lib/faq";
import { pageHead, assetURL, faqSchema, productSchema } from "@/lib/seo";
import chateauShare from "@/assets/chateau-share.webp.asset.json";
import escalierShare from "@/assets/escalier-share.webp.asset.json";
import paysShare from "@/assets/carte-ancienne-share.webp.asset.json";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery, additionDate } from "@/lib/catalog";
import { territorySlugs, type CatalogItem } from "@/lib/territories";
import { breadcrumbSchema } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { ProductPreview, AccessComparison } from "@/components/ProductPreview";
import { PageShell } from "@/components/SiteLayout";
import { Faq, Scarcity, Testimonials } from "@/components/Sales";
import { formatPrice } from "@/lib/products";
import chateauAsset from "@/assets/chateau.webp.asset.json";
const chateau = chateauAsset.url;
import escalierAsset from "@/assets/escalier.webp.asset.json";
const escalier = escalierAsset.url;
import carteAncienneAsset from "@/assets/carte-ancienne.webp.asset.json";
const carteAncienne = carteAncienneAsset.url;

const TYPES = {
  region: { title: "Carte urbex Région", share: chateauShare.url, alt: "Salon lumineux d’un château abandonné", plural: "régions", price: 25, img: chateau, pitch: "Découvrez les spots répertoriés dans votre région, tous départements confondus." },
  departement: { title: "Carte urbex Département", share: escalierShare.url, alt: "Escalier monumental dans un manoir abandonné", plural: "départements", price: 15, img: escalier, pitch: "Recherchez votre département par nom ou numéro et consultez le nombre de spots disponibles." },
  pays: { title: "Carte urbex Pays", share: paysShare.url, alt: "Carte ancienne et objets d’exploration", plural: "pays", price: 35, img: carteAncienne, pitch: "Comparez le nombre de spots par pays avant de choisir votre carte à vie." },
} as const;
type T = keyof typeof TYPES;

export const Route = createFileRoute("/cartes/$type")({
  staticData: { sitemap: true },
  beforeLoad: ({ params }) => { if (!(params.type in TYPES)) throw notFound(); },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: ({ params }) => {
    const t = TYPES[params.type as T];
    if (!t) return pageHead({ path: `/cartes/${encodeURIComponent(params.type)}`, title: "Carte introuvable – UrbexMaps", description: "Cette carte urbex n’existe pas.", noindex: true });
    const description = `${t.pitch} Accès à vie pour ${formatPrice(t.price)}, nouveaux spots inclus.`;
    return pageHead({ path: `/cartes/${params.type}`, title: `${t.title} – ${formatPrice(t.price)} à vie | UrbexMaps`, description, image: assetURL(t.share), type: "product", preload: t.img, schemas: [breadcrumbSchema([{ name: "Accueil", path: "/" }, { name: "Tarifs", path: "/tarifs" }, { name: t.title, path: `/cartes/${params.type}` }]), productSchema(params.type, description, assetURL(t.share)), faqSchema(FAQS.cartes)] });
  },
  component: CartesPage,
});

function CartesPage() {
  const { type } = Route.useParams() as { type: T };
  const t = TYPES[type];
  const { data: catalog, refetch, isFetching } = useSuspenseQuery(catalogQuery);
  const items = useMemo(() => catalog.items.filter(i => i.kind === type && Number(i.spot_count) > 0).sort((a, b) => type === "departement" ? (a.code ?? "").localeCompare(b.code ?? "") : a.name.localeCompare(b.name, "fr")), [catalog.items, type]);
  const slugs = useMemo(() => territorySlugs(catalog.items as CatalogItem[]), [catalog.items]);
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("");

  const filtered = useMemo(() => {
    return items.filter(i => (!country || i.country === country) && matchesArea(i, q));
  }, [items, q, country]);
  const latest = items.map(i => i.latest_spot_at).filter(Boolean).sort().at(-1);
  const countries = [...new Set(items.map(i => i.country))];

  return (
    <PageShell mobileCta>
      <section className="relative isolate flex min-h-[60svh] items-end overflow-hidden">
        <img src={t.img} alt={t.alt} fetchPriority="high" width={1600} height={1008} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-6xl px-6 pb-12 text-foreground md:pb-20">
          <p className="eyebrow">Accès à vie · paiement unique</p>
          <h1 className="mt-4 text-5xl md:text-7xl">{t.title}</h1>
          <p className="mt-4 max-w-xl opacity-90">{t.pitch}</p>
          <p className="mt-6 font-serif text-5xl">{formatPrice(t.price)}</p>
          <a className="btn-primary mt-5" href="#choix">Voir les {t.plural} disponibles</a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12 md:py-20">
        <Scarcity />
        <h2 className="mt-10 text-3xl md:text-4xl">Les lieux abandonnés de votre territoire</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">Votre {t.title.toLowerCase()} rassemble les spots urbex géolocalisés du territoire choisi. Les lieux restent invisibles sans accès. Chaque fiche indique son statut : Vérifié, À vérifier ou Fermé. Une carte n’autorise pas l’entrée sur une propriété privée : préparez votre exploration urbaine avec prudence et consultez <Link to="/disclaimer" className="underline">notre charte</Link>.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {["Tous les spots du territoire", "Nouveaux spots inclus à vie", "Carte interactive sur mobile"].map((x) => (
            <p key={x} className="border-l-2 border-gold pl-4 text-sm">{x}</p>
          ))}
        </div>

        <h2 id="choix" className="mt-14 scroll-mt-24 text-3xl md:text-4xl">{catalog.error || !items.length ? "Choisissez votre territoire" : `Choisissez parmi ${items.length} ${t.plural}`}</h2>
        {!catalog.error && <p className="mt-3 text-sm text-muted-foreground">{items.reduce((n, i) => n + Number(i.spot_count), 0).toLocaleString("fr-FR")} spots répertoriés{latest ? ` · Dernier ajout : ${additionDate(latest)}` : ""}</p>}
        {catalog.error ? <div role="alert" className="mt-6 border border-border p-6"><p>Les territoires n’ont pas pu être chargés. Aucun nombre n’est affiché tant que le chargement échoue.</p><Button onClick={() => refetch()} disabled={isFetching} className="mt-4">{isFetching ? "Chargement…" : "Recharger les territoires"}</Button></div> : <>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <input aria-label="Rechercher un territoire" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Rechercher (nom${type === "departement" ? " ou numéro" : ""})`}
            className="h-14 min-w-0 flex-1 border border-input bg-card px-5 text-base outline-none focus:border-gold" />
          {countries.length > 1 && <select aria-label="Filtrer par pays" value={country} onChange={e => setCountry(e.target.value)} className="h-14 border border-input bg-card px-4"><option value="">Tous les pays</option>{countries.map(c => <option key={c}>{c}</option>)}</select>}
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Territoires disponibles">
          {filtered.map((i) => (
            <li key={i.id} className="flex flex-col border border-border bg-card p-5">
              <p className="font-serif text-2xl"><Link to="/urbex/$slug" params={{ slug: slugs.get(i.id)! }} className="hover:text-gold hover:underline">{i.code && <span className="eyebrow mr-2">{i.code}</span>}{i.name}</Link></p>
              <p className="mt-3 font-medium">{Number(i.spot_count).toLocaleString("fr-FR")} spots</p>
              <p className="mt-1 flex-1 text-xs text-muted-foreground">{i.latest_spot_at ? `Dernier ajout : ${additionDate(i.latest_spot_at)}` : "Date d’ajout indisponible"}</p>
              {Number(i.spot_count) > 0 ? <Button asChild variant="outline" className="mt-5 min-h-12 w-full"><Link to="/paiement" search={{ produit: type, territoire: i.id }} onClick={() => track("select_item", type)} aria-label={`Acheter ${i.name}`}>Acheter · {formatPrice(t.price)} →</Link></Button> : <p className="mt-5 text-sm text-muted-foreground">À venir — achat non proposé</p>}
            </li>
          ))}
        </ul>
        {filtered.length === 0 && <p role="status" className="mt-6 text-muted-foreground">{items.length ? <>Aucun résultat. <button className="underline" onClick={() => { setQ(""); setCountry(""); }}>Effacer les filtres</button></> : <>Aucun territoire disponible pour cette carte. <Link className="underline" to="/urbex">Voir les autres cartes</Link></>}</p>}
        </>}
        <p className="mt-10 text-center text-sm text-muted-foreground">
          Plutôt autour de chez vous ? <Link to="/abonnement" className="underline">L'abonnement local à 5,50 €/mois</Link>
        </p>
      </section>

      <ProductPreview />
      <AccessComparison />
      <Testimonials />
      <Faq items={FAQS.cartes} />
    </PageShell>
  );
}
