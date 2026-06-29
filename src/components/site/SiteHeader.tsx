import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Menu, X, LayoutDashboard } from "lucide-react";
import { useCompany } from "@/stores/app-store";

const nav = [
  { to: "/features", label: "Features" },
  { to: "/distribution", label: "Distribution" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const company = useCompany();
  useEffect(() => setHydrated(true), []);
  const signedIn = hydrated && !!company;

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-prose flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="https://i.ibb.co.com/S7rBKFZ9/DUNITE-logo-9.png"
            alt="DUNITE"
            className="h-10 w-auto"
          />
          <span className="font-display text-xl font-semibold tracking-tight">DUNITE</span>
          <span className="text-[10px] uppercase tracking-[0.22em] text-primary">for Business</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm text-ink-soft transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground font-medium" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {signedIn ? (
            <Button asChild variant="hero" size="sm">
              <Link to="/dashboard"><LayoutDashboard className="size-4" /> Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm"><Link to="/onboarding">Sign in</Link></Button>
              <Button asChild variant="hero" size="sm"><Link to="/onboarding">Get started</Link></Button>
            </>
          )}
        </div>
        <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="container-prose flex flex-col gap-4 py-6">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="text-sm text-ink-soft">
                {n.label}
              </Link>
            ))}
            {signedIn ? (
              <Button asChild variant="hero" size="sm"><Link to="/dashboard">Dashboard</Link></Button>
            ) : (
              <Button asChild variant="hero" size="sm"><Link to="/onboarding">Get started</Link></Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
