import { createServerFn } from "@tanstack/react-start";
import { fetchTerritoryCatalog } from "@/lib/catalog.server";

export const getTerritoryCatalog = createServerFn({ method: "GET" }).handler(() => fetchTerritoryCatalog());
