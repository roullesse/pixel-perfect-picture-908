import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteLayout";

export const Route = createFileRoute("/mentions-legales")({
  head: () => ({
    meta: [
      { title: "Mentions légales — UrbexMaps" },
      { name: "description", content: "Mentions légales du site UrbexMaps." },
      { property: "og:title", content: "Mentions légales — UrbexMaps" },
      { property: "og:description", content: "Éditeur, hébergeur et contact." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Mentions légales">
      <h2>Éditeur</h2>
      <p>UrbexMaps — [Nom / raison sociale à compléter], [adresse à compléter].</p>
      <p>Contact : pub.phantomblack@gmail.com</p>
      <h2>Hébergement</h2>
      <p>Site hébergé par Lovable.</p>
      <h2>Propriété intellectuelle</h2>
      <p>L'ensemble des contenus (textes, photographies, cartes) est protégé. Toute reproduction sans autorisation est interdite.</p>
    </LegalPage>
  ),
});
