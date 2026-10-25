import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";
import { getEmailAudience, prepareAdminEmail, sendAdminEmail } from "@/lib/admin-email.functions";

const audienceQuery = { queryKey: ["admin-email-audience"], queryFn: () => getEmailAudience() };
export const Route = createFileRoute("/_authenticated/admin_/emails")({
  staticData: { sitemap: false },
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/compte" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(audienceQuery),
  head: () => pageHead({ path: "/admin/emails", title: "Emails aux membres – Administration UrbexMaps", description: "Rédigez et confirmez les emails adressés aux membres UrbexMaps.", noindex: true }),
  component: AdminEmails,
});

function AdminEmails() {
  const { data: audience, refetch } = useSuspenseQuery(audienceQuery);
  const prepare = useServerFn(prepareAdminEmail);
  const send = useServerFn(sendAdminEmail);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [prepared, setPrepared] = useState<{ campaignId: number; processId: number; listId: number; count: number } | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);
  const submit = async () => {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const id = requestId ?? crypto.randomUUID();
      setRequestId(id);
      const draft = prepared ?? await prepare({ data: { subject, message, consentConfirmed: true, audienceKey: audience.audienceKey, requestId: id } });
      setPrepared(draft);
      const result = await send({ data: { campaignId: draft.campaignId, processId: draft.processId, listId: draft.listId, audienceKey: audience.audienceKey } });
      if (result.pending) { setConfirm(false); return; }
      setSuccess("L’envoi a été accepté par Brevo. Les adresses désinscrites ou bloquées seront exclues ; la livraison reste à suivre dans Brevo.");
      setConfirm(false); setPrepared(null); setSubject(""); setMessage(""); setConsent(false); setRequestId(null);
    } catch (e) { setError(e instanceof Error ? e.message : "L’envoi a échoué."); setConfirm(false); }
    finally { setBusy(false); }
  };
  return <PageShell><section className="mx-auto max-w-3xl px-6 py-24">
    <Link to="/admin" className="text-sm underline">← Administration</Link>
    <p className="eyebrow mt-8">Communication</p>
    <h1 className="mt-4 text-4xl">Envoyer un email à tous</h1>
    <p className="mt-4 text-muted-foreground">{audience.count} adresse(s) de membre · envoi via Brevo</p>
    <div className="gold-rule mt-8" />
    <form className="mt-10 space-y-6" onSubmit={e => { e.preventDefault(); setError(""); setSuccess(""); setConfirm(true); }}>
      <label className="block"><span className="eyebrow">Objet</span><input required maxLength={200} value={subject} disabled={!!prepared || busy} onChange={e => setSubject(e.target.value)} className="mt-2 w-full border-b border-input bg-transparent py-3 outline-none focus:border-gold" /></label>
      <label className="block"><span className="eyebrow">Message</span><textarea required maxLength={20000} rows={10} value={message} disabled={!!prepared || busy} onChange={e => setMessage(e.target.value)} className="mt-2 w-full resize-y border border-input bg-card p-4 outline-none focus:border-gold" /></label>
      <label className="flex items-start gap-3 text-sm text-muted-foreground"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} disabled={!!prepared || busy} className="mt-1" /><span>Je confirme que les destinataires ont accepté de recevoir ce type de message. Les désinscriptions Brevo seront respectées.</span></label>
      <Button type="submit" disabled={!consent || !subject.trim() || !message.trim() || !audience.count || busy || !!prepared} className="h-auto min-h-12 whitespace-normal"><Mail />Vérifier avant l’envoi</Button>
    </form>
    {prepared && !success && <div className="mt-6 border-t border-border pt-6"><p className="text-sm text-muted-foreground">Email préparé. Brevo importe les destinataires.</p><Button onClick={submit} disabled={busy} className="mt-4"><Send />{busy ? "Vérification…" : "Vérifier et terminer l’envoi"}</Button></div>}
    {error && <p role="alert" className="mt-6 break-words text-sm text-destructive">{error}</p>}
    {success && <p role="status" className="mt-6 text-sm">{success}</p>}
    <Button variant="link" onClick={() => refetch()} disabled={busy || !!prepared} className="mt-6">Actualiser les destinataires</Button>
    {confirm && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/60 p-5" role="dialog" aria-modal="true" aria-labelledby="send-title"><div className="w-full max-w-md border border-border bg-background p-8">
      <h2 id="send-title" className="text-3xl">Confirmer l’envoi</h2><p className="mt-4">Tu es sûr de vouloir envoyer cet email à {audience.count} utilisateurs ?</p><p className="mt-3 break-words text-sm text-muted-foreground">{subject}</p>
      <div className="mt-6 flex flex-wrap gap-3"><Button onClick={submit} disabled={busy}><Send />{busy ? "Préparation…" : "Confirmer l’envoi"}</Button><Button variant="outline" onClick={() => setConfirm(false)} disabled={busy}>Annuler</Button></div>
    </div></div>}
  </section></PageShell>;
}