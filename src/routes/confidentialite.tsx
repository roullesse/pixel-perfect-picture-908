import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteLayout";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: [
      { title: "Politique de confidentialité — UrbexMaps" },
      { name: "description", content: "Comment UrbexMaps collecte et protège vos données personnelles." },
      { property: "og:title", content: "Confidentialité — UrbexMaps" },
      { property: "og:description", content: "Protection de vos données personnelles." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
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
