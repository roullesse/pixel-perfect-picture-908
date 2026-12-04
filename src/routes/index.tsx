import { FAQS } from "@/lib/faq";
import shareImage from "@/assets/hero-share.webp.asset.json";
import { pageHead, assetURL, faqSchema } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { Faq, Scarcity, SubscriptionBlock, Testimonials } from "@/components/Sales";
import { PRODUCTS, formatPrice } from "@/lib/products";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery, additionDate } from "@/lib/catalog";
import { territorySlugs } from "@/lib/territories";
import { POSTS } from "@/content/blog";
import { ProductPreview, AccessComparison } from "@/components/ProductPreview";
import { GuestSpotForm } from "@/components/GuestSpotForm";
import heroAsset from "@/assets/hero.webp.asset.json";
const hero = heroAsset.url;
import hero640 from "@/assets/hero-640.webp.asset.json";
import hero1024 from "@/assets/hero-1024.webp.asset.json";
const heroSrcSet = `${hero640.url} 640w, ${hero1024.url} 1024w, ${hero} 1600w`;
import chateauAsset from "@/assets/chateau.webp.asset.json";
const chateau = chateauAsset.url;
import orangerieAsset from "@/assets/orangerie.webp.asset.json";
const orangerie = orangerieAsset.url;
import escalierAsset from "@/assets/escalier.webp.asset.json";
const escalier = escalierAsset.url;
import chapelleAsset from "@/assets/chapelle.webp.asset.json";
const chapelle = chapelleAsset.url;
import sanatoriumAsset from "@/assets/sanatorium.webp.asset.json";
const sanatorium = sanatoriumAsset.url;
import carteAncienneAsset from "@/assets/carte-ancienne.webp.asset.json";
const carteAncienne = carteAncienneAsset.url;

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => pageHead({ path: "/", title: "Carte urbex France & francophonie – UrbexMaps", description: "Découvrez des lieux abandonnés géolocalisés en France et en francophonie. Abonnement local à 5,50 €/mois sur 50 km ou cartes à vie dès 15 €.", image: assetURL(shareImage.url), preload: hero, preloadSrcSet: heroSrcSet, schemas: [faqSchema(FAQS.home)] }),
  component: Index,
});

const IMG: Record<string, string> = { region: chateau, departement: escalier, pays: carteAncienne };

