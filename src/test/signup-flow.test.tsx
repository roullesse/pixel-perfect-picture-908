import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Route } from "@/routes/auth";

const { search, signUp } = vi.hoisted(() => ({
  search: {
    mode: "signup",
    redirect: "/paiement?produit=region&territoire=test",
  },
  signUp: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({
    options,
    useSearch: () => search,
  }),
  useNavigate: () => vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: null } }), signUp },
  },
}));
vi.mock("@/integrations/lovable/index", () => ({ lovable: {} }));
vi.mock("@/components/SiteLayout", () => ({
  PageShell: ({ children }: React.PropsWithChildren) => children,
}));

it("ouvre le formulaire choisi et conserve le territoire dans le retour de confirmation", async () => {
  const Page = Route.options.component as React.ComponentType;
  render(<Page />);
  expect(screen.getByRole("heading").textContent).toBe("Créer un compte");
  fireEvent.change(screen.getByLabelText("E-mail"), {
    target: { value: "test@example.org" },
  });
  fireEvent.change(screen.getByLabelText(/Mot de passe/), {
    target: { value: "test-only-123" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Créer un compte" }));
  await waitFor(() =>
    expect(signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        options: { emailRedirectTo: window.location.origin + search.redirect },
      }),
    ),
  );
  expect((await screen.findByRole("status")).textContent).toContain(
    "confirmation",
  );
});
it("conserve la connexion par défaut et refuse les destinations externes", () => {
  const validate = Route.options.validateSearch as (
    s: Record<string, unknown>,
  ) => { mode?: string | undefined; redirect?: string | undefined };
  expect(validate({}).mode).toBeUndefined();
  expect(validate({ redirect: "//example.org" }).redirect).toBeUndefined();
  expect(validate(search)).toEqual(search);
});
