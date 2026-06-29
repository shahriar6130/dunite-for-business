import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import {
  Briefcase, Megaphone, Users, Sparkles, ShieldCheck, BadgeCheck,
  GraduationCap, Award, CalendarRange, Building2,
} from "lucide-react";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — DUNITE for Business" },
      { name: "description", content: "Jobs, scholarships, club partnerships, sponsored placements, and verified distribution to Dhaka University." },
      { property: "og:title", content: "Features — DUNITE for Business" },
      { property: "og:description", content: "Jobs, scholarships, club partnerships, sponsored placements, and verified distribution to Dhaka University." },
      { property: "og:url", content: "/features" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/features" }],
  }),
  component: FeaturesPage,
});

const groups = [
  {
    title: "Hiring & Opportunities",
    items: [
      { icon: Briefcase, title: "Job & internship posts", desc: "Reach verified DU students and alumni with structured listings." },
      { icon: Award, title: "Scholarships & fellowships", desc: "List funded opportunities targeted by department or year." },
      { icon: GraduationCap, title: "Alumni hiring", desc: "Surface senior roles to a verified DU alumni audience." },
    ],
  },
  {
    title: "Partnerships & Branding",
    items: [
      { icon: Users, title: "Club co-hosting", desc: "Match and partner with 120+ DU clubs to co-host events and campaigns." },
      { icon: CalendarRange, title: "Campus events", desc: "Promote workshops, hackathons, and recruitment drives." },
      { icon: Sparkles, title: "Loading-screen sponsorship", desc: "Premium brand placement on the DUNITE app and website loading screen." },
    ],
  },
  {
    title: "Trust & Distribution",
    items: [
      { icon: ShieldCheck, title: "Domain + license verification", desc: "Verify with company email and trade license / registration." },
      { icon: BadgeCheck, title: "Admin-approved posts", desc: "Every post is reviewed by DUNITE admins before going live." },
      { icon: Megaphone, title: "Facebook distribution", desc: "Optional push to the official DUNITE FB page and DU groups." },
    ],
  },
];

function FeaturesPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Features"
        title={<>Everything to <span className="text-gradient-red">hire, partner, and brand</span> at DU.</>}
        subtitle="A purpose-built workspace for companies engaging with Dhaka University's students, alumni, clubs, and societies."
      />
      <section className="container-prose py-20 space-y-20">
        {groups.map((g) => (
          <div key={g.title}>
            <h2 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">{g.title}</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {g.items.map((i) => (
                <div key={i.title} className="rounded-2xl border border-border bg-card p-7 shadow-soft">
                  <div className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                    <i.icon className="size-5" />
                  </div>
                  <h3 className="mt-5 font-semibold">{i.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{i.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section className="container-prose pb-24">
        <div className="rounded-3xl border border-border bg-gradient-red p-12 text-primary-foreground md:p-16">
          <Building2 className="size-8" />
          <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Ready to build with DU?</h2>
          <p className="mt-3 max-w-xl text-primary-foreground/80">Onboard your company and post your first opportunity today.</p>
          <div className="mt-8">
            <Button asChild variant="outline" size="xl" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10">
              <Link to="/onboarding">Start onboarding</Link>
            </Button>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
