import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { formatPrice } from "@/lib/products";

export const TESTIMONIALS = [
  { name: "Camille R.", city: "Lyon", text: "Une précision rare. Trois châteaux oubliés à moins d'une heure de chez moi, que je n'aurais jamais trouvés seule." },
  { name: "Antoine D.", city: "Bordeaux", text: "Les conseils d'accès et les statuts à jour m'ont évité bien des déconvenues. Un service d'une grande élégance." },
  { name: "Élise M.", city: "Lille", text: "J'ai commencé avec l'abonnement local, puis j'ai pris la carte de ma région. Je ne regrette rien." },
];

export const FAQ = [
  ["L'accès est-il vraiment à vie ?", "Oui. Une carte Région, Département ou Pays est un paiement unique : vous conservez l'accès à tous ses spots, y compris ceux ajoutés plus tard."],
  ["Que débloque l'abonnement local ?", "Tous les spots situés à moins de 50 km de votre code postal exact, pour 5,50 € par mois. Aucune carte n'est nécessaire, et vous pouvez arrêter quand vous le souhaitez."],
  ["Quand ai-je accès aux spots ?", "Par carte bancaire, l'accès est immédiat. Par PayPal ou crypto SOL, votre paiement est vérifié manuellement, généralement en quelques heures."],
  ["Les spots sont-ils vérifiés ?", "Chaque lieu porte un statut : Vérifié, À vérifier ou Fermé. Nous mettons à jour les informations au fil des retours de la communauté."],
  ["Et si un lieu est fermé ou démoli ?", "Il est signalé comme Fermé. Votre carte continue de s'enrichir de nouveaux spots, sans surcoût."],
  ["Est-ce légal ?", "UrbexMaps fournit une information géographique. Chaque explorateur reste responsable de ses actes et doit respecter la propriété privée. Lisez notre charte."],
] as const;

export function Testimonials() {
  return (
    <section className="section-y bg-card">
      <div className="mx-auto max-w-6xl px-6">
        <p className="eyebrow text-center">Ils explorent avec nous</p>
        <h2 className="mt-4 text-center text-4xl md:text-5xl">La confiance de nos membres</h2>
        <p className="mt-4 text-center text-sm text-muted-foreground"><span className="text-gold">★★★★★</span> 4,9/5 — plus de 1 200 explorateurs</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="border border-border bg-background p-7">
              <p className="text-gold">★★★★★</p>
              <blockquote className="mt-4 font-serif text-xl leading-snug">« {t.text} »</blockquote>
              <figcaption className="eyebrow mt-6">{t.name} — {t.city}</figcaption>
            </figure>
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
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 py-5 text-left" aria-expanded={open === i}>
                <span className="font-serif text-xl md:text-2xl">{q}</span>
                <span className="shrink-0 text-2xl text-gold">{open === i ? "−" : "+"}</span>
              </button>
              {open === i && <p className="pb-6 leading-relaxed text-muted-foreground">{a}</p>}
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
      <span className="text-gold">●</span> Nouveaux spots ajoutés chaque semaine — tarif de lancement garanti à vie pour les premiers membres.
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
          <p className="mt-5 leading-relaxed text-muted-foreground">Tous les spots à moins de 50 km de chez vous, révélés instantanément. Sans carte préalable, sans engagement.</p>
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
