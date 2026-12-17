import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/hooks/use-auth";
import { VisitorOfferPopup } from "@/components/VisitorOfferPopup";
import { discountLabel, getStoredCoupon } from "@/lib/coupon";
import { supabase } from "@/integrations/supabase/client";
import { INSTAGRAM_URL } from "@/lib/seo";
import { useQuery } from "@tanstack/react-query";
import { catalogQuery } from "@/lib/catalog";
import { territorySlugs } from "@/lib/territories";

const nav = [
  { to: "/carte", label: "Carte gratuite", free: true },
  { to: "/cartes/$type", params: { type: "region" }, label: "Cartes Région" },
  { to: "/cartes/$type", params: { type: "departement" }, label: "Cartes Département" },
  { to: "/cartes/$type", params: { type: "pays" }, label: "Cartes Pays" },
  { to: "/abonnement", label: "Abonnement local" },
  { to: "/urbex", label: "Lieux abandonnés par région" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const links = nav.map((n) =>
    "free" in n && n.free && !user
      ? { to: "/auth" as const, search: { redirect: "/carte" }, label: n.label }
      : n
  );
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 md:px-6 md:py-4">
        <Link to="/" className="shrink-0 font-serif text-2xl tracking-wide">
          Urbex<span className="italic text-gold">Maps</span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((n) => (
            <Link key={n.label} {...(n as any)} className="text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to={user ? "/compte" : "/auth"} className="btn-primary hidden !min-h-11 sm:inline-flex">
            {user ? "Mon espace" : "Connexion"}
          </Link>
          <button
            className="flex h-12 w-12 flex-col items-center justify-center gap-1.5 lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
          >
            <span className={`h-px w-6 bg-foreground transition ${open ? "translate-y-[3.5px] rotate-45 origin-center" : ""}`} />
            <span className={`h-px w-6 bg-foreground transition ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>
      {open && createPortal(
        <div className="fixed inset-x-0 bottom-0 top-[69px] z-[60] flex flex-col overflow-y-auto bg-background px-6 pb-10 pt-6 lg:hidden">
          <nav className="flex flex-col">
            {links.map((n) => (
              <Link key={n.label} {...(n as any)} onClick={() => setOpen(false)} className="border-b border-border py-5 font-serif text-3xl">
                {n.label}
              </Link>
            ))}
            <Link to="/tarifs" onClick={() => setOpen(false)} className="border-b border-border py-5 font-serif text-3xl">Tous les tarifs</Link>
          </nav>
          <div className="mt-8 flex flex-col gap-3">
            <Link to="/paiement" search={{ produit: "subscription" }} onClick={() => setOpen(false)} className="btn-gold w-full">S'abonner — 5,50 €/mois</Link>
            <Link to={user ? "/compte" : "/auth"} onClick={() => setOpen(false)} className="btn-outline w-full">{user ? "Mon espace" : "Connexion"}</Link>
          </div>
        </div>, document.body
      )}
    </header>
  );
}

export function SiteFooter() {
  const { data: catalog } = useQuery(catalogQuery);
  const items = catalog && !catalog.error ? catalog.items : [];
  const slugs = territorySlugs(items);
  const regions = items.filter(i => i.kind === "region" && Number(i.spot_count) > 0).sort((a, b) => a.name.localeCompare(b.name, "fr"));
  return (
    <footer className="mt-20 border-t border-border md:mt-32">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3 md:py-16">
        <div>
          <p className="font-serif text-2xl">Urbex<span className="italic text-gold">Maps</span></p>
          <p className="mt-3 text-sm text-muted-foreground">L'exploration, avec discrétion.</p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block py-1.5 text-sm text-muted-foreground underline">Instagram @urbex.maps.fr</a>
        </div>
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
          <Link to="/cartes/$type" params={{ type: "region" }} className="py-1.5">Cartes Région</Link>
          <Link to="/cartes/$type" params={{ type: "departement" }} className="py-1.5">Cartes Département</Link>
          <Link to="/cartes/$type" params={{ type: "pays" }} className="py-1.5">Cartes Pays</Link>
          <Link to="/abonnement" className="py-1.5">Abonnement local</Link>
          <Link to="/tarifs" className="py-1.5">Tarifs</Link>
          <Link to="/urbex" className="py-1.5">Lieux abandonnés par région</Link>
          <Link to="/carte-urbex-gratuite" className="py-1.5">Carte urbex gratuite</Link>
          <Link to="/blog" className="py-1.5">Blog</Link>
        </div>
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
          <Link to="/cgv" className="py-1.5">Conditions générales de vente</Link>
          <Link to="/mentions-legales" className="py-1.5">Mentions légales</Link>
          <Link to="/confidentialite" className="py-1.5">Politique de confidentialité</Link>
          <Link to="/disclaimer" className="py-1.5">Disclaimer urbex</Link>
        </div>
      </div>
      {regions.length > 0 && (
        <nav aria-label="Territoires" className="mx-auto max-w-6xl border-t border-border px-6 py-10">
          <p className="eyebrow">Territoires</p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
            {regions.map(r => { const slug = slugs.get(r.id); return slug ? <li key={r.id}><Link to="/urbex/$slug" params={{ slug }} className="inline-block py-1.5 hover:text-gold">Urbex {r.name}</Link></li> : null; })}
          </ul>
        </nav>
      )}
      <p className="pb-28 text-center text-xs tracking-[0.2em] text-muted-foreground md:pb-10">© {new Date().getFullYear()} URBEXMAPS</p>
    </footer>
  );
}

/** Barre d'achat fixe en bas d'écran, uniquement sur mobile. */
export function MobileCta({ label = "S'abonner — 5,50 €/mois", produit = "subscription" as const }: { label?: string; produit?: "subscription" }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <Link to="/paiement" search={{ produit }} className="btn-gold w-full">{label}</Link>
    </div>
  );
}

/** Bandeau discret confirmant qu'un code ambassadeur (lien ?code=) est actif et sera appliqué au paiement. */
export function PromoBanner() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const [deal, setDeal] = useState<{ code: string; label: string } | null>(null);
  useEffect(() => {
    const code = getStoredCoupon();
    if (!code || pathname.startsWith("/paiement")) { setDeal(null); return; }
    let on = true;
    supabase.rpc("promo_lookup", { _code: code }).then(({ data, error }) => {
      const row = !error && Array.isArray(data) ? data[0] : null;
      if (on) setDeal(row ? { code: row.code as string, label: discountLabel(row.discount_type as "percent" | "fixed", Number(row.discount_value)) } : null);
    });
    return () => { on = false; };
  }, [pathname]);
  if (!deal) return null;
  return (
    <div className="border-b border-gold/40 bg-card px-4 py-2 text-center text-xs tracking-wide">
      Code <span className="font-medium text-gold">{deal.code}</span> actif : {deal.label} appliqué automatiquement à votre paiement.
    </div>
  );
}

export function PageShell({ children, mobileCta = false }: { children: ReactNode; mobileCta?: boolean }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <PromoBanner />
      <main>{children}</main>
      <SiteFooter />
      {mobileCta && <MobileCta />}
      <VisitorOfferPopup />
    </div>
  );
}

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <p className="eyebrow">Informations</p>
        <h1 className="mt-4 text-4xl md:text-5xl">{title}</h1>
        <div className="gold-rule mt-8" />
        <div className="prose-legal mt-8">{children}</div>
      </article>
    </PageShell>
  );
}
