import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string | undefined } => {
    const r = s["redirect"];
    return { redirect: typeof r === "string" && r.startsWith("/") && !r.startsWith("//") ? r : undefined };
  },
  head: () => ({
    meta: [
      { title: "Connexion — UrbexMaps" },
      { name: "description", content: "Connectez-vous ou créez votre compte membre UrbexMaps." },
      { property: "og:title", content: "Connexion — UrbexMaps" },
      { property: "og:description", content: "Accédez à votre espace membre." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect: back } = Route.useSearch();
  const goBack = () => { if (back) window.location.assign(back); else navigate({ to: "/compte" }); };
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) goBack(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg("Identifiants incorrects ou e-mail non confirmé.");
      else goBack();
    } else if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + (back ?? "/compte") } });
      setMsg(error ? error.message : "Un e-mail de confirmation vous a été envoyé. Cliquez sur le lien pour activer votre compte.");
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/reset-password" });
      setMsg(error ? error.message : "Si ce compte existe, un lien de réinitialisation vous a été envoyé.");
    }
    setBusy(false);
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" + (back ? `?redirect=${encodeURIComponent(back)}` : "") });
    if (r.error) { setMsg("Connexion Google impossible."); return; }
    if (r.redirected) return;
    goBack();
  };

  const title = mode === "login" ? "Connexion" : mode === "signup" ? "Créer un compte" : "Mot de passe oublié";

  return (
    <PageShell>
      <section className="mx-auto max-w-md px-6 py-24">
        <p className="eyebrow text-center">Espace membre</p>
        <h1 className="mt-4 text-center text-5xl">{title}</h1>
        <div className="gold-rule mx-auto mt-8" />
        <form onSubmit={submit} className="mt-10 space-y-5">
          <label className="block">
            <span className="eyebrow">E-mail</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold" />
          </label>
          {mode !== "reset" && (
            <label className="block">
              <span className="eyebrow">Mot de passe</span>
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold" />
            </label>
          )}
          <button disabled={busy} className="btn-primary w-full">{busy ? "…" : title}</button>
        </form>
        {mode !== "reset" && (
          <button onClick={google} className="btn-outline mt-4 w-full">Continuer avec Google</button>
        )}
        {msg && <p className="mt-6 text-center text-sm text-muted-foreground">{msg}</p>}
        <div className="mt-8 flex flex-col items-center gap-2 text-sm text-muted-foreground">
          {mode !== "login" && <button onClick={() => setMode("login")}>J'ai déjà un compte</button>}
          {mode !== "signup" && <button onClick={() => setMode("signup")}>Créer un compte</button>}
          {mode !== "reset" && <button onClick={() => setMode("reset")}>Mot de passe oublié ?</button>}
        </div>
      </section>
    </PageShell>
  );
}
