import { FAQS } from "@/lib/faq";
import shareImage from "@/assets/hero-share.webp.asset.json";
import { pageHead, assetURL, faqSchema } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { PRODUCTS, SUBSCRIPTION, formatPrice } from "@/lib/products";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery, additionDate } from "@/lib/catalog";
import { territorySlugs } from "@/lib/territories";
import { urbexEtLoi } from "@/content/blog/urbex-et-loi";
import { materielPremiereSortie } from "@/content/blog/materiel-premiere-sortie-urbex";
import { trouverSpotPres } from "@/content/blog/trouver-spot-urbex-pres-de-chez-soi";
import { ProductPreview } from "@/components/ProductPreview";
import { GuestSpotForm } from "@/components/GuestSpotForm";
import { useAuth } from "@/hooks/use-auth";
import { Compass, LockKeyhole, ShieldCheck, ArrowRight } from "lucide-react";

const PRINCIPLES = [
  { icon: LockKeyhole, title: "Vos spots restent privés.", text: "Les lieux non débloqués sont totalement invisibles. Vos accès vous attendent dans votre espace membre." },
  { icon: ShieldCheck, title: "Un statut, pas une promesse.", text: "Vérifié, À vérifier ou Fermé : consultez le statut disponible avant chaque sortie. Les informations peuvent évoluer." },
  { icon: Compass, title: "Explorer avec respect.", text: "Une fiche n’est jamais une autorisation d’entrer. Demandez l’accord du propriétaire et ne forcez aucun accès." },
] as const;

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => pageHead({ path: "/", title: "Carte urbex en France et en francophonie | UrbexMaps", description: "Découvrez des lieux abandonnés en France et en francophonie. 5 spots offerts à l’inscription, cartes à vie dès 15 € ou abonnement local à 5,50 €/mois.", image: assetURL(shareImage.url), schemas: [faqSchema(FAQS.home)] }),
  component: Index,
});

