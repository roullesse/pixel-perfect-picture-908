import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteLayout";

export const Route = createFileRoute("/confidentialite")({
  staticData: { sitemap: true },
  head: () => pageHead({ path: "/confidentialite", title: "Politique de confidentialité – UrbexMaps", description: "Découvrez quelles données UrbexMaps utilise pour votre compte, vos cartes et vos paiements, ainsi que vos droits sur ces données." }),
  component: () => (
    <LegalPage title="Politique de confidentialité">
      <h2>Données collectées</h2>
      <p>Adresse e-mail, code postal (abonnement local), historique d'achats et de paiements.</p>
      <h2>Finalités</h2>
      <p>Gestion de votre compte, attribution des accès, suivi des paiements et service client.</p>
      <h2>Conservation</h2>
      <p>Les données sont conservées pendant la durée de la relation commerciale et les délais légaux.</p>
      <h2>Vos droits</h2>
      <p>Conformément au RGPD, vous disposez d'un droit d'accès, de rectification et de suppression : pub.phantomblack@gmail.com.</p>
    </LegalPage>
  ),
});
