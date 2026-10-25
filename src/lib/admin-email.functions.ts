import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { campaignHtml, emailAudience, emailDraftSchema, requireEmailAdmin } from "./admin-email";
import { z } from "zod";

async function brevo(path: string, method = "GET", body?: unknown) {
  const apiKey = process.env['LOVABLE_API_KEY'];
  const connectionKey = process.env['BREVO_API_KEY'];
  if (!apiKey || !connectionKey) throw new Error("La connexion Brevo est indisponible.");
  const response = await fetch(`https://connector-gateway.lovable.dev/brevo/v3/${path}`, {
    method, headers: { Authorization: `Bearer ${apiKey}`, "X-Connection-Api-Key": connectionKey, "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error(`Brevo [${response.status}]: ${detail}`);
    throw new Error(`Brevo a refusé la demande (${response.status}) : ${detail}`);
  }
  return response.status === 204 ? {} : response.json();
}

export const getEmailAudience = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    requireEmailAdmin(!error && admin === true);
    const rows: { email: string | null }[] = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error: readError } = await context.supabase.from("profiles").select("email").order("id").range(offset, offset + 999);
      if (readError) throw new Error("Impossible de lire les destinataires.");
      rows.push(...(data ?? []));
      if ((data?.length ?? 0) < 1000) break;
    }
    const emails = emailAudience(rows);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(emails.join("\n")));
    const audienceKey = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    return { count: emails.length, audienceKey };
  });

export const prepareAdminEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(input => emailDraftSchema.extend({ audienceKey: z.string(), requestId: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    requireEmailAdmin(!error && admin === true);
    const rows: { email: string | null }[] = [];
    for (let offset = 0; ; offset += 1000) {
      const result = await context.supabase.from("profiles").select("email").order("id").range(offset, offset + 999);
      if (result.error) throw new Error("Impossible de lire les destinataires.");
      rows.push(...(result.data ?? []));
      if ((result.data?.length ?? 0) < 1000) break;
    }
    const emails = emailAudience(rows);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(emails.join("\n")));
    const key = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    if (key !== data.audienceKey) throw new Error("La liste des membres a changé. Vérifiez à nouveau les destinataires.");
    if (!emails.length) throw new Error("Aucun destinataire.");
    const senders = await brevo("senders");
    const sender = senders.senders?.find((s: { id: number; active: boolean }) => s.id === 1 && s.active);
    if (!sender) throw new Error("Validez votre expéditeur dans Brevo.");
    const list = await brevo("contacts/lists", "POST", { name: `UrbexMaps ${data.requestId}`, folderId: 1 });
    // Never update existing contacts: an import must not undo an unsubscribe.
    const imported = await brevo("contacts/import", "POST", {
      listIds: [list.id], jsonBody: emails.map(email => ({ email })), updateExistingContacts: false,
    });
    const campaign = await brevo("emailCampaigns", "POST", {
      name: `UrbexMaps ${context.userId} ${data.requestId}`, sender: { id: sender.id }, subject: data.subject,
      htmlContent: campaignHtml(data.message), recipients: { listIds: [list.id] },
    });
    return { campaignId: campaign.id as number, processId: imported.processId as number, listId: list.id as number, count: emails.length };
  });

export const sendAdminEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(input => z.object({ campaignId: z.number().int().positive(), processId: z.number().int().positive(), listId: z.number().int().positive(), audienceKey: z.string() }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    requireEmailAdmin(!error && admin === true);
    const process = await brevo(`processes/${data.processId}`);
    if (process.status === "queued" || process.status === "processing") return { sent: false, pending: true };
    if (process.status !== "completed") throw new Error("Brevo n’a pas terminé la préparation. Aucun envoi effectué.");
    const campaign = await brevo(`emailCampaigns/${data.campaignId}`);
    if (!campaign.name?.startsWith(`UrbexMaps ${context.userId} `) || !campaign.recipients?.lists?.some((list: { id: number }) => list.id === data.listId)) throw new Error("Campagne non autorisée.");
    if (campaign.status === "sent" || campaign.status === "queued") return { sent: true, pending: false };
    if (campaign.status !== "draft") throw new Error("Cette campagne ne peut pas être envoyée.");
    const rows: { email: string | null }[] = [];
    // Add existing addresses only after the import completes; this does not alter opt-outs.
    for (let offset = 0; ; offset += 150) {
      const result = await context.supabase.from("profiles").select("email").order("id").range(offset, offset + 149);
      if (result.error) throw new Error("Impossible de lire les destinataires. Aucun envoi effectué.");
      rows.push(...(result.data ?? []));
      if ((result.data?.length ?? 0) < 150) break;
    }
    const emails = emailAudience(rows);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(emails.join("\n")));
    const key = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    if (key !== data.audienceKey) throw new Error("La liste des membres a changé. Aucun envoi effectué ; vérifiez la campagne dans Brevo.");
    for (let offset = 0; offset < emails.length; offset += 150) {
      await brevo(`contacts/lists/${data.listId}/contacts/add`, "POST", { emails: emails.slice(offset, offset + 150) });
    }
    await brevo(`emailCampaigns/${data.campaignId}/sendNow`, "POST");
    return { sent: true, pending: false };
  });