import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Mail, MapPin, MessageCircle } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — DUNITE for Business" },
      { name: "description", content: "Talk to the DUNITE for Business team about hiring, partnerships, and sponsored branding." },
      { property: "og:title", content: "Contact — DUNITE for Business" },
      { property: "og:description", content: "Talk to the DUNITE for Business team about hiring, partnerships, and sponsored branding." },
      { property: "og:url", content: "/contact" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Contact"
        title={<>Let's talk about <span className="text-gradient-red">your campaign.</span></>}
        subtitle="Whether it's a single hire, a multi-year partnership, or a loading-screen sponsorship, we'd love to hear from you."
      />
      <section className="container-prose grid gap-12 py-20 md:grid-cols-[1.1fr_1fr]">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="rounded-2xl border border-border bg-card p-8 shadow-soft"
        >
          <div className="grid gap-5">
            <Field label="Full name" id="name" />
            <Field label="Work email" id="email" type="email" />
            <Field label="Company" id="company" />
            <div>
              <label htmlFor="msg" className="text-sm font-medium">How can we help?</label>
              <textarea id="msg" rows={5} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-ring focus:outline-none" />
            </div>
            <Button variant="hero" size="lg" type="submit">Send message</Button>
          </div>
        </form>
        <div className="space-y-6">
          {[
            { icon: Mail, title: "Email", value: "business@dunite.app" },
            { icon: MessageCircle, title: "Partnerships", value: "partners@dunite.app" },
            { icon: MapPin, title: "Office", value: "Dhaka, Bangladesh" },
          ].map((c) => (
            <div key={c.title} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6">
              <div className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                <c.icon className="size-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{c.title}</p>
                <p className="mt-1 font-medium">{c.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}

function Field({ label, id, type = "text" }: { label: string; id: string; type?: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input id={id} type={type} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-ring focus:outline-none" />
    </div>
  );
}
