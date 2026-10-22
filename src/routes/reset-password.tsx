import { pageHead } from "@/lib/seo";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  head: () => pageHead({ path: "/reset-password", title: "Réinitialiser votre mot de passe – UrbexMaps", description: "Définissez un nouveau mot de passe pour votre compte UrbexMaps.", noindex: true }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setMsg(error.message); else navigate({ to: "/compte" });
  };
  return (
    <PageShell>
      <section className="mx-auto max-w-md px-6 py-24">
        <h1 className="text-center text-5xl">Nouveau mot de passe</h1>
        <form onSubmit={submit} className="mt-10 space-y-5">
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nouveau mot de passe" className="w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold" />
          <button className="btn-primary w-full">Enregistrer</button>
        </form>
        {msg && <p className="mt-6 text-center text-sm text-muted-foreground">{msg}</p>}
      </section>
    </PageShell>
  );
}
