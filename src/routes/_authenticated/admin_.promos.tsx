import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { formatPrice } from "@/lib/products";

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

type P = { id: string; code: string; label: string | null; percent_off: number; max_uses: number | null; expires_at: string | null; active: boolean };
type O = { promo_code: string | null; amount: number; discount: number; status: string };

function AdminPromos() {
  const [codes, setCodes] = useState<P[]>([]);
  const [orders, setOrders] = useState<O[]>([]);
  const [f, setF] = useState({ code: "", label: "", percent: "10", max: "", expires: "" });
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const [{ data: c }, { data: o }] = await Promise.all([
      supabase.from("promo_codes").select("*").order("created_at", { ascending: false }),
      supabase.from("orders").select("promo_code,amount,discount,status").not("promo_code", "is", null),
    ]);
    setCodes((c ?? []) as P[]);
    setOrders((o ?? []) as O[]);
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    setMsg(null);
    const code = f.code.trim().toUpperCase().replace(/\s+/g, "");
    const pct = parseInt(f.percent, 10);
    if (!code || !(pct >= 1 && pct <= 100)) { setMsg("Indiquez un code et une remise entre 1 et 100 %."); return; }
    const { error } = await supabase.from("promo_codes").insert({
      code, label: f.label.trim() || null, percent_off: pct,
      max_uses: f.max ? parseInt(f.max, 10) : null,
      expires_at: f.expires ? new Date(f.expires + "T23:59:59").toISOString() : null,
    });
    if (error) { setMsg(error.code === "23505" ? "Ce code existe déjà." : error.message); return; }
    setF({ code: "", label: "", percent: "10", max: "", expires: "" });
    setMsg("Code créé.");
    load();
  };

  const toggle = async (p: P) => { await supabase.from("promo_codes").update({ active: !p.active }).eq("id", p.id); load(); };
  const del = async (p: P) => { if (confirm(`Supprimer ${p.code} ?`)) { await supabase.from("promo_codes").delete().eq("id", p.id); load(); } };

  const stats = (code: string) => {
    const os = orders.filter((o) => o.promo_code?.toUpperCase() === code.toUpperCase());
    const paid = os.filter((o) => o.status === "paid");
    return { uses: os.filter((o) => o.status !== "rejected").length, paid: paid.length, pending: os.filter((o) => o.status === "pending").length,
      revenue: paid.reduce((s, o) => s + Number(o.amount), 0), discount: paid.reduce((s, o) => s + Number(o.discount), 0) };
  };
  const input = "min-h-12 w-full border-b border-input bg-transparent py-2 outline-none";

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-5 py-10 md:px-6 md:py-16">
        <Link to="/admin" className="eyebrow">← Administration</Link>
        <h1 className="mt-3 text-4xl md:text-5xl">Codes promo</h1>
        <div className="gold-rule mt-6" />

        <div className="mt-8 grid gap-4 border border-border bg-card p-6 md:grid-cols-5">
          <label><span className="eyebrow">Code</span><input className={input + " uppercase"} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} placeholder="ETE2026" /></label>
          <label><span className="eyebrow">Pour qui</span><input className={input} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} placeholder="Partenaire, influenceur…" /></label>
          <label><span className="eyebrow">Remise %</span><input type="number" min={1} max={100} className={input} value={f.percent} onChange={(e) => setF({ ...f, percent: e.target.value })} /></label>
          <label><span className="eyebrow">Utilisations max</span><input type="number" min={1} className={input} value={f.max} onChange={(e) => setF({ ...f, max: e.target.value })} placeholder="Illimité" /></label>
          <label><span className="eyebrow">Expire le</span><input type="date" className={input} value={f.expires} onChange={(e) => setF({ ...f, expires: e.target.value })} /></label>
          <div className="md:col-span-5"><button onClick={create} className="btn-primary">Créer le code</button>{msg && <span className="ml-4 text-sm text-muted-foreground">{msg}</span>}</div>
        </div>

        <div className="mt-10 space-y-4">
          {codes.length === 0 && <p className="text-muted-foreground">Aucun code pour le moment.</p>}
          {codes.map((p) => {
            const s = stats(p.code);
            return (
              <div key={p.id} className={`border border-border bg-card p-5 ${p.active ? "" : "opacity-60"}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="font-serif text-2xl">{p.code} <span className="text-gold">−{p.percent_off} %</span></p>
                    <p className="text-sm text-muted-foreground">{p.label ?? "—"} · {p.max_uses ? `${s.uses}/${p.max_uses} utilisations` : `${s.uses} utilisations`}{p.expires_at ? ` · expire le ${new Date(p.expires_at).toLocaleDateString("fr-FR")}` : ""}{p.active ? "" : " · désactivé"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => toggle(p)} className="min-h-11 border border-border px-4 text-sm hover:border-gold">{p.active ? "Désactiver" : "Activer"}</button>
                    <button onClick={() => del(p)} className="min-h-11 border border-border px-4 text-sm text-destructive hover:border-destructive">Supprimer</button>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
                  <div><p className="eyebrow">Ventes validées</p><p className="font-serif text-2xl">{s.paid}</p></div>
                  <div><p className="eyebrow">En attente</p><p className="font-serif text-2xl">{s.pending}</p></div>
                  <div><p className="eyebrow">Chiffre d'affaires</p><p className="font-serif text-2xl">{formatPrice(s.revenue)}</p></div>
                  <div><p className="eyebrow">Remises accordées</p><p className="font-serif text-2xl">{formatPrice(s.discount)}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}
