import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

/**
 * Formulaire de proposition de spot pour les visiteurs sans compte.
 * Nom + e-mail + description du lieu ; après envoi, propose de créer un compte pour suivre la demande.
 */
export function GuestSpotForm({ onClose }: { onClose?: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: err } = await supabase.from("guest_spot_proposals").insert({
      name: name.trim(),
      email: email.trim(),
      title: title.trim(),
      description: description.trim() || null,
    });
    setBusy(false);
    if (err) { setError("L'envoi a échoué. Réessayez dans un instant."); return; }
    setSent(true);
  };

  if (sent) {
    return (
      <div className="text-center">
        <p className="font-serif text-3xl">Merci !</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Votre proposition a bien été envoyée. Notre équipe l'examinera avant publication.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Créez un compte pour suivre votre demande et recevoir 5 spots gratuits.
        </p>
        <Link to="/auth" className="btn-gold mt-6 w-full">Créer mon compte</Link>
        {onClose && <button onClick={onClose} className="mt-4 text-sm text-muted-foreground underline underline-offset-4">Fermer</button>}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block">
        <span className="eyebrow">Votre nom</span>
        <input required value={name} onChange={(e) => setName(e.target.value)} maxLength={120} className="mt-2 w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold" />
      </label>
      <label className="block">
        <span className="eyebrow">Votre e-mail</span>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} className="mt-2 w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold" />
      </label>
      <label className="block">
        <span className="eyebrow">Nom du lieu</span>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} className="mt-2 w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold" />
      </label>
      <label className="block">
        <span className="eyebrow">Description (ville, accès, état…)</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={2000} className="mt-2 w-full border border-input bg-transparent p-3 text-sm outline-none focus:border-gold" />
      </label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <button disabled={busy} className="btn-primary w-full">{busy ? "Envoi…" : "Envoyer ma proposition"}</button>
      <p className="text-center text-xs text-muted-foreground">Sans création de compte. Votre e-mail sert uniquement à vous recontacter.</p>
    </form>
  );
}
