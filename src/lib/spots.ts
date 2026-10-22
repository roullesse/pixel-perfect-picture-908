export type Spot = {
  id: string;
  title: string;
  description: string | null;
  difficulty: number;
  access_tips: string | null;
  status: "verifie" | "a_verifier" | "ferme";
  lat: number;
  lng: number;
  photos: string[];
  country: string;
  region: string | null;
  departement: string | null;
};

export const STATUS_LABEL: Record<Spot["status"], string> = {
  verifie: "Vérifié",
  a_verifier: "À vérifier",
  ferme: "Fermé",
};

const STATUS_FROM_TEXT: Record<string, Spot["status"]> = {
  verifie: "verifie", "vérifié": "verifie", a_verifier: "a_verifier", "à vérifier": "a_verifier", ferme: "ferme", "fermé": "ferme",
};

/** Parse un CSV (séparateur , ou ;) avec en-têtes :
 * titre,description,difficulte,conseils,statut,lat,lng,photos,pays,region,departement */
export function parseSpotsCsv(text: string) {
  const lines = text.replace(/\r/g, "").split("\n").filter((l) => l.trim());
  if (lines.length < 2) return [];
  const first = lines[0] ?? "";
  const sep = first.includes(";") ? ";" : ",";
  const split = (line: string) => {
    const out: string[] = []; let cur = ""; let q = false;
    for (const ch of line) {
      if (ch === '"') q = !q;
      else if (ch === sep && !q) { out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };
  const head = split(first).map((h) => h.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  const idx = (k: string) => head.indexOf(k);
  return lines.slice(1).map((l) => {
    const c = split(l);
    const g = (k: string) => (idx(k) >= 0 ? c[idx(k)] ?? "" : "");
    return {
      title: g("titre"),
      description: g("description") || null,
      difficulty: Math.min(5, Math.max(1, parseInt(g("difficulte")) || 1)),
      access_tips: g("conseils") || null,
      status: STATUS_FROM_TEXT[g("statut").toLowerCase()] ?? "a_verifier",
      lat: parseFloat(g("lat").replace(",", ".")),
      lng: parseFloat(g("lng").replace(",", ".")),
      photos: g("photos") ? g("photos").split("|").map((s) => s.trim()).filter(Boolean) : [],
      country: g("pays") || "France",
      region: g("region") || null,
      departement: g("departement") || null,
    };
  }).filter((s) => s.title && Number.isFinite(s.lat) && Number.isFinite(s.lng));
}
