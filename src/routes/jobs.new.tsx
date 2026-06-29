import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft, Briefcase, MapPin, Clock, DollarSign, Building2, FileText,
  Globe, Smartphone, Users, Megaphone, CheckCircle2, Eye, Send, Sparkles,
  ChevronRight, ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createJob, useCompany } from "@/stores/app-store";
import { jobSchema } from "@/lib/validation";
import type { Channel } from "@/lib/types";

export const Route = createFileRoute("/jobs/new")({
  head: () => ({
    meta: [
      { title: "Create a job post — DUNITE for Business" },
      { name: "description", content: "Post a job, internship, fellowship, or scholarship to the Dhaka University network via DUNITE in minutes." },
      { property: "og:title", content: "Create a job post — DUNITE for Business" },
      { property: "og:description", content: "Post a job, internship, fellowship, or scholarship to the DUNITE network." },
      { property: "og:url", content: "/jobs/new" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/jobs/new" }],
  }),
  component: NewJobPage,
});

// Channel type imported from shared types

const channels: { id: Channel; icon: React.ComponentType<{ className?: string }>; title: string; desc: string; reach: string; tone: string }[] = [
  { id: "web", icon: Globe, title: "DUNITE Website", desc: "Listed on dunite.com job board.", reach: "~6k weekly", tone: "bg-amber-50 text-amber-600" },
  { id: "app", icon: Smartphone, title: "DUNITE App", desc: "Push-notified to relevant student segments.", reach: "~22k students", tone: "bg-rose-50 text-rose-600" },
  { id: "fb_page", icon: Megaphone, title: "Official Facebook page", desc: "Designed creative posted by our team.", reach: "~80k followers", tone: "bg-violet-50 text-violet-600" },
  { id: "fb_groups", icon: Users, title: "DU Facebook groups", desc: "Distributed across 25+ verified groups.", reach: "~150k combined", tone: "bg-emerald-50 text-emerald-600" },
];

const types = ["Full-time", "Part-time", "Internship", "Fellowship", "Scholarship", "Campaign"];

type Step = 1 | 2 | 3;

function NewJobPage() {
  const navigate = useNavigate();
  const company = useCompany();
  const [step, setStep] = useState<Step>(1);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    type: "Internship",
    location: "Dhaka, Bangladesh",
    workMode: "On-site",
    salary: "",
    deadline: "",
    description: "",
    selected: { web: true, app: true, fb_page: false, fb_groups: false } as Record<Channel, boolean>,
  });

  // Gate: must be onboarded.
  useEffect(() => {
    if (company === null && typeof window !== "undefined") {
      // Defer to next frame to avoid hydration race.
      const t = setTimeout(() => {
        if (!company) {
          toast.error("Onboard your company first");
          navigate({ to: "/onboarding" });
        }
      }, 50);
      return () => clearTimeout(t);
    }
  }, [company, navigate]);

  const toggle = (id: Channel) => setForm((f) => ({ ...f, selected: { ...f.selected, [id]: !f.selected[id] } }));
  const update = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const goNext = () => {
    if (step === 1) {
      if (form.title.trim().length < 3) return toast.error("Title must be at least 3 characters");
      if (form.description.trim().length < 20) return toast.error("Description must be at least 20 characters");
    }
    if (step === 2) {
      if (Object.values(form.selected).filter(Boolean).length === 0)
        return toast.error("Pick at least one distribution channel");
    }
    setStep((s) => ((s + 1) as Step));
  };

  const submit = () => {
    const channels = (Object.keys(form.selected) as Channel[]).filter((k) => form.selected[k]);
    const parsed = jobSchema.safeParse({ ...form, channels });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please complete the form");
      return;
    }
    setSubmitting(true);
    const job = createJob({
      title: parsed.data.title,
      type: parsed.data.type,
      workMode: parsed.data.workMode,
      location: parsed.data.location,
      salary: parsed.data.salary ?? "",
      deadline: parsed.data.deadline ?? "",
      description: parsed.data.description,
      channels: parsed.data.channels,
    });
    toast.success("Submitted for review", { description: `"${job.title}" is in the queue.` });
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-8">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Dashboard
          </Link>
          <div className="ml-auto hidden items-center gap-2 md:flex">
            <StepDot active={step >= 1} label="Details" n={1} />
            <span className="h-px w-8 bg-border" />
            <StepDot active={step >= 2} label="Distribution" n={2} />
            <span className="h-px w-8 bg-border" />
            <StepDot active={step >= 3} label="Preview & submit" n={3} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <div className="mb-8 flex items-start gap-4">
          <span className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-red text-primary-foreground shadow-soft">
            <Briefcase className="size-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">Create a new post</h1>
            <p className="mt-1 text-sm text-muted-foreground">Job, internship, fellowship, scholarship, or campus campaign.</p>
          </div>
        </div>

        {step === 1 && <DetailsStep form={form} update={update} />}
        {step === 2 && <DistributionStep selected={form.selected} toggle={toggle} />}
        {step === 3 && <PreviewStep form={form} company={company} />}

        <div className="mt-10 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as Step) : s))}
            disabled={step === 1}
          >
            <ChevronLeft className="size-4" /> Back
          </Button>
          {step < 3 ? (
            <Button variant="hero" onClick={goNext}>
              Continue <ChevronRight className="size-4" />
            </Button>
          ) : (
            <Button variant="hero" size="lg" onClick={submit} disabled={submitting}>
              <Send className="size-4" /> {submitting ? "Submitting…" : "Submit for approval"}
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}

function StepDot({ active, n, label }: { active: boolean; n: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs">
      <span className={`inline-flex size-6 items-center justify-center rounded-full text-[11px] font-semibold ${active ? "bg-gradient-red text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{n}</span>
      <span className={active ? "font-medium text-foreground" : "text-muted-foreground"}>{label}</span>
    </span>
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

const inputCls = "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus:border-ring focus:outline-none";

function DetailsStep({ form, update }: { form: any; update: any }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field icon={Briefcase} label="Post title">
              <input className={inputCls} placeholder="e.g. Software Engineer Intern" value={form.title} onChange={(e) => update("title", e.target.value)} />
            </Field>
          </div>
          <Field icon={FileText} label="Type">
            <select className={inputCls} value={form.type} onChange={(e) => update("type", e.target.value)}>
              {types.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field icon={Building2} label="Work mode">
            <select className={inputCls} value={form.workMode} onChange={(e) => update("workMode", e.target.value)}>
              {["On-site", "Hybrid", "Remote"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field icon={MapPin} label="Location">
            <input className={inputCls} value={form.location} onChange={(e) => update("location", e.target.value)} />
          </Field>
          <Field icon={DollarSign} label="Compensation">
            <input className={inputCls} placeholder="e.g. ৳25,000 / month" value={form.salary} onChange={(e) => update("salary", e.target.value)} />
          </Field>
          <Field icon={Clock} label="Application deadline">
            <input type="date" className={inputCls} value={form.deadline} onChange={(e) => update("deadline", e.target.value)} />
          </Field>
          <div className="md:col-span-2">
            <Field icon={FileText} label="Description">
              <textarea
                className="min-h-32 w-full rounded-lg border border-input bg-background p-3 text-sm focus:border-ring focus:outline-none"
                placeholder="Role overview, responsibilities, requirements…"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </Field>
          </div>
        </div>
      </div>
      <aside className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-primary"><Sparkles className="size-4" /></span>
        <h2 className="mt-4 font-display text-lg font-semibold">Tips for higher reach</h2>
        <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
          <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Use a clear, role-specific title.</li>
          <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Add concrete responsibilities — not buzzwords.</li>
          <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Mention compensation; posts with pay get 3× more applicants.</li>
        </ul>
      </aside>
    </div>
  );
}

function DistributionStep({ selected, toggle }: { selected: Record<Channel, boolean>; toggle: (c: Channel) => void }) {
  const count = Object.values(selected).filter(Boolean).length;
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Choose where DUNITE should publish this post once approved.</p>
        <span className="text-xs font-medium text-foreground">{count} channel{count === 1 ? "" : "s"} selected</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {channels.map((c) => {
          const on = selected[c.id];
          return (
            <button
              key={c.id}
              onClick={() => toggle(c.id)}
              className={`relative rounded-2xl border bg-card p-5 text-left shadow-soft transition-all ${on ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-foreground/20"}`}
            >
              <div className="flex items-start justify-between">
                <span className={`inline-flex size-10 items-center justify-center rounded-lg ${c.tone}`}><c.icon className="size-5" /></span>
                <span className={`inline-flex size-5 items-center justify-center rounded-full border ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}>
                  {on && <CheckCircle2 className="size-3" />}
                </span>
              </div>
              <p className="mt-4 font-medium">{c.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
              <p className="mt-3 text-xs font-medium text-foreground/70">Estimated reach · {c.reach}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-dashed border-border bg-secondary/40 p-5">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-primary"><Eye className="size-4" /></span>
          <div className="text-sm">
            <p className="font-medium">Approval flow</p>
            <p className="mt-1 text-muted-foreground">Every post is reviewed by the DUNITE team within 24 hours before going live on the selected channels. You'll be notified once it's approved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewStep({ form, company }: { form: any; company: ReturnType<typeof useCompany> }) {
  const selected = channels.filter((c) => form.selected[c.id]);
  const brandLetter = (company?.name?.[0] ?? "A").toUpperCase();
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-border bg-card shadow-soft lg:col-span-2">
        <div className="border-b border-border px-6 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Preview · how students will see it</p>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-xl bg-gradient-red text-primary-foreground font-display text-lg font-semibold flex items-center justify-center">{brandLetter}</div>
            <div className="text-sm">
              <p className="font-medium">{company?.name ?? "Your company"}</p>
              <p className="text-xs text-muted-foreground">{company?.industry ?? "—"} · Verified</p>
            </div>
          </div>
          <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight">{form.title || "Untitled post"}</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <Pill icon={Briefcase}>{form.type}</Pill>
            <Pill icon={Building2}>{form.workMode}</Pill>
            <Pill icon={MapPin}>{form.location || "—"}</Pill>
            {form.salary && <Pill icon={DollarSign}>{form.salary}</Pill>}
            {form.deadline && <Pill icon={Clock}>Apply by {form.deadline}</Pill>}
          </div>
          <p className="mt-6 whitespace-pre-line text-sm text-foreground/80">
            {form.description || "Add a description in the previous step to see it here."}
          </p>
          <Button variant="hero" className="mt-6">Apply now</Button>
        </div>
      </div>

      <aside className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-primary"><Megaphone className="size-4" /></span>
        <h2 className="mt-4 font-display text-lg font-semibold">Will publish to</h2>
        <ul className="mt-4 space-y-3">
          {selected.length === 0 && <li className="text-sm text-muted-foreground">No channels selected.</li>}
          {selected.map((c) => (
            <li key={c.id} className="flex items-center gap-3 text-sm">
              <span className={`inline-flex size-8 items-center justify-center rounded-lg ${c.tone}`}><c.icon className="size-4" /></span>
              <div className="flex-1">
                <p className="font-medium">{c.title}</p>
                <p className="text-xs text-muted-foreground">{c.reach}</p>
              </div>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </li>
          ))}
        </ul>
        <div className="mt-6 rounded-lg border border-border bg-secondary/40 p-3 text-xs text-muted-foreground">
          Goes to DUNITE review queue. Typical approval: under 24h.
        </div>
      </aside>
    </div>
  );
}

function Pill({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-foreground/80">
      <Icon className="size-3" /> {children}
    </span>
  );
}