function Index() {
  const { user } = useAuth();
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const countries = catalog.items.filter(i => i.kind === "pays");
  const spotCount = countries.reduce((n, i) => n + Number(i.spot_count), 0);
  const latest = countries.map(i => i.latest_spot_at).filter(Boolean).sort().at(-1);
  const slugs = territorySlugs(catalog.items);
  const regions = catalog.items.filter(i => i.kind === "region" && Number(i.spot_count) > 0).sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const topDepartments = catalog.items.filter(i => i.kind === "departement" && Number(i.spot_count) > 0).sort((a, b) => Number(b.spot_count) - Number(a.spot_count) || a.name.localeCompare(b.name, "fr")).slice(0, 12);
  const freeLink = user ? { to: "/carte" as const } : { to: "/auth" as const, search: { redirect: "/carte", mode: "signup" as const } };

  return (
    <PageShell>
      <div className="apple-home">
        <section className="apple-hero">
          <p className="text-muted-foreground">UrbexMaps</p>
          <h1>Carte urbex en France<br />et en francophonie</h1>
          <p className="apple-subtitle">Repérez les lieux abandonnés sur une carte interactive. Consultez le statut de chaque spot et comparez les territoires avant d’acheter.</p>
          <div className="apple-actions">
            <Link to="/urbex" className="btn-primary">Trouver mon territoire</Link>
            <Link {...freeLink} className="apple-link-button">{user ? "Ouvrir ma carte" : "Obtenir 5 spots gratuits"} <span aria-hidden="true">›</span></Link>
          </div>
          <a className="mt-6 text-sm underline underline-offset-4" href="#acces">Comparer les offres gratuites et payantes</a>
        </section>

        <section id="acces" className="apple-section">
          <h2 className="text-center">Choisissez votre accès.</h2>
          <p className="apple-subtitle text-center">Essayez gratuitement, choisissez une carte à vie ou explorez autour de chez vous avec l’abonnement mensuel.</p>
          <div className="apple-access-grid">
            <article className="apple-card">
              <p className="apple-card-eyebrow">Pour découvrir</p><h3>Gratuit</h3><p className="apple-price">0 €</p>
              <p className="apple-card-copy">5 spots offerts à l’inscription. Un compte gratuit, sans carte bancaire.</p>
              <Link {...freeLink} className="btn-primary">{user ? "Ouvrir ma carte" : "Créer mon compte gratuit"}</Link>
            </article>
            <article className="apple-card">
              <p className="apple-card-eyebrow">Pour explorer à vie</p><h3>Territoire</h3><p className="apple-price"><small>dès </small>15 €</p>
              <p className="apple-card-copy">Département, région ou pays. Un paiement unique, les nouveaux spots inclus.</p>
              <a href="#territoires" className="btn-primary">Voir les cartes</a>
            </article>
            <article className="apple-card">
              <p className="apple-card-eyebrow">Pour rester près de chez vous</p><h3>Abonnement local</h3><p className="apple-price">5,50 €<small> /mois</small></p>
              <p className="apple-card-copy">Les spots dans un rayon de {SUBSCRIPTION.radiusKm} km autour de votre code postal exact.</p>
              <Link to="/abonnement" className="btn-primary">Découvrir</Link>
            </article>
          </div>
        </section>

        <section id="territoires" className="apple-section">
          <p className="apple-section-eyebrow">Un territoire. Toutes ses découvertes.</p><h2>Cartes urbex par département, région ou pays</h2>
          <div className="apple-territory-grid">
            {[...PRODUCTS].sort((a, b) => a.price - b.price).map(product => <article key={product.id} className="apple-card">
              <h3>{product.name.replace("Carte ", "")}</h3><p className="apple-price">{formatPrice(product.price)}<small> à vie</small></p>
              <p className="apple-card-copy">{product.desc}</p>
              <div className="apple-actions justify-start"><Link to="/cartes/$type" params={{ type: product.id }} className="btn-primary">{product.id === "pays" ? "Choisir mon pays" : product.id === "region" ? "Choisir ma région" : "Choisir mon département"}</Link></div>
              <details className="apple-product-details"><summary>Accès et paiement</summary><div><p>Un territoire au choix, un accès à vie.</p><ul><li>Spots actuels et futurs inclus</li><li>Carte et fiches dans votre espace membre</li><li>PayPal : accès dès votre déclaration, sous réserve de vérification</li><li>SOL : accès après validation du paiement</li></ul></div></details>
            </article>)}
            <article className="apple-card">
              <h3>Abonnement local</h3><p className="apple-price">5,50 €<small> /mois</small></p>
              <p className="apple-card-copy">Spots dans {SUBSCRIPTION.radiusKm} km autour de votre code postal.</p>
              <div className="apple-actions justify-start"><Link to="/paiement" search={{ produit: "subscription" }} className="btn-primary">S’abonner</Link></div>
              <details className="apple-product-details"><summary>Accès et paiement</summary><div><ul><li>Rayon de 50 km autour du code postal exact</li><li>Sans carte de territoire préalable</li><li>Accès après validation du paiement</li><li>Résiliable à tout moment</li></ul><Link to="/abonnement" className="text-gold">En savoir plus ›</Link></div></details>
            </article>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">PayPal en priorité · Solana (SOL) avec validation manuelle. <Link to="/tarifs" className="text-gold">Comparer les tarifs ›</Link></p>
        </section>

        <section className="apple-section">
          <h2 className="text-center">L’exploration, en confiance.</h2>
          <div className="apple-access-grid">
            {PRINCIPLES.map(({ icon: Icon, title, text }) => <article key={title} className="apple-card"><Icon className="mb-6 size-7 text-gold" /><h3>{title}</h3><p className="mt-4 text-muted-foreground">{text}</p></article>)}
          </div>
          <div className="apple-stats">
            <div><strong>{catalog.error ? "—" : spotCount.toLocaleString("fr-FR")}</strong><span>spots répertoriés</span></div>
            <div><strong>{catalog.error ? "—" : countries.length}</strong><span>pays couverts</span></div>
            <div><strong>5</strong><span>spots offerts à l’inscription</span></div>
          </div>
          {latest && <p className="mt-6 text-center text-xs text-muted-foreground">Dernier ajout : {additionDate(latest)}. Consultez le statut de chaque lieu avant de partir.</p>}
        </section>

        <ProductPreview />

        <section className="apple-section home-territories">
          <p className="apple-section-eyebrow">Trouvez votre territoire</p><h2>Des lieux abandonnés<br />par région.</h2>
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{regions.map(region => { const slug = slugs.get(region.id); return slug ? <li key={region.id}><Link to="/urbex/$slug" params={{ slug }} className="home-territory-link"><span>{region.name}</span><span>{Number(region.spot_count).toLocaleString("fr-FR")} spots</span></Link></li> : null; })}</ul>
          {topDepartments.length > 0 && <><h3 className="mt-12 text-2xl">Les départements les plus fournis</h3><ul className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{topDepartments.map(department => { const slug = slugs.get(department.id); return slug ? <li key={department.id}><Link to="/urbex/$slug" params={{ slug }} className="home-territory-link"><span>{department.name}{department.code ? ` (${department.code})` : ""}</span><span>{Number(department.spot_count).toLocaleString("fr-FR")} spots</span></Link></li> : null; })}</ul></>}
          <Link to="/urbex" className="mt-8 inline-flex items-center gap-2 text-gold">Voir tous les territoires <ArrowRight className="size-4" /></Link>
        </section>

        <section className="apple-section">
          <p className="apple-section-eyebrow">Avant de partir</p><h2>Préparez votre exploration.</h2>
          <div className="apple-access-grid">{[urbexEtLoi, materielPremiereSortie, trouverSpotPres].map(post => <article key={post.slug} className="apple-card"><h3>{post.title}</h3><p className="apple-card-copy">{post.description}</p><Link to="/blog/$slug" params={{ slug: post.slug }} className="inline-flex items-center gap-2 text-gold">Lire le guide <ArrowRight className="size-4" /></Link></article>)}</div>
          <Link to="/blog" className="mt-6 inline-block text-gold">Tous les guides ›</Link>
        </section>

        <section className="apple-section max-w-3xl">
          <h2>Questions fréquentes.</h2><div className="mt-8">{FAQS.home.map(([question, answer]) => <details key={question} className="apple-faq"><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </section>

        <section className="apple-section">
          <div className="apple-contribution"><div><p className="apple-section-eyebrow">Contribuer</p><h2>Vous connaissez<br />un lieu oublié ?</h2><p className="mt-6 max-w-md text-muted-foreground">Proposez-le sans créer de compte. S’il est validé, il rejoindra la collection. Avec un compte, vous recevez 0,50 € dans votre cagnotte.</p></div><div className="apple-card"><GuestSpotForm /></div></div>
        </section>

        <section className="apple-section text-center"><h2>Votre prochaine découverte<br />commence ici.</h2><p className="apple-subtitle">5 spots offerts. Sans carte bancaire.</p><Link {...freeLink} className="btn-primary">{user ? "Ouvrir ma carte" : "Obtenir mes 5 spots gratuits"}</Link><p className="mx-auto mt-10 max-w-2xl text-xs leading-relaxed text-muted-foreground">UrbexMaps fournit des informations, pas une autorisation d’accès. Respectez la propriété privée, la loi et votre sécurité. <Link to="/disclaimer" className="text-gold">Lire notre charte ›</Link></p></section>
      </div>
    </PageShell>
  );
}
