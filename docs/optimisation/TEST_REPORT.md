# TEST REPORT

Copie locale reconstituée depuis les imports du dépôt à partir de 190115f. npm ci a échoué sur des dépendances facultatives absentes du verrou. Installation locale avec npm install --legacy-peer-deps --ignore-scripts puis ajout local de @testing-library/dom@10 sans sauvegarde. Aucun changement des manifestes dans cette branche.

Compilation Vite et TypeScript vérifiés. Dix tests sur trois fichiers, dont KML, recherche, calculs, événements et inscription simulée. La confirmation e-mail est simulée au niveau de Supabase. Vérifier le lien réel en préproduction. Le lint initial est en échec, notamment sur le formatage et des types any. Les tests exécutés ne constituent pas une exécution exhaustive de la CI distante. Aucun paiement, envoi réel, contrôle de performance mobile ou changement en production.
