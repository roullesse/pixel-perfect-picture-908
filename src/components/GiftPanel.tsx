import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type Territory = { id: string; kind: string; name: string; code: string | null; country: string };
type Gift = { id: string; territory_id: string; method: string | null; created_at: string };

const KIND_LABEL: Record<string, string> = { pays: "Pays", region: "Région", departement: "Département" };

export function GiftPanel({ userId, email, onClose }: { userId: string; email: string; onClose: () => void }) {
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [owned, setOwned] = useState<Gift[]>([]);
  const [kind, setKind] = useState("region");
  const [query, setQuery] = useState("");
  const [months, setMonths] = useState(1);
  const [busy, setBusy] = useState(false);

  const load = () =>
    supabase.from("purchases").select("id,territory_id,method,created_at").eq("user_id", userId)
      .then(({ data }) => setOwned(data ?? []));

  useEffect(() => {
    supabase.from("territories").select("id,kind,name,code,country").eq("active", true).order("name")
      .then(({ data }) => setTerritories((data ?? []) as Territory[]));
    load();
  }, [userId]);

  const byId = useMemo(() => new Map(territories.map((t) => [t.id, t])), [territories]);
  const ownedIds = new Set(owned.map((o) => o.territory_id));
  const list = territories.filter((t) => t.kind === kind &&
    (`${t.name} ${t.code ?? ""}`.toLowerCase().includes(query.toLowerCase())));

  async function gift(t: Territory) {
    setBusy(true);
    const { error } = await supabase.from("purchases").insert({ user_id: userId, territory_id: t.id, amount: 0, method: "offert" });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Carte « ${t.name} » offerte à ${email}`);
    load();
  }
  async function revoke(id: string) {
    const { error } = await supabase.from("purchases").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Accès retiré");
    load();
  }
  async function giftSub() {
    setBusy(true);
    const { error } = await supabase.rpc("gift_subscription", { _user_id: userId, _months: months });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`${months} mois d'abonnement local offert(s)`);
  }

  return (
    <div className="mt-4 border border-border bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Offrir des cartes</p>
          <p className="mt-1 break-all font-medium">{email}</p>
        </div>
        <button onClick={onClose} className="text-sm underline">Fermer</button>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium">Cartes déjà débloquées</p>
        {owned.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Aucune.</p> : (
          <ul className="mt-2 space-y-2">
            {owned.map((o) => {
              const t = byId.get(o.territory_id);
              return (
                <li key={o.id} className="flex items-center justify-between gap-3 border-b border-border py-2 text-sm">
                  <span>{t ? `${KIND_LABEL[t.kind]} · ${t.name}` : "Carte"} <span className="text-muted-foreground">({o.method === "offert" ? "offerte" : o.method ?? "achat"})</span></span>
                  <button onClick={() => revoke(o.id)} className="text-destructive underline">Retirer</button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-[auto_1fr]">
        <select value={kind} onChange={(e) => setKind(e.target.value)} className="min-h-12 border border-border bg-background px-3">
          <option value="region">Région</option>
          <option value="departement">Département</option>
          <option value="pays">Pays</option>
        </select>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un nom ou un numéro…" className="min-h-12 border border-border bg-background px-3" />
      </div>
      <ul className="mt-3 max-h-72 overflow-y-auto border border-border">
        {list.map((t) => (
          <li key={t.id} className="flex items-center justify-between gap-3 border-b border-border px-3 py-2 text-sm last:border-0">
            <span>{t.code ? `${t.code} · ` : ""}{t.name}</span>
            {ownedIds.has(t.id)
              ? <span className="text-muted-foreground">Déjà débloquée</span>
              : <button disabled={busy} onClick={() => gift(t)} className="btn-primary !min-h-0 px-4 py-2 text-xs">Offrir</button>}
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <p className="text-sm font-medium">Abonnement local (50 km)</p>
        <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="min-h-12 border border-border bg-background px-3">
          {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} mois</option>)}
        </select>
        <button disabled={busy} onClick={giftSub} className="btn-primary">Offrir l'abonnement</button>
      </div>
    </div>
  );
}
