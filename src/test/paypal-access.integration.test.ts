import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sessionPath = process.env['PAYPAL_TEST_SESSION_FILE'];
describe.skipIf(!sessionPath)("PayPal declared access (authenticated database integration)", () => {
  it("grants a pending PayPal card once, preserves admin revocation, and leaves SOL pending", async () => {
    if (!sessionPath) throw new Error("Test session required");
    const { session } = JSON.parse(readFileSync(sessionPath, "utf8"));
    const client = createClient(process.env['VITE_SUPABASE_URL'] ?? "", process.env['VITE_SUPABASE_PUBLISHABLE_KEY'] ?? "", {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${session.access_token}` } },
    });
    const { data: territory, error: territoryError } = await client.from("territories").select("id").eq("active", true).eq("kind", "departement").limit(1).single();
    expect(territoryError).toBeNull();
    if (!territory) throw new Error("No territory available");
    const ids: string[] = [];
    try {
      for (const method of ["paypal", "sol"]) {
        const { data: id, error } = await client.rpc("create_order", { _kind: "territory", _territory_id: territory.id, _method: method, _promo: "" });
        expect(error).toBeNull();
        ids.push(id);
        const { data: declared, error: declareError } = await client.from("orders").update({ reference: "TEST-DECLARATION-NO-PAYMENT" }).eq("id", id).select("status,access_granted_at").single();
        expect(declareError).toBeNull();
        expect(declared?.status).toBe("pending");
        const purchases = () => client.from("purchases").select("id").eq("order_id", id);
        expect((await purchases()).data).toHaveLength(method === "paypal" ? 1 : 0);
        if (method === "paypal") {
          expect(declared?.access_granted_at).toBeTruthy();
          await client.from("orders").update({ reference: "TEST-REPEAT" }).eq("id", id);
          expect((await purchases()).data).toHaveLength(1);
          const { error: approvedError } = await client.rpc("approve_order", { _order_id: id });
          expect(approvedError).toBeNull();
          expect((await purchases()).data).toHaveLength(1);
          // Restore pending as admin to test that a subsequent buyer declaration cannot restore revoked access.
          await client.from("orders").update({ status: "pending" }).eq("id", id);
          await client.from("purchases").delete().eq("order_id", id);
          await client.from("orders").update({ reference: "TEST-AFTER-REVOCATION" }).eq("id", id);
          expect((await purchases()).data).toHaveLength(0);
        } else {
          expect(declared?.access_granted_at).toBeNull();
        }
      }
    } finally {
      for (const id of ids) {
        await client.from("purchases").delete().eq("order_id", id);
        await client.from("orders").delete().eq("id", id);
      }
    }
  });
});