// Stores a promo code captured from a shared link (?code=XXX) so checkout can prefill it.
const KEY = "urbex_coupon";

export function getStoredCoupon(): string {
  try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; }
}
export function storeCoupon(code: string) {
  try { localStorage.setItem(KEY, code.trim().toUpperCase()); } catch { /* ignore */ }
}
export function couponLink(code: string) {
  return `${window.location.origin}/tarifs?code=${encodeURIComponent(code)}`;
}
