import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ReactNode, ComponentType } from "react";
import { Route } from "@/routes/paiement";
import { Route as MapRoute } from "@/routes/_authenticated/carte";

const db = vi.hoisted(() => ({ rpc: vi.fn(), single: vi.fn(), range: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: db.rpc,
    from: () => ({
      select: () => ({ eq: () => ({ single: db.single }), order: () => ({ range: db.range }) }),
    }),
  },
}));
vi.mock("@/components/SiteLayout", () => ({
  PageShell: ({ children }: { children: ReactNode }) => <>{children}</>,
  SiteHeader: () => null,
}));
vi.mock("@/components/SpotsMap", () => ({ SpotsMap: () => null }));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => ({ user: {}, loading: false }) }));
vi.mock("@tanstack/react-query", () => ({
  useSuspenseQuery: () => ({ data: { items: [] } }),
  queryOptions: vi.fn(),
}));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  Link: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
const Checkout = Route.options.component as ComponentType;
const MapPage = MapRoute.options.component as ComponentType;
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
function setup() {
  vi.spyOn(Route, "useSearch").mockReturnValue({ produit: "subscription" });
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ json: async () => ({ solana: { eur: 100 } }) }),
  );
  db.rpc.mockResolvedValue({ data: "test-only" });
  render(<Checkout />);
}
it("blocks concurrent clicks and uses the server total without fetching a SOL quote for PayPal", async () => {
  db.single.mockResolvedValue({ data: { amount: "4.50" } });
  setup();
  const button = screen.getByRole("button", { name: /PayPal/ });
  fireEvent.click(button);
  fireEvent.click(button);
  expect(await screen.findByText("Payer avec PayPal")).toHaveAttribute(
    "href",
    expect.stringMatching(/4\.50EUR$/),
  );
  expect(db.rpc).toHaveBeenCalledTimes(1);
  expect(fetch).not.toHaveBeenCalled();
});
it("does not offer payment when total retrieval fails", async () => {
  db.single.mockResolvedValue({ data: null, error: {} });
  setup();
  fireEvent.click(screen.getByRole("button", { name: /PayPal/ }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Total indisponible");
  expect(screen.queryByText("Payer avec PayPal")).toBeNull();
});
it("loads a quote only for SOL", async () => {
  db.single.mockResolvedValue({ data: { amount: 5.5 } });
  setup();
  expect(fetch).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Solana/ }));
  expect(await screen.findByText(/0.0550 SOL/)).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("does not upsell on partial map load and allows retry", async () => {
  db.range
    .mockResolvedValueOnce({ data: Array(1000).fill({}) })
    .mockResolvedValueOnce({ error: {} })
    .mockResolvedValueOnce({ data: [] });
  render(<MapPage />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger");
  expect(screen.queryByText("Voir les offres")).toBeNull();
  fireEvent.click(screen.getByText("Réessayer"));
  expect(await screen.findByText("Aucun spot débloqué")).toBeInTheDocument();
});
