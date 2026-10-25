import { z } from "zod";

export const emailDraftSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(20000),
  consentConfirmed: z.literal(true),
});

export function requireEmailAdmin(isAdmin: boolean) {
  if (!isAdmin) throw new Error("Accès réservé à l’administration.");
}

export function emailAudience(rows: { email: string | null }[]) {
  return [...new Set(rows.flatMap(({ email }) => {
    const value = email?.trim().toLowerCase();
    return value && z.string().email().safeParse(value).success ? [value] : [];
  }))].sort();
}

export function campaignHtml(message: string) {
  const escaped = message.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
  return `<html lang="fr"><body><h1>UrbexMaps</h1><p>${escaped.replace(/\n/g, "<br />")}</p><hr /><p><a href="{{ unsubscribe }}">Se désinscrire de ces emails</a></p></body></html>`;
}