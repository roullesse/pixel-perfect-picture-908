import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { formatPrice } from "@/lib/products";
import { FAQ } from "@/lib/faq";
import { Button } from "@/components/ui/button";

const PRINCIPLES = [
  { name: "Un accès confidentiel", text: "Les spots restent invisibles sans carte ou abonnement. Vous retrouvez vos lieux débloqués dans votre espace membre." },
  { name: "Un statut à consulter", text: "Vérifié, À vérifier ou Fermé : la présence d’un lieu sur la carte ne garantit pas son état actuel ni une autorisation d’entrée." },
  { name: "Une exploration respectueuse", text: "Respectez la propriété privée, ne forcez jamais un accès et obtenez les autorisations nécessaires avant toute visite." },
];

export { FAQ } from "@/lib/faq";

export function Testimonials() {
  return (
    <section className="section-y bg-card">
      <div className="mx-auto max-w-6xl px-6">
        <p className="eyebrow text-center">L’esprit UrbexMaps</p>
        <h2 className="mt-4 text-center text-4xl md:text-5xl">L’exploration, avec discernement</h2>
        <p className="mt-4 text-center text-sm text-muted-foreground">Discrétion, préparation et respect des lieux.</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PRINCIPLES.map((t) => (
            <article key={t.name} className="border border-border bg-background p-7">
              <h3 className="eyebrow text-gold">{t.name}</h3>
              <p className="mt-4 font-serif text-xl leading-snug">{t.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section-y">
      <div className="mx-auto max-w-3xl px-6">
        <p className="eyebrow text-center">Questions fréquentes</p>
        <h2 className="mt-4 text-center text-4xl md:text-5xl">Vos questions, nos réponses</h2>
        <div className="mt-10 border-t border-border">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="border-b border-border">
              <h3><Button variant="ghost" onClick={() => setOpen(open === i ? null : i)} className="h-auto w-full justify-between gap-4 whitespace-normal rounded-none px-0 py-5 text-left hover:bg-transparent" aria-expanded={open === i} aria-controls={`faq-answer-${i}`}>
                <span className="font-serif text-xl md:text-2xl">{q}</span>
                <span className="shrink-0 text-2xl text-gold">{open === i ? "−" : "+"}</span>
              </Button></h3>
              <p id={`faq-answer-${i}`} hidden={open !== i} className="pb-6 leading-relaxed text-muted-foreground">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Scarcity() {
  return (
    <div className="border border-gold/60 bg-card px-5 py-4 text-center text-sm">
      <span className="text-gold">●</span> Cartes à vie, paiement unique — les nouveaux spots ajoutés à votre territoire sont inclus.
    </div>
  );
}

export function SubscriptionBlock({ image }: { image: string }) {
  return (
    <section className="section-y">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 md:grid-cols-2 md:gap-16">
        <img src={image} alt="Couloir lumineux d'un sanatorium abandonné" loading="lazy" width={1200} height={1504} className="aspect-[4/5] w-full object-cover" />
        <div>
          <p className="eyebrow">Notre recommandation</p>
          <h2 className="mt-4 text-4xl md:text-5xl">L'abonnement local</h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">Les spots dans un rayon de 50 km autour de votre code postal, accessibles après validation du paiement. Sans carte préalable, sans engagement.</p>
          <ul className="mt-6 space-y-3 text-sm">
            {["Rayon de 50 km autour de votre code postal", "Nouveaux lieux ajoutés automatiquement", "Résiliable à tout moment"].map((x) => (
              <li key={x} className="flex gap-3"><span className="text-gold">—</span>{x}</li>
            ))}
          </ul>
          <p className="mt-8 font-serif text-5xl">{formatPrice(5.5)}<span className="text-lg text-muted-foreground"> / mois</span></p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/paiement" search={{ produit: "subscription" }} className="btn-gold">S'abonner maintenant</Link>
            <Link to="/abonnement" className="btn-outline">En savoir plus</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
