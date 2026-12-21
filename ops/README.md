# Vérifications avant publication

Le script metrics.sql agrège les cohortes de création sur douze semaines, semaine courante comprise. Les états de confirmation et de paiement sont ceux du jour de la requête. Le montant des commandes validées ne mesure ni les encaissements nets ni le taux de conversion des visiteurs.

## Sélection gratuite

1. Sauvegarder la base et tester welcome.sql sur une copie isolée après les migrations 0000 à 0016. Vérifier les autres politiques actives et les droits des rôles. La transaction refuse de démarrer la nouvelle distribution sans cinq fiches vérifiées déjà offertes, ou si un compte a reçu plus de cinq fiches.
2. Examiner les cinq fiches retenues sur cette copie, y compris les photos et les conseils. Le statut vérifié ne vaut pas autorisation de visite. Ajuster le choix avant mise en service si nécessaire. Garder la table de sélection inaccessible aux navigateurs.
3. Vérifier en préproduction les comptes anonyme, gratuit, acheteur, abonné, expiré et administrateur, puis la carte et son export KML. La liste publique est limitée côté serveur à 45 visites par région. Les cinq fiches de bienvenue restent distinctes. Les anciens bénéficiaires gardent leurs fiches.
4. Le script est manuel et transactionnel. Après validation, l’appliquer une seule fois avec le rôle propriétaire. Surveiller tout passage sous cinq fiches vérifiées après retrait ou fermeture d’un site. Revoir alors les cinq emplacements avant de promettre le même nombre de cadeaux.
5. Pour revenir en arrière sur l’interface, créer un commit inverse en conservant l’historique. Une restauration des règles de base doit se faire séparément à partir de la sauvegarde et préserver les attributions intervenues depuis.

## Repérage des doublons en lecture seule

Générer le SQL avec `python3 ops/check_duplicates.py UrbexMaps-registre.csv > comparaison.sql`. Utiliser une console privée disposant d’une lecture exhaustive de la table. Le script ne publie aucune fonction et ne renvoie ni identifiant ni coordonnées de fiche privée. Il rapproche le nom normalisé dans le même pays et, si une position publique est fournie, compte les points voisins dans un rayon de 100 mètres. La valeur NULL signifie que le contrôle géographique est impossible. Les centres des communes sont exclus de ce calcul. Les alias, homonymes et bâtiments voisins nécessitent une revue manuelle avant toute intégration.
