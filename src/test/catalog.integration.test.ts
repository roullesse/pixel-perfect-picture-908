import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

const url = process.env['VITE_SUPABASE_URL'];
const key = process.env['VITE_SUPABASE_PUBLISHABLE_KEY'];

describe.skipIf(!url || !key)("Public catalogue privacy and purchasable territories", () => {
  it("lists all 13 regions, 101 departments and 6 countries anonymously", async () => {
    if (!url || !key) throw new Error("Public connection required");
    const client = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await client.rpc("territory_catalog");
    expect(error).toBeNull();
    expect(data.filter((t: { kind: string }) => t.kind === "region")).toHaveLength(13);
    expect(data.filter((t: { kind: string }) => t.kind === "departement")).toHaveLength(101);
    expect(data.filter((t: { kind: string }) => t.kind === "pays")).toHaveLength(6);
  });

  it("returns only aggregate fields, not paid locations", async () => {
    if (!url || !key) throw new Error("Public connection required");
    const client = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await client.rpc("territory_catalog");
    expect(error).toBeNull();
    expect(data.length).toBeGreaterThan(0);
    for (const row of data) {
      expect(Object.keys(row).sort()).toEqual(["id", "kind", "name", "code", "country", "spot_count", "latest_spot_at", "verified_count", "to_check_count", "closed_count"].sort());
      expect(Number(row.spot_count)).toBeGreaterThanOrEqual(0);
    }
    const result = await client.from("spots").select("id,lat,lng").limit(1);
    expect(result.data ?? []).toEqual([]);
  });
});