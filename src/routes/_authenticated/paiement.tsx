import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { PAYMENT_METHODS, PAYPAL_EMAIL, SOL_ADDRESS, formatPrice } from "@/lib/products";

type Produit = "subscription" | "region" | "departement" | "pays";
const LABEL: Record<Produit, string> = { subscription: "Abonnement local", region: "Carte Région", departement: "Carte Département", pays: "Carte Pays" };
const PRICE: Record<Produit, number> = { subscription: 5.5, region: 15, departement: 25, pays: 35 };

export const Route = createFileRoute("/_authenticated/paiement")({
  validateSearch: (s: Record<string, unknown>): { produit: Produit } => ({
    produit: (["subscription", "region", "departement", "pays"].includes(String(s["produit"])) ? s["produit"] : "subscription") as Produit,
  }),
  head: () => ({
    meta: [
      { title: "Paiement — UrbexMaps" },
      { name: "description", content: "Finalisez votre accès UrbexMaps." },
      { property: "og:title", content: "Paiement — UrbexMaps" },
      { property: "og:description", content: "Finalisez votre accès." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Paiement,
});

type Order = { id: string; amount: number; method: string };

function Paiement() {
  const { produit } = Route.useSearch();
  const [territories, setTerritories] = useState<{ id: string; name: string }[]>([]);
  const [territory, setTerritory] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ref, setRef] = useState("");
  const [sent, setSent] = useState(false);
  const [solRate, setSolRate] = useState<number | null>(null);

  useEffect(() => {
    if (produit === "subscription") return;
    supabase.from("territories").select("id,name").eq("kind", produit).eq("active", true).order("name")
      .then(({ data }) => setTerritories(data ?? []));
  }, [produit]);

  useEffect(() => {
    fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=eur")
      .then((r) => r.json()).then((j) => setSolRate(j?.solana?.eur ?? null)).catch(() => {});
  }, []);

  const start = async (method: string) => {
    setErr(null);
    if (produit !== "subscription" && !territory) { setErr("Choisissez d'abord votre territoire."); return; }
    const { data, error } = await supabase.rpc("create_order", {
      _kind: produit === "subscription" ? "subscription" : "territory",
      _territory_id: (produit === "subscription" ? null : territory) as string,
      _method: method,
    });
    if (error) { setErr(error.message); return; }
    setOrder({ id: data as string, amount: PRICE[produit], method });
  };

  const confirm = async () => {
    if (!order) return;
    await supabase.from("orders").update({ reference: ref.trim() || "déclaré payé" }).eq("id", order.id);
    setSent(true);
  };

  const itemName = `UrbexMaps - ${LABEL[produit]}${territory ? " " + (territories.find((t) => t.id === territory)?.name ?? "") : ""}`;
  const paypalUrl = order && `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(PAYPAL_EMAIL)}&item_name=${encodeURIComponent(itemName)}&amount=${order.amount.toFixed(2)}&currency_code=EUR&invoice=${order.id}&no_shipping=1`;
  const solAmount = solRate ? (PRICE[produit] / solRate).toFixed(4) : null;

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-6 py-24">
        <p className="eyebrow">Paiement sécurisé</p>
        <h1 className="mt-4 text-5xl">{LABEL[produit]}</h1>
        <p className="mt-4 font-serif text-4xl">{formatPrice(PRICE[produit])}{produit === "subscription" && <span className="text-lg text-muted-foreground"> / mois</span>}</p>
        <div className="gold-rule mt-8" />

        {sent ? (
          <div className="mt-10 border border-gold bg-card p-8 text-center">
            <p className="font-serif text-3xl">Merci.</p>
            <p className="mt-4 text-muted-foreground">Votre paiement est en cours de vérification. Vos spots seront débloqués dès sa validation, généralement sous 24 h.</p>
            <Link to="/compte" className="btn-primary mt-6">Mon espace</Link>
          </div>
        ) : !order ? (
          <>
            {produit !== "subscription" && (
              <label className="mt-10 block">
                <span className="eyebrow">Votre territoire</span>
                <select value={territory} onChange={(e) => setTerritory(e.target.value)} className="mt-2 w-full border-b border-input bg-transparent py-3 font-serif text-xl outline-none">
                  <option value="">Choisir…</option>
                  {territories.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                {territories.length === 0 && <span className="mt-2 block text-sm text-muted-foreground">Aucun territoire disponible pour le moment.</span>}
              </label>
            )}
            {produit === "subscription" && (
              <p className="mt-10 text-sm text-muted-foreground">Le rayon de 50 km est calculé à partir du code postal enregistré dans <Link to="/compte" className="underline">votre espace</Link>.</p>
            )}
            <p className="eyebrow mt-12">Moyen de paiement</p>
            <div className="mt-4 flex flex-col gap-3">
              {PAYMENT_METHODS.map((m) => (
                <button key={m.id} disabled={m.id === "stripe"} onClick={() => start(m.id)}
                  className="flex items-center justify-between border border-border bg-card px-6 py-5 text-left transition hover:border-gold disabled:opacity-50 disabled:hover:border-border">
                  <span className="font-serif text-xl">{m.label}</span>
                  <span className="eyebrow">{m.id === "stripe" ? "Bientôt" : "Choisir"}</span>
                </button>
              ))}
            </div>
            {err && <p className="mt-6 text-sm text-destructive">{err}</p>}
          </>
        ) : order.method === "paypal" ? (
          <div className="mt-10 space-y-6">
            <p className="text-muted-foreground">Réglez {formatPrice(order.amount)} via PayPal, puis revenez confirmer votre paiement ici.</p>
            <a href={paypalUrl!} target="_blank" rel="noreferrer" className="btn-primary w-full">Payer avec PayPal</a>
            <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="N° de transaction PayPal (facultatif)" className="w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold" />
            <button onClick={confirm} className="btn-outline w-full">J'ai payé</button>
          </div>
        ) : (
          <div className="mt-10 space-y-6">
            <p className="text-muted-foreground">Envoyez {solAmount ? <strong className="text-foreground">≈ {solAmount} SOL</strong> : "l'équivalent"} ({formatPrice(order.amount)}) à l'adresse Solana ci-dessous, puis collez la signature de la transaction.</p>
            <div className="border border-border bg-card p-5">
              <p className="eyebrow">Adresse SOL</p>
              <p className="mt-2 break-all font-mono text-sm">{SOL_ADDRESS}</p>
              <button onClick={() => navigator.clipboard.writeText(SOL_ADDRESS)} className="mt-3 text-xs underline">Copier</button>
            </div>
            <input required value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Signature de la transaction" className="w-full border-b border-input bg-transparent py-2 font-mono text-sm outline-none focus:border-gold" />
            <button onClick={confirm} disabled={ref.trim().length < 20} className="btn-primary w-full disabled:opacity-50">Envoyer pour validation</button>
          </div>
        )}
      </section>
    </PageShell>
  );
}
