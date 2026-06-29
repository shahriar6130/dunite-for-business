import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/site/PageShell";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — DUNITE for Business" },
      { name: "description", content: "DUNITE is the official directory and opportunity network for Dhaka University." },
      { property: "og:title", content: "About — DUNITE for Business" },
      { property: "og:description", content: "DUNITE is the official directory and opportunity network for Dhaka University." },
      { property: "og:url", content: "/about" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="About"
        title={<>Built for the <span className="text-gradient-red">Dhaka University</span> network.</>}
        subtitle="DUNITE connects DU's students, alumni, clubs, and the businesses that want to hire from — and partner with — them."
      />
      <section className="container-prose grid gap-16 py-20 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">Our mission</h2>
          <p className="mt-4 text-muted-foreground">
            Dhaka University has produced generations of leaders, engineers, scientists, artists, and entrepreneurs.
            DUNITE turns that legacy into a living, verified network — accessible from a single app, website, and business workspace.
          </p>
        </div>
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">For business</h2>
          <p className="mt-4 text-muted-foreground">
            DUNITE for Business is the front door for companies who want to hire from DU, partner with student clubs, sponsor moments, or simply be part of the conversation. Verified, curated, and distribution-first.
          </p>
        </div>
      </section>
      <section className="container-prose pb-24">
        <div className="rounded-3xl border border-border bg-secondary/40 p-10 md:p-14">
          <h2 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">What you can count on</h2>
          <ul className="mt-6 grid gap-4 text-muted-foreground md:grid-cols-2">
            <li>• Verified companies and verified students on both sides of every interaction.</li>
            <li>• Admin curation on every post, every campaign, every placement.</li>
            <li>• Distribution that reaches DU where it actually is — app, web, and Facebook.</li>
            <li>• A long-term partner for hiring, branding, and community programs.</li>
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
