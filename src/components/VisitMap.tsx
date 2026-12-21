import { useEffect, useRef, useState } from "react";
import type { FreeSpot } from "@/content/carte-gratuite";
import "leaflet/dist/leaflet.css";

export function VisitMap({ visits }: { visits: FreeSpot[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let closed = false;
    let map: import("leaflet").Map | undefined;
    let observer: ResizeObserver | undefined;
    setUnavailable(false);
    void import("leaflet").then(({ default: L }) => {
      if (closed || !box.current || !visits.length) return;
      const view = L.map(box.current, { minZoom: 3, maxZoom: 13, scrollWheelZoom: false });
      map = view;
      let loaded = false;
      const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      });
      tiles.on("tileload", () => { loaded = true; if (!closed) setUnavailable(false); });
      tiles.on("load", () => { if (!closed && !loaded) setUnavailable(true); });
      tiles.addTo(view);
      const dot = L.divIcon({
        className: "rounded-full border-2 border-background bg-gold shadow-md",
        iconSize: [19,19],
      });
      for (const visit of visits) {
        const panel = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = visit.name;
        const link = document.createElement("a");
        link.href = visit.source;
        link.rel = "noreferrer";
        link.textContent = "Préparer la visite ↗";
        panel.append(title, document.createElement("br"), visit.commune,
          document.createElement("br"), link);
        L.marker(visit.center, { icon: dot, title: visit.name + " · " + visit.commune })
          .bindPopup(panel).addTo(view);
      }
      view.fitBounds(visits.map(v => v.center), { padding: [24,24], maxZoom: 10 });
      observer = new ResizeObserver(() => view.invalidateSize());
      observer.observe(box.current);
    }).catch(() => { if (!closed) setUnavailable(true); });
    return () => { closed = true; observer?.disconnect(); map?.remove(); };
  }, [visits]);

  return <div className="mt-4">
    <p className="mb-3 text-sm">Les points situent les communes. Consultez le site du gestionnaire pour trouver l’accueil des visiteurs.</p>
    <div ref={box} aria-label="Carte des communes de la sélection" role="region" className="relative isolate z-0 h-80 w-full border border-border bg-muted sm:h-96" />
    {unavailable && <p role="status">Fond de carte indisponible. Les fiches restent accessibles ci-dessous.</p>}
    <p className="mt-2 text-xs text-muted-foreground">Repères communaux arrondis dont <a href="https://www.geonames.org/" className="underline">GeoNames</a> (<a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</p>
  </div>;
}