function Index() {
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const countries = catalog.items.filter(i => i.kind === "pays");
  const spotCount = countries.reduce((n, i) => n + Number(i.spot_count), 0);
  const latest = countries.map(i => i.latest_spot_at).filter(Boolean).sort().at(-1);
  const slugs = territorySlugs(catalog.items);
  const regions = catalog.items
    .filter(i => i.kind === "region" && Number(i.spot_count) > 0)
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const topDepartments = catalog.items
    .filter(i => i.kind === "departement" && Number(i.spot_count) > 0)
    .sort((a, b) => Number(b.spot_count) - Number(a.spot_count) || a.name.localeCompare(b.name, "fr"))
    .slice(0, 12);
  return (
    <PageShell mobileCta>
      {/* Hero */}
      <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden md:min-h-[85vh]">
        <img src={hero} srcSet={heroSrcSet} sizes="100vw" alt="Grand salon d'un château abandonné baigné de lumière" width={1600} height={1008} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-6xl px-6 pb-14 text-foreground md:pb-24">
          <p className="eyebrow">Collection privée · France & francophonie</p>
          <h1 className="mt-5 max-w-3xl text-[2.75rem] leading-[1.02] md:text-7xl">
            UrbexMaps, <em className="text-gold">cartes urbex</em> des lieux abandonnés.
          </h1>
          <p className="mt-6 max-w-lg leading-relaxed opacity-90">
            Châteaux, sanatoriums, chapelles endormies : des lieux abandonnés et oubliés. Des spots géolocalisés, accessibles uniquement avec votre carte ou votre abonnement. Consultez leur statut avant de partir.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold">S'abonner — 5,50 €/mois</Link>
            <Link to="/tarifs" className="btn-outline">Voir les cartes à vie</Link>
          </div>
        </div>
      </section>

      {/* Chiffres */}
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-border px-2 py-8 text-center md:py-10">
          {[["15 €", "cartes dès"], [catalog.error ? "—" : spotCount.toLocaleString("fr-FR"), "spots répertoriés"], [catalog.error ? "—" : String(countries.length), "pays couverts"]].map(([n, l]) => (
            <div key={l} className="px-2">
              <p className="font-serif text-3xl md:text-5xl">{n}</p>
              <p className="eyebrow mt-2 !text-[0.6rem] md:!text-[0.7rem]">{l}</p>
            </div>
          ))}
        </div>
        {latest && <p className="pb-5 text-center text-xs text-muted-foreground">Dernier ajout à la collection : {additionDate(latest)} · Consultez le statut de chaque lieu.</p>}
      </section>

      <section className="section-y">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow">Les territoires</p>
          <h2 className="mt-4 text-4xl md:text-5xl">Lieux abandonnés par région</h2>
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {regions.map(region => {
              const slug = slugs.get(region.id);
              if (!slug) return null;
              return <li key={region.id}>
                <Link to="/urbex/$slug" params={{ slug }} className="flex items-baseline justify-between gap-4 border-b border-border py-4 hover:text-gold">
                  <span>{region.name}</span>
                  <span className="shrink-0 text-sm text-muted-foreground">{Number(region.spot_count).toLocaleString("fr-FR")} spots</span>
                </Link>
              </li>;
            })}
          </ul>
          {topDepartments.length > 0 && <>
            <h3 className="mt-12 text-2xl md:text-3xl">Départements les plus fournis</h3>
            <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {topDepartments.map(d => {
                const slug = slugs.get(d.id);
                if (!slug) return null;
                return <li key={d.id}>
                  <Link to="/urbex/$slug" params={{ slug }} className="flex items-baseline justify-between gap-4 border-b border-border py-4 hover:text-gold">
                    <span>{d.name}{d.code ? ` (${d.code})` : ""}</span>
                    <span className="shrink-0 text-sm text-muted-foreground">{Number(d.spot_count).toLocaleString("fr-FR")} spots</span>
                  </Link>
                </li>;
              })}
            </ul>
          </>}
          <Link to="/urbex" className="mt-6 inline-block text-sm text-muted-foreground underline hover:text-gold">Tous les départements et pays</Link>
          <div className="mt-12 border-t border-border pt-10">
            <h2 className="text-3xl md:text-4xl">Préparer une exploration responsable</h2>
            <ul className="mt-5 space-y-3">
              {POSTS.map(post => <li key={post.slug}>
                <Link to="/blog/$slug" params={{ slug: post.slug }} className="text-muted-foreground underline hover:text-gold">{post.title}</Link>
              </li>)}
            </ul>
          </div>
        </div>
      </section>

      <ProductPreview />

      {/* Avantages */}
      <section className="section-y">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow text-center">Pourquoi UrbexMaps</p>
          <h2 className="mt-4 text-center text-4xl md:text-5xl">L'art d'explorer, sans hasard</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {[
              [orangerie, "Invisible", "Les spots non acquis n'apparaissent nulle part. Votre collection reste confidentielle."],
              [chapelle, "Documenté", "Vérifié, À vérifier ou Fermé : consultez le statut de chaque lieu avant de préparer votre sortie."],
              [sanatorium, "Immédiat", "Votre carte s'ouvre dès la validation du paiement, sur téléphone comme sur ordinateur."],
            ].map(([img, t, d]) => (
              <article key={t}>
                <img src={img} alt={img === orangerie ? "Orangerie abandonnée envahie de végétation" : img === chapelle ? "Intérieur d’une chapelle abandonnée" : "Couloir lumineux d’un sanatorium abandonné"} loading="lazy" width={1200} height={1504} className="aspect-[4/5] w-full object-cover" />
                <p className="eyebrow mt-6">{t}</p>
                <p className="mt-3 font-serif text-2xl leading-snug">{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SubscriptionBlock image={sanatorium} />

      {/* Cartes */}
      <section className="section-y bg-card">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow text-center">Accès à vie · paiement unique</p>
          <h2 className="mt-4 text-center text-4xl md:text-5xl">Les cartes</h2>
          <div className="mx-auto mt-8 max-w-2xl"><Scarcity /></div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PRODUCTS.map((p) => (
              <article key={p.id} className="flex flex-col border border-border bg-background">
                <img src={IMG[p.id]} alt={p.id === "region" ? "Salon d’un château abandonné" : p.id === "departement" ? "Escalier d’un manoir abandonné" : "Carte ancienne et objets d’exploration"} loading="lazy" width={1200} height={800} className="aspect-[3/2] w-full object-cover" />
                <div className="flex flex-1 flex-col p-7 text-center">
                  <h3 className="text-3xl">{p.name}</h3>
                  <p className="mt-3 flex-1 text-sm text-muted-foreground">{p.desc}</p>
                  <p className="mt-6 font-serif text-4xl">{formatPrice(p.price)}</p>
                  <Link to="/cartes/$type" params={{ type: p.id }} className="btn-primary mt-6 w-full">Choisir ma carte</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AccessComparison />
      <Testimonials />

      {/* Galerie */}
      <section className="section-y">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow text-center">Aperçu de la collection</p>
          <h2 className="mt-4 text-center text-4xl md:text-5xl">Ce qui vous attend</h2>
          <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {[escalier, chateau, chapelle, orangerie].map((src, i) => (
              <img key={i} src={src} alt={["Escalier monumental d’un manoir abandonné", "Salon lumineux d’un château abandonné", "Intérieur d’une chapelle abandonnée", "Orangerie abandonnée envahie de lierre"][i]} loading="lazy" width={900} height={1200} className={`w-full object-cover ${i % 2 ? "aspect-[3/4] md:mt-10" : "aspect-[3/4]"}`} />
            ))}
          </div>
        </div>
      </section>

      {/* Proposer un spot (ouvert à tous, sans compte) */}
      <section className="section-y bg-card">
        <div className="mx-auto max-w-xl px-6">
          <p className="eyebrow text-center">Contribuer</p>
          <h2 className="mt-4 text-center text-4xl md:text-5xl">Vous connaissez un lieu oublié ?</h2>
          <p className="mt-4 text-center text-sm leading-relaxed text-muted-foreground">
            Proposez-le sans créer de compte. S'il est validé, il rejoindra la collection — et avec un compte, vous recevez 0,50 € dans votre cagnotte.
          </p>
          <div className="mt-10 border border-border bg-background p-7 md:p-9">
            <GuestSpotForm />
          </div>
        </div>
      </section>

      <Faq items={FAQS.home} />

      {/* CTA final */}
      <section className="relative isolate overflow-hidden">
        <img src={chateau} alt="" loading="lazy" width={1600} height={1008} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto max-w-3xl px-6 py-24 text-center text-foreground md:py-32">
          <h2 className="text-4xl md:text-6xl">Les spots urbex autour de votre code postal.</h2>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold">Commencer — 5,50 €/mois</Link>
            <Link to="/tarifs" className="btn-outline">Voir les cartes</Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
