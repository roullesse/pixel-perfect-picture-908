import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";

const nav = [
  { to: "/tarifs", label: "Tarifs" },
  { to: "/abonnement", label: "Abonnement local" },
  { to: "/disclaimer", label: "Charte urbex" },
  { to: "/carte", label: "Ma carte" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  return (
    <header className="border-b border-border bg-background/90 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="font-serif text-2xl tracking-wide">
          Urbex<span className="italic text-gold">Maps</span>
        </Link>
        <nav className="hidden gap-10 md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground" activeProps={{ className: "text-foreground" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        {user ? <Link to="/compte" className="btn-primary hidden md:inline-flex">Mon espace</Link> : <Link to="/auth" className="btn-primary hidden md:inline-flex">Connexion</Link>}
        <button className="md:hidden text-xs uppercase tracking-[0.2em]" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? "Fermer" : "Menu"}
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-5 border-t border-border px-6 py-6 md:hidden">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="text-xs uppercase tracking-[0.2em]">{n.label}</Link>
          ))}
          <Link to={user ? "/compte" : "/auth"} onClick={() => setOpen(false)} className="text-xs uppercase tracking-[0.2em] text-gold">{user ? "Mon espace" : "Connexion"}</Link>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl">Urbex<span className="italic text-gold">Maps</span></p>
          <p className="mt-3 text-sm text-muted-foreground">L'exploration, avec discrétion.</p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <Link to="/tarifs">Tarifs</Link>
          <Link to="/abonnement">Abonnement local</Link>
        </div>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <Link to="/cgv">Conditions générales de vente</Link>
          <Link to="/mentions-legales">Mentions légales</Link>
          <Link to="/confidentialite">Politique de confidentialité</Link>
          <Link to="/disclaimer">Disclaimer urbex</Link>
        </div>
      </div>
      <p className="pb-10 text-center text-xs tracking-[0.2em] text-muted-foreground">© {new Date().getFullYear()} URBEXMAPS</p>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 py-24">
        <p className="eyebrow">Informations</p>
        <h1 className="mt-4 text-5xl">{title}</h1>
        <div className="gold-rule mt-8" />
        <div className="prose-legal mt-8">{children}</div>
      </article>
    </PageShell>
  );
}
