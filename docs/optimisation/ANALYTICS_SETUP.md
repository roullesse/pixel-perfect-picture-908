# Mesure désactivée par défaut

1. Dans [Search Console](https://search.google.com/search-console), ajouter la propriété Domaine urbexmaps.online. Copier le TXT fourni chez le gestionnaire DNS sans supprimer d’enregistrement existant. Valider, conserver le TXT, soumettre https://urbexmaps.online/sitemap.xml. Inspecter /, /tarifs et deux territoires, puis vérifier les exclusions privées. Aucun compte créé.
2. En préproduction seulement, définir VITE_FUNNEL_ENABLED=true et reconstruire. Ce paramètre public ne contient aucun secret. Sans adaptateur et sans consentement, il n’y a aucun envoi. Le module src/lib/funnel.ts accepte un callback en mémoire. Aucun script tiers, aucune persistance et aucun suivi actif livrés.
3. Choisir un collecteur agrégé interne ou un outil validé. Après accord, appeler configureMeasurement(true, send) côté client à chaque initialisation. send reçoit uniquement le nom autorisé. Au refus ou retrait appeler configureMeasurement(false) et désactiver le prestataire. Prévoir des choix aussi accessibles, conservation limitée et politique mise à jour. [CNIL](https://www.cnil.fr/fr/cnil-direct/question/cookies-est-il-possible-de-finalement-refuser-les-cookies-dun-site-web-apres). Si GA4 est retenu, désactiver pages et mesures automatiques et contrôler aussi les métadonnées ajoutées par son SDK avant toute diffusion.
4. Recette locale avec un espion en mémoire. Refus, retrait ou drapeau absent = zéro appel. Tester la navigation SPA et les retours arrière. Ne jamais transmettre URL brute, paramètres, email, coordonnées, identifiant membre, code postal, coupon, référence ou signature. Ne pas traiter les simples événements comme des visiteurs uniques.

## Contrat

|Événement|Déclencheur et état|
|---|---|
|page_view|Changement de chemin dans PageShell, couverture partielle|
|sign_up_start, login|Soumission d’inscription email, connexion par mot de passe réussie. OAuth non compté|
|map_view|Lecture complète de la liste, même vide. Ne prouve pas l’affichage des tuiles|
|view_item_list, view_item|Tarifs, page carte ou abonnement|
|begin_checkout, add_payment_info|Arrivée paiement y compris invités, puis commande avec total lisible|
|sign_up|À produire côté serveur à la première confirmation, jamais sur simple envoi|
|free_spot_view, premium_spot_click, select_item|Réservés. Instrumenter après distinction fiable des droits. Ne jamais charger une fiche verrouillée pour la mesurer|
|purchase|Réservé au serveur après rapprochement et statut paid. Insérer un événement unique par commande et type dans la même transaction, reprise idempotente et rapprochement des montants nets. Aucune émission navigateur|
|payment_failed, payment_cancelled|Réservés aux états finaux attestés, jamais une fermeture de page|
|subscription_start, subscription_cancel|Réservés aux transitions effectives. Distinguer expiration et résiliation|

## Tableau hebdomadaire

Même période, fuseau Europe/Paris, même périmètre et même cohorte. Afficher aussi les dénominateurs. Zéro dénominateur = non calculable. Les mesures de visiteurs uniques restent indisponibles avec ce seul adaptateur.

|Mesure|Source ou formule|
|---|---|
|Impressions, clics et pages indexées|Rapports Performances et Indexation Search Console|
|CTR organique|Clics / impressions × 100|
|Visiteurs organiques|Visiteurs distincts attribués à la recherche par l’outil autorisé, différents des clics|
|Inscriptions et taux|Comptes confirmés / visiteurs éligibles × 100, et nombre brut|
|Activés|Nouveaux membres ayant chargé une carte non vide sous 7 jours, à agréger en interne|
|Consultations d’offres et débuts|Vues produits et listes, puis parcours distincts ayant atteint le paiement|
|Paiements réussis|Commandes distinctes rapprochées payées|
|Conversion|Acheteurs distincts / visiteurs × 100|
|Abandon|Parcours commencés sans achat à J+7 / parcours commencés × 100, isoler les vérifications en attente|
|CA commercial TTC|Somme EUR réglée moins remboursements, hors tests. Ne pas recompter la valeur SOL|
|Panier moyen|CA / commandes payées|
|Revenu par visiteur et par inscrit|CA de la cohorte / visiteurs ou inscrits de la cohorte|
|Récurrence|Somme mensuelle des contrats réellement récurrents actifs. Isoler les renouvellements manuels du MRR|

Comparer des fenêtres de 28 jours et documenter saisonnalité et acquisition. Ne pas extrapoler les visiteurs non consentants. Aucun résultat de revenus observé.
