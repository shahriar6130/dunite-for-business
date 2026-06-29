import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageHero({ eyebrow, title, subtitle }: { eyebrow?: string; title: ReactNode; subtitle?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 grid-lines opacity-60" />
      <div className="absolute -top-40 right-0 h-[420px] w-[420px] rounded-full bg-gradient-red opacity-20 blur-3xl" />
      <div className="container-prose relative py-24 md:py-32">
        {eyebrow && (
          <span className="inline-flex items-center rounded-full border border-primary/20 bg-accent px-3 py-1 text-xs font-medium uppercase tracking-widest text-primary">
            {eyebrow}
          </span>
        )}
        <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
          {title}
        </h1>
        {subtitle && <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{subtitle}</p>}
      </div>
    </section>
  );
}
