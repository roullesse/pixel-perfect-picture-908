const events = [
  "page_view",
  "sign_up_start",
  "login",
  "map_view",
  "view_item",
  "view_item_list",
  "begin_checkout",
  "add_payment_info",
] as const;
type FunnelEvent = (typeof events)[number];

// In-memory consent only. No queue, cookies, URL, user identifiers or external SDK.
let sink: ((event: FunnelEvent) => void) | undefined;

export function configureMeasurement(consent: boolean, send?: (event: FunnelEvent) => void) {
  sink =
    consent && import.meta.env["VITE_FUNNEL_ENABLED"] === "true" && typeof window !== "undefined"
      ? send
      : undefined;
}

export function measure(event: FunnelEvent) {
  if (!sink || !events.includes(event)) return;
  try {
    sink(event);
  } catch {
    // A measurement failure must never interrupt authentication or checkout.
  }
}
