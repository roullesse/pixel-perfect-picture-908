import { useEffect, useRef, useState } from "react";
import type { Spot } from "@/lib/spots";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

// Leaflet touches `window` at import time, so it is loaded only in the browser.
export function SpotsMap({ spots, onSelect }: { spots: Spot[]; onSelect: (s: Spot) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const layerRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      (window as any).L = L;
      await import("leaflet.markercluster");
      if (cancelled || !ref.current || mapRef.current) return;
      LRef.current = L;
      const map = L.map(ref.current, { zoomControl: true, minZoom: 3, worldCopyJump: true }).setView([46.6, 2.4], 6);
      // OpenStreetMap tiles: free, no key, work on any domain (the previous CARTO tiles started requiring a key).
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19,
      }).addTo(map);
      setTimeout(() => map.invalidateSize(), 300);
      mapRef.current = map;
      setReady(true);
    })();
    return () => { cancelled = true; mapRef.current?.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const L = LRef.current, map = mapRef.current;
    if (!ready || !L || !map) return;
    layerRef.current?.remove();
    const cluster = (L as any).markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 50 });
    const pts: [number, number][] = [];
    for (const s of spots) {
      const m = L.circleMarker([s.lat, s.lng], {
        radius: 8, weight: 1.5, color: "#2e2a24", fillColor: s.status === "ferme" ? "#8a8278" : "#b08d57", fillOpacity: 1,
      });
      m.on("click", () => selectRef.current(s));
      cluster.addLayer(m);
      pts.push([s.lat, s.lng]);
    }
    cluster.addTo(map);
    layerRef.current = cluster;
    if (pts.length === 1) map.setView(pts[0], 12);
    else if (pts.length) map.fitBounds(pts, { padding: [40, 40] });
  }, [ready, spots]);

  return <div ref={ref} className="absolute inset-0 z-0 bg-muted" />;
}
