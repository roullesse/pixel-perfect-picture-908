import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { Faq, Scarcity, Testimonials } from "@/components/Sales";
import { SUBSCRIPTION, formatPrice } from "@/lib/products";
import orangerie from "@/assets/orangerie.jpg";
import chapelle from "@/assets/chapelle.jpg";
import escalier from "@/assets/escalier.jpg";

export const Route = createFileRoute("/abonnement")({
  head: () => ({
    meta: [
      { title: "Abonnement local 5,50 €/mois — UrbexMaps" },
      { name: "description", content: "Débloquez tous les spots urbex à 50 km autour de votre code postal pour 5,50 € par mois." },
      { property: "og:title", content: "Abonnement local — UrbexMaps" },
      { property: "og:description", content: "Tous les spots à 50 km de chez vous, 5,50 €/mois." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Abonnement,
});

function Abonnement() {
  return (
    <PageShell mobileCta>
      <section className="relative isolate flex min-h-[80svh] items-end overflow-hidden">
        <img src={orangerie} alt="Orangerie abandonnée envahie de lierre" width={1200} height={1504} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-6xl px-6 pb-14 text-primary-foreground md:pb-24">
          <p className="eyebrow">Abonnement local</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] md:text-7xl">Votre territoire, <em className="text-gold">dévoilé</em>.</h1>
          <p className="mt-5 max-w-lg opacity-90">Chaque spot à moins de {SUBSCRIPTION.radiusKm} km de votre code postal, révélé instantanément. Sans carte. Sans engagement.</p>
          <p className="mt-6 font-serif text-5xl">{formatPrice(SUBSCRIPTION.price)}<span className="text-xl opacity-80"> / mois</span></p>
          <Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold mt-8 w-full sm:w-auto">Souscrire maintenant</Link>
        </div>
      </section>

      <section className="section-y">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl"><Scarcity /></div>
          <h2 className="mt-14 text-center text-4xl md:text-5xl">Comment ça marche</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {[["1", "Créez votre compte", "En quelques secondes, avec votre e-mail ou Google."], ["2", "Indiquez votre code postal", "Nous calculons votre rayon de 50 km exact."], ["3", "Explorez", "Votre carte s'ouvre avec tous les lieux autour de vous."]].map(([n, t, d]) => (
              <li key={n} className="border-t border-gold pt-6">
                <p className="font-serif text-5xl text-gold">{n}</p>
                <p className="mt-3 font-serif text-2xl">{t}</p>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 grid grid-cols-2 gap-3 md:gap-4">
            <img src={chapelle} alt="Chapelle abandonnée" loading="lazy" className="aspect-[4/5] w-full object-cover" />
            <img src={escalier} alt="Escalier de manoir abandonné" loading="lazy" className="aspect-[4/5] w-full object-cover md:mt-12" />
          </div>
        </div>
      </section>
      <Testimonials />
      <Faq />
      <section className="px-6 pb-8 text-center">
        <Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold w-full sm:w-auto">Souscrire — {formatPrice(SUBSCRIPTION.price)}/mois</Link>
      </section>
    </PageShell>
  );
}
