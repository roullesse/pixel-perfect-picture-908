# Recette comparative

Archive GitHub du commit 190115fb95205be9e9eeab9e5ef11a8346181633. 219 fichiers vérifiés par empreinte avec l’arbre Git. Inventaire de l’ensemble et revue ciblée du code critique, pas de certification ligne par ligne. npm ci bloque sur le verrou incomplet, notamment des variantes natives Tailwind. Installation isolée avec Bun 1.5.0, verrou figé, scripts d’installation désactivés. Aucun verrou modifié.

|Contrôle|Base|Branche|
|---|---|---|
|npm run build|Réussi|Réussi|
|TypeScript sans émission|Aucun diagnostic|Aucun diagnostic|
|npm run test|36 réussis, 3 ignorés|54 réussis, 3 ignorés|
|npm run lint|2 012 erreurs, 12 avertissements|1 967 erreurs, 12 avertissements dont 1 958 erreurs de formatage sur les 1 967|
|Bouton de création gratuit à 375 px|Connexion|Créer un compte|
|JS index principal gzip|100,46 ko|100,46 ko|

Tests de base de données volontairement exclus par variables de connexion vides. Deux tests du catalogue et un test d’accès PayPal exigent une instance isolée et pour ce dernier une session de test. Le test existant écrit des commandes, ne jamais le pointer vers la production.

Chromium local avec réseau externe bloqué et serveur fictif. Accueil, /carte-urbex-gratuite, /tarifs, /paiement?produit=region, /auth et URL inconnue à 375 px avant et après. Sur la branche, ajout de /abonnement et contrôle à 320 px. Pas de débordement horizontal du document observé, 404 préservée. La seconde passe à 375 px confirme le CTA. La FAQ est restée à cinq questions après détection d’une sixième lors d’un essai intermédiaire.

Les tests simulés couvrent le double clic, le prix remisé PayPal, le total manquant, la requête de taux SOL, l’échec partiel de la carte et la reprise. Aucun fournisseur sollicité. Restent à tester sur environnement isolé les véritables sessions, la confirmation email, OAuth, les droits, l’annulation, le rejet, le doublon inter-onglets, la révocation, la validation administrative et l’expiration. Aucun essai sur appareil physique, contrôle exhaustif d’accessibilité, audit complet des versions obsolètes ou mesure Core Web Vitals.
