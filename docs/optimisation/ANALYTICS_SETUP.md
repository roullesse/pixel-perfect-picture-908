# ANALYTICS SETUP

La balise de vérification Google est présente dans __root.tsx. Vérifier la propriété https://urbexmaps.online/ dans Search Console avec le compte propriétaire et soumettre /sitemap.xml. Une balise seule ne démontre aucun accès.

Dans Administration → Paiements, choisir Validés ou Tous. Les montants portent sur la liste chargée uniquement. Le total additionne les commandes paid et le panier moyen divise ce total par leur nombre. Les commandes en attente ou refusées sont exclues.

Le navigateur émet urbex:funnel avec detail.step et éventuellement detail.product. Étapes disponibles : sign_up_start pour l’envoi du formulaire e-mail, select_item pour la sélection depuis une fiche ou une liste, begin_checkout au choix du moyen, order_created après lecture du montant et payment_declared après déclaration. Ces événements sont locaux, sans historique. Pour vérifier en préproduction, écouter window.addEventListener("urbex:funnel", e => console.log(e.detail)) sur la page concernée.

Aucun nouvel envoi externe. Pour une mesure persistante, relier après validation des préférences de confidentialité un collecteur autorisé à ces événements. Compter les achats côté serveur une fois par commande validée. Ne jamais assimiler une déclaration à une vente. Dédupliquer les visites et relier les étapes dans une même période avant de calculer les taux.

CTR = clics / impressions. Activation = comptes ayant ouvert la carte / comptes créés. Conversion = acheteurs uniques / visiteurs uniques. Abandon = 1 − parcours payés / parcours commencés. Revenu par visiteur = ventes validées / visiteurs uniques. Afficher « indisponible » si le dénominateur est nul ou absent.
