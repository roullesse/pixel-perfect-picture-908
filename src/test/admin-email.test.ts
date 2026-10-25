import { describe, expect, it } from "vitest";
import { emailAudience, emailDraftSchema, requireEmailAdmin } from "@/lib/admin-email";

describe("Admin member email rules", () => {
  it("only authorizes administrators", () => {
    expect(() => requireEmailAdmin(false)).toThrow();
    expect(() => requireEmailAdmin(true)).not.toThrow();
  });
  it("requires confirmation of permission to email recipients", () => {
    expect(emailDraftSchema.safeParse({ subject: "Information", message: "Bonjour", consentConfirmed: false }).success).toBe(false);
    expect(emailDraftSchema.safeParse({ subject: "Information", message: "Bonjour", consentConfirmed: true }).success).toBe(true);
  });
  it("counts each valid registered address once", () => {
    expect(emailAudience([{ email: "a@example.com" }, { email: "A@example.com" }, { email: null }, { email: "incorrect" }, { email: "b@example.com" }])).toEqual(["a@example.com", "b@example.com"]);
  });
});