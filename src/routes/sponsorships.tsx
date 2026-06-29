import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft, Sparkles, Smartphone, Globe, CheckCircle2, Calendar,
  CreditCard, Shield, Image as ImageIcon, Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSponsorship, useCompany } from "@/stores/app-store";
import { sponsorshipSchema } from "@/lib/validation";
import type { SponsorshipPlanId } from "@/lib/types";

export const Route = createFileRoute("/sponsorships")({
  head: () => ({
    meta: [
      { title: "Sponsored branding — DUNITE for Business" },
      { name: "description", content: "Place your brand on the DUNITE app and website loading screens to reach Dhaka University students at scale." },
      { property: "og:title", content: "Sponsored branding — DUNITE for Business" },
      { property: "og:description", content: "Place your logo on the DUNITE app and website loading screen." },
      { property: "og:url", content: "/sponsorships" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/sponsorships" }],
  }),
  component: SponsorshipsPage,
});

const plans = [
  {
    id: "spotlight",
    name: "Spotlight",
    tagline: "App loading screen · 7 days",
    price: "৳25,000",
    impressions: "~140k impressions",
    perks: ["DUNITE app loading screen", "Single brand per session", "Daily analytics report"],
    tone: "from-rose-50 to-amber-50",
  },
  {
    id: "headline",
    name: "Headline",
    tagline: "App + Website · 14 days",
    price: "৳60,000",
    impressions: "~420k impressions",
    popular: true,
    perks: ["App + dunite.com loading screen", "Co-branded weekly campus story", "Priority placement in events feed"],
    tone: "from-rose-100 to-rose-50",
  },
  {
    id: "patron",
    name: "Patron",
    tagline: "Network-wide · 30 days",
    price: "৳150,000",
    impressions: "~1.1M impressions",
    perks: ["All loading screens", "Branded section on alumni directory", "Quarterly partnership review"],
    tone: "from-foreground/5 to-foreground/0",
  },
];

function SponsorshipsPage() {
  const navigate = useNavigate();
  const company = useCompany();
  const [selected, setSelected] = useState<SponsorshipPlanId>("headline");
  const [start, setStart] = useState("");
  const [clickUrl, setClickUrl] = useState("");
  const [logoFileName, setLogoFileName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const plan = plans.find((p) => p.id === selected)!;

  useEffect(() => {
    const t = setTimeout(() => {
      if (!company) {
        toast.error("Onboard your company first");
        navigate({ to: "/onboarding" });
      }
    }, 50);
    return () => clearTimeout(t);
  }, [company, navigate]);

  const submit = () => {
    const parsed = sponsorshipSchema.safeParse({ plan: selected, startDate: start, clickUrl, logoFileName });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please complete the form");
      return;
    }
    setSubmitting(true);
    createSponsorship(parsed.data);
    toast.success("Sponsorship confirmed", { description: `${plan.name} placement is scheduled.` });
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-8">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <div className="mb-10 flex items-start gap-4">
          <span className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-red text-primary-foreground shadow-soft">
            <Sparkles className="size-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">Sponsored branding</h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Place your logo on the DUNITE app and website loading screen. Seen by every student and alumnus, every session.
            </p>
          </div>
        </div>

        {/* Loading screen preview */}
        <section className="mb-10 grid gap-6 lg:grid-cols-2">
          <DevicePreview kind="app" />
          <DevicePreview kind="web" />
        </section>

        {/* Plan picker */}
        <section className="mb-10">
          <h2 className="mb-5 font-display text-lg font-semibold">Choose a placement</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((p) => {
              const on = selected === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelected(p.id as SponsorshipPlanId)}
                  className={`relative overflow-hidden rounded-2xl border bg-card p-6 text-left shadow-soft transition-all ${on ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-foreground/20"}`}
                >
                  <div className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${p.tone} opacity-60`} />
                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-background text-primary shadow-soft"><Sparkles className="size-4" /></span>
                      {p.popular && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-primary-foreground">Popular</span>}
                    </div>
                    <p className="mt-5 font-display text-xl font-semibold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.tagline}</p>
                    <p className="mt-4 font-display text-3xl font-semibold tracking-tight">{p.price}</p>
                    <p className="text-xs text-muted-foreground">{p.impressions}</p>
                    <ul className="mt-5 space-y-2 text-sm">
                      {p.perks.map((perk) => (
                        <li key={perk} className="flex gap-2">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                          <span className="text-foreground/80">{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Confirm */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
            <h3 className="font-display text-lg font-semibold">Sponsorship details</h3>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <Field icon={ImageIcon} label="Brand logo">
                <div className="flex items-center justify-between rounded-lg border border-dashed border-border bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
                  <span className="truncate">{logoFileName || "SVG, PNG · transparent · ≥ 512px"}</span>
                  <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                    <Upload className="size-3.5" /> {logoFileName ? "Replace" : "Upload"}
                  </Button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".svg,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => setLogoFileName(e.target.files?.[0]?.name ?? "")}
                  />
                </div>
              </Field>
              <Field icon={Calendar} label="Start date">
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus:border-ring focus:outline-none"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                />
              </Field>
              <Field icon={Globe} label="Click-through URL">
                <input
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus:border-ring focus:outline-none"
                  placeholder="https://acme.com/careers"
                  value={clickUrl}
                  onChange={(e) => setClickUrl(e.target.value)}
                />
              </Field>
              <Field icon={Shield} label="Brand safety">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700">
                  <CheckCircle2 className="size-3.5" /> {company?.name ?? "Your company"} is a verified DUNITE partner.
                </div>
              </Field>
            </div>
          </div>

          <aside className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h3 className="font-display text-lg font-semibold">Order summary</h3>
            <dl className="mt-5 space-y-3 text-sm">
              <Row k="Plan" v={plan.name} />
              <Row k="Duration" v={plan.tagline.split("·")[1]?.trim() ?? "—"} />
              <Row k="Reach" v={plan.impressions} />
              <Row k="Start" v={start || "Pending"} />
            </dl>
            <div className="mt-5 flex items-baseline justify-between border-t border-border pt-4">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="font-display text-2xl font-semibold">{plan.price}</span>
            </div>
            <Button variant="hero" className="mt-5 w-full" size="lg" onClick={submit} disabled={submitting}>
              <CreditCard className="size-4" /> {submitting ? "Confirming…" : "Confirm sponsorship"}
            </Button>
            <p className="mt-3 text-center text-[11px] text-muted-foreground">UI preview · no payment will be processed.</p>
          </aside>
        </section>
      </main>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-medium text-foreground">{v}</dd>
    </div>
  );
}

function Field({ icon: Icon, label, children }: { icon: React.ComponentType<{ className?: string }>; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </span>
      {children}
    </label>
  );
}

function DevicePreview({ kind }: { kind: "app" | "web" }) {
  if (kind === "app") {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Smartphone className="size-4" /> DUNITE App · loading screen
        </div>
        <div className="mx-auto flex h-80 w-44 flex-col items-center justify-between rounded-[2rem] border-8 border-foreground bg-gradient-red p-6 text-primary-foreground shadow-elegant">
          <span className="text-[10px] uppercase tracking-[0.22em] opacity-80">Sponsored by</span>
          <div className="flex flex-col items-center gap-3">
            <div className="size-16 rounded-2xl bg-primary-foreground/10 backdrop-blur flex items-center justify-center font-display text-2xl font-semibold">A</div>
            <p className="font-display text-sm font-semibold">Your Logo</p>
          </div>
          <p className="font-display text-base font-semibold tracking-tight">DUNITE</p>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Globe className="size-4" /> DUNITE Web · splash
      </div>
      <div className="flex h-80 flex-col rounded-xl border border-foreground/10 bg-background overflow-hidden">
        <div className="flex h-7 items-center gap-1.5 border-b border-border bg-secondary/60 px-3">
          <span className="size-2 rounded-full bg-rose-400" />
          <span className="size-2 rounded-full bg-amber-400" />
          <span className="size-2 rounded-full bg-emerald-400" />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-gradient-red text-primary-foreground">
          <span className="text-[10px] uppercase tracking-[0.22em] opacity-80">Sponsored by</span>
          <div className="size-16 rounded-2xl bg-primary-foreground/10 backdrop-blur flex items-center justify-center font-display text-2xl font-semibold">A</div>
          <p className="font-display text-sm font-semibold">Your Logo</p>
          <p className="mt-4 font-display text-lg font-semibold">DUNITE</p>
        </div>
      </div>
    </div>
  );
}
