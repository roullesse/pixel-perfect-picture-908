# Contrôles de sécurité et recettes privées

Analyse statique du projet, aucune tentative d’accès en production. Ce document public ne contient ni données de test réelles ni procédure de contournement. L’état des politiques déployées et des prestataires reste à contrôler hors production.

## Décisions avant fusion

- P0. Distinguer commande créée, déclaration, paiement vérifié, droit actif, refus et révocation. Décider si tout accès territorial PayPal doit attendre la vérification. La branche conserve la règle métier existante. En attendant, rapprocher quotidiennement les commandes et les droits. Ne jamais déclarer une vente sur la seule ouverture d’une carte.
- P0. Réconcilier côté serveur montant net, devise, bénéficiaire, statut final et identifiant fournisseur unique. Pour PayPal.Me, contrôler le règlement marchand. Une évolution vers Orders et webhooks signés requiert un projet séparé. Pour SOL, vérifier réseau, destinataire, quantité en unités entières, taux horodaté, expiration, transaction finalisée et absence d’erreur. Le taux indicatif ne constitue pas une preuve. Isoler les écarts pour revue manuelle. [PayPal](https://developer.paypal.com/gopay/orders-v2-api) · [Solana](https://solana.com/developers/docs/rpc/http/gettransaction).
- Verrou en interface limité à la requête en cours. Tester idempotence serveur entre onglets, reprises, doublons de référence, annulation et remboursement. Prévoir unicité par fournisseur et traitement atomique dans une migration approuvée après examen de l’historique.
- P0. Comparer les règles RLS, autorisations des fonctions privilégiées, attribution des rôles et restrictions d’écriture avec les 17 migrations du dépôt. Supabase Auth et les gardes de navigation ne remplacent pas les autorisations serveur. Vérifier rotation des secrets si nécessaire, sans publier de valeur.

## Matrice à exécuter sur données fictives

Anonyme → agrégats de territory_catalog uniquement. Membre gratuit → sa sélection uniquement. Acheteur → union de ses droits valides. Abonné expiré → retrait du périmètre expiré uniquement. Autre compte → aucune donnée du précédent. Admin → opérations autorisées, traçables. Contrôler aussi les sessions expirées et changements de compte.

Inspecter dans cet environnement HTML, JSON-LD, API, cache navigateur et CDN, exports KML, tuiles et journaux. Aucun point privé hors droits. Contrôler invalidation à la déconnexion, droits de lecture des photos, bornes de pagination, validation des entrées, quotas de lecture et de soumission. Les exports relisent les lignes sous RLS. Documenter les droits d’usage après téléchargement. Aucune garantie de protection contre la copie par un membre autorisé.
