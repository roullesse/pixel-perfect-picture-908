# Project memory

## Product intent & audience

- Site vitrine/catalogue (Vite + React, TypeScript, routage par routeur avec code splitting) présentant des lieux répartis par départements et régions de France, plus le Luxembourg.
- Contenu structuré en « articles » et « textes de territoire » ; un catalogue public agrégé alimente comptes par statut (`verified_count` / `to_check_count` / `closed_count`, migration 0015), le footer « Territoires » et l'accueil (top 12 départements).
- Espace membre avec carte interactive (Leaflet) permettant d'ajouter des lieux ; la page carte est noindex/hors sitemap tant que la sélection est vide.
- Workflow éditorial : textes de territoire avec champ `draft` — les brouillons ne sont jamais rendus côté public ; publication sur validation explicite de l'utilisateur.

## Brand personality & voice

- Ton éditorial factuel et patrimonial : textes généraux sur l'histoire industrielle et les types de lieux, sans nom de lieu ni adresse dans les textes de territoire.
- Communication en français, style récapitulatif structuré (listes « déjà correct / corrigé / à valider ») apprécié par l'utilisateur.

## Visual design & UX direction

- Typographie : Manrope auto-hébergée (fichier local + preload de la graisse principale, pas de Google Fonts).
- Performance/perceived speed : hero avec `srcset`, `sizes`, dimensions explicites, `fetchPriority="high"` et preload sur accueil et pages territoires.
- SEO/socle : `pageHead` centralisé avec fallback image de partage par défaut 1200x630 (largeur/hauteur déclarées), un seul `og:type`/`twitter:card` racine ; sitemap avec `lastmod` réel (`updated ?? date`, jamais de date inventée) ; schéma article avec `dateModified`, `image`, auteur optionnel (Person → Organization) ; mention de contenu non affichée dans le champ `review`.
- Navigation : liens internes systématiquement en `<Link>` (SPA), bloc « Articles liés » sur les articles, footer avec maillage « Territoires » (régions avec spots, dérivé du catalogue).

## Decisions, constraints & rationale

- Gestion de dépendances avec Bun (bun.lock présent) ; build et tests vérifiés avant livraison (38 tests verts).
- Code splitting : Leaflet importé dynamiquement uniquement dans la carte membre ; fractionnement par route géré par le routeur.
- `.env` dans `.gitignore` ; le projet n'est pas un dépôt git.
- La carte gratuite n'est indexée que lorsqu'elle contient au moins un lieu (réactivation automatique).
- Ne jamais inventer d'assets : en attente du fichier logo de l'utilisateur avant de générer icônes 48/192, icône Apple 180, `site.webmanifest` et champ `logo` du schéma Organization ; favicon actuel seul en attendant.
- Brouillons de textes préparés (tous `draft: true`) : Jura (39), Territoire de Belfort (90), Luxembourg, 12 départements les plus fournis du catalogue (Moselle, Nord, Gironde, Hérault, Yvelines, Rhône, Bouches-du-Rhône, Gard, Paris, Bas-Rhin, Essonne, Finistère), et 5 régions sans texte (Bourgogne-Franche-Comté, Centre-Val de Loire, Corse, Pays de la Loire, PACA). Publication seulement sur accord utilisateur, texte par texte.
- Tests d'intégration mis à jour pour refléter le format réel du catalogue (migration 0015).

## Open questions & assumptions

- Quels textes de territoire brouillons l'utilisateur valide-t-il pour publication ?
- Logo : fichier en attente — débloquera icônes, webmanifest et schéma Organization.
- Hypothèse : le catalogue agrégé reste la source de vérité pour le maillage territoires et le top départements de l'accueil.