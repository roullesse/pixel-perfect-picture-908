import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { PRODUCTS, SUBSCRIPTION, formatPrice } from "@/lib/products";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UrbexMaps — Cartes exclusives de spots urbex" },
      { name: "description", content: "Accédez à des spots d'exploration urbaine vérifiés et géolocalisés. Cartes à vie ou abonnement local à 5,50 €/mois." },
      { property: "og:title", content: "UrbexMaps — Cartes exclusives de spots urbex" },
      { property: "og:description", content: "Des lieux oubliés, révélés avec discrétion." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <PageShell>
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-32">
        <div>
          <p className="eyebrow">Maison d'exploration — depuis 2026</p>
          <h1 className="mt-6 text-5xl leading-[1.05] md:text-7xl">
            Les lieux oubliés,<br /><em className="text-gold">révélés</em> avec discrétion.
          </h1>
          <p className="mt-8 max-w-md text-muted-foreground leading-relaxed">
            Châteaux, sanatoriums, usines endormies. Une collection privée de spots vérifiés,
            invisibles à quiconque n'y a pas été convié.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/abonnement" className="btn-primary">Abonnement local</Link>
            <Link to="/tarifs" className="btn-outline">Les cartes</Link>
          </div>
        </div>
        <img src={hero} alt="Grand salon d'un château abandonné baigné de lumière" className="aspect-[4/5] w-full object-cover" width={1600} height={1000} />
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-4xl px-6 py-24 text-center">
          <p className="eyebrow">Notre recommandation</p>
          <h2 className="mt-5 text-4xl md:text-5xl">L'abonnement local</h2>
          <p className="mt-6 text-muted-foreground">
            Tous les spots dans un rayon de {SUBSCRIPTION.radiusKm} km autour de votre code postal.
            Sans carte préalable. Sans engagement.
          </p>
          <p className="mt-10 font-serif text-6xl">{formatPrice(SUBSCRIPTION.price)}<span className="text-xl text-muted-foreground"> / mois</span></p>
          <Link to="/abonnement" className="btn-primary mt-10">Découvrir</Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="text-center">
          <p className="eyebrow">Accès à vie</p>
          <h2 className="mt-5 text-4xl md:text-5xl">Les cartes</h2>
        </div>
        <div className="mt-16 grid gap-px bg-border md:grid-cols-3">
          {PRODUCTS.map((p) => (
            <div key={p.id} className="bg-background p-10 text-center">
              <h3 className="text-3xl">{p.name}</h3>
              <div className="gold-rule mx-auto my-6" />
              <p className="text-sm text-muted-foreground min-h-12">{p.desc}</p>
              <p className="mt-6 font-serif text-4xl">{formatPrice(p.price)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-3">
        {[
          ["Invisible", "Les spots non acquis n'apparaissent nulle part. Discrétion absolue."],
          ["Vérifié", "Chaque lieu porte un statut : Vérifié, À vérifier ou Fermé."],
          ["Immédiat", "Accès dès la validation du paiement, depuis votre espace membre."],
        ].map(([t, d]) => (
          <div key={t}>
            <p className="eyebrow">{t}</p>
            <p className="mt-4 font-serif text-2xl leading-snug">{d}</p>
          </div>
        ))}
      </section>
    </PageShell>
  );
}
