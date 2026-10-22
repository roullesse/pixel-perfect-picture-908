import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe — UrbexMaps" },
      { name: "description", content: "Définissez un nouveau mot de passe." },
      { property: "og:title", content: "Nouveau mot de passe — UrbexMaps" },
      { property: "og:description", content: "Réinitialisation du mot de passe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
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
