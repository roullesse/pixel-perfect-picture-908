// Stores a promo code captured from a shared link (?code=XXX) so checkout can prefill it.
export type AmbassadorDestination = "/tarifs" | "/abonnement" | "/cartes/region" | "/cartes/departement" | "/cartes/pays";
const KEY = "urbex_coupon";

export function getStoredCoupon(): string {
  try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; }
}
export function storeCoupon(code: string) {
  try { localStorage.setItem(KEY, code.trim().toUpperCase()); } catch { /* ignore */ }
}
export function couponLink(code: string, destination: AmbassadorDestination = "/tarifs") {
  const url = new URL(destination, "https://urbexmaps.online");
  url.searchParams.set("code", code.trim().toUpperCase());
  return url.href;
}

export type DiscountType = "percent" | "fixed";

/** Display mirror of the database rule `promo_apply` (the database stays the source of truth). */
export function applyPromo(amount: number, type: DiscountType, value: number, commissionPct = 0) {
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const discount = Math.min(amount, type === "percent" ? r2((amount * value) / 100) : r2(value));
  const final = r2(amount - discount);
  return { discount, final, commission: r2((final * commissionPct) / 100) };
}

export function discountLabel(type: DiscountType, value: number) {
  return type === "percent" ? `−${Number(value)} %` : `−${Number(value).toFixed(2).replace(".", ",")} €`;
}
