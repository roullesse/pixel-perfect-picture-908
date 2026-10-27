import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { MapPin, LockKeyhole, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import demoMap from "@/assets/demo-map.webp";
import chateau from "@/assets/chateau.webp.asset.json";
import chapelle from "@/assets/chapelle.webp.asset.json";
import { PRODUCTS, SUBSCRIPTION, formatPrice } from "@/lib/products";

const EXAMPLES = [
  { name: "Château — exemple", photo: chateau.url, status: "À vérifier", difficulty: 3 },
  { name: "Chapelle — exemple", photo: chapelle.url, status: "À vérifier", difficulty: 2 },
];

export function ProductPreview() {
  const [selected, setSelected] = useState(0);
  const example = EXAMPLES[selected] ?? EXAMPLES[0];
  if (!example) return null;
  return (
    <section className="section-y border-y border-border bg-card">
      <div className="mx-auto max-w-6xl px-6">
        <p className="eyebrow">Dans votre espace membre</p>
        <h2 className="mt-4 text-4xl md:text-5xl">Voici ce que vous obtenez</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">Une carte de vos lieux accessibles et leurs fiches : statut, difficulté, photos et conseils, lorsqu’ils sont renseignés.</p>
        <div className="mt-8 flex flex-wrap gap-5 text-sm">
          <span className="flex items-center gap-2"><MapPin className="size-4 text-gold" /> Carte de votre territoire</span>
          <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-gold" /> Statut de chaque lieu</span>
          <span className="flex items-center gap-2"><LockKeyhole className="size-4 text-gold" /> Coordonnées réservées aux membres</span>
        </div>
        <div className="mt-8 overflow-hidden border border-border" aria-label="Aperçu fictif de carte et de fiche spot">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-5 py-3">
            <span className="font-serif text-xl">Ma collection</span><span className="text-xs text-muted-foreground">Démonstration · lieux fictifs</span>
          </div>
          <div className="grid md:grid-cols-[1.3fr_1fr]">
            <div className="relative min-h-72 overflow-hidden md:min-h-96">
              <img src={demoMap} alt="Fond de carte fictif sans emplacement réel" width={1280} height={800} loading="lazy" className="absolute inset-0 h-full w-full object-cover blur-[2px]" />
              <div className="absolute inset-0 flex items-center justify-center gap-16">
                {EXAMPLES.map((spot, i) => <Button key={spot.name} size="icon" variant={selected === i ? "default" : "secondary"} className="size-12 rounded-full shadow" onClick={() => setSelected(i)} aria-label={`Afficher ${spot.name}`} aria-pressed={selected === i}><MapPin /></Button>)}
              </div>
              <p className="absolute bottom-4 left-4 right-4 flex items-center justify-center gap-2 bg-background/95 px-4 py-3 text-center text-xs"><LockKeyhole className="size-4 shrink-0" /> Aucun emplacement réel n’est dévoilé.</p>
            </div>
            <article className="bg-background p-6 md:p-8">
              <p className="eyebrow">Exemple de fiche spot</p>
              <h3 className="mt-3 text-3xl">{example.name}</h3>
              <div className="mt-4 overflow-hidden"><img src={example.photo} alt="Photo illustrative volontairement floutée" width={1200} height={800} loading="lazy" className="aspect-[16/7] w-full object-cover blur-sm" /></div>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-muted-foreground">Statut</dt><dd className="mt-1 font-medium">{example.status}</dd></div>
                <div><dt className="text-muted-foreground">Difficulté</dt><dd className="mt-1 font-medium">{example.difficulty} / 5</dd></div>
                <div className="col-span-2"><dt className="text-muted-foreground">Conseils d’accès — exemple</dt><dd className="mt-1 leading-relaxed">Demander l’autorisation du propriétaire. Ne pas forcer les accès et renoncer en cas de danger ou d’interdiction.</dd></div>
                <div className="col-span-2"><dt className="text-muted-foreground">Coordonnées</dt><dd className="mt-1 flex items-center gap-2"><LockKeyhole className="size-3" /> Réservées à votre accès</dd></div>
              </dl>
            </article>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Illustration du produit, pas un lieu proposé à la visite. Les informations et photos disponibles varient selon les fiches.</p>
      </div>
    </section>
  );
}

export function AccessComparison() {
  return <section className="section-y"><div className="mx-auto max-w-6xl px-6">
    <p className="eyebrow">Choisir son accès</p><h2 className="mt-4 text-4xl md:text-5xl">Près de chez vous ou à vie</h2>
    <div className="mt-8 grid gap-6 md:grid-cols-2">
      <article className="border-t border-gold pt-6"><h3 className="text-3xl">Abonnement local</h3><p className="mt-3 font-serif text-3xl">{formatPrice(SUBSCRIPTION.price)} <span className="text-base text-muted-foreground">/ mois</span></p><p className="mt-4 leading-relaxed text-muted-foreground">50 km autour de votre code postal exact. Sans carte préalable. Accès pendant l’abonnement, après validation du paiement.</p><Button asChild variant="outline" className="mt-6 min-h-12"><Link to="/abonnement">Choisir le local <ArrowRight /></Link></Button></article>
      <article className="border-t border-gold pt-6"><h3 className="text-3xl">Cartes à vie</h3><p className="mt-3 font-serif text-3xl">{PRODUCTS.map(p => `${p.name.replace("Carte ", "")} ${formatPrice(p.price)}`).join(" · ")}</p><p className="mt-4 leading-relaxed text-muted-foreground">Un territoire choisi, un paiement unique. Spots actuels et futurs inclus. PayPal : accès dès votre déclaration, sous réserve de vérification ; SOL : après validation.</p><Button asChild variant="outline" className="mt-6 min-h-12"><Link to="/tarifs">Comparer les cartes <ArrowRight /></Link></Button></article>
    </div><p className="mt-8 text-sm text-muted-foreground">Un accès à la carte n’est jamais une autorisation d’entrer. <Link to="/disclaimer" className="underline">Lire notre charte</Link> · <Link to="/cgv" className="underline">Conditions de vente</Link></p>
  </div></section>;
}