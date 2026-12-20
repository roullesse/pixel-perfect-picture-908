import { FAQS } from "@/lib/faq";
import shareImage from "@/assets/orangerie-share.webp.asset.json";
import { pageHead, assetURL, faqSchema, productSchema } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { Faq, Testimonials } from "@/components/Sales";
import { SUBSCRIPTION, formatPrice } from "@/lib/products";
import orangerieAsset from "@/assets/orangerie.webp.asset.json";
const orangerie = orangerieAsset.url;
import chapelleAsset from "@/assets/chapelle.webp.asset.json";
const chapelle = chapelleAsset.url;
import escalierAsset from "@/assets/escalier.webp.asset.json";
const escalier = escalierAsset.url;

export const Route = createFileRoute("/abonnement")({
  staticData: { sitemap: true },
  head: () =>
    pageHead({
      path: "/abonnement",
      title: "Abonnement Local Urbex – Spots à moins de 50 km | 5,50 €/mois",
      description:
        "Découvrez les spots urbex dans un rayon de 50 km autour de votre code postal. Abonnement à 5,50 €/mois, sans carte préalable, résiliable à tout moment.",
      image: assetURL(shareImage.url),
      preload: orangerie,
      schemas: [
        productSchema(
          "subscription",
          "Spots dans un rayon de 50 km autour du code postal, 5,50 € par mois.",
          assetURL(shareImage.url),
        ),
        faqSchema(FAQS.abonnement),
      ],
    }),
  component: Abonnement,
});

function Abonnement() {
  return (
    <PageShell mobileCta>
      <section className="relative isolate flex min-h-[80svh] items-end overflow-hidden">
        <img
          src={orangerie}
          alt="Orangerie abandonnée envahie de lierre"
          width={1200}
          height={1504}
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-6xl px-6 pb-14 text-foreground md:pb-24">
          <p className="eyebrow">Abonnement local</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] md:text-7xl">
            Abonnement local <em className="text-gold">urbex</em>.
          </h1>
          <p className="mt-5 max-w-lg opacity-90">
            Chaque spot à moins de {SUBSCRIPTION.radiusKm} km de votre code postal, accessible après
            validation du paiement. Sans carte. Sans engagement.
          </p>
          <p className="mt-6 font-serif text-5xl">
            {formatPrice(SUBSCRIPTION.price)}
            <span className="text-xl opacity-80"> / mois</span>
          </p>
          <Link
            to="/paiement"
            search={{ produit: "subscription" }}
            className="btn-gold mt-8 w-full sm:w-auto"
          >
            Souscrire maintenant
          </Link>
        </div>
      </section>

      <section className="section-y">
        <div className="mx-auto max-w-6xl px-6">
          <p className="mx-auto max-w-2xl border border-gold/60 bg-card px-5 py-4 text-center text-sm">
            Votre accès local couvre un rayon de {SUBSCRIPTION.radiusKm} km pendant un mois après
            validation. Vous préférez un achat unique ?{" "}
            <Link to="/tarifs" className="underline">
              Comparer les cartes à vie
            </Link>
          </p>
          <h2 className="mt-14 text-center text-4xl md:text-5xl">Comment ça marche</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              ["1", "Créez votre compte", "En quelques secondes, avec votre e-mail ou Google."],
              ["2", "Indiquez votre code postal", "Nous calculons votre rayon de 50 km exact."],
              ["3", "Explorez", "Votre carte s'ouvre avec tous les lieux autour de vous."],
            ].map(([n, t, d]) => (
              <li key={n} className="border-t border-gold pt-6">
                <p className="font-serif text-5xl text-gold">{n}</p>
                <h3 className="mt-3 font-serif text-2xl">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 grid grid-cols-2 gap-3 md:gap-4">
            <img
              src={chapelle}
              alt="Chapelle abandonnée"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
            <img
              src={escalier}
              alt="Escalier de manoir abandonné"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover md:mt-12"
            />
          </div>
        </div>
      </section>
      <Testimonials />
      <Faq items={FAQS.abonnement} />
      <section className="px-6 pb-8 text-center">
        <Link
          to="/paiement"
          search={{ produit: "subscription" }}
          className="btn-gold w-full sm:w-auto"
        >
          Souscrire — {formatPrice(SUBSCRIPTION.price)}/mois
        </Link>
      </section>
    </PageShell>
  );
}
