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
import { Compass, LockKeyhole, ShieldCheck } from "lucide-react";
import heroAsset from "@/assets/hero.webp.asset.json";
import hero640 from "@/assets/hero-640.webp.asset.json";
import hero1024 from "@/assets/hero-1024.webp.asset.json";
import chateauAsset from "@/assets/chateau.webp.asset.json";
import orangerieAsset from "@/assets/orangerie.webp.asset.json";
import escalierAsset from "@/assets/escalier.webp.asset.json";
import chapelleAsset from "@/assets/chapelle.webp.asset.json";
import sanatoriumAsset from "@/assets/sanatorium.webp.asset.json";
import carteAncienneAsset from "@/assets/carte-ancienne.webp.asset.json";

const hero = heroAsset.url;
const heroSrcSet = `${hero640.url} 640w, ${hero1024.url} 1024w, ${hero} 1600w`;
const chateau = chateauAsset.url;
const orangerie = orangerieAsset.url;
const escalier = escalierAsset.url;
const chapelle = chapelleAsset.url;
const sanatorium = sanatoriumAsset.url;
const carteAncienne = carteAncienneAsset.url;

const FEATURED_CARDS = [
  { image: chateau, alt: "Salon d’un château abandonné", eyebrow: "Demeures oubliées", title: "L’élégance figée", text: "Châteaux, demeures et architectures patrimoniales à retrouver dans votre collection." },
  { image: escalier, alt: "Escalier monumental dans un bâtiment abandonné", eyebrow: "Patrimoine bâti", title: "Des traces du passé", text: "Des lieux documentés avec un statut clair avant de préparer une exploration." },
  { image: orangerie, alt: "Orangerie abandonnée reprise par la végétation", eyebrow: "Nature reconquise", title: "Quand la nature reprend ses droits", text: "Des ambiances urbex variées, accessibles selon votre carte ou votre abonnement." },
] as const;

const PRINCIPLES = [
  { icon: LockKeyhole, title: "Une collection confidentielle", text: "Les localisations restent invisibles sans l’accès correspondant. Vos lieux débloqués vous attendent dans votre espace membre." },
  { icon: ShieldCheck, title: "Un statut avant de partir", text: "Vérifié, À vérifier ou Fermé : consultez l’information disponible avant de préparer votre sortie." },
  { icon: Compass, title: "Explorer avec respect", text: "Une fiche n’est jamais une autorisation. Demandez l’accord du propriétaire et ne forcez aucun accès." },
] as const;

