type Product = "region" | "departement" | "pays" | "subscription";
type Step =
  | "sign_up_start"
  | "sign_up_error"
  | "sign_up_session"
  | "sign_up_pending"
  | "select_item"
  | "begin_checkout"
  | "order_created"
  | "payment_declaration_error"
  | "payment_declared";

// Local only. No cookie, URL, account, reference, location or third-party SDK.
export function track(step: Step, product?: Product) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("urbex:funnel", { detail: { step, product } }),
    );
  }
}

export function paidStats(
  orders: ReadonlyArray<{ amount: number; status: string }>,
) {
  const paid = orders.filter((o) => o.status === "paid");
  const cents = paid.reduce((sum, o) => sum + Math.round(o.amount * 100), 0);
  return {
    count: paid.length,
    total: cents / 100,
    average: paid.length ? cents / paid.length / 100 : null,
  };
}

export function matchesArea(
  item: { name: string; code?: string | null; spot_count: number | string },
  query: string,
) {
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[-’'\s]+/g, " ")
      .trim();
  const term = normalize(query);
  return (
    Number(item.spot_count) > 0 &&
    (!term ||
      normalize(item.name).includes(term) ||
      normalize(item.code ?? "").startsWith(term))
  );
}
