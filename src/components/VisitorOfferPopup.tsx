import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const STORAGE_KEY = "urbex_offer_dismissed_at";
const DISMISS_DAYS = 7;
const DELAY_MS = 5_000;

function dismissedRecently(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const at = Number(raw);
    if (!Number.isFinite(at)) return false;
    return Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

/** Popup « 5 spots gratuits » affiché 5 s après l'arrivée, visiteurs non connectés uniquement. */
export function VisitorOfferPopup() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (dismissedRecently()) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    supabase.auth.getUser().then(({ data }) => {
      if (cancelled || data.user) return;
      timer = setTimeout(() => { if (!cancelled) setShow(true); }, DELAY_MS);
    });
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = show ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [show]);

  if (!show) return null;

  const dismiss = () => {
    try { localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch { /* ignore */ }
    setShow(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-background/80 p-5 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="offer-title">
      <div className="w-full max-w-md rounded-[28px] border border-border bg-card max-h-[90dvh] overflow-y-auto p-8 text-center shadow-2xl md:p-10">
        <p className="eyebrow">Offre de bienvenue</p>
        <h2 id="offer-title" className="mt-4 font-serif text-4xl">Vos 5 spots gratuits</h2>
        <div className="gold-rule mx-auto mt-6" />
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          Créez votre compte sans carte bancaire pour découvrir vos premiers spots.
        </p>
        <Link to="/auth" search={{ mode: "signup", redirect: "/carte" }} onClick={dismiss} className="btn-gold mt-8 w-full">Créer mon compte</Link>
        <button onClick={dismiss} className="mt-4 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Non merci
        </button>
      </div>
    </div>,
    document.body
  );
}
