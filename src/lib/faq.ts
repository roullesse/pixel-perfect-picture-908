import { PRODUCTS, SUBSCRIPTION, formatPrice } from "@/lib/products";

export type FaqItem = readonly [question: string, answer: string];

const price = (id: string) => formatPrice(PRODUCTS.find(p => p.id === id)?.price ?? 0);
const sub = formatPrice(SUBSCRIPTION.price);

const LEGAL: FaqItem = ["Est-ce légal ?", "UrbexMaps fournit une information géographique, pas une autorisation d'entrée. Chaque explorateur doit respecter la propriété privée, obtenir les autorisations nécessaires et suivre notre charte."];
const STATUS: FaqItem = ["Les spots sont-ils vérifiés ?", "Chaque lieu porte un statut : Vérifié, À vérifier ou Fermé. Les lieux importés sont indiqués À vérifier ; leur présence sur la carte ne garantit ni leur état actuel ni une autorisation d'accès."];

/** FAQ propre à chaque page : le schéma FAQPage de la page reprend exactement la même liste. */
export const FAQS = {
  home: [
    ["Les 5 spots gratuits sont-ils près de chez moi ?", "La proximité n’est pas garantie. Sans localisation enregistrée à la création du compte, les spots sont choisis au hasard. Pour choisir une zone précise, comparez les cartes par territoire."],

    ["Quelle formule choisir ?", `L'abonnement local (${sub} par mois) couvre ${SUBSCRIPTION.radiusKm} km autour de votre code postal. Les cartes à vie couvrent un département (${price("departement")}), une région (${price("region")}) ou un pays (${price("pays")}).`],
    ["Que contient une fiche spot ?", "Une fiche peut présenter une description, un statut, une difficulté de 1 à 5, des photos et des conseils d’accès. Ces champs peuvent être incomplets, notamment pour les lieux importés. L’aperçu public est fictif."],
    STATUS,
    LEGAL,
  ],
  abonnement: [
    ["Que débloque l'abonnement local ?", `Les spots situés dans un rayon de ${SUBSCRIPTION.radiusKm} km autour de votre code postal enregistré, pour ${sub} par mois. Aucune carte préalable n'est nécessaire.`],
    [`Comment est calculé le rayon de ${SUBSCRIPTION.radiusKm} km ?`, `Le rayon part de la position du code postal enregistré dans votre espace membre. Tous les spots situés à moins de ${SUBSCRIPTION.radiusKm} km de ce point sont visibles tant que l'abonnement est actif.`],
    ["Puis-je résilier quand je veux ?", "Oui. L'abonnement est sans engagement : vous pouvez arrêter quand vous le souhaitez. L'accès aux spots locaux prend fin avec l'abonnement."],
    ["Quand l'abonnement est-il activé ?", "L'abonnement local est ouvert après validation du paiement par l'administrateur."],
  ],
  cartes: [
    ["L'accès est-il vraiment à vie ?", "Oui. Une carte Région, Département ou Pays est un paiement unique : vous conservez l'accès aux spots de ce territoire, y compris ceux ajoutés plus tard."],
    ["Quelle différence entre Département, Région et Pays ?", `La carte Département (${price("departement")}) couvre un seul département, la carte Région (${price("region")}) tous les départements d'une région, la carte Pays (${price("pays")}) un pays entier parmi France, Belgique, Suisse, Luxembourg, Monaco ou Québec.`],
    ["Un nombre de spots garantit-il autant de lieux visitables ?", "Non. Le nombre affiché compte les fiches répertoriées, y compris les lieux À vérifier ou Fermés. Il peut évoluer à mesure que la collection est enrichie ou corrigée."],
    ["Que signifie la date affichée sur un territoire ?", "« Dernier ajout » correspond à la date d’enregistrement du spot le plus récemment ajouté à ce territoire. Ce n’est pas la date d’une inspection sur place."],
  ],
  tarifs: [
    ["Quels moyens de paiement sont acceptés ?", "PayPal et la crypto-monnaie Solana (SOL). Le paiement par carte bancaire (Stripe) est annoncé bientôt, mais n'est pas encore disponible."],
    ["Quand ai-je accès aux spots ?", "Pour une carte Région, Département ou Pays payée par PayPal, l’accès est accordé dès que vous cliquez sur « J’ai payé ». Le paiement reste à vérifier et l’administrateur peut retirer l’accès si le règlement n’est pas reçu. Les paiements SOL et l’abonnement local nécessitent une validation avant ouverture de l’accès."],
    ["Les cartes sont-elles un paiement unique ?", `Oui : les cartes Département, Région et Pays sont payées une seule fois et restent accessibles à vie. Seul l'abonnement local (${sub} par mois) est mensuel.`],
  ],
} satisfies Record<string, readonly FaqItem[]>;

export type FaqPage = keyof typeof FAQS;
