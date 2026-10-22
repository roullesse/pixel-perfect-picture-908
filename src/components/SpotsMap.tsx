import { useEffect, useRef, useState } from "react";
import type { Spot } from "@/lib/spots";

declare global {
  interface Window { __urbexMapsReady?: () => void; google?: any }
}

let loader: Promise<void> | null = null;
function loadGoogle() {
  if (window.google?.maps) return Promise.resolve();
  if (loader) return loader;
  loader = new Promise<void>((resolve, reject) => {
    setTimeout(() => reject(new Error("timeout")), 15000);
    window.__urbexMapsReady = () => resolve();
    const env = import.meta.env as Record<string, string>;
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"]}&loading=async&callback=__urbexMapsReady&channel=${env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"]}`;
    s.async = true;
    s.onerror = () => { loader = null; reject(new Error("load")); };
    document.head.appendChild(s);
  });
  return loader;
}

const STYLE = [
  { elementType: "geometry", stylers: [{ color: "#f3eee4" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#6b5f4f" }] },
  { featureType: "water", stylers: [{ color: "#dcd3c2" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
];

export function SpotsMap({ spots, onSelect }: { spots: Spot[]; onSelect: (s: Spot) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [failed, setFailed] = useState(false);
  const markers = useRef<any[]>([]);

  useEffect(() => {
    loadGoogle().then(() => {
      if (!ref.current) return;
      setMap(new window.google.maps.Map(ref.current, {
        center: { lat: 46.6, lng: 2.4 }, zoom: 6, styles: STYLE, clickableIcons: false,
        mapTypeControl: false, streetViewControl: false,
      }));
    }).catch(() => setFailed(true));
  }, []);

  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;

  useEffect(() => {
    if (!map) return;
    markers.current.forEach((m) => m.setMap(null));
    const g = window.google.maps;
    const bounds = new g.LatLngBounds();
    const gold = { path: g.SymbolPath.CIRCLE, scale: 6, fillColor: "#b08d57", fillOpacity: 1, strokeColor: "#2e2a24", strokeWeight: 1 };
    const grey = { ...gold, fillColor: "#8a8278" };
    markers.current = spots.map((s) => {
      const m = new g.Marker({ position: { lat: s.lat, lng: s.lng }, map, title: s.title, icon: s.status === "ferme" ? grey : gold, optimized: true });
      m.addListener("click", () => selectRef.current(s));
      bounds.extend({ lat: s.lat, lng: s.lng });
      return m;
    });
    if (spots.length) map.fitBounds(bounds, 60);
    if (spots.length === 1) map.setZoom(12);
  }, [map, spots]);

  return (
    <>
      <div ref={ref} className="absolute inset-0 bg-muted" />
      {failed && (
        <div className="absolute inset-x-6 top-20 z-10 mx-auto max-w-md border border-border bg-card p-6 text-center">
          <p className="font-serif text-2xl">La carte n'a pas pu se charger</p>
          <p className="mt-2 text-sm text-muted-foreground">Vérifiez votre connexion puis rechargez la page.</p>
          <button onClick={() => window.location.reload()} className="btn-primary mt-4">Recharger</button>
        </div>
      )}
    </>
  );
}
