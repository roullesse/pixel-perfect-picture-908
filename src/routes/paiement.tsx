import { track } from "@/lib/funnel";
import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { applyPromo, discountLabel, getStoredCoupon, storeCoupon, type DiscountType } from "@/lib/coupon";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import heroAsset from "@/assets/hero.webp.asset.json";
const hero = heroAsset.url;
import sanatoriumAsset from "@/assets/sanatorium.webp.asset.json";
const sanatorium = sanatoriumAsset.url;
import { ACCEPTED_PAYMENT_METHODS, PAYPAL_HANDLE, SOL_ADDRESS, formatPrice } from "@/lib/products";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery } from "@/lib/catalog";

type Produit = "subscription" | "region" | "departement" | "pays";
const LABEL: Record<Produit, string> = { subscription: "Abonnement local", region: "Carte Région", departement: "Carte Département", pays: "Carte Pays" };
const PRICE: Record<Produit, number> = { subscription: 5.5, region: 25, departement: 15, pays: 35 };

export const Route = createFileRoute("/paiement")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  validateSearch: (s: Record<string, unknown>): { produit: Produit; territoire?: string | undefined } => ({
    produit: (["subscription", "region", "departement", "pays"].includes(String(s["produit"])) ? s["produit"] : "subscription") as Produit,
    territoire: typeof s["territoire"] === "string" ? s["territoire"] : undefined,
  }),
  head: () => pageHead({ path: "/paiement", title: "Paiement de votre carte ou abonnement – UrbexMaps", description: "Cartes PayPal débloquées dès votre confirmation ; Solana et abonnement après validation du paiement.", noindex: true }),
  component: Paiement,
});

type Order = { id: string; amount: number; method: string };

