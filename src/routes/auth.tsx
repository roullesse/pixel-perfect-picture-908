import { measure } from "@/lib/funnel";
import { pageHead } from "@/lib/seo";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  validateSearch: (
    s: Record<string, unknown>,
  ): { redirect?: string | undefined; signup?: boolean } => {
    const r = s["redirect"];
    return {
      signup: s["signup"] === true || s["signup"] === "true",
      redirect: typeof r === "string" && r.startsWith("/") && !r.startsWith("//") ? r : undefined,
    };
  },
  head: () =>
    pageHead({
      path: "/auth",
      title: "Connexion à votre espace membre – UrbexMaps",
      description:
        "Connectez-vous ou créez votre compte UrbexMaps pour retrouver vos cartes et votre abonnement.",
      noindex: true,
    }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect: back, signup } = Route.useSearch();
  const goBack = () => {
    if (back) window.location.assign(back);
    else navigate({ to: "/compte" });
  };
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) goBack();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [mode, setMode] = useState<"login" | "signup" | "reset">(signup ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg(null);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg("Identifiants incorrects ou e-mail non confirmé.");
      else {
        measure("login");
        goBack();
      }
    } else if (mode === "signup") {
      measure("sign_up_start");
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin + (back ?? "/compte") },
      });
      setMsg(
        error
          ? error.message
          : "Un e-mail de confirmation vous a été envoyé. Cliquez sur le lien pour activer votre compte.",
      );
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/reset-password",
      });
      setMsg(
        error
          ? error.message
          : "Si ce compte existe, un lien de réinitialisation vous a été envoyé.",
      );
    }
    setBusy(false);
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", {
      redirect_uri:
        window.location.origin + "/auth" + (back ? `?redirect=${encodeURIComponent(back)}` : ""),
    });
    if (r.error) {
      setMsg("Connexion Google impossible.");
      return;
    }
    if (r.redirected) return;
    goBack();
  };

  const title =
    mode === "login" ? "Connexion" : mode === "signup" ? "Créer un compte" : "Mot de passe oublié";

  return (
    <PageShell>
      <section className="mx-auto max-w-md px-6 py-24">
        <p className="eyebrow text-center">Espace membre</p>
        <h1 className="mt-4 text-center text-5xl">{title}</h1>
        <div className="gold-rule mx-auto mt-8" />
        <form onSubmit={submit} className="mt-10 space-y-5">
          <label className="block">
            <span className="eyebrow">E-mail</span>
            <input
              autoComplete="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold"
            />
          </label>
          {mode !== "reset" && (
            <label className="block">
              <span className="eyebrow">Mot de passe</span>
              {mode === "signup" && (
                <span className="block text-sm text-muted-foreground">8 caractères minimum</span>
              )}
              <input
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold"
              />
            </label>
          )}
          <button disabled={busy} className="btn-primary w-full">
            {busy ? "…" : title}
          </button>
        </form>
        {mode !== "reset" && (
          <button onClick={google} className="btn-outline mt-4 w-full">
            Continuer avec Google
          </button>
        )}
        {msg && (
          <p role="status" className="mt-6 text-center text-sm text-muted-foreground">
            {msg}
          </p>
        )}
        <div className="mt-8 flex flex-col items-center gap-2 text-sm text-muted-foreground">
          {mode !== "login" && (
            <button
              onClick={() => {
                setMsg(null);
                setMode("login");
              }}
            >
              J'ai déjà un compte
            </button>
          )}
          {mode !== "signup" && (
            <button
              onClick={() => {
                setMsg(null);
                setMode("signup");
              }}
            >
              Créer un compte
            </button>
          )}
          {mode !== "reset" && (
            <button
              onClick={() => {
                setMsg(null);
                setMode("reset");
              }}
            >
              Mot de passe oublié ?
            </button>
          )}
        </div>
      </section>
    </PageShell>
  );
}
