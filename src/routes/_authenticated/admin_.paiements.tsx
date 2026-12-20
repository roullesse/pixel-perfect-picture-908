import { pageHead } from "@/lib/seo";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { formatPrice } from "@/lib/products";

export const Route = createFileRoute("/_authenticated/admin_/paiements")({
  staticData: { sitemap: false },
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/compte" });
  },
  head: () => pageHead({ path: "/admin/paiements", title: "Validation des paiements – UrbexMaps", description: "Vérifiez les commandes et validez les paiements UrbexMaps.", noindex: true }),
  component: AdminPaiements,
});

type O = { id: string; user_id: string; kind: string; amount: number; method: string; status: string; reference: string | null; access_granted_at: string | null; created_at: string; territories: { name: string } | null };

import { paidStats } from "@/lib/funnel";

function AdminPaiements() {
  const [orders, setOrders] = useState<O[]>([]);
  const stats = paidStats(orders);
  const [emails, setEmails] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState("pending");
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    let q = supabase.from("orders").select("*, territories(name)").order("created_at", { ascending: false });
    if (filter !== "all") q = q.eq("status", filter);
    const { data } = await q;
    setOrders((data as unknown as O[]) ?? []);
    const { data: p } = await supabase.from("profiles").select("id,email");
    setEmails(Object.fromEntries((p ?? []).map((x) => [x.id, x.email])));
  };
  useEffect(() => { load(); }, [filter]);

  const approve = async (id: string) => {
    const { error } = await supabase.rpc("approve_order", { _order_id: id });
    setMsg(error ? error.message : "Paiement validé, accès débloqué.");
    load();
  };
  const reject = async (id: string) => {
    if (!confirm("Refuser ce paiement ?")) return;
    await supabase.from("orders").update({ status: "rejected", validated_at: new Date().toISOString() }).eq("id", id);
    load();
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-6 py-24">
        <Link to="/admin" className="eyebrow">← Administration</Link>
        <h1 className="mt-4 text-5xl">Paiements</h1>
        <div className="gold-rule mt-8" />
        {(filter === "all" || filter === "paid") && stats.count > 0 && (
          <section aria-label="Ventes validées" className="mt-6 border border-border p-5">
            <h2 className="text-xl">Ventes validées dans la liste chargée</h2>
            <p className="mt-2">{stats.count} paiement(s) · Total brut {formatPrice(stats.total)} · Panier moyen {formatPrice(stats.average ?? 0)}</p>
          </section>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          {[["pending", "En attente"], ["paid", "Validés"], ["rejected", "Refusés"], ["all", "Tous"]].map(([k, v]) => (
            <button key={k} onClick={() => setFilter(k ?? "pending")} className={filter === k ? "btn-primary" : "btn-outline"}>{v}</button>
          ))}
        </div>
        {msg && <p className="mt-6 text-sm text-gold">{msg}</p>}
        <div className="mt-10 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-border">{["Date", "Membre", "Produit", "Montant", "Moyen", "Référence", ""].map((h) => <th key={h} className="eyebrow py-3 pr-6 font-normal">{h}</th>)}</tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-border align-top">
                  <td className="py-4 pr-6 whitespace-nowrap">{new Date(o.created_at).toLocaleString("fr-FR")}</td>
                  <td className="py-4 pr-6">{emails[o.user_id] ?? "—"}</td>
                  <td className="py-4 pr-6">{o.kind === "subscription" ? "Abonnement local" : o.territories?.name}</td>
                  <td className="py-4 pr-6">{formatPrice(Number(o.amount))}</td>
                  <td className="py-4 pr-6 uppercase">{o.method}</td>
                  <td className="py-4 pr-6 max-w-48 break-all font-mono text-xs">
                    {o.reference ? (o.method === "sol" ? <a className="underline" href={`https://solscan.io/tx/${o.reference}`} target="_blank" rel="noreferrer">{o.reference}</a> : o.reference) : <span className="text-muted-foreground">non confirmé</span>}
                     {o.status === "pending" && o.access_granted_at && <p className="mt-2 font-sans text-gold">Accès accordé · paiement à vérifier</p>}
                  </td>
                  <td className="py-4 whitespace-nowrap">
                    {o.status === "pending" ? (<>
                      <button onClick={() => approve(o.id)} className="mr-4 underline">Valider</button>
                      <button onClick={() => reject(o.id)} className="text-destructive underline">Refuser</button>
                    </>) : <span className="eyebrow">{o.status === "paid" ? "Validé" : "Refusé"}</span>}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">Aucun paiement.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </PageShell>
  );
}
