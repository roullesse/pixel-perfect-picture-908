import { pageHead } from "@/lib/seo";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/_authenticated/admin_/propositions")({
  staticData: { sitemap: false },
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/compte" });
  },
  head: () => pageHead({ path: "/admin/propositions", title: "Spots proposés – UrbexMaps", description: "Validation des spots proposés par les membres.", noindex: true }),
  component: AdminSuggestions,
});

type S = { id: string; title: string; description: string | null; difficulty: number; access_tips: string | null; lat: number; lng: number; photo_path: string | null; country: string; region: string | null; departement: string | null; status: string; user_id: string; created_at: string };

function AdminSuggestions() {
  const [rows, setRows] = useState<S[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [emails, setEmails] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from("spot_suggestions").select("*").order("created_at", { ascending: false });
    const list = (data as S[]) ?? [];
    setRows(list);
    const ids = [...new Set(list.map((r) => r.user_id))];
    if (ids.length) {
      const { data: p } = await supabase.from("profiles").select("id,email").in("id", ids);
      setEmails(Object.fromEntries((p ?? []).map((x) => [x.id, x.email])));
    }
    const u: Record<string, string> = {};
    for (const r of list) if (r.photo_path) {
      const { data: s } = await supabase.storage.from("spot-photos").createSignedUrl(r.photo_path, 3600);
      if (s) u[r.id] = s.signedUrl;
    }
    setUrls(u);
  };
  useEffect(() => { load(); }, []);

  const review = async (r: S, approve: boolean) => {
    let photo: string | null = null;
    if (approve && r.photo_path) {
      const { data } = await supabase.storage.from("spot-photos").createSignedUrl(r.photo_path, 60 * 60 * 24 * 365 * 10);
      photo = data?.signedUrl ?? null;
    }
    const { error } = await supabase.rpc("review_spot_suggestion", { _id: r.id, _approve: approve, ...(photo ? { _photo_url: photo } : {}) });
    setMsg(error ? error.message : approve ? "Spot validé : 0,50 € ajoutés à la cagnotte du membre." : "Proposition refusée.");
    load();
  };

  const pending = rows.filter((r) => r.status === "pending");
  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-6 py-24">
        <Link to="/admin" className="eyebrow">← Administration</Link>
        <h1 className="mt-4 text-5xl">Spots proposés</h1>
        <p className="mt-3 text-muted-foreground">{pending.length} en attente · {rows.length} au total</p>
        <div className="gold-rule mt-8" />
        {msg && <p className="mt-6 text-sm text-gold">{msg}</p>}
        <div className="mt-10 space-y-6">
          {rows.map((r) => (
            <div key={r.id} className="grid gap-6 border border-border bg-card p-6 md:grid-cols-[200px_1fr]">
              {urls[r.id] ? <img src={urls[r.id]} alt={r.title} className="aspect-video w-full object-cover" /> : <div className="aspect-video w-full bg-muted" />}
              <div>
                <p className="eyebrow">{r.status === "pending" ? "En attente" : r.status === "approved" ? "Validé" : "Refusé"} · {emails[r.user_id] ?? "membre"}</p>
                <h2 className="mt-2 text-2xl">{r.title}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{[r.departement, r.region, r.country].filter(Boolean).join(" · ")} — {r.lat}, {r.lng} — difficulté {r.difficulty}/5</p>
                {r.description && <p className="mt-3 text-sm">{r.description}</p>}
                {r.access_tips && <p className="mt-2 text-sm text-muted-foreground">Accès : {r.access_tips}</p>}
                {r.status === "pending" && (
                  <div className="mt-4 flex flex-wrap gap-4">
                    <button onClick={() => review(r, true)} className="btn-primary">Valider (+0,50 €)</button>
                    <button onClick={() => review(r, false)} className="btn-outline">Refuser</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
