import { FAQS } from "@/lib/faq";
import shareImage from "@/assets/sanatorium-share.webp.asset.json";
import { pageHead, assetURL, faqSchema, productSchema } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { Faq, Scarcity } from "@/components/Sales";
import { COUNTRIES, PAYMENT_METHODS, PRODUCTS, SUBSCRIPTION, formatPrice } from "@/lib/products";
import sanatoriumAsset from "@/assets/sanatorium.webp.asset.json";
const sanatorium = sanatoriumAsset.url;
import chateauAsset from "@/assets/chateau.webp.asset.json";
const chateau = chateauAsset.url;
import escalierAsset from "@/assets/escalier.webp.asset.json";
const escalier = escalierAsset.url;
import carteAncienneAsset from "@/assets/carte-ancienne.webp.asset.json";
const carteAncienne = carteAncienneAsset.url;

const IMG: Record<string, string> = { region: chateau, departement: escalier, pays: carteAncienne };

export const Route = createFileRoute("/tarifs")({
  staticData: { sitemap: true },
  head: () => pageHead({ path: "/tarifs", title: "Tarifs des cartes urbex et abonnement local – UrbexMaps", description: "Comparez nos cartes urbex à vie : Région 25 €, Département 15 €, Pays 35 €. Abonnement local à 5,50 €/mois pour les spots autour de votre code postal.", image: assetURL(shareImage.url), schemas: [...PRODUCTS.map(p => productSchema(p.id, p.desc)), productSchema("subscription", "Abonnement local de 50 km à 5,50 € par mois."), faqSchema(FAQS.tarifs)] }),
  component: Tarifs,
});

function Tarifs() {
  return (
    <PageShell mobileCta>
      <section className="mx-auto max-w-6xl px-6 py-14 md:py-24">
        <div className="text-center">
          <p className="eyebrow">Tarifs</p>
          <h1 className="mt-4 text-4xl md:text-6xl">Tarifs des cartes urbex</h1>
          <div className="gold-rule mx-auto mt-8" />
        </div>

        <div className="mt-12 grid overflow-hidden border border-gold bg-card md:grid-cols-2">
          <img src={sanatorium} alt="Couloir lumineux d’un sanatorium abandonné" fetchPriority="high" className="aspect-[4/3] h-full w-full object-cover md:aspect-auto" />
          <div className="p-7 md:p-12">
            <p className="eyebrow">Le plus prisé</p>
            <h2 className="mt-3 text-4xl">Abonnement local</h2>
            <p className="mt-4 text-muted-foreground">Rayon de {SUBSCRIPTION.radiusKm} km autour de votre code postal · sans carte · sans engagement</p>
            <p className="mt-6 font-serif text-5xl">{formatPrice(SUBSCRIPTION.price)}<span className="text-lg text-muted-foreground"> / mois</span></p>
            <Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold mt-8 w-full sm:w-auto">S'abonner</Link>
          </div>
        </div>

        <div className="mt-10"><Scarcity /></div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PRODUCTS.map((p) => (
            <article key={p.id} className="flex flex-col border border-border">
              <img src={IMG[p.id]} alt={p.id === "region" ? "Salon d’un château abandonné" : p.id === "departement" ? "Escalier d’un manoir abandonné" : "Carte ancienne et objets d’exploration"} loading="lazy" className="aspect-[3/2] w-full object-cover" />
              <div className="flex flex-1 flex-col p-7 text-center">
                <h2 className="text-3xl">{p.name}</h2>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">{p.desc}</p>
                <p className="mt-6 font-serif text-4xl">{formatPrice(p.price)}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">paiement unique · à vie</p>
                <Link to="/cartes/$type" params={{ type: p.id }} className="btn-primary mt-6 w-full">Acheter</Link>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">Pays disponibles : {COUNTRIES.join(" · ")}</p>

        <div className="mt-16 text-center">
          <p className="eyebrow">Moyens de paiement acceptés</p>
          <ol className="mt-5 flex flex-col items-center gap-2 font-serif text-xl">
            {PAYMENT_METHODS.filter((m) => m.id !== "stripe").map((m, i) => <li key={m.id}>{i + 1}. {m.label}</li>)}
          </ol>
        </div>
      </section>
      <Faq items={FAQS.tarifs} />
    </PageShell>
  );
}
