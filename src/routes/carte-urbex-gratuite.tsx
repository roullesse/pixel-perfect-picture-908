import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead, breadcrumbSchema } from "@/lib/seo";
import { FREE_SPOTS } from "@/content/carte-gratuite";
import { PRODUCTS, SUBSCRIPTION, formatPrice } from "@/lib/products";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/carte-urbex-gratuite")({
  // Tant que la sélection est vide : hors sitemap et noindex ; réactivé dès qu’un lieu est ajouté.
  staticData: { sitemap: FREE_SPOTS.length > 0 },
  head: () =>
    pageHead({
      path: "/carte-urbex-gratuite",
      title: "Carte urbex gratuite – 5 spots à l’inscription | UrbexMaps",
      description:
        "Découvrez les 5 spots offerts avec votre compte gratuit et comparez les cartes à vie avec l’abonnement local.",
      noindex: FREE_SPOTS.length === 0,
      schemas: [
        breadcrumbSchema([
          { name: "Accueil", path: "/" },
          { name: "Carte urbex gratuite", path: "/carte-urbex-gratuite" },
        ]),
      ],
    }),
  component: FreeMap,
});

const min = Math.min(...PRODUCTS.map((p) => p.price));

function FreeMap() {
  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-6 py-16 md:py-24">
        <p className="eyebrow">Gratuit</p>
        <h1 className="mt-4 text-5xl md:text-6xl">Carte urbex gratuite</h1>
        <p className="mt-6 leading-relaxed text-muted-foreground">
          Créez un compte sans carte bancaire pour consulter vos 5 spots sur la carte privée. Sans
          localisation enregistrée, la sélection est aléatoire. Une fiche ne vaut pas autorisation
          d’entrée.
        </p>

        <h2 className="mt-12 text-3xl">Ce qui est gratuit, ce qui est payant</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="border border-border bg-card p-6">
            <h3 className="font-serif text-2xl">Gratuit</h3>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {FREE_SPOTS.length > 0 && <li>La sélection publique ci-dessous</li>}
              <li>5 spots offerts dès la création de votre compte</li>
              <li>Le blog et la charte de l’explorateur</li>
            </ul>
          </div>
          <div className="border border-border bg-card p-6">
            <h3 className="font-serif text-2xl">Payant</h3>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>
                Abonnement local : {SUBSCRIPTION.radiusKm} km autour de chez vous,{" "}
                {formatPrice(SUBSCRIPTION.price)}/mois
              </li>
              <li>Cartes à vie Département, Région ou Pays, dès {formatPrice(min)}</li>
            </ul>
          </div>
        </div>
        <Link to="/auth" search={{ signup: true, redirect: "/carte" }} className="btn-gold mt-8">
          Créer mon compte gratuit
        </Link>

        <h2 className="mt-16 text-3xl">Sélection publique sans compte</h2>
        {FREE_SPOTS.length === 0 ? (
          <p role="status" className="mt-6 border border-border p-6 text-muted-foreground">
            La sélection est en cours de préparation : nous ne publions que des lieux dont l’accès
            public ou l’accord du propriétaire est vérifié. Revenez bientôt.
          </p>
        ) : (
          <ul className="mt-6 grid gap-6 sm:grid-cols-2">
            {FREE_SPOTS.map((s) => (
              <li key={s.name} className="border border-border bg-card">
                <img
                  src={s.image}
                  alt={s.imageAlt}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="font-serif text-2xl">{s.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {s.commune} · {s.status}
                  </p>
                  {s.note && <p className="mt-3 text-sm">{s.note}</p>}
                  <p className="mt-3 text-xs text-muted-foreground">Photo : {s.imageCredit}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-10 text-sm">
          <Link to="/disclaimer" className="underline">
            Lire la charte de l’explorateur
          </Link>{" "}
          ·{" "}
          <Link
            to="/blog/$slug"
            params={{ slug: "materiel-premiere-sortie-urbex" }}
            className="underline"
          >
            Matériel pour une première sortie
          </Link>
        </p>
      </section>
    </PageShell>
  );
}
