import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/SiteLayout";

export const Route = createFileRoute("/disclaimer")({
  head: () => ({
    meta: [
      { title: "Disclaimer & charte urbex — UrbexMaps" },
      { name: "description", content: "Règles, responsabilités et éthique de l'exploration urbaine." },
      { property: "og:title", content: "Charte urbex — UrbexMaps" },
      { property: "og:description", content: "Explorer avec respect et prudence." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Disclaimer urbex">
      <p>UrbexMaps fournit des informations géographiques à titre documentaire. L'accès à une propriété privée sans autorisation peut constituer une infraction.</p>
      <h2>Responsabilité</h2>
      <p>Chaque explorateur agit sous sa seule responsabilité. UrbexMaps décline toute responsabilité en cas d'accident, de blessure ou de poursuite.</p>
      <h2>Notre charte</h2>
      <ul>
        <li>Ne rien prendre, ne rien casser, ne rien laisser.</li>
        <li>Ne jamais forcer un accès.</li>
        <li>Ne jamais divulguer la localisation des spots.</li>
        <li>Explorer accompagné et équipé.</li>
      </ul>
    </LegalPage>
  ),
});
