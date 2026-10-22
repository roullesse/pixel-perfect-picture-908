import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { COUNTRIES, PAYMENT_METHODS, PRODUCTS, SUBSCRIPTION, formatPrice } from "@/lib/products";

export const Route = createFileRoute("/tarifs")({
  head: () => ({
    meta: [
      { title: "Tarifs — UrbexMaps" },
      { name: "description", content: "Cartes Région 15 €, Département 25 €, Pays 35 € à vie, ou abonnement local 5,50 €/mois." },
      { property: "og:title", content: "Tarifs — UrbexMaps" },
      { property: "og:description", content: "Cartes d'accès à vie et abonnement local." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Tarifs,
});

function Tarifs() {
  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-6 py-24 text-center">
        <p className="eyebrow">Tarifs</p>
        <h1 className="mt-5 text-5xl md:text-6xl">Choisissez votre territoire</h1>
        <div className="gold-rule mx-auto mt-8" />

        <div className="mt-16 border border-gold bg-card p-10 md:p-14">
          <p className="eyebrow">Le plus prisé</p>
          <h2 className="mt-4 text-4xl">Abonnement local</h2>
          <p className="mt-4 text-muted-foreground">Rayon de {SUBSCRIPTION.radiusKm} km autour de votre code postal · renouvellement mensuel</p>
          <p className="mt-8 font-serif text-5xl">{formatPrice(SUBSCRIPTION.price)}<span className="text-lg text-muted-foreground"> / mois</span></p>
          <Link to="/paiement" search={{ produit: "subscription" }} className="btn-primary mt-8">S'abonner</Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PRODUCTS.map((p) => (
            <div key={p.id} className="border border-border p-10">
              <h3 className="text-2xl">{p.name}</h3>
              <p className="mt-4 text-sm text-muted-foreground">{p.desc}</p>
              <p className="mt-6 font-serif text-4xl">{formatPrice(p.price)}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">paiement unique</p>
              <Link to="/paiement" search={{ produit: p.id }} className="btn-outline mt-6">Acquérir</Link>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted-foreground">Pays disponibles : {COUNTRIES.join(" · ")}</p>

        <div className="mt-20">
          <p className="eyebrow">Moyens de paiement</p>
          <ol className="mt-6 flex flex-col items-center gap-2 font-serif text-xl">
            {PAYMENT_METHODS.map((m, i) => <li key={m.id}>{i + 1}. {m.label}</li>)}
          </ol>
        </div>
      </section>
    </PageShell>
  );
}