const EXCEPTION_CARDS = [
  { image: chapelle, alt: "Intérieur d’une chapelle abandonnée", label: "Patrimoine religieux", title: "Silence et lumière", text: "Une sélection d’ambiances urbex illustratives, sans localisation publique." },
  { image: sanatorium, alt: "Couloir lumineux d’un sanatorium abandonné", label: "Architecture délaissée", title: "Les couloirs du temps", text: "Des images d’inspiration pour découvrir l’esprit de la collection." },
  { image: carteAncienne, alt: "Carte ancienne et objets d’exploration", label: "Carnet d’exploration", title: "Préparer avant de partir", text: "Statut, accès et discrétion : les repères essentiels d’UrbexMaps." },
] as const;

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
      <div className="home-page">
        <section className="home-hero relative isolate flex min-h-[78svh] items-center overflow-hidden md:min-h-[720px]">
          <img src={hero} srcSet={heroSrcSet} sizes="100vw" alt="Grand salon d’un château abandonné baigné de lumière" width={1600} height={1008} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <div className="home-hero-overlay absolute inset-0 -z-10" />
          <div className="relative mx-auto w-full max-w-6xl px-6 py-24 md:py-32">
            <div className="max-w-2xl">
              <p className="home-kicker">Collection privée · France & francophonie</p>
              <h1 className="mt-5 max-w-2xl text-5xl leading-[1.04] text-white md:text-7xl">Vos lieux oubliés, <em className="text-gold">à portée de carte.</em></h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">Châteaux, friches, sanatoriums et patrimoines délaissés : retrouvez les lieux abandonnés de votre territoire, avec un statut à consulter avant chaque sortie.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold">S’abonner — 5,50 €/mois</Link>
                <Link to="/tarifs" className="home-button-light">Voir les cartes à vie</Link>
              </div>
              <p className="mt-5 text-xs tracking-wide text-white/65">Accès privé · Paiement sécurisé · Exploration responsable</p>
            </div>
          </div>
        </section>

        <section className="home-stats border-b border-border">
          <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-border px-4 py-8 text-center md:py-10">
            {[["15 €", "cartes dès"], [catalog.error ? "—" : spotCount.toLocaleString("fr-FR"), "spots répertoriés"], [catalog.error ? "—" : String(countries.length), "pays couverts"]].map(([number, label]) => (
              <div key={label} className="px-2"><p className="font-serif text-3xl md:text-5xl">{number}</p><p className="home-label mt-2">{label}</p></div>
            ))}
          </div>
          {latest && <p className="pb-5 text-center text-xs text-muted-foreground">Dernier ajout à la collection : {additionDate(latest)} · Consultez le statut de chaque lieu.</p>}
        </section>

        <section className="home-section">
          <div className="mx-auto max-w-6xl px-6">
            <div className="home-section-heading text-center">
              <p className="home-kicker-dark">La collection UrbexMaps</p>
              <h2 className="mt-3 text-4xl md:text-5xl">Vos spots préférés, à portée de carte</h2>
              <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">Une collection privée de lieux abandonnés, à consulter avec discrétion et à explorer uniquement avec les autorisations nécessaires.</p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {FEATURED_CARDS.map(card => <article key={card.title} className="home-photo-card"><img src={card.image} alt={card.alt} width={1200} height={800} loading="lazy" /><div className="p-5"><p className="home-card-label">{card.eyebrow}</p><h3 className="mt-2 text-2xl">{card.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{card.text}</p></div></article>)}
            </div>
          </div>
        </section>

        <section className="home-section home-section-muted">
          <div className="mx-auto max-w-6xl px-6">
            <div className="home-section-heading text-center"><p className="home-kicker-dark">Les repères UrbexMaps</p><h2 className="mt-3 text-4xl md:text-5xl">Pourquoi choisir UrbexMaps ?</h2><p className="mx-auto mt-4 max-w-2xl text-muted-foreground">Une approche simple pour préparer une exploration plus informée, plus discrète et plus respectueuse.</p></div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {PRINCIPLES.map(({ icon: Icon, title, text }) => <article key={title} className="home-principle"><div className="home-icon"><Icon className="size-5" /></div><h3 className="mt-5 text-xl">{title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p></article>)}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="home-kicker-dark">Aperçu de la collection</p><h2 className="mt-3 text-4xl md:text-5xl">Des ambiances d’exception</h2><p className="mt-4 max-w-xl text-muted-foreground">Des images urbex pour découvrir l’univers de la collection, sans exposer de localisation privée.</p></div><Link to="/urbex" className="home-text-link">Explorer les territoires</Link></div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {EXCEPTION_CARDS.map(card => <article key={card.title} className="home-photo-card"><img src={card.image} alt={card.alt} width={1200} height={900} loading="lazy" /><div className="p-5"><p className="home-card-label">{card.label}</p><h3 className="mt-2 text-2xl">{card.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{card.text}</p></div></article>)}
            </div>
          </div>
        </section>

        <section className="home-section home-section-muted home-territories">
          <div className="mx-auto max-w-6xl px-6">
            <p className="home-kicker-dark">Les territoires</p><h2 className="mt-3 text-4xl md:text-5xl">Des lieux abandonnés par région</h2>
            <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{regions.map(region => { const slug = slugs.get(region.id); return slug ? <li key={region.id}><Link to="/urbex/$slug" params={{ slug }} className="home-territory-link"><span>{region.name}</span><span>{Number(region.spot_count).toLocaleString("fr-FR")} spots</span></Link></li> : null; })}</ul>
            {topDepartments.length > 0 && <><h3 className="mt-12 text-2xl md:text-3xl">Les départements les plus fournis</h3><ul className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{topDepartments.map(department => { const slug = slugs.get(department.id); return slug ? <li key={department.id}><Link to="/urbex/$slug" params={{ slug }} className="home-territory-link"><span>{department.name}{department.code ? ` (${department.code})` : ""}</span><span>{Number(department.spot_count).toLocaleString("fr-FR")} spots</span></Link></li> : null; })}</ul></>}
            <Link to="/urbex" className="home-text-link mt-6 inline-block">Voir tous les territoires</Link>
          </div>
        </section>

        <Testimonials />
        <ProductPreview />
        <SubscriptionBlock image={sanatorium} />

        <section className="home-section home-section-muted">
          <div className="mx-auto max-w-6xl px-6"><div className="home-section-heading text-center"><p className="home-kicker-dark">Accès à vie · paiement unique</p><h2 className="mt-3 text-4xl md:text-5xl">Choisissez votre territoire</h2><div className="mx-auto mt-6 max-w-2xl"><Scarcity /></div></div><div className="mt-10 grid gap-5 md:grid-cols-3">{PRODUCTS.map(product => <article key={product.id} className="home-price-card"><img src={IMG[product.id]} alt={product.id === "region" ? "Salon d’un château abandonné" : product.id === "departement" ? "Escalier d’un manoir abandonné" : "Carte ancienne et objets d’exploration"} width={1200} height={800} loading="lazy" /><div className="flex flex-1 flex-col p-6"><h3 className="text-2xl">{product.name}</h3><p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{product.desc}</p><p className="mt-6 font-serif text-4xl">{formatPrice(product.price)}</p><Link to="/cartes/$type" params={{ type: product.id }} className="btn-primary mt-6 w-full">Choisir ma carte</Link></div></article>)}</div></div>
        </section>

        <AccessComparison />

        <section className="home-section home-section-muted"><div className="mx-auto max-w-xl px-6"><div className="home-section-heading text-center"><p className="home-kicker-dark">Contribuer</p><h2 className="mt-3 text-4xl md:text-5xl">Vous connaissez un lieu oublié ?</h2><p className="mt-4 text-sm leading-relaxed text-muted-foreground">Proposez-le sans créer de compte. S’il est validé, il rejoindra la collection — et avec un compte, vous recevez 0,50 € dans votre cagnotte.</p></div><div className="mt-10 rounded-xl border border-border bg-background p-7 shadow-sm md:p-9"><GuestSpotForm /></div></div></section>
        <Faq items={FAQS.home} />

        <section className="home-final-cta relative isolate overflow-hidden"><img src={chateau} alt="" width={1600} height={1008} loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" /><div className="home-hero-overlay absolute inset-0 -z-10" /><div className="mx-auto max-w-3xl px-6 py-24 text-center md:py-32"><p className="home-kicker">Votre prochaine exploration commence ici</p><h2 className="mt-4 text-4xl text-white md:text-6xl">Les lieux oubliés autour de votre code postal.</h2><div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row"><Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold">Commencer — 5,50 €/mois</Link><Link to="/tarifs" className="home-button-light">Voir les cartes</Link></div></div></section>
      </div>
    </PageShell>
  );
}
