export type FreeSpot = {
  country: string; region: string; commune: string; dep: string;
  name: string; category: string; source: string; note: string;
};

// Reserve five places even if all the member's existing grants lie in this region.
// Selection precedes all filtering. No cursor, location or user input affects it.
export function selectVisits(rows: readonly FreeSpot[]) {
  const counts = new Map<string, number>();
  const seen = new Set<string>();
  const norm = (v: string) => v.trim().normalize("NFC").toLowerCase();
  return rows.filter(s => {
    const group = [s.country, s.region].map(norm).join("/");
    const key = [group, norm(s.commune), norm(s.name)].join("/");
    const count = counts.get(group) ?? 0;
    if (!norm(s.region) || !s.source.startsWith("https://") || count >= 45 || seen.has(key)) return false;
    seen.add(key);
    counts.set(group, count + 1);
    return true;
  });
}
