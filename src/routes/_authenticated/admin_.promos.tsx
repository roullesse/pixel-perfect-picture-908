import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { formatPrice } from "@/lib/products";
import { couponLink } from "@/lib/coupon";

export const Route = createFileRoute("/_authenticated/admin_/promos")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/compte" });
  },
  head: () => ({
    meta: [
      { title: "Codes promo — UrbexMaps" },
      { name: "description", content: "Création et suivi des codes promo." },
      { property: "og:title", content: "Codes promo — UrbexMaps" },
      { property: "og:description", content: "Création et suivi des codes promo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPromos,
});

type Row = {
  id: string; code: string; partner: string | null; percent_off: number; max_uses: number | null; expires_at: string | null;
  active: boolean; clicks: number; orders_total: number; orders_paid: number; orders_pending: number; revenue: number; discount: number;
};

const EMPTY = { code: "", partner: "", percent: "10", max: "", expires: "" };

function AdminPromos() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data, error } = await supabase.rpc("coupon_stats");
    if (error) toast.error("Chargement impossible : " + error.message);
    setRows((data ?? []) as Row[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = f.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const pct = parseInt(f.percent, 10);
    if (code.length < 3) { toast.error("Le code doit faire au moins 3 caractères (lettres ou chiffres)."); return; }
    if (!(pct >= 1 && pct <= 100)) { toast.error("La remise doit être entre 1 et 100 %."); return; }
    setBusy(true);
    const { error } = await supabase.from("coupons").insert({
      code, partner: f.partner.trim() || null, percent_off: pct,
      max_uses: f.max ? parseInt(f.max, 10) : null,
      expires_at: f.expires ? new Date(f.expires + "T23:59:59").toISOString() : null,
    });
    setBusy(false);
    if (error) { toast.error(error.code === "23505" ? "Ce code existe déjà." : "Erreur : " + error.message); return; }
    toast.success(`Code ${code} créé`);
    setF(EMPTY);
    load();
  };

  const toggle = async (r: Row) => {
    const { error } = await supabase.from("coupons").update({ active: !r.active }).eq("id", r.id);
    if (error) toast.error(error.message); else load();
  };
  const del = async (r: Row) => {
    if (!confirm(`Supprimer le code ${r.code} ? Les ventes passées restent enregistrées.`)) return;
    const { error } = await supabase.from("coupons").delete().eq("id", r.id);
    if (error) toast.error(error.message); else load();
  };
  const copy = async (r: Row) => {
    await navigator.clipboard.writeText(couponLink(r.code));
    toast.success("Lien de suivi copié");
  };

  const total = rows.reduce((a, r) => ({ sales: a.sales + Number(r.orders_paid), rev: a.rev + Number(r.revenue), clicks: a.clicks + r.clicks }), { sales: 0, rev: 0, clicks: 0 });
  const input = "mt-1 min-h-12 w-full border-b border-input bg-transparent py-2 text-base outline-none focus:border-gold";

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-5 py-10 md:px-6 md:py-16">
        <Link to="/admin" className="eyebrow">← Administration</Link>
        <h1 className="mt-3 text-4xl md:text-5xl">Codes promo</h1>
        <p className="mt-3 text-muted-foreground">Créez un code, partagez son lien : chaque visite, commande et vente est suivie.</p>
        <div className="gold-rule mt-6" />

        <div className="mt-8 grid grid-cols-3 gap-3 text-center">
          <div className="border border-border bg-card p-4"><p className="eyebrow">Visites</p><p className="font-serif text-3xl">{total.clicks}</p></div>
          <div className="border border-border bg-card p-4"><p className="eyebrow">Ventes</p><p className="font-serif text-3xl">{total.sales}</p></div>
          <div className="border border-border bg-card p-4"><p className="eyebrow">Revenus</p><p className="font-serif text-3xl">{formatPrice(total.rev)}</p></div>
        </div>

        <form onSubmit={create} className="mt-8 border border-border bg-card p-6">
          <p className="font-serif text-2xl">Nouveau code</p>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <label><span className="eyebrow">Code *</span><input required className={input + " uppercase"} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} placeholder="ex. LUCAS10" /></label>
            <label><span className="eyebrow">Remise en % *</span><input required type="number" inputMode="numeric" min={1} max={100} className={input} value={f.percent} onChange={(e) => setF({ ...f, percent: e.target.value })} /></label>
            <label><span className="eyebrow">Pour qui (facultatif)</span><input className={input} value={f.partner} onChange={(e) => setF({ ...f, partner: e.target.value })} placeholder="Influenceur, partenaire…" /></label>
            <label><span className="eyebrow">Utilisations max (facultatif)</span><input type="number" inputMode="numeric" min={1} className={input} value={f.max} onChange={(e) => setF({ ...f, max: e.target.value })} placeholder="Illimité" /></label>
            <label className="md:col-span-2"><span className="eyebrow">Date d'expiration (facultatif)</span><input type="date" className={input} value={f.expires} onChange={(e) => setF({ ...f, expires: e.target.value })} /></label>
          </div>
          <button type="submit" disabled={busy} className="btn-primary mt-6 w-full md:w-auto">{busy ? "Création…" : "Créer le code"}</button>
        </form>

        <div className="mt-10 space-y-4">
          {loading && <p className="text-muted-foreground">Chargement…</p>}
          {!loading && rows.length === 0 && <p className="text-muted-foreground">Aucun code pour le moment. Créez le premier ci-dessus.</p>}
          {rows.map((r) => {
            const expired = r.expires_at && new Date(r.expires_at) < new Date();
            const full = r.max_uses !== null && Number(r.orders_total) >= r.max_uses;
            const state = !r.active ? "Désactivé" : expired ? "Expiré" : full ? "Épuisé" : "Actif";
            const conv = r.clicks ? Math.round((Number(r.orders_paid) / r.clicks) * 100) : 0;
            return (
              <div key={r.id} className={`border bg-card p-5 ${state === "Actif" ? "border-border" : "border-border opacity-70"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-2xl">{r.code} <span className="text-gold">−{r.percent_off} %</span></p>
                    <p className="text-sm text-muted-foreground">
                      {state}{r.partner ? ` · ${r.partner}` : ""} · {r.max_uses ? `${r.orders_total}/${r.max_uses} utilisations` : `${r.orders_total} utilisations`}
                      {r.expires_at ? ` · jusqu'au ${new Date(r.expires_at).toLocaleDateString("fr-FR")}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => copy(r)} className="min-h-11 border border-gold px-4 text-sm">Copier le lien</button>
                    <button onClick={() => toggle(r)} className="min-h-11 border border-border px-4 text-sm">{r.active ? "Désactiver" : "Activer"}</button>
                    <button onClick={() => del(r)} className="min-h-11 border border-border px-4 text-sm text-destructive">Supprimer</button>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
                  <div><p className="eyebrow">Visites</p><p className="font-serif text-2xl">{r.clicks}</p></div>
                  <div><p className="eyebrow">Ventes validées</p><p className="font-serif text-2xl">{r.orders_paid}</p></div>
                  <div><p className="eyebrow">En attente</p><p className="font-serif text-2xl">{r.orders_pending}</p></div>
                  <div><p className="eyebrow">Revenus</p><p className="font-serif text-2xl">{formatPrice(Number(r.revenue))}</p></div>
                  <div><p className="eyebrow">Conversion</p><p className="font-serif text-2xl">{conv} %</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}
