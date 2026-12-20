import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { measure } from "@/lib/funnel";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteLayout";
import { SpotsMap } from "@/components/SpotsMap";
import chapelleAsset from "@/assets/chapelle.webp.asset.json";
const chapelle = chapelleAsset.url;
import { STATUS_LABEL, type Spot } from "@/lib/spots";
import { Button } from "@/components/ui/button";
import { Download, LoaderCircle } from "lucide-react";
import { downloadKml, spotsToKml } from "@/lib/kml";

export const Route = createFileRoute("/_authenticated/carte")({
  staticData: { sitemap: false },
  head: () => pageHead({ path: "/carte", title: "Ma carte de spots urbex – UrbexMaps", description: "Retrouvez uniquement les lieux débloqués par vos cartes ou votre abonnement.", noindex: true }),
  component: Carte,
});

function Carte() {
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [spots, setSpots] = useState<Spot[] | null>(null);
  const [sel, setSel] = useState<Spot | null>(null);
  const [exporting, setExporting] = useState(false);
  const [kml, setKml] = useState<string | null>(null);
  const [exportError, setExportError] = useState("");
  const prepareExport = async () => {
    setExporting(true);
    setExportError("");
    setKml(null);
    try {
      // Re-read with the member's current permissions; never export stale or partial data.
      const accessible: Spot[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from("spots").select("*").order("id").range(from, from + 999);
        if (error || !data) throw new Error("export-failed");
        accessible.push(...(data as Spot[]));
        if (data.length < 1000) break;
      }
      if (!accessible.length) { setExportError("Aucun spot accessible à exporter."); return; }
      setKml(spotsToKml(accessible));
    } catch {
      setExportError("L’export n’a pas pu être préparé. Réessayez.");
    } finally { setExporting(false); }
  };
  useEffect(() => {
    let active = true;
    (async () => {
      const all: Spot[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from("spots").select("*").order("id").range(from, from + 999);
        if (!active) return;
        if (error || !data) throw new Error("map-load");
        all.push(...(data as Spot[]));
        if (data.length < 1000) break;
      }
      setSpots(all);
      measure("map_view");
    })().catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [attempt]);
  const onSelect = useCallback((s: Spot) => setSel(s), []);

  return (
    <div className="flex h-[100dvh] flex-col">
      <SiteHeader />
      <div className="flex flex-wrap items-center justify-end gap-3 border-b border-border bg-card px-4 py-2">
        {exportError && <p role="alert" className="text-sm text-destructive">{exportError}</p>}
        <Button variant="outline" className="min-h-11" disabled={exporting || !spots?.length} onClick={() => {
          if (kml) { void downloadKml(kml).catch(() => setExportError("Le téléchargement a échoué. Réessayez.")); }
          else { void prepareExport(); }
        }}>
          {exporting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}
          {exporting ? "Préparation…" : kml ? "Télécharger le .kml" : "Exporter en .kml"}
        </Button>
      </div>
      <div className="relative min-h-0 flex-1">
        {loadError && <div role="alert" className="absolute inset-x-4 top-24 z-10 mx-auto max-w-md bg-card p-5 text-center">
          Impossible de charger la carte. Vos droits d’accès restent inchangés.
          <button className="btn-primary mt-3" onClick={() => { setLoadError(false); setAttempt(n => n + 1); }}>Réessayer</button>
        </div>}
        {!loadError && spots === null && <div className="absolute inset-x-0 top-6 z-10 mx-auto w-fit border border-border bg-card px-5 py-3 text-sm">Chargement des spots…</div>}
        <SpotsMap spots={spots ?? []} onSelect={onSelect} />
        {spots && spots.length === 0 && (
          <div className="absolute inset-x-6 top-6 mx-auto max-w-md border border-border bg-card p-6 text-center">
            <p className="font-serif text-2xl">Aucun spot débloqué</p>
            <p className="mt-2 text-sm text-muted-foreground">Choisissez une carte ou l'abonnement local pour révéler les lieux.</p>
            <Link to="/tarifs" className="btn-primary mt-4">Voir les offres</Link>
          </div>
        )}
        <Link to="/compte" className="btn-outline absolute left-4 top-4 z-10 !min-h-11 bg-card">Proposer un spot</Link>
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
