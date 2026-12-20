import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead, breadcrumbSchema } from "@/lib/seo";
import { createServerFn } from "@tanstack/react-start";
import { publicVisits } from "@/content/visites.server";
import { useState } from "react";
import { PRODUCTS, SUBSCRIPTION, formatPrice } from "@/lib/products";
import { PageShell } from "@/components/SiteLayout";

const getVisits = createServerFn({ method: "GET" }).handler(() => publicVisits());

export const Route = createFileRoute("/carte-urbex-gratuite")({
  staticData: { sitemap: true },
  loader: () => getVisits(),
  head: () => pageHead({
    path: "/carte-urbex-gratuite", title: "Carte urbex gratuite et visites par région – UrbexMaps",
    description: "Repérez des sites patrimoniaux avec parcours de visite, consultez les horaires officiels et obtenez vos 5 spots gratuits avec un compte UrbexMaps.",
    schemas: [breadcrumbSchema([{ name: "Accueil", path: "/" }, { name: "Carte urbex gratuite", path: "/carte-urbex-gratuite" }])],
  }),
  component: FreeMap,
});

const min = Math.min(...PRODUCTS.map(p => p.price));

function FreeMap() {
  const visits = Route.useLoaderData();
  const [region, choose] = useState("");
  const regions = [...new Set(visits.map(v => v.region))].sort((a,b) => a.localeCompare(b,"fr"));
  const matches = visits.filter(v => !region || v.region === region);
  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-6 py-16 md:py-24">
        <p className="eyebrow">Gratuit</p>
        <h1 className="mt-4 text-5xl md:text-6xl">Carte urbex gratuite</h1>
        <p className="mt-6 leading-relaxed text-muted-foreground">Découvrez des mines, des forges et des ruines aménagées pour la visite. La sélection est gratuite à consulter. Sur place, un billet ou une réservation peut être nécessaire. Vérifiez les dates et les espaces ouverts sur le site du gestionnaire.</p>
        <a href="#selection" className="mt-4 inline-block underline">Voir les {visits.length} idées de visite par région ↓</a>

        <h2 className="mt-12 text-3xl">Ce qui est gratuit, ce qui est payant</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="border border-border bg-card p-6">
            <h3 className="font-serif text-2xl">Gratuit</h3>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Cette sélection de lieux ouverts au public</li>
              <li>5 spots offerts dès la création de votre compte sur votre carte privée</li>
              <li>50 lieux maximum par région, cadeau inclus</li>
            </ul>
          </div>
          <div className="border border-border bg-card p-6">
            <h3 className="font-serif text-2xl">Accès étendu</h3>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Abonnement local : {SUBSCRIPTION.radiusKm} km autour de chez vous, {formatPrice(SUBSCRIPTION.price)}/mois</li>
              <li>Cartes à vie Département, Région ou Pays, dès {formatPrice(min)}. Les ajouts futurs du territoire sont inclus.</li>
            </ul>
          </div>
        </div>
        <Link to="/auth" search={{ redirect: "/carte", mode: "signup" }} className="btn-gold mt-8">Créer mon compte gratuit</Link>

        <Link to="/urbex" className="mt-5 block underline">Comparer la couverture des territoires avant d’acheter</Link>
        <h2 id="selection" className="mt-16 scroll-mt-24 text-3xl">Les lieux de la sélection</h2>
        <label className="mt-6 block">Région
          <select className="mt-2 block w-full border border-border bg-card p-3" value={region} onChange={e => choose(e.target.value)}>
            <option value="">Toutes les régions</option>
            {regions.map(r => <option key={r}>{r}</option>)}
          </select>
        </label>
        <p role="status" className="mt-3 text-sm">{matches.length} résultat{matches.length === 1 ? "" : "s"} · Sources consultées le 21 décembre 2026</p>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {matches.map(s => (
            <li key={s.source} className="border border-border bg-card p-5">
              <p className="eyebrow">{s.category} · {s.country}</p>
              <h3 className="mt-2 font-serif text-2xl">{s.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.commune} · {s.region}</p>
              <p className="mt-3 text-sm">{s.note}</p>
              <a className="mt-4 inline-block text-sm underline" href={s.source} rel="noreferrer">Préparer la visite<span className="sr-only"> de {s.name}</span> ↗</a>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-sm"><Link to="/disclaimer" className="underline">Lire la charte de l’explorateur</Link> · <Link to="/blog/$slug" params={{ slug: "materiel-premiere-sortie-urbex" }} className="underline">Matériel pour une première sortie</Link></p>
      </section>
    </PageShell>
  );
}
