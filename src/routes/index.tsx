import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { HeritageSection } from "@/components/site/HeritageSection";
import {
  ArrowRight, BadgeCheck, Briefcase, Megaphone, Users, Sparkles,
  ShieldCheck, Building2, GraduationCap, Rocket, Eye, Download, UserCheck,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DUNITE for Business — Hire and reach Dhaka University" },
      { name: "description", content: "Post jobs, partner with DU clubs, and reach 100,000+ students and alumni through DUNITE — the official Dhaka University network." },
      { property: "og:title", content: "DUNITE for Business — Hire and reach Dhaka University" },
      { property: "og:description", content: "Post jobs, partner with DU clubs, and reach 100,000+ students and alumni through DUNITE — the official Dhaka University network." },
      { property: "og:url", content: "/" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: HomePage,
});

const jsonLd = JSON.stringify([
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DUNITE for Business",
    description:
      "The official business gateway to Dhaka University — hire students and alumni, partner with clubs, and reach the DU network.",
    areaServed: "Dhaka, Bangladesh",
  },
  { "@context": "https://schema.org", "@type": "WebSite", name: "DUNITE for Business" },
]);

function HomePage() {
  return (
    <PageShell>
      <Hero />
      <LogoStrip />
      <Metrics />
      <ValueProps />
      <Distribution />
      <Onboarding />
      <Adviser />
      <HeritageSection />
      <CTA />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </PageShell>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-lines opacity-50" />
      <div className="absolute -top-32 -right-20 h-[520px] w-[520px] rounded-full bg-gradient-red opacity-25 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 h-[420px] w-[420px] rounded-full bg-primary/10 blur-3xl" />
      <div className="container-prose relative pt-20 pb-28 md:pt-28 md:pb-36">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="size-3" /> Now onboarding founding partners
        </div>
        <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
          Hire from Dhaka University's <span className="text-gradient-red">most trusted</span> network.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
          DUNITE is the official directory and opportunity portal for Dhaka University students and alumni.
          Post jobs, sponsor moments, and partner with DU clubs — all from one verified business workspace.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Button asChild variant="hero" size="xl">
            <Link to="/onboarding">Onboard your company <ArrowRight className="size-4" /></Link>
          </Button>
          <Button asChild variant="outline" size="xl">
            <Link to="/features">See how it works</Link>
          </Button>
        </div>
        <dl className="mt-16 grid grid-cols-2 gap-8 border-t border-border pt-10 md:grid-cols-4">
          {[
            ["100k+", "Students & alumni reach"],
            ["120+", "DU clubs & societies"],
            ["48 hr", "Avg. job approval"],
            ["1 inbox", "Web, app & Facebook"],
          ].map(([k, v]) => (
            <div key={v}>
              <dt className="font-display text-3xl font-semibold text-foreground">{k}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function LogoStrip() {
  return (
    <section className="border-y border-border bg-secondary/40">
      <div className="container-prose py-8">
        <p className="text-center text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
          Trusted by teams hiring from Dhaka University
        </p>
        <div className="mt-6 grid grid-cols-2 items-center gap-8 opacity-70 md:grid-cols-6">
          {["Grameen", "bKash", "Pathao", "Brain Station", "Chaldal", "ShopUp"].map((b) => (
            <div key={b} className="text-center font-display text-lg font-medium text-ink-soft">{b}</div>
          ))}
        </div>
      </div>
    </section>
  );
}

const features = [
  { icon: Briefcase, title: "Post jobs & opportunities", desc: "Reach verified DU students and alumni instantly. Internships, full-time, scholarships, fellowships." },
  { icon: Megaphone, title: "Facebook distribution", desc: "Optionally push every approved post to our official DU Facebook page and partner groups." },
  { icon: Users, title: "Co-host with DU clubs", desc: "Browse and partner with 120+ active university clubs and societies for events and recruiting." },
  { icon: Sparkles, title: "Loading-screen branding", desc: "Sponsored brand placements on the DUNITE app and website loading screen." },
  { icon: ShieldCheck, title: "Verified-only network", desc: "Domain email + trade license verification keeps the network high-trust on both sides." },
  { icon: BadgeCheck, title: "Admin-curated quality", desc: "Every post is reviewed by DUNITE admins before going live across web, app, and socials." },
];

function ValueProps() {
  return (
    <section className="container-prose py-24 md:py-32">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-widest text-primary">Everything you need</span>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
          One workspace. The whole DU network.
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          Built specifically for companies hiring, marketing, and partnering with Dhaka University.
        </p>
      </div>
      <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="group bg-card p-8 transition-colors hover:bg-accent/40">
            <div className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-red text-primary-foreground shadow-soft">
              <f.icon className="size-5" />
            </div>
            <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Distribution() {
  return (
    <section className="bg-gradient-red text-primary-foreground">
      <div className="container-prose grid gap-12 py-24 md:grid-cols-2 md:py-32">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-primary-foreground/70">
            Distribution that compounds
          </span>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
            One post. Five surfaces. Zero busywork.
          </h2>
          <p className="mt-5 max-w-md text-primary-foreground/80">
            Every job, opportunity, or scholarship you publish gets routed to the right audience —
            automatically, with a designed creative when you opt in.
          </p>
          <div className="mt-8">
            <Button asChild variant="outline" size="lg" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10">
              <Link to="/distribution">See distribution channels <ArrowRight className="size-4" /></Link>
            </Button>
          </div>
        </div>
        <ul className="space-y-3">
          {[
            ["DUNITE Website", "Listed in the public opportunity portal."],
            ["DUNITE Mobile App", "Push-notified to relevant student segments."],
            ["Official Facebook Page", "Designed creative posted by our team."],
            ["DU Facebook Groups", "Distributed across the largest DU communities."],
            ["Targeted Alumni Email", "For senior roles and partnerships."],
          ].map(([t, d]) => (
            <li key={t} className="flex items-start gap-4 rounded-xl border border-primary-foreground/15 bg-primary-foreground/5 p-5 backdrop-blur">
              <BadgeCheck className="mt-0.5 size-5 shrink-0" />
              <div>
                <p className="font-medium">{t}</p>
                <p className="text-sm text-primary-foreground/70">{d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Onboarding() {
  const steps = [
    { icon: Building2, title: "Create your company", desc: "Use your work email to begin onboarding in under 3 minutes." },
    { icon: ShieldCheck, title: "Verify ownership", desc: "Confirm via domain email and upload your trade license or company registration." },
    { icon: Rocket, title: "Post & distribute", desc: "Publish jobs, opportunities, club partnerships, and sponsored placements." },
  ];
  return (
    <section className="container-prose py-24 md:py-32">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">Onboarding</span>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">Verified in minutes. Trusted forever.</h2>
        </div>
        <p className="max-w-sm text-muted-foreground">
          Both companies and students are verified — so every interaction on DUNITE happens between real, accountable parties.
        </p>
      </div>
      <ol className="mt-14 grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="relative rounded-2xl border border-border bg-card p-8 shadow-soft">
            <span className="font-display text-sm text-primary">0{i + 1}</span>
            <div className="mt-4 inline-flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
              <s.icon className="size-5" />
            </div>
            <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Adviser() {
  return (
    <section className="container-prose py-24 md:py-32">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <div className="relative">
          <div className="absolute -inset-3 rounded-2xl bg-gradient-red opacity-[0.08] blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <img
              src="https://i.ibb.co.com/nssDNNwb/1631036252470.jpg"
              alt="Md. Rashedur Rahman"
              className="aspect-[4/5] w-full object-cover object-top"
              loading="lazy"
            />
          </div>
        </div>
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">Leadership</span>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
            Guided by academic excellence.
          </h2>
          <div className="mt-8 space-y-6">
            <div>
              <h3 className="text-xl font-semibold">Md. Rashedur Rahman</h3>
              <p className="mt-1 text-sm font-medium text-primary">
                Advisor & Moderator, DUNITE
              </p>
            </div>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <p>Chairman & Associate Professor, Department of Organization Strategy and Leadership, University of Dhaka</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <p>Director of Innovation, Creativity and Entrepreneurship (ICE) Center, University of Dhaka</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Under his guidance, DUNITE bridges the gap between academia and industry — creating a trusted ecosystem where DU talent meets opportunity.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Metrics() {
  const items = [
    { icon: Eye, value: "3M+", label: "Views on Facebook" },
    { icon: UserCheck, value: "100k+", label: "Monthly Web Traffic" },
    { icon: Download, value: "1,400+", label: "App Downloads" },
    { icon: Users, value: "100k+", label: "Members across 5 Facebook Groups" },
  ];
  return (
    <section className="border-y border-border bg-secondary/40">
      <div className="container-prose py-16 md:py-20">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">Reach</span>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
            The numbers behind the network.
          </h2>
        </div>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {items.map((m) => (
            <div key={m.label} className="group flex flex-col items-center bg-card p-8 text-center transition-colors hover:bg-accent/30 md:p-10">
              <div className="inline-flex size-10 items-center justify-center rounded-xl bg-gradient-red text-primary-foreground shadow-soft">
                <m.icon className="size-4" />
              </div>
              <p className="mt-5 font-display text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                {m.value}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{m.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="container-prose pb-24">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-12 md:p-16">
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-gradient-red opacity-25 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-2">
          <div>
            <GraduationCap className="size-8 text-primary" />
            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
              Ready to meet Dhaka University?
            </h2>
            <p className="mt-4 max-w-md text-muted-foreground">
              Join the founding cohort of companies building long-term relationships with DU's brightest.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Button asChild variant="hero" size="xl"><Link to="/onboarding">Start onboarding</Link></Button>
            <Button asChild variant="outline" size="xl"><Link to="/contact">Talk to the team</Link></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
