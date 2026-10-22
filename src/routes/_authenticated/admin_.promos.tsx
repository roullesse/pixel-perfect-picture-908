import { pageHead } from "@/lib/seo";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { formatPrice } from "@/lib/products";
import { couponLink, discountLabel, type DiscountType, type AmbassadorDestination } from "@/lib/coupon";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin_/promos")({
  staticData: { sitemap: false },
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/compte" });
  },
  head: () => pageHead({ path: "/admin/promos", title: "Codes promo et ambassadeurs – UrbexMaps", description: "Créez vos codes et liens ambassadeurs, suivez les ventes et les commissions.", noindex: true }),
  component: AdminPromos,
});

type Code = {
  id: string; code: string; ambassador_name: string | null; ambassador_email: string | null;
  discount_type: DiscountType; discount_value: number; commission_pct: number; max_uses: number | null;
  expires_at: string | null; active: boolean; clicks: number; uses: number; sales_paid: number; sales_pending: number;
  buyers: number; revenue: number; discounts: number; commission_due: number; commission_paid: number;
};
type Sale = {
  id: string; created_at: string; buyer_email: string | null; kind: string; territory: string | null; promo_code: string | null;
  ambassador_key: string; ambassador_name: string | null; ambassador_email: string | null; base_amount: number; discount: number;
  amount: number; commission: number; status: string; method: string; commission_paid_at: string | null; ambassador_code_id: string | null;
};

const EMPTY = { code: "", type: "percent" as DiscountType, value: "20", commission: "20", name: "", email: "", max: "", expires: "" };
const STATUS: Record<string, string> = { paid: "Payé", pending: "En attente", rejected: "Refusé" };
const product = (s: Sale) => s.kind === "subscription" ? "Abonnement local" : (s.territory ?? "Carte");

