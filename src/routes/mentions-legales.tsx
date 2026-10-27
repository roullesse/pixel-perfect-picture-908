import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteLayout";

export const Route = createFileRoute("/mentions-legales")({
  staticData: { sitemap: true },
  head: () => pageHead({ path: "/mentions-legales", title: "Mentions légales – UrbexMaps", description: "Informations sur l’éditeur, l’hébergement et les droits de propriété intellectuelle du site UrbexMaps." }),
  component: () => (
    <LegalPage title="Mentions légales">
      <h2>Éditeur</h2>
      <p>UrbexMaps — Nom / raison sociale : à compléter. Adresse : Lyon (adresse complète à compléter).</p>
      <p>Contact : pub.phantomblack@gmail.com</p>
      <p>Instagram : <a href="https://www.instagram.com/urbex.maps.fr/" target="_blank" rel="noopener noreferrer">@urbex.maps.fr</a></p>
      <h2>Hébergement</h2>
      <p>Site hébergé par Lovable.</p>
      <h2>Propriété intellectuelle</h2>
      <p>L'ensemble des contenus (textes, photographies, cartes) est protégé. Toute reproduction sans autorisation est interdite.</p>
    </LegalPage>
  ),
});
