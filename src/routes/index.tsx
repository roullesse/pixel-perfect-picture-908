import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { Faq, Scarcity, SubscriptionBlock, Testimonials } from "@/components/Sales";
import { PRODUCTS, formatPrice } from "@/lib/products";
import hero from "@/assets/hero.jpg";
import chateau from "@/assets/chateau.jpg";
import orangerie from "@/assets/orangerie.jpg";
import escalier from "@/assets/escalier.jpg";
import chapelle from "@/assets/chapelle.jpg";
import sanatorium from "@/assets/sanatorium.jpg";
import carteAncienne from "@/assets/carte-ancienne.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UrbexMaps — Cartes exclusives de spots urbex" },
      { name: "description", content: "Accédez à des spots d'exploration urbaine vérifiés et géolocalisés. Cartes à vie dès 15 € ou abonnement local à 5,50 €/mois." },
      { property: "og:title", content: "UrbexMaps — Cartes exclusives de spots urbex" },
      { property: "og:description", content: "Des lieux oubliés, révélés avec discrétion." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const IMG: Record<string, string> = { region: chateau, departement: escalier, pays: carteAncienne };

function Index() {
  return (
    <PageShell mobileCta>
      {/* Hero */}
      <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden md:min-h-[85vh]">
        <img src={hero} alt="Grand salon d'un château abandonné baigné de lumière" width={1600} height={1008} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-6xl px-6 pb-14 text-primary-foreground md:pb-24">
          <p className="eyebrow">Collection privée · France & francophonie</p>
          <h1 className="mt-5 max-w-3xl text-[2.75rem] leading-[1.02] md:text-7xl">
            Les lieux oubliés, <em className="text-gold">révélés</em> avec discrétion.
          </h1>
          <p className="mt-6 max-w-lg leading-relaxed opacity-90">
            Châteaux, sanatoriums, chapelles endormies. Des spots vérifiés et géolocalisés, invisibles à quiconque n'y a pas été convié.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold">S'abonner — 5,50 €/mois</Link>
            <Link to="/tarifs" className="btn-outline !border-primary-foreground !text-primary-foreground hover:!bg-primary-foreground hover:!text-primary">Voir les cartes à vie</Link>
          </div>
        </div>
      </section>

      {/* Chiffres */}
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-border px-2 py-8 text-center md:py-10">
          {[["1 200+", "membres"], ["6", "pays couverts"], ["4,9/5", "satisfaction"]].map(([n, l]) => (
            <div key={l} className="px-2">
              <p className="font-serif text-3xl md:text-5xl">{n}</p>
              <p className="eyebrow mt-2 !text-[0.6rem] md:!text-[0.7rem]">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Avantages */}
      <section className="section-y">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow text-center">Pourquoi UrbexMaps</p>
          <h2 className="mt-4 text-center text-4xl md:text-5xl">L'art d'explorer, sans hasard</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {[
              [orangerie, "Invisible", "Les spots non acquis n'apparaissent nulle part. Votre collection reste confidentielle."],
              [chapelle, "Vérifié", "Statut à jour, difficulté, conseils d'accès : tout ce qu'il faut savoir avant de partir."],
              [sanatorium, "Immédiat", "Votre carte s'ouvre dès la validation du paiement, sur téléphone comme sur ordinateur."],
            ].map(([img, t, d]) => (
              <article key={t}>
                <img src={img} alt={t} loading="lazy" width={1200} height={1504} className="aspect-[4/5] w-full object-cover" />
                <p className="eyebrow mt-6">{t}</p>
                <p className="mt-3 font-serif text-2xl leading-snug">{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SubscriptionBlock image={sanatorium} />

      {/* Cartes */}
      <section className="section-y bg-card">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow text-center">Accès à vie · paiement unique</p>
          <h2 className="mt-4 text-center text-4xl md:text-5xl">Les cartes</h2>
          <div className="mx-auto mt-8 max-w-2xl"><Scarcity /></div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PRODUCTS.map((p) => (
              <article key={p.id} className="flex flex-col border border-border bg-background">
                <img src={IMG[p.id]} alt={p.name} loading="lazy" className="aspect-[3/2] w-full object-cover" />
                <div className="flex flex-1 flex-col p-7 text-center">
                  <h3 className="text-3xl">{p.name}</h3>
                  <p className="mt-3 flex-1 text-sm text-muted-foreground">{p.desc}</p>
                  <p className="mt-6 font-serif text-4xl">{formatPrice(p.price)}</p>
                  <Link to="/cartes/$type" params={{ type: p.id }} className="btn-primary mt-6 w-full">Choisir ma carte</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Testimonials />

      {/* Galerie */}
      <section className="section-y">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow text-center">Aperçu de la collection</p>
          <h2 className="mt-4 text-center text-4xl md:text-5xl">Ce qui vous attend</h2>
          <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {[escalier, chateau, chapelle, orangerie].map((src, i) => (
              <img key={i} src={src} alt="Lieu abandonné de la collection" loading="lazy" className={`w-full object-cover ${i % 2 ? "aspect-[3/4] md:mt-10" : "aspect-[3/4]"}`} />
            ))}
          </div>
        </div>
      </section>

      <Faq />

      {/* CTA final */}
      <section className="relative isolate overflow-hidden">
        <img src={chateau} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto max-w-3xl px-6 py-24 text-center text-primary-foreground md:py-32">
          <h2 className="text-4xl md:text-6xl">Votre prochaine découverte est à moins de 50 km.</h2>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold">Commencer — 5,50 €/mois</Link>
            <Link to="/tarifs" className="btn-outline !border-primary-foreground !text-primary-foreground">Voir les cartes</Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