function Paiement() {
  const { produit, territoire } = Route.useSearch();
  const { user, loading } = useAuth();
  const { data: catalog, refetch } = useSuspenseQuery(catalogQuery);
  const territories = catalog.items.filter(t => t.kind === produit && Number(t.spot_count) > 0);
  const [territory, setTerritory] = useState(territoire ?? "");
  const [order, setOrder] = useState<Order | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ref, setRef] = useState("");
  const [sent, setSent] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [accessGranted, setAccessGranted] = useState(false);
  const [solRate, setSolRate] = useState<number | null>(null);
  const [promo, setPromo] = useState("");
  const [promoDeal, setPromoDeal] = useState<{ type: DiscountType; value: number } | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const applyPromoCode = async (code = promo) => {
    if (!code.trim()) return;
    const { data, error } = await supabase.rpc("promo_lookup", { _code: code.trim() });
    const row = !error && Array.isArray(data) ? data[0] : null;
    if (row) {
      const deal = { type: row.discount_type as DiscountType, value: Number(row.discount_value) };
      setPromoDeal(deal); setPromoMsg(`Code ${row.code} appliqué : ${discountLabel(deal.type, deal.value)}`); storeCoupon(code);
    } else { setPromoDeal(null); setPromoMsg("Code invalide ou expiré."); }
  };
  const finalPrice = promoDeal ? applyPromo(PRICE[produit], promoDeal.type, promoDeal.value).final : PRICE[produit];
  useEffect(() => {
    const c = getStoredCoupon();
    if (c) { setPromo(c); applyPromoCode(c); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (territoire) setTerritory(territoire);
  }, [produit, territoire]);

  useEffect(() => {
    if (order?.method !== "sol" || sent) return;
    const controller = new AbortController();
    fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=eur", { signal: controller.signal })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        const rate = data?.solana?.eur;
        if (!controller.signal.aborted && Number.isFinite(rate) && rate > 0) setSolRate(rate);
      })
      .catch(() => { if (!controller.signal.aborted) setSolRate(null); });
    return () => controller.abort();
  }, [order, sent]);

  const [starting, setStarting] = useState(false);
  const start = async (method: string) => {
    if (starting || order) return;
    setStarting(true);
    try {
      await createOrder(method);
    } catch {
      setErr("Commande non confirmée. Vérifiez votre espace avant de réessayer.");
    } finally {
      setStarting(false);
    }
  };

  const createOrder = async (method: string) => {
    setErr(null);
    if (produit !== "subscription" && !territories.some(t => t.id === territory)) { setErr("Choisissez d'abord un territoire disponible."); return; }
    track("begin_checkout", produit);
    // Un code venu d'un lien ambassadeur doit être rattaché à la commande même si l'acheteur clique vite.
    let code = promoDeal ? promo.trim() : "";
    if (!code) {
      const stored = getStoredCoupon();
      if (stored) {
        const { data: rows, error: lookupErr } = await supabase.rpc("promo_lookup", { _code: stored });
        const row = !lookupErr && Array.isArray(rows) ? rows[0] : null;
        if (row) {
          const deal = { type: row.discount_type as DiscountType, value: Number(row.discount_value) };
          setPromo(stored);
          setPromoDeal(deal);
          setPromoMsg(`Code ${row.code} appliqué : ${discountLabel(deal.type, deal.value)}`);
          code = stored;
        }
      }
    }
    const { data, error } = await supabase.rpc("create_order", {
      _kind: produit === "subscription" ? "subscription" : "territory",
      _territory_id: (produit === "subscription" ? null : territory) as string,
      _method: method,
      _promo: code,
    });
    if (error) { setErr(error.message); return; }
    const { data: o } = await supabase.from("orders").select("amount").eq("id", data as string).single();
    if (o?.amount == null || !Number.isFinite(Number(o.amount)) || Number(o.amount) < 0) {
      setErr("Montant de la commande indisponible. Ne payez pas et vérifiez votre espace membre.");
      return;
    }
    setOrder({ id: data as string, amount: Number(o.amount), method });
    track("order_created", produit);
  };

  const confirm = async () => {
    if (!order || confirming) return;
    setConfirming(true);
    setErr(null);
    try {
      const { data, error } = await supabase.from("orders").update({ reference: ref.trim() || "déclaré payé" }).eq("id", order.id).select("access_granted_at").single();
      if (error || !data) throw new Error("Unconfirmed declaration");
      setAccessGranted(Boolean(data.access_granted_at));
      track("payment_declared", produit);
      setSent(true);
    } catch {
      setErr("Confirmation non reçue. Ne payez pas une seconde fois. Vérifiez le statut dans votre espace membre avant de réessayer.");
      track("payment_declaration_error", produit);
    } finally {
      setConfirming(false);
    }
  };

  const checkoutPath = "/paiement?" + new URLSearchParams({ produit, ...(territoire ? { territoire } : {}) }).toString();
  const selectedName = territories.find((t) => t.id === territory)?.name;
  const paypalUrl = order && `https://paypal.me/${PAYPAL_HANDLE}/${order.amount.toFixed(2)}EUR`;
  const solAmount = solRate ? ((order?.amount ?? PRICE[produit]) / solRate).toFixed(4) : null;

  return (
    <PageShell>
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-[1fr_1.1fr] md:gap-16 md:px-6 md:py-20">
        <div>
          <img src={produit === "subscription" ? sanatorium : hero} alt="" className="aspect-[16/10] w-full object-cover md:aspect-[4/5]" />
          <ul className="mt-6 hidden space-y-3 text-sm md:block">
            {["Cartes PayPal accessibles dès votre confirmation", "Paiement par PayPal ou SOL", "Statut indiqué pour chaque lieu", "Cartes et abonnement dans votre espace"].map((x) => <li key={x} className="flex gap-3"><span className="text-gold">✓</span>{x}</li>)}
          </ul>
        </div>
        <div>
        <p className="eyebrow">Paiement sécurisé</p>
        <h1 className="mt-3 text-4xl md:text-5xl">{LABEL[produit]}{selectedName ? ` — ${selectedName}` : ""}</h1>
        <p className="mt-4 font-serif text-4xl">
          {promoDeal && <span className="mr-3 text-2xl text-muted-foreground line-through">{formatPrice(PRICE[produit])}</span>}
          {formatPrice(order?.amount ?? finalPrice)}{produit === "subscription" ? <span className="text-lg text-muted-foreground"> / mois</span> : <span className="text-lg text-muted-foreground"> · à vie</span>}
        </p>
        <div className="gold-rule mt-6" />
        <div className="mt-6 border-y border-border py-5 text-sm">
          <h2 className="font-serif text-2xl">Votre récapitulatif</h2>
          <dl className="mt-4 space-y-3">
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Accès</dt><dd className="text-right">{produit === "subscription" ? "50 km autour de votre code postal" : selectedName ?? "Territoire à choisir"}</dd></div>
            {selectedName && <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Spots répertoriés</dt><dd>{territories.find(t => t.id === territory)?.spot_count}</dd></div>}
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Durée</dt><dd>{produit === "subscription" ? "Mensuel, résiliable" : "À vie, paiement unique"}</dd></div>
            <div className="flex justify-between gap-4 font-medium"><dt>Total</dt><dd>{formatPrice(order?.amount ?? finalPrice)}{produit === "subscription" ? " / mois" : ""}</dd></div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{produit === "subscription" ? "Accès local après validation du paiement." : "PayPal : carte débloquée dès votre déclaration, paiement restant à vérifier. SOL : accès après validation."} Les coordonnées restent privées et l’accès à la carte ne vaut pas autorisation d’entrée.</p>
          <p className="mt-3 text-xs"><Link to="/cgv" className="underline">Conditions de vente</Link> · <Link to="/mentions-legales" className="underline">Mentions légales</Link> · <Link to="/disclaimer" className="underline">Charte d’exploration</Link></p>
        </div>
        {catalog.error && produit !== "subscription" && <div role="alert" className="mt-4"><p>Le choix des territoires n’a pas pu être chargé.</p><Button variant="outline" onClick={() => refetch()} className="mt-2">Réessayer</Button></div>}
        {!loading && !user ? (
          <div className="mt-8 border border-border bg-card p-6">
            <p className="font-serif text-2xl">Retrouvez votre sélection après connexion</p>
            <p className="mt-2 text-sm text-muted-foreground">Connectez-vous ou créez votre compte pour que vos spots soient rattachés à votre espace.</p>
            <Link to="/auth" search={{ redirect: checkoutPath }} className="btn-primary mt-5 w-full">Se connecter</Link>
            <Link to="/auth" search={{ redirect: checkoutPath, mode: "signup" }} className="mt-4 block text-center underline">Créer un compte gratuit</Link>
          </div>
        ) : null}
        {user && (<>

        {sent ? (
          <div className="mt-10 border border-gold bg-card p-8 text-center">
            <p className="font-serif text-3xl">Merci.</p>
            <p className="mt-4 text-muted-foreground">{accessGranted ? "Votre carte est débloquée. Le paiement reste en cours de vérification ; l’accès pourra être retiré si le règlement n’est pas reçu." : "Votre paiement est en cours de vérification. Vos spots seront débloqués dès sa validation."}</p>
            <Link to={accessGranted ? "/carte" : "/compte"} className="btn-primary mt-6">{accessGranted ? "Ma carte" : "Mon espace"}</Link>
          </div>
        ) : !order ? (
          <>
            {produit !== "subscription" && (
              <label className="mt-10 block">
                <span className="eyebrow">Votre territoire</span>
                <select disabled={starting} value={territory} onChange={(e) => setTerritory(e.target.value)} className="mt-2 w-full border-b border-input bg-transparent py-3 font-serif text-xl outline-none">
                  <option value="">Choisir…</option>
                  {territories.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.spot_count} spots</option>)}
                </select>
                {territories.length === 0 && <span className="mt-2 block text-sm text-muted-foreground">Aucun territoire disponible pour le moment.</span>}
              </label>
            )}
            {produit === "subscription" && (
              <p className="mt-10 text-sm text-muted-foreground">Le rayon de 50 km est calculé à partir du code postal enregistré dans <Link to="/compte" className="underline">votre espace</Link>.</p>
            )}
            <div className="mt-10">
              <span className="eyebrow">Code promo</span>
              <div className="mt-2 flex gap-3">
                <input aria-label="Code promo" disabled={starting} value={promo} onChange={(e) => { setPromo(e.target.value.toUpperCase()); setPromoDeal(null); setPromoMsg(null); }} placeholder="Facultatif"
                  className="min-h-12 min-w-0 flex-1 border-b border-input bg-transparent py-2 font-serif text-xl uppercase outline-none" />
                <button type="button" onClick={() => applyPromoCode()} disabled={starting || !promo.trim()} className="btn-primary">Appliquer</button>
              </div>
              {promoMsg && <p className={`mt-2 text-sm ${promoDeal ? "text-gold" : "text-destructive"}`}>{promoMsg}{promoDeal ? ` — vous payez ${formatPrice(finalPrice)}` : ""}</p>}
            </div>
            <p className="eyebrow mt-12">Moyen de paiement</p>
            <div className="mt-4 flex flex-col gap-3">
              {ACCEPTED_PAYMENT_METHODS.map((m) => (
                <button key={m.id} disabled={starting} onClick={() => start(m.id)}
                  className="flex min-h-16 items-center justify-between border border-border bg-card px-5 py-4 text-left transition hover:border-gold disabled:opacity-50 disabled:hover:border-border">
                  <span className="font-serif text-xl">{m.label}</span>
                  <span className="eyebrow">{starting ? "Patientez…" : "Choisir"}</span>
                </button>
              ))}
            </div>
            {err && <p role="alert" className="mt-6 text-sm text-destructive">{err}</p>}
          </>
        ) : order.method === "paypal" ? (
          <div className="mt-10 space-y-6">
            <p className="text-muted-foreground">Réglez {formatPrice(order.amount)} à @{PAYPAL_HANDLE} via PayPal, puis revenez confirmer votre paiement ici.</p>
            <p className="text-sm break-all">Référence à ajouter au paiement : <span className="select-all">{order.id}</span></p>
            <a href={paypalUrl || undefined} target="_blank" rel="noreferrer" className="btn-primary w-full">Payer avec PayPal</a>
            <input value={ref} onChange={(e) => setRef(e.target.value)} aria-label="N° de transaction PayPal (facultatif)" placeholder="N° de transaction PayPal (facultatif)" className="w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold" />
            <Button onClick={confirm} disabled={confirming} variant="outline" className="btn-outline h-auto w-full">{confirming ? "Confirmation…" : "J'ai payé"}</Button>
            {err && <p role="alert" className="text-sm text-destructive">{err} <Link to="/compte" className="underline">Mon espace</Link></p>}
          </div>
        ) : (
          <div className="mt-10 space-y-6">
            <p className="text-muted-foreground">Envoyez {solAmount ? <strong className="text-foreground">≈ {solAmount} SOL</strong> : "l'équivalent"} ({formatPrice(order.amount)}) à l'adresse Solana ci-dessous, puis collez la signature de la transaction.</p>
            <div className="border border-border bg-card p-5">
              <p className="eyebrow">Adresse SOL</p>
              <p className="mt-2 break-all font-mono text-sm">{SOL_ADDRESS}</p>
              <button onClick={() => navigator.clipboard.writeText(SOL_ADDRESS)} className="mt-3 text-xs underline">Copier</button>
            </div>
            <input required value={ref} onChange={(e) => setRef(e.target.value)} aria-label="Signature de la transaction" placeholder="Signature de la transaction" className="w-full border-b border-input bg-transparent py-2 font-mono text-sm outline-none focus:border-gold" />
            <Button onClick={confirm} disabled={confirming || ref.trim().length < 20} className="btn-primary h-auto w-full">{confirming ? "Envoi…" : "Envoyer pour validation"}</Button>
            {err && <p role="alert" className="text-sm text-destructive">{err} <Link to="/compte" className="underline">Mon espace</Link></p>}
          </div>
        )}
        </>)}
        </div>
      </section>
    </PageShell>
  );
}
