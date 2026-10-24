import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_maps";

/** Géocode le code postal du membre et l'enregistre sur son profil. */
export const savePostalCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { postalCode: string; country?: string }) => {
    const pc = String(input.postalCode ?? "").trim();
    if (!/^[A-Za-z0-9 -]{3,10}$/.test(pc)) throw new Error("Code postal invalide");
    return { postalCode: pc, country: (input.country ?? "France").slice(0, 40) };
  })
  .handler(async ({ data, context }) => {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const mapsKey = process.env["GOOGLE_MAPS_API_KEY"];
    if (!lovableKey || !mapsKey) throw new Error("Service de géolocalisation indisponible");
    const q = encodeURIComponent(`${data.postalCode}, ${data.country}`);
    const res = await fetch(`${GATEWAY_URL}/maps/api/geocode/json?address=${q}&language=fr`, {
      headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": mapsKey },
    });
    if (!res.ok) {
      console.error("Geocode failed", res.status, await res.text());
      throw new Error("Géolocalisation impossible");
    }
    const json = (await res.json()) as { results?: { geometry: { location: { lat: number; lng: number } } }[] };
    const loc = json.results?.[0]?.geometry.location;
    if (!loc) throw new Error("Code postal introuvable");
    const { error } = await context.supabase
      .from("profiles")
      .update({ postal_code: data.postalCode, lat: loc.lat, lng: loc.lng })
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    // Réattribue les 3 spots offerts aux plus proches du code postal (sans bloquer en cas d'échec).
    await context.supabase.rpc("grant_free_spots", { _user_id: context.userId }).then(({ error: e }) => {
      if (e) console.error("grant_free_spots failed", e.message);
    });
    return { lat: loc.lat, lng: loc.lng };
  });
