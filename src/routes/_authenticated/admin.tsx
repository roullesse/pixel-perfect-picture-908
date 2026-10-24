import { pageHead } from "@/lib/seo";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { GiftPanel } from "@/components/GiftPanel";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/compte" });
  },
  head: () => pageHead({ path: "/admin", title: "Administration – UrbexMaps", description: "Gestion des membres et des accès UrbexMaps.", noindex: true }),
  component: Admin,
});

type Row = { id: string; email: string; postal_code: string | null; created_at: string };

function Admin() {
  const [users, setUsers] = useState<Row[]>([]);
  const [selected, setSelected] = useState<Row | null>(null);
  const [toDelete, setToDelete] = useState<Row | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  useEffect(() => {
    supabase.from("profiles").select("id,email,postal_code,created_at").order("created_at", { ascending: false })
      .then(({ data }) => setUsers(data ?? []));
  }, []);

  const deleteUser = async () => {
    if (!toDelete || confirmText !== "SUPPRIMER") return;
    setDeleting(true);
    setDeleteError("");
    const { error } = await supabase.rpc("admin_delete_user", { _user_id: toDelete.id });
    setDeleting(false);
    if (error) { setDeleteError("La suppression a échoué. Réessayez."); return; }
    setUsers((prev) => prev.filter((u) => u.id !== toDelete.id));
    setToDelete(null);
    setConfirmText("");
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="eyebrow">Administration</p>
        <h1 className="mt-4 text-5xl">Membres</h1>
        <p className="mt-3 text-muted-foreground">{users.length} compte(s)</p>
        <div className="gold-rule mt-8" />
        <div className="mt-8 flex flex-wrap gap-4"><Link to="/admin/spots" className="btn-primary">Gérer les spots</Link><Link to="/admin/paiements" className="btn-primary">Valider les paiements</Link><Link to="/admin/promos" className="btn-primary">Codes promo</Link><Link to="/admin/propositions" className="btn-primary">Spots proposés</Link></div>
        {selected && <GiftPanel key={selected.id} userId={selected.id} email={selected.email} onClose={() => setSelected(null)} />}
        <div className="mt-10 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                {["E-mail", "Code postal", "Inscription", ""].map((h) => <th key={h} className="eyebrow py-3 pr-6 font-normal">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-border">
                  <td className="py-4 pr-6">{u.email}</td>
                  <td className="py-4 pr-6">{u.postal_code || "—"}</td>
                  <td className="py-4 pr-6">{new Date(u.created_at).toLocaleDateString("fr-FR")}</td>
                  <td className="py-4"><button onClick={() => setSelected(u)} className="underline">Offrir</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-10 text-sm text-muted-foreground">Cliquez « Offrir » sur un membre pour lui débloquer gratuitement une carte ou un abonnement.</p>
      </section>
    </PageShell>
  );
}
