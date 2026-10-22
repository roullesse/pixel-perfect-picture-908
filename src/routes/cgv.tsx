import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteLayout";

export const Route = createFileRoute("/cgv")({
  staticData: { sitemap: true },
  head: () => pageHead({ path: "/cgv", title: "Conditions générales de vente – UrbexMaps", description: "Consultez les conditions de vente des cartes urbex à vie et de l’abonnement local : paiements, accès numériques et résiliation." }),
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
      <p>Paiement par PayPal ou crypto-monnaie Solana, avec validation manuelle avant ouverture de l’accès. Le paiement par carte bancaire via Stripe est annoncé bientôt et n’est pas encore disponible.</p>
      <h2>Droit de rétractation</h2>
      <p>S'agissant d'un contenu numérique fourni immédiatement, le client renonce expressément à son droit de rétractation dès l'accès aux spots.</p>
      <h2>Résiliation</h2>
      <p>L'abonnement peut être résilié à tout moment ; l'accès reste actif jusqu'à la fin de la période payée.</p>
    </LegalPage>
  ),
});
