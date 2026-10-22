import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { useAuth } from "@/hooks/use-auth";
import { useServerFn } from "@tanstack/react-start";
import { savePostalCode } from "@/lib/geo.functions";

export const Route = createFileRoute("/_authenticated/compte")({
  head: () => ({
    meta: [
      { title: "Mon espace — UrbexMaps" },
      { name: "description", content: "Votre espace membre UrbexMaps." },
      { property: "og:title", content: "Mon espace — UrbexMaps" },
      { property: "og:description", content: "Vos cartes et votre abonnement." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Compte,
});

function Compte() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [postal, setPostal] = useState("");
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [cards, setCards] = useState<string[]>([]);
  const [subUntil, setSubUntil] = useState<string | null>(null);
  const [pending, setPending] = useState(0);
  const savePc = useServerFn(savePostalCode);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("postal_code").eq("id", user.id).maybeSingle()
      .then(({ data }) => setPostal(data?.postal_code ?? ""));
    supabase.from("purchases").select("territories(name)").eq("user_id", user.id)
      .then(({ data }) => setCards((data ?? []).map((p: any) => p.territories?.name).filter(Boolean)));
    supabase.from("subscriptions").select("active_until").eq("user_id", user.id).order("active_until", { ascending: false }).limit(1)
      .then(({ data }) => { const u = data?.[0]?.active_until; setSubUntil(u && new Date(u) > new Date() ? u : null); });
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "pending")
      .then(({ count }) => setPending(count ?? 0));
  }, [user]);

  const save = async () => {
    if (!user) return;
    setErr(null);
    try { await savePc({ data: { postalCode: postal } }); setSaved(true); }
    catch (e) { setErr(e instanceof Error ? e.message : "Erreur"); }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-6 py-24">
        <p className="eyebrow">Espace membre</p>
        <h1 className="mt-4 text-5xl">Bienvenue</h1>
        <p className="mt-3 text-muted-foreground">{user?.email}</p>
        <div className="gold-rule mt-8" />

        <Link to="/carte" className="btn-primary mt-10">Ouvrir ma carte</Link>
        {pending > 0 && <p className="mt-6 text-sm text-gold">{pending} paiement(s) en cours de vérification.</p>}

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="border border-border bg-card p-8">
            <p className="eyebrow">Mes cartes</p>
            <p className="mt-4 font-serif text-2xl">{cards.length ? cards.join(", ") : "Aucune carte pour le moment."}</p>
            <Link to="/tarifs" className="btn-outline mt-6">Voir les cartes</Link>
          </div>
          <div className="border border-border bg-card p-8">
            <p className="eyebrow">Abonnement local</p>
            <p className="mt-4 font-serif text-2xl">{subUntil ? `Actif jusqu'au ${new Date(subUntil).toLocaleDateString("fr-FR")}` : "Inactif"}</p>
            <Link to="/paiement" search={{ produit: "subscription" }} className="btn-outline mt-6">{subUntil ? "Renouveler" : "S'abonner"}</Link>
          </div>
        </div>

        <div className="mt-12 border border-border p-8">
          <p className="eyebrow">Code postal</p>
          <p className="mt-2 text-sm text-muted-foreground">Utilisé pour l'abonnement local (rayon de 50 km).</p>
          <div className="mt-4 flex flex-wrap gap-4">
            <input value={postal} onChange={(e) => { setPostal(e.target.value); setSaved(false); }} placeholder="75001" className="border-b border-input bg-transparent py-2 outline-none focus:border-gold" />
            <button onClick={save} className="btn-primary">{saved ? "Enregistré" : "Enregistrer"}</button>
          </div>
          {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
        </div>

        <div className="mt-12 flex flex-wrap gap-4">
          {isAdmin && <Link to="/admin" className="btn-primary">Administration</Link>}
          <button onClick={logout} className="btn-outline">Se déconnecter</button>
        </div>
      </section>
    </PageShell>
  );
}
