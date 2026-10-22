import { pageHead, assetURL, faqSchema, productSchema } from "@/lib/seo";
import chateauShare from "@/assets/chateau-share.webp.asset.json";
import escalierShare from "@/assets/escalier-share.webp.asset.json";
import paysShare from "@/assets/carte-ancienne-share.webp.asset.json";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { Faq, Scarcity, Testimonials } from "@/components/Sales";
import { formatPrice } from "@/lib/products";
import chateauAsset from "@/assets/chateau.webp.asset.json";
const chateau = chateauAsset.url;
import escalierAsset from "@/assets/escalier.webp.asset.json";
const escalier = escalierAsset.url;
import carteAncienneAsset from "@/assets/carte-ancienne.webp.asset.json";
const carteAncienne = carteAncienneAsset.url;

const TYPES = {
  region: { title: "Carte urbex Région", share: chateauShare.url, alt: "Salon lumineux d’un château abandonné", plural: "régions", price: 15, img: chateau, pitch: "Tous les spots d'une région entière, à vie. L'équilibre parfait entre étendue et précision." },
  departement: { title: "Carte urbex Département", share: escalierShare.url, alt: "Escalier monumental dans un manoir abandonné", plural: "départements", price: 25, img: escalier, pitch: "Une cartographie minutieuse de votre département : chaque lieu, chaque détail, pour toujours." },
  pays: { title: "Carte urbex Pays", share: paysShare.url, alt: "Carte ancienne et objets d’exploration", plural: "pays", price: 35, img: carteAncienne, pitch: "La collection complète d'un pays. Pour les explorateurs qui ne veulent rien manquer." },
} as const;
type T = keyof typeof TYPES;

export const Route = createFileRoute("/cartes/$type")({
  staticData: { sitemap: true },
  beforeLoad: ({ params }) => { if (!(params.type in TYPES)) throw notFound(); },
  head: ({ params }) => {
    const t = TYPES[params.type as T];
    if (!t) return pageHead({ path: `/cartes/${encodeURIComponent(params.type)}`, title: "Carte introuvable – UrbexMaps", description: "Cette carte urbex n’existe pas.", noindex: true });
    const description = `${t.pitch} Lieux abandonnés géolocalisés et spots urbex accessibles après validation du paiement. Consultez le statut de chaque lieu avant votre exploration urbaine.`;
    return pageHead({ path: `/cartes/${params.type}`, title: `${t.title} – ${formatPrice(t.price)} à vie | UrbexMaps`, description, image: assetURL(t.share), type: "product", preload: t.img, schemas: [productSchema(params.type, description, assetURL(t.share)), faqSchema] });
  },
  component: CartesPage,
});

function CartesPage() {
  const { type } = Route.useParams() as { type: T };
  const t = TYPES[type];
  const [items, setItems] = useState<{ id: string; name: string; code: string | null }[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    supabase.from("territories").select("id,name,code").eq("kind", type).eq("active", true)
      .order(type === "departement" ? "code" : "name").then(({ data }) => setItems(data ?? []));
  }, [type]);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? items.filter((i) => i.name.toLowerCase().includes(n) || (i.code ?? "").startsWith(n)) : items;
  }, [items, q]);

  return (
    <PageShell mobileCta>
      <section className="relative isolate flex min-h-[60svh] items-end overflow-hidden">
        <img src={t.img} alt={t.alt} fetchPriority="high" width={1600} height={1008} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-6xl px-6 pb-12 text-primary-foreground md:pb-20">
          <p className="eyebrow">Accès à vie · paiement unique</p>
          <h1 className="mt-4 text-5xl md:text-7xl">{t.title}</h1>
          <p className="mt-4 max-w-xl opacity-90">{t.pitch}</p>
          <p className="mt-6 font-serif text-5xl">{formatPrice(t.price)}</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12 md:py-20">
        <Scarcity />
        <h2 className="mt-10 text-3xl md:text-4xl">Les lieux abandonnés de votre territoire</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">Votre {t.title.toLowerCase()} rassemble les spots urbex géolocalisés du territoire choisi. Les lieux restent invisibles sans accès. Chaque fiche indique son statut : Vérifié, À vérifier ou Fermé. Une carte n’autorise pas l’entrée sur une propriété privée : préparez votre exploration urbaine avec prudence et consultez <Link to="/disclaimer" className="underline">notre charte</Link>.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {["Tous les spots du territoire", "Nouveaux spots inclus à vie", "Carte interactive sur mobile"].map((x) => (
            <p key={x} className="border-l-2 border-gold pl-4 text-sm">{x}</p>
          ))}
        </div>

        <h2 className="mt-14 text-3xl md:text-4xl">Choisissez parmi {items.length} {t.plural}</h2>
        {items.length > 8 && (
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Rechercher (nom${type === "departement" ? " ou numéro" : ""})`}
            className="mt-6 h-14 w-full border border-input bg-card px-5 text-base outline-none focus:border-gold" />
        )}
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((i) => (
            <li key={i.id}>
              <Link to="/paiement" search={{ produit: type, territoire: i.id }}
                className="flex min-h-16 items-center justify-between gap-4 border border-border bg-card px-5 py-4 transition hover:border-gold">
                <span className="min-w-0">
                  {i.code && <span className="eyebrow mr-2">{i.code}</span>}
                  <span className="font-serif text-xl">{i.name}</span>
                </span>
                <span className="shrink-0 text-xs uppercase tracking-[0.15em] text-gold">Acheter →</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-center text-sm text-muted-foreground">
          Plutôt autour de chez vous ? <Link to="/abonnement" className="underline">L'abonnement local à 5,50 €/mois</Link>
        </p>
      </section>

      <Testimonials />
      <Faq />
    </PageShell>
  );
}
