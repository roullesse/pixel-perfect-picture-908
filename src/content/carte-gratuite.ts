export type FreeSpot = {
  country: string; region: string; commune: string; dep: string;
  name: string; category: string; source: string; note: string;
  /** Approximate town centre only, never a member location. */
  center: [number, number];
};

export const normalizePlace = (v: string) => v.trim().normalize("NFD")
  .replace(/\p{M}/gu, "").toLowerCase().replace(/[-’'\s]+/g, " ");

// Reserve five slots for existing gifts. Every filter uses the same server-selected list.
export function selectVisits(rows: readonly FreeSpot[]): FreeSpot[] {
  const counts = new Map<string, number>();
  const seen = new Set<string>();
  const visits: FreeSpot[] = [];
  for (const {country, region, commune, dep, name, category, source, note, center} of rows) {
    const group = [country, region].map(normalizePlace).join("/");
    const key = [group, normalizePlace(commune), normalizePlace(name)].join("/");
    const count = counts.get(group) ?? 0;
    if (!region.trim() || !country.trim() || !source.startsWith("https://") || count >= 45 || seen.has(key)) continue;
    const [lat, lng] = center;
    if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lng) || Math.abs(lng) > 180) continue;
    seen.add(key);
    counts.set(group, count + 1);
    visits.push({country, region, commune, dep, name, category, source, note,
      center: [Math.round(lat * 100) / 100, Math.round(lng * 100) / 100]});
  }
  return visits;
}