function AdminPromos() {
  const [codes, setCodes] = useState<Code[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [linkCode, setLinkCode] = useState<string | null>(null);
  const [destination, setDestination] = useState<AmbassadorDestination>("/tarifs");

  const load = async () => {
    const [a, b] = await Promise.all([supabase.rpc("promo_stats"), supabase.rpc("promo_sales")]);
    if (a.error) toast.error("Chargement des codes impossible : " + a.error.message);
    if (b.error) toast.error("Chargement des ventes impossible : " + b.error.message);
    setCodes(((a.data ?? []) as unknown as Code[]).map((c) => ({ ...c, discount_value: Number(c.discount_value), commission_pct: Number(c.commission_pct) })));
    setSales((b.data ?? []) as unknown as Sale[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const ambassadors = useMemo(() => {
    const m = new Map<string, { key: string; label: string; email: string | null; codes: Set<string>; sales: number; revenue: number; due: number; paid: number }>();
    for (const s of sales) {
      if (s.status !== "paid") continue;
      const e = m.get(s.ambassador_key) ?? { key: s.ambassador_key, label: s.ambassador_name || s.ambassador_email || `Code ${s.promo_code}`, email: s.ambassador_email, codes: new Set<string>(), sales: 0, revenue: 0, due: 0, paid: 0 };
      if (s.promo_code) e.codes.add(s.promo_code);
      e.sales += 1; e.revenue += Number(s.amount);
      if (s.commission_paid_at) e.paid += Number(s.commission); else e.due += Number(s.commission);
      m.set(s.ambassador_key, e);
    }
    return [...m.values()].sort((x, y) => y.due - x.due);
  }, [sales]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = f.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const value = parseFloat(f.value.replace(",", "."));
    const commission = parseFloat(f.commission.replace(",", "."));
    const email = f.email.trim().toLowerCase();
    if (code.length < 3) { toast.error("Le code doit faire au moins 3 caractères (lettres ou chiffres)."); return; }
    if (!(value > 0) || (f.type === "percent" && value > 100)) { toast.error(f.type === "percent" ? "La remise doit être entre 1 et 100 %." : "Le montant de la remise doit être supérieur à 0 €."); return; }
    if (!(commission >= 0 && commission <= 100)) { toast.error("La commission doit être entre 0 et 100 %."); return; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error("L'e-mail de l'ambassadeur n'est pas valide."); return; }
    setBusy(true);
    const { error } = await supabase.from("ambassador_codes").insert({
      code, discount_type: f.type, discount_value: value, commission_pct: commission,
      ambassador_name: f.name.trim() || null, ambassador_email: email || null,
      max_uses: f.max ? parseInt(f.max, 10) : null,
      expires_at: f.expires ? new Date(f.expires + "T23:59:59").toISOString() : null,
    });
    setBusy(false);
    if (error) { toast.error(error.code === "23505" ? "Ce code existe déjà." : "Erreur : " + error.message); return; }
    toast.success(`Code ${code} créé`);
    setF(EMPTY);
    load();
  };

  const toggle = async (c: Code) => {
    const { error } = await supabase.from("ambassador_codes").update({ active: !c.active }).eq("id", c.id);
    if (error) toast.error(error.message); else load();
  };
  const del = async (c: Code) => {
    if (!confirm(`Supprimer le code ${c.code} ? Les ventes et commissions passées restent enregistrées.`)) return;
    const { error } = await supabase.from("ambassador_codes").delete().eq("id", c.id);
    if (error) toast.error(error.message); else load();
  };
  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(couponLink(code, destination));
      toast.success("Lien de l'ambassadeur copié");
    } catch {
      toast.error("Copie indisponible : sélectionnez le lien pour le copier.");
    }
  };
  const markPaid = async (key: string, label: string, due: number) => {
    if (!confirm(`Confirmer que vous avez versé ${formatPrice(due)} à ${label} ?`)) return;
    const { error } = await supabase.rpc("mark_commission_paid", { _ambassador_key: key });
    if (error) toast.error(error.message); else { toast.success("Commission marquée comme payée"); load(); }
  };

  const tot = codes.reduce((a, c) => ({ sales: a.sales + Number(c.sales_paid), rev: a.rev + Number(c.revenue), due: a.due + Number(c.commission_due) }), { sales: 0, rev: 0, due: 0 });
  const input = "mt-1 min-h-12 w-full border-b border-input bg-transparent py-2 text-base outline-none focus:border-gold";

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-5 py-10 md:px-6 md:py-16">
        <Link to="/admin" className="eyebrow">← Administration</Link>
        <h1 className="mt-3 text-4xl md:text-5xl">Codes promo & ambassadeurs</h1>
        <p className="mt-3 text-muted-foreground">Chaque code est lié à un ambassadeur. Chaque achat validé enregistre l'acheteur, le montant, la date et la commission due.</p>
        <div className="gold-rule mt-6" />

        <div className="mt-8 grid grid-cols-2 gap-3 text-center md:grid-cols-4">
          <Stat label="Codes" value={String(codes.length)} />
          <Stat label="Ventes validées" value={String(tot.sales)} />
          <Stat label="Revenus générés" value={formatPrice(tot.rev)} />
          <Stat label="Commissions à payer" value={formatPrice(tot.due)} gold />
        </div>

        <form onSubmit={create} className="mt-8 border border-border bg-card p-5 md:p-6">
          <p className="font-serif text-2xl">Nouveau code</p>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <label><span className="eyebrow">Nom du code *</span><input required className={input + " uppercase"} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} placeholder="ex. JULIEN20" /></label>
            <div>
              <span className="eyebrow">Type de réduction *</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(["percent", "fixed"] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setF({ ...f, type: t })}
                    className={`min-h-12 border px-3 text-sm ${f.type === t ? "border-gold bg-background" : "border-border"}`}>
                    {t === "percent" ? "Pourcentage (%)" : "Montant fixe (€)"}
                  </button>
                ))}
              </div>
            </div>
            <label><span className="eyebrow">Réduction {f.type === "percent" ? "en %" : "en €"} *</span><input required inputMode="decimal" className={input} value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></label>
            <label><span className="eyebrow">Commission ambassadeur en % *</span><input required inputMode="decimal" className={input} value={f.commission} onChange={(e) => setF({ ...f, commission: e.target.value })} /></label>
            <label><span className="eyebrow">Nom de l'ambassadeur</span><input className={input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="ex. Julien" /></label>
            <label><span className="eyebrow">E-mail de l'ambassadeur</span><input type="email" className={input} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="julien@exemple.fr" /></label>
            <label><span className="eyebrow">Utilisations max (facultatif)</span><input type="number" inputMode="numeric" min={1} className={input} value={f.max} onChange={(e) => setF({ ...f, max: e.target.value })} placeholder="Illimité" /></label>
            <label><span className="eyebrow">Date d'expiration (facultatif)</span><input type="date" className={input} value={f.expires} onChange={(e) => setF({ ...f, expires: e.target.value })} /></label>
          </div>
          <button type="submit" disabled={busy} className="btn-primary mt-6 w-full md:w-auto">{busy ? "Création…" : "Créer le code"}</button>
        </form>

        <h2 className="mt-14 text-3xl">Commissions à payer</h2>
        <div className="mt-4 space-y-3">
          {!loading && ambassadors.length === 0 && <p className="text-muted-foreground">Aucune vente validée avec un code pour le moment.</p>}
          {ambassadors.map((a) => (
            <div key={a.key} className="flex flex-wrap items-center justify-between gap-4 border border-border bg-card p-5">
              <div>
                <p className="font-serif text-2xl">{a.label}</p>
                <p className="text-sm text-muted-foreground">{a.email ?? "Sans e-mail"} · codes {[...a.codes].join(", ")} · {a.sales} vente{a.sales > 1 ? "s" : ""} · {formatPrice(a.revenue)} générés</p>
                <p className="mt-1 text-sm">Déjà versé : {formatPrice(a.paid)}</p>
              </div>
              <div className="text-right">
                <p className="eyebrow">À payer</p>
                <p className="font-serif text-3xl text-gold">{formatPrice(a.due)}</p>
                {a.due > 0 && <button onClick={() => markPaid(a.key, a.label, a.due)} className="mt-2 min-h-11 border border-gold px-4 text-sm">Marquer comme payée</button>}
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-14 text-3xl">Tous les codes</h2>
        <div className="mt-4 space-y-4">
          {loading && <p className="text-muted-foreground">Chargement…</p>}
          {!loading && codes.length === 0 && <p className="text-muted-foreground">Aucun code pour le moment. Créez le premier ci-dessus.</p>}
          {codes.map((c) => {
            const expired = c.expires_at && new Date(c.expires_at) < new Date();
            const full = c.max_uses !== null && Number(c.uses) >= c.max_uses;
            const state = !c.active ? "Désactivé" : expired ? "Expiré" : full ? "Épuisé" : "Actif";
            const own = sales.filter((s) => s.ambassador_code_id === c.id);
            return (
              <div key={c.id} className={`border border-border bg-card p-5 ${state === "Actif" ? "" : "opacity-75"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-2xl">{c.code} <span className="text-gold">{discountLabel(c.discount_type, c.discount_value)}</span></p>
                    <p className="text-sm text-muted-foreground">
                      {state} · {c.ambassador_name || c.ambassador_email || "Sans ambassadeur"}{c.ambassador_name && c.ambassador_email ? ` (${c.ambassador_email})` : ""} · commission {c.commission_pct} %
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {c.max_uses ? `${c.uses}/${c.max_uses} utilisations` : `${c.uses} utilisation${Number(c.uses) > 1 ? "s" : ""}`}
                      {c.expires_at ? ` · jusqu'au ${new Date(c.expires_at).toLocaleDateString("fr-FR")}` : " · sans expiration"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => setLinkCode(linkCode === c.code ? null : c.code)} className="min-h-11 border-gold" aria-expanded={linkCode === c.code}>Créer un lien perso</Button>
                    <button onClick={() => toggle(c)} className="min-h-11 border border-border px-4 text-sm">{c.active ? "Désactiver" : "Activer"}</button>
                    <button onClick={() => del(c)} className="min-h-11 border border-border px-4 text-sm text-destructive">Supprimer</button>
                  </div>
                </div>
                {linkCode === c.code && (
                  <div className="mt-5 border-t border-border pt-5">
                    <h3 className="font-serif text-2xl">Lien personnel de {c.ambassador_name || c.ambassador_email || c.code}</h3>
                    <label className="mt-4 block"><span className="eyebrow">Page d’arrivée</span>
                      <select value={destination} onChange={e => setDestination(e.target.value as AmbassadorDestination)} className={input}>
                        <option value="/tarifs">Tous les tarifs</option><option value="/abonnement">Abonnement local</option>
                        <option value="/cartes/region">Carte Région</option><option value="/cartes/departement">Carte Département</option><option value="/cartes/pays">Carte Pays</option>
                      </select>
                    </label>
                    <label className="mt-4 block"><span className="eyebrow">Lien à partager</span>
                      <input readOnly aria-label={`Lien personnel ${c.code}`} value={couponLink(c.code, destination)} onFocus={e => e.currentTarget.select()} className={input} />
                    </label>
                    <Button variant="outline" onClick={() => copy(c.code)} className="mt-4 min-h-11 border-gold">Copier le lien</Button>
                  </div>
                )}
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
                  <div><p className="eyebrow">Visites du lien</p><p className="font-serif text-2xl">{c.clicks}</p></div>
                  <div><p className="eyebrow">Ventes validées</p><p className="font-serif text-2xl">{c.sales_paid}</p></div>
                  <div><p className="eyebrow">En attente</p><p className="font-serif text-2xl">{c.sales_pending}</p></div>
                  <div><p className="eyebrow">Montant généré</p><p className="font-serif text-2xl">{formatPrice(Number(c.revenue))}</p></div>
                  <div><p className="eyebrow">Commission due</p><p className="font-serif text-2xl text-gold">{formatPrice(Number(c.commission_due))}</p></div>
                </div>
                <button onClick={() => setOpen(open === c.id ? null : c.id)} className="mt-4 text-sm underline">
                  {open === c.id ? "Masquer les acheteurs" : `Voir les acheteurs (${own.length})`}
                </button>
                {open === c.id && <SalesList rows={own} />}
              </div>
            );
          })}
        </div>

        <h2 className="mt-14 text-3xl">Historique des achats avec code</h2>
        <SalesList rows={sales} showCode />
      </section>
    </PageShell>
  );
}

function Stat({ label, value, gold }: { label: string; value: string; gold?: boolean }) {
  return <div className="border border-border bg-card p-4"><p className="eyebrow">{label}</p><p className={`font-serif text-2xl md:text-3xl ${gold ? "text-gold" : ""}`}>{value}</p></div>;
}

function SalesList({ rows, showCode }: { rows: Sale[]; showCode?: boolean }) {
  if (rows.length === 0) return <p className="mt-4 text-sm text-muted-foreground">Aucun achat pour le moment.</p>;
  return (
    <ul className="mt-4 divide-y divide-border border border-border bg-background">
      {rows.map((s) => (
        <li key={s.id} className="grid gap-1 p-4 text-sm md:grid-cols-[1.4fr_1fr_auto] md:items-center md:gap-4">
          <div>
            <p className="font-medium break-all">{s.buyer_email ?? "Acheteur inconnu"}</p>
            <p className="text-muted-foreground">{product(s)} · {new Date(s.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })} · {s.method === "sol" ? "SOL" : "PayPal"}</p>
          </div>
          <div className="text-muted-foreground">
            {showCode && <p>{s.promo_code} · {s.ambassador_name || s.ambassador_email || "Sans ambassadeur"}</p>}
            <p>{formatPrice(Number(s.base_amount))} − {formatPrice(Number(s.discount))} = <span className="text-foreground">{formatPrice(Number(s.amount))}</span></p>
          </div>
          <div className="md:text-right">
            <p>{STATUS[s.status] ?? s.status}</p>
            <p className="text-gold">Commission {formatPrice(Number(s.commission))}{s.status === "paid" ? (s.commission_paid_at ? " · versée" : " · à payer") : ""}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
