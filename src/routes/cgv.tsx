import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteLayout";

export const Route = createFileRoute("/cgv")({
  head: () => ({
    meta: [
      { title: "Conditions générales de vente — UrbexMaps" },
      { name: "description", content: "Conditions générales de vente des cartes et abonnements UrbexMaps." },
      { property: "og:title", content: "CGV — UrbexMaps" },
      { property: "og:description", content: "Conditions générales de vente UrbexMaps." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Conditions générales de vente">
      <h2>Objet</h2>
      <p>Les présentes conditions régissent la vente d'accès numériques à des cartes de spots d'exploration urbaine proposés par UrbexMaps.</p>
      <h2>Produits</h2>
      <ul>
        <li>Carte Région : 15 € TTC, accès à vie.</li>
        <li>Carte Département : 25 € TTC, accès à vie.</li>
        <li>Carte Pays : 35 € TTC, accès à vie.</li>
        <li>Abonnement local : 5,50 € TTC par mois, renouvelable mensuellement.</li>
      </ul>
      <h2>Paiement</h2>
      <p>Paiement par PayPal, crypto-monnaie Solana (validation manuelle sous 24 h) ou carte bancaire via Stripe.</p>
      <h2>Droit de rétractation</h2>
      <p>S'agissant d'un contenu numérique fourni immédiatement, le client renonce expressément à son droit de rétractation dès l'accès aux spots.</p>
      <h2>Résiliation</h2>
      <p>L'abonnement peut être résilié à tout moment ; l'accès reste actif jusqu'à la fin de la période payée.</p>
    </LegalPage>
  ),
});
