import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Route } from "@/routes/paiement";

const { update, create } = vi.hoisted(() => ({
  update: vi.fn(),
  create: vi.fn(async () => ({ data: "fixture-order", error: null })),
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({
    options, useSearch: () => ({ produit: "region", territoire: "fixture" }),
  }),
  Link: ({children}: React.PropsWithChildren) => <span>{children}</span>,
}));
vi.mock("@/lib/catalog", () => ({ catalogQuery: {} }));
vi.mock("@tanstack/react-query", () => ({
  useSuspenseQuery: () => ({ data: {items: [{id:"fixture",kind:"region",name:"Test",spot_count:1}]} }),
}));
vi.mock("@/hooks/use-auth", () => ({useAuth: () => ({ user:{}, loading:false })}));
vi.mock("@/components/SiteLayout", () => ({PageShell: ({children}: React.PropsWithChildren) => children}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: create,
    from: () => ({
      select: () => ({eq: () => ({single: async () => ({ data:{amount:25} })})}),
      update: () => ({eq: () => ({select: () => ({single: update})})}),
    }),
  },
}));

const Page = Route.options.component as React.ComponentType;
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("recovers a failed declaration without issuing another order or querying SOL", async () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  update.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({data:{access_granted_at:"fixture"}});
  render(<Page />);
  fireEvent.click(screen.getByRole("button",{name:/PayPal/}));
  const declare = await screen.findByRole("button",{name:/J'ai payé/});
  fireEvent.click(declare);
  expect((await screen.findByRole("alert")).textContent).toContain("Ne payez pas une seconde fois");
  expect(declare.hasAttribute("disabled")).toBe(false);
  fireEvent.click(declare);
  await screen.findByText(/Votre carte est débloquée/);
  expect(create).toHaveBeenCalledTimes(1);
  expect(request).not.toHaveBeenCalled();
});
it("requests the SOL estimate only after choosing SOL", async () => {
  const request = vi.fn(async () => ({ ok:true, json:async () => ({solana:{eur:100}}) }));
  vi.stubGlobal("fetch", request);
  render(<Page />);
  expect(request).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button",{name:/Solana/}));
  await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
  await screen.findByText(/0.2500 SOL/);
});
