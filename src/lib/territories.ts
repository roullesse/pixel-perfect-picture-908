/** Données agrégées publiques uniquement (territory_catalog) : jamais de spot, coordonnée ni photo. */
export type CatalogItem = { id: string; kind: string; name: string; code: string | null; country: string; spot_count: number; latest_spot_at: string | null; verified_count?: number; to_check_count?: number; closed_count?: number };
export type TerritoryKind = "region" | "departement" | "pays";

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Slug unique par territoire ; en cas de nom identique, on ajoute le code (ou le type). */
export function territorySlugs(items: CatalogItem[]): Map<string, string> {
  const counts = new Map<string, number>();
  for (const i of items) counts.set(slugify(i.name), (counts.get(slugify(i.name)) ?? 0) + 1);
  const out = new Map<string, string>();
  for (const i of items) {
    const base = slugify(i.name);
    out.set(i.id, (counts.get(base) ?? 0) > 1 ? `${base}-${slugify(i.code ?? i.kind)}` : base);
  }
  return out;
}

export function findBySlug(items: CatalogItem[], slug: string) {
  const slugs = territorySlugs(items);
  return items.find(i => slugs.get(i.id) === slug) ?? null;
}

const REGION_DEPTS: Record<string, string[]> = {
  "Auvergne-Rhône-Alpes": ["01", "03", "07", "15", "26", "38", "42", "43", "63", "69", "73", "74"],
  "Bourgogne-Franche-Comté": ["21", "25", "39", "58", "70", "71", "89", "90"],
  "Bretagne": ["22", "29", "35", "56"],
  "Centre-Val de Loire": ["18", "28", "36", "37", "41", "45"],
  "Corse": ["2A", "2B"],
  "Grand Est": ["08", "10", "51", "52", "54", "55", "57", "67", "68", "88"],
  "Hauts-de-France": ["02", "59", "60", "62", "80"],
  "Île-de-France": ["75", "77", "78", "91", "92", "93", "94", "95"],
  "Normandie": ["14", "27", "50", "61", "76"],
  "Nouvelle-Aquitaine": ["16", "17", "19", "23", "24", "33", "40", "47", "64", "79", "86", "87"],
  "Occitanie": ["09", "11", "12", "30", "31", "32", "34", "46", "48", "65", "66", "81", "82"],
  "Pays de la Loire": ["44", "49", "53", "72", "85"],
  "Provence-Alpes-Côte d'Azur": ["04", "05", "06", "13", "83", "84"],
};

export function regionOfDepartment(code: string | null): string | null {
  if (!code) return null;
  return Object.entries(REGION_DEPTS).find(([, codes]) => codes.includes(code))?.[0] ?? null;
}

export function departmentsOfRegion(region: string): string[] {
  return REGION_DEPTS[region] ?? [];
}

/** Parent public d'un territoire : département → région, région → pays. */
export function parentOf(items: CatalogItem[], t: CatalogItem): CatalogItem | null {
  if (t.kind === "departement") {
    const r = regionOfDepartment(t.code);
    return items.find(i => i.kind === "region" && i.name === r) ?? null;
  }
  if (t.kind === "region") return items.find(i => i.kind === "pays" && i.name === t.country) ?? null;
  return null;
}

export const KIND_LABEL: Record<TerritoryKind, string> = { region: "Région", departement: "Département", pays: "Pays" };

/** Préposition française correcte par territoire (« dans le Rhône », « en Isère », « dans l’Ain »). */
type Prep = "le" | "la" | "l" | "les" | "en" | "a" | "au";
const DEPT_PREP: Record<string, Prep> = {
  "01":"l","02":"l","03":"l","04":"les","05":"les","06":"les","07":"en","08":"les","09":"en","10":"l","11":"l","12":"en","13":"les","14":"le","15":"le","16":"en","17":"en","18":"le","19":"en","2A":"en","2B":"en","21":"en","22":"les","23":"la","24":"en","25":"le","26":"la","27":"l","28":"en","29":"le","30":"le","31":"en","32":"le","33":"en","34":"l","35":"en","36":"l","37":"en","38":"en","39":"le","40":"les","41":"le","42":"la","43":"en","44":"en","45":"le","46":"le","47":"le","48":"en","49":"en","50":"la","51":"la","52":"en","53":"en","54":"en","55":"la","56":"le","57":"en","58":"la","59":"le","60":"l","61":"l","62":"le","63":"le","64":"les","65":"les","66":"les","67":"le","68":"le","69":"le","70":"en","71":"en","72":"la","73":"en","74":"en","75":"a","76":"en","77":"en","78":"les","79":"les","80":"la","81":"le","82":"le","83":"le","84":"le","85":"en","86":"la","87":"en","88":"les","89":"l","90":"le","91":"l","92":"les","93":"en","94":"le","95":"le","971":"en","972":"en","973":"en","974":"a","976":"a",
};
const NAME_PREP: Record<string, Prep> = {
  "Grand Est": "le", "Hauts-de-France": "les", "Pays de la Loire": "les",
  "Québec": "au", "Luxembourg": "au", "Monaco": "a",
};
export function prepositionOf(t: { kind: string; name: string; code?: string | null }): Prep {
  const d = t.kind === "departement" && t.code ? DEPT_PREP[t.code] : undefined;
  if (d) return d;
  return NAME_PREP[t.name] ?? "en";
}
/** « dans le Rhône », « en Isère », « dans l’Ain », « au Québec ». */
export function inTerritory(t: { kind: string; name: string; code?: string | null }) {
  const p = prepositionOf(t);
  return p === "l" ? `dans l’${t.name}` : p === "a" ? `à ${t.name}` : p === "au" ? `au ${t.name}` : p === "en" ? `en ${t.name}` : `dans ${p} ${t.name}`;
}
