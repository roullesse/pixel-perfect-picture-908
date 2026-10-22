import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { SUBSCRIPTION, formatPrice } from "@/lib/products";

export const Route = createFileRoute("/abonnement")({
  head: () => ({
    meta: [
      { title: "Abonnement local 5,50 €/mois — UrbexMaps" },
      { name: "description", content: "Débloquez tous les spots urbex à 50 km autour de votre code postal pour 5,50 € par mois." },
      { property: "og:title", content: "Abonnement local — UrbexMaps" },
      { property: "og:description", content: "Tous les spots à 50 km de chez vous, 5,50 €/mois." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Abonnement,
});

function Abonnement() {
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="eyebrow">Abonnement local</p>
        <h1 className="mt-5 text-5xl md:text-6xl">Votre territoire, <em className="text-gold">sans frontière</em> à franchir.</h1>
        <p className="mt-8 text-muted-foreground leading-relaxed">
          Renseignez votre code postal exact. Chaque spot situé à moins de {SUBSCRIPTION.radiusKm} km
          vous est aussitôt révélé — sans avoir acheté la moindre carte.
        </p>
        <p className="mt-12 font-serif text-6xl">{formatPrice(SUBSCRIPTION.price)}<span className="text-xl text-muted-foreground"> / mois</span></p>
        <ul className="mx-auto mt-10 max-w-sm space-y-3 text-left text-sm">
          {["Rayon de 50 km autour de votre code postal", "Nouveaux spots ajoutés automatiquement", "Renouvellement mensuel, résiliable à tout moment", "Accès immédiat après paiement"].map((x) => (
            <li key={x} className="flex gap-3"><span className="text-gold">—</span>{x}</li>
          ))}
        </ul>
        <Link to="/tarifs" className="btn-primary mt-12">Souscrire</Link>
        <p className="mt-4 text-xs text-muted-foreground">Le paiement en ligne sera disponible très prochainement.</p>
      </section>
    </PageShell>
  );
}
