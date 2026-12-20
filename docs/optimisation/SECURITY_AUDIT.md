# SECURITY AUDIT

Périmètre limité au code applicatif consulté. Le nouveau filtre travaille sur le catalogue agrégé. Aucun accès supplémentaire ni changement des droits serveur. Aucun identifiant de client ou de commande dans les événements locaux.

En préproduction avec données fictives, vérifier les droits visiteur, membre gratuit et membre payant, la révocation et les remboursements. Contrôler les politiques de la base et la prévention des doublons côté serveur. Un bouton désactivé pendant une requête protège uniquement contre les clics répétés dans cette page. Faire valider séparément les paiements. Aucun audit exhaustif de la base déployée.
