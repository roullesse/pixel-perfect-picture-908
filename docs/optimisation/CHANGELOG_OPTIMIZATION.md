# Changements par rapport à 190115f

Chemins relatifs à src. Les effets commerciaux restent à mesurer.

|Preuve initiale|Modification et fichiers|Effet attendu et risque|Contrôle et limite|
|---|---|---|---|
|H1 interrogatif et montants répétés|routes/index.tsx, lib/faq.ts. H1 descriptif, choix gratuit ou payant, prix partagés, FAQ proximité|Meilleure compréhension, variation possible du CTR|Rendu mobile et schéma conformes aux tests, aucun suivi terrain|
|CTA création ouvrant Connexion, sélection publique vide|routes/auth.tsx, routes/carte-urbex-gratuite.tsx, components/SiteLayout.tsx. Mode explicite, retour carte, champs et messages accessibles, retrait de la fenêtre temporisée|Une bascule de moins, effet inconnu sur visiteurs récurrents|Chromium, tests de validation. Session OAuth non testée|
|Message d’achat unique sur offre mensuelle|routes/abonnement.tsx. Durée et renvoi au comparatif|Limiter la confusion. Contrat à relire|Rendu mobile, aucune modification de durée|
|Total de secours au tarif catalogue, requête SOL systématique, clics concurrents|routes/paiement.tsx, lib/checkout.ts. Blocage si total absent, montant serveur, verrou local, cours sur demande, libellés accessibles|Limiter les erreurs. Une commande en attente peut subsister si la lecture échoue|PayPal et SOL simulés, aucun règlement réel|
|Erreur paginée interprétée comme liste valide|routes/_authenticated/carte.tsx. Reprise et rejet des résultats incomplets|Éviter une proposition d’achat injustifiée. Le rechargement relit les pages|Erreur en deuxième page puis reprise simulées|
|Contenu territorial générique|content/territoires.ts, routes/urbex.$slug.tsx. Deux paragraphes locaux et correction de liaison|Aider à choisir et préparer une visite. Relecture locale conseillée|Build et tests SEO, aucun trafic mesuré|
|Absence de mesure exploitable|lib/funnel.ts et écrans ci-dessus. Huit signaux sans données métier, adaptateur inactif|Préparer la mesure. Couverture partielle et consentement à intégrer|Tests du drapeau, du retrait et des erreurs|
|Régressions non couvertes|test/conversion.test.ts et test/checkout-ui.test.tsx|Détecter erreurs de montant, inscription et reprise|18 cas supplémentaires, données simulées|

Douze documents dans docs/optimisation. Aucun changement de dépendance, de migration, de règle de paiement ou de prix. Aucun déploiement.
