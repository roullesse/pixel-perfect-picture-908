import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteLayout";
import { SpotsMap } from "@/components/SpotsMap";
import chapelle from "@/assets/chapelle.jpg";
import { STATUS_LABEL, type Spot } from "@/lib/spots";

export const Route = createFileRoute("/_authenticated/carte")({
  head: () => ({
    meta: [
      { title: "Ma carte — UrbexMaps" },
      { name: "description", content: "Vos spots urbex débloqués." },
      { property: "og:title", content: "Ma carte — UrbexMaps" },
      { property: "og:description", content: "Vos spots urbex débloqués." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Carte,
});

function Carte() {
  const [spots, setSpots] = useState<Spot[] | null>(null);
  const [sel, setSel] = useState<Spot | null>(null);
  useEffect(() => {
    (async () => {
      const all: Spot[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from("spots").select("*").order("id").range(from, from + 999);
        if (error || !data) break;
        all.push(...(data as Spot[]));
        if (data.length < 1000) break;
      }
      setSpots(all);
    })();
  }, []);
  const onSelect = useCallback((s: Spot) => setSel(s), []);

  return (
    <div className="flex h-[100dvh] flex-col">
      <SiteHeader />
      <div className="relative min-h-0 flex-1">
        {spots === null && <div className="absolute inset-x-0 top-6 z-10 mx-auto w-fit border border-border bg-card px-5 py-3 text-sm">Chargement des spots…</div>}
        <SpotsMap spots={spots ?? []} onSelect={onSelect} />
        {spots && spots.length === 0 && (
          <div className="absolute inset-x-6 top-6 mx-auto max-w-md border border-border bg-card p-6 text-center">
            <p className="font-serif text-2xl">Aucun spot débloqué</p>
            <p className="mt-2 text-sm text-muted-foreground">Choisissez une carte ou l'abonnement local pour révéler les lieux.</p>
            <Link to="/tarifs" className="btn-primary mt-4">Voir les offres</Link>
          </div>
        )}
        {sel && (
          <aside className="absolute inset-x-0 bottom-0 max-h-[70%] overflow-y-auto border-t border-border bg-card p-6 md:inset-x-auto md:right-6 md:top-6 md:bottom-6 md:w-96 md:border">
            <button onClick={() => setSel(null)} className="eyebrow float-right">Fermer</button>
            <p className="eyebrow">{STATUS_LABEL[sel.status]}</p>
            <h2 className="mt-2 text-3xl">{sel.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{[sel.departement, sel.region, sel.country].filter(Boolean).join(" · ")}</p>
            {<img src={sel.photos[0] ?? chapelle} alt={sel.title} loading="lazy" className="mt-4 aspect-video w-full object-cover" />}
            <p className="mt-4 text-sm"><span className="eyebrow">Difficulté</span> <span className="text-gold">{"●".repeat(sel.difficulty)}</span><span className="text-border">{"●".repeat(5 - sel.difficulty)}</span></p>
            {sel.description && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{sel.description}</p>}
            {sel.access_tips && (<><p className="eyebrow mt-6">Conseils d'accès</p><p className="mt-2 text-sm leading-relaxed">{sel.access_tips}</p></>)}
            <p className="mt-6 text-xs text-muted-foreground">{sel.lat.toFixed(5)}, {sel.lng.toFixed(5)}</p>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${sel.lat},${sel.lng}`} target="_blank" rel="noreferrer" className="btn-outline mt-4 w-full">Itinéraire</a>
          </aside>
        )}
      </div>
    </div>
  );
}
