import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Globe, Smartphone, Facebook, Users, Mail, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/distribution")({
  head: () => ({
    meta: [
      { title: "Distribution — DUNITE for Business" },
      { name: "description", content: "Reach the entire Dhaka University network across web, app, and Facebook from a single post." },
      { property: "og:title", content: "Distribution — DUNITE for Business" },
      { property: "og:description", content: "Reach the entire Dhaka University network across web, app, and Facebook from a single post." },
      { property: "og:url", content: "/distribution" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/distribution" }],
  }),
  component: DistributionPage,
});

const channels = [
  { icon: Globe, title: "DUNITE Website", desc: "Public listing in the opportunity portal, indexed and shareable." },
  { icon: Smartphone, title: "DUNITE Mobile App", desc: "Push notifications targeted by department, year, and interests." },
  { icon: Facebook, title: "Official Facebook Page", desc: "Our team designs a creative and posts on your behalf — branded as a partner." },
  { icon: Users, title: "DU Facebook Groups", desc: "Distributed into the largest verified Dhaka University communities." },
  { icon: Mail, title: "Targeted Alumni Email", desc: "For senior roles, partnerships, and sponsorship campaigns." },
];

function DistributionPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Distribution"
        title={<>One post. <span className="text-gradient-red">Five surfaces.</span></>}
        subtitle="When you publish an opportunity on DUNITE, it can land everywhere DU students actually spend their time — without you lifting a finger."
      />
      <section className="container-prose py-20">
        <ol className="space-y-4">
          {channels.map((c, i) => (
            <li key={c.title} className="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-colors hover:bg-accent/40 md:flex-row md:items-center md:p-8">
              <span className="font-display text-sm text-primary">0{i + 1}</span>
              <div className="inline-flex size-12 items-center justify-center rounded-xl bg-gradient-red text-primary-foreground shadow-soft">
                <c.icon className="size-5" />
              </div>
              <div className="flex-1">
                <h2 className="font-semibold">{c.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-prose pb-24">
        <div className="rounded-3xl border border-border bg-secondary/40 p-10 text-center md:p-14">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Every post is admin-curated.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            DUNITE admins review and approve content before it ships across channels — so the network stays high-signal for everyone.
          </p>
          <Button asChild variant="hero" size="lg" className="mt-8">
            <Link to="/onboarding">Onboard your company <ArrowRight className="size-4" /></Link>
          </Button>
        </div>
      </section>
    </PageShell>
  );
}
