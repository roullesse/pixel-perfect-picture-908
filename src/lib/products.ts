export const PRODUCTS = [
  { id: "region", name: "Carte Région", price: 25, desc: "Tous les spots d'une région, à vie." },
  { id: "departement", name: "Carte Département", price: 15, desc: "Tous les spots d'un département, à vie." },
  { id: "pays", name: "Carte Pays", price: 35, desc: "France, Belgique, Suisse, Luxembourg, Monaco ou Québec, à vie." },
] as const;

export const SUBSCRIPTION = { price: 5.5, radiusKm: 50 };

export const COUNTRIES = ["France", "Belgique", "Suisse", "Luxembourg", "Monaco", "Québec"];

/** Ordre strict d'affichage des moyens de paiement. */
export const PAYMENT_METHODS = [
  { id: "paypal", label: "PayPal" },
  { id: "sol", label: "Crypto — Solana (SOL)" },
  { id: "stripe", label: "Carte bancaire (Stripe)" },
] as const;

/** Moyens de paiement réellement acceptés, tels qu'annoncés sur les pages publiques. */
export const ACCEPTED_PAYMENT_METHODS = PAYMENT_METHODS.filter((m) => m.id !== "stripe");

export const SOL_ADDRESS = "7k766gsXGeyfk8ModL45HyZ6BjAWbgpZ9qTmYYoEf5e3";
export const PAYPAL_EMAIL = "pub.phantomblack@gmail.com";

export const formatPrice = (n: number) =>
  n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
