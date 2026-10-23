import { queryOptions } from "@tanstack/react-query";
import { getTerritoryCatalog } from "@/lib/catalog.functions";

export const catalogQuery = queryOptions({
  queryKey: ["public-territory-catalog"],
  queryFn: () => getTerritoryCatalog(),
  staleTime: 60_000,
});

export function additionDate(value: string | null | undefined) {
  return value ? new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }) : null;
}