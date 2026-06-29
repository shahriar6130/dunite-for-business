import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import {
  Building2, Globe, Upload, Mail, ShieldCheck, FileCheck2, User, ArrowRight,
  ArrowLeft, Check, CircleDot, Sparkles, BadgeCheck, Briefcase, AlertCircle,
} from "lucide-react";
import { saveOnboardingDraft, submitCompany, useOnboardingDraft, useCompany } from "@/stores/app-store";
import { companySchema, emailDomainMatches } from "@/lib/validation";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Onboard your company — DUNITE for Business" },
      { name: "description", content: "Step-by-step onboarding to get your company verified on the DUNITE network." },
      { property: "og:title", content: "Onboard your company — DUNITE for Business" },
      { property: "og:description", content: "Step-by-step onboarding to get your company verified on the DUNITE network." },
      { property: "og:url", content: "/onboarding" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/onboarding" }],
  }),
  component: OnboardingPage,
});

const steps = [
  { id: 1, label: "Company", icon: Building2 },
  { id: 2, label: "Verify", icon: ShieldCheck },
  { id: 3, label: "Contact", icon: User },
  { id: 4, label: "Review", icon: BadgeCheck },
] as const;

type FormState = {
  companyName: string;
  website: string;
  industry: string;
  size: string;
  workEmail: string;
  emailCode: string;
  emailVerified: boolean;
  verifyChoice: "email" | "document" | null;
  verifyMethod: "license" | "registration";
  fileName: string;
  contactName: string;
  contactRole: string;
  contactPhone: string;
};

const initial: FormState = {
  companyName: "",
  website: "",
  industry: "",
  size: "",
  workEmail: "",
  emailCode: "",
  emailVerified: false,
  verifyChoice: null,
  verifyMethod: "license",
  fileName: "",
  contactName: "",
  contactRole: "",
  contactPhone: "",
};

function OnboardingPage() {
  const draft = useOnboardingDraft();
  const company = useCompany();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<FormState>(initial);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from saved draft (or existing company) once on mount.
  useEffect(() => {
    if (hydrated) return;
    setHydrated(true);
    if (company) {
      navigate({ to: "/dashboard" });
      return;
    }
    if (draft) {
      setData((d) => ({
        ...d,
        companyName: draft.name ?? "",
        website: draft.website ?? "",
        industry: draft.industry ?? "",
        size: draft.size ?? "",
        workEmail: draft.workEmail ?? "",
        emailVerified: draft.emailVerified ?? false,
        verifyChoice: draft.businessVerifyMethod ?? null,
        verifyMethod: draft.verifyMethod ?? "license",
        fileName: draft.documentName ?? "",
        contactName: draft.contactName ?? "",
        contactRole: draft.contactRole ?? "",
        contactPhone: draft.contactPhone ?? "",
      }));
      if (draft.step) setStep(Math.min(draft.step, steps.length));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const update = (patch: Partial<FormState>) => {
    setData((d) => ({ ...d, ...patch }));
  };

  // Persist draft as a side-effect, not during render.
  useEffect(() => {
    if (!hydrated) return;
    saveOnboardingDraft({
      name: data.companyName,
      website: data.website,
      industry: data.industry,
      size: data.size,
      workEmail: data.workEmail,
      emailVerified: data.emailVerified,
      businessVerifyMethod: data.verifyChoice,
      verifyMethod: data.verifyMethod,
      documentName: data.fileName,
      contactName: data.contactName,
      contactRole: data.contactRole,
      contactPhone: data.contactPhone,
    });
  }, [hydrated, data]);

  const next = () => {
    const err = validateStep(step, data);
    if (err) {
      setErrors({ [`step${step}`]: err });
      toast.error(err);
      return;
    }
    setErrors({});
    const target = Math.min(step + 1, steps.length);
    setStep(target);
    saveOnboardingDraft({ step: target });
  };
  const back = () => setStep((s) => Math.max(s - 1, 1));

  const submit = () => {
    const parsed = companySchema.safeParse({
      companyName: data.companyName,
      website: data.website,
      industry: data.industry,
      size: data.size,
      workEmail: data.workEmail,
      contactName: data.contactName,
      contactRole: data.contactRole,
      contactPhone: data.contactPhone,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please complete the form");
      return;
    }
    if (data.verifyChoice === "email" && !data.emailVerified) {
      toast.error("Verify your work email before submitting");
      return;
    }
    if (data.verifyChoice === "email" && !emailDomainMatches(data.workEmail, data.website)) {
      toast.error("Email must match the company domain");
      return;
    }
    if (data.verifyChoice === "document" && !data.fileName) {
      toast.error("Upload your trade license or registration before submitting");
      return;
    }
    submitCompany({
      name: parsed.data.companyName,
      website: parsed.data.website,
      industry: parsed.data.industry,
      size: parsed.data.size,
      workEmail: parsed.data.workEmail,
      emailVerified: data.emailVerified,
      businessVerifyMethod: data.verifyChoice,
      verifyMethod: data.verifyMethod,
      documentName: data.fileName,
      contactName: parsed.data.contactName,
      contactRole: parsed.data.contactRole,
      contactPhone: parsed.data.contactPhone,
    });
    toast.success("Submitted for review");
    setDone(true);
  };

  if (done) return <SuccessScreen />;

  return (
    <PageShell>
      <section className="border-b border-border bg-secondary/30">
        <div className="container-prose py-10">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-primary">
            <Sparkles className="size-3" /> Onboarding
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Let's get your company on DUNITE.
          </h1>
        </div>
      </section>

      <section className="container-prose py-12">
        <Stepper current={step} />

        <div className="mt-10 grid gap-10 md:grid-cols-[260px_1fr]">
          <aside className="hidden md:block">
            <StepSidebar current={step} onJump={(s) => s < step && setStep(s)} />
          </aside>

          <div className="rounded-2xl border border-border bg-card p-8 shadow-soft md:p-10">
            {step === 1 && <StepCompany data={data} update={update} />}
            {step === 2 && <StepVerifyCombined data={data} update={update} />}
            {step === 3 && <StepContact data={data} update={update} />}
            {step === 4 && <StepReview data={data} />}

            {errors[`step${step}`] && (
              <div className="mt-6 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {errors[`step${step}`]}
              </div>
            )}

            <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
              <Button variant="ghost" onClick={back} disabled={step === 1}>
                <ArrowLeft className="size-4" /> Back
              </Button>
              {step < steps.length ? (
                <Button variant="hero" size="lg" onClick={next}>
                  Continue <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button variant="hero" size="lg" onClick={submit}>
                  Submit for review <Check className="size-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

function validateStep(step: number, d: FormState): string | null {
  if (step === 1) {
    if (d.companyName.trim().length < 2) return "Company name is required";
    if (!/^([a-z0-9-]+\.)+[a-z]{2,}/i.test(d.website.trim())) return "Enter a valid website (e.g. acme.com)";
    if (!d.industry) return "Pick an industry";
    if (!d.size) return "Pick a company size";
  }
  if (step === 2) {
    if (!d.verifyChoice) return "Choose a verification method";
    if (d.verifyChoice === "email") {
      if (!d.emailVerified) return "Verify your work email to continue";
      if (!emailDomainMatches(d.workEmail, d.website)) return "Email must match the company domain";
    }
    if (d.verifyChoice === "document" && !d.fileName) return "Upload your trade license or registration";
  }
  if (step === 3) {
    if (d.contactName.trim().length < 2) return "Add a contact name";
    if (d.contactRole.trim().length < 2) return "Add a role";
  }
  return null;
}

function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2 md:gap-4">
      {steps.map((s, i) => {
        const state = current === s.id ? "active" : current > s.id ? "done" : "todo";
        const color =
          state === "done" ? "bg-primary text-primary-foreground border-primary"
          : state === "active" ? "bg-gradient-red text-primary-foreground border-transparent shadow-soft"
          : "bg-background text-muted-foreground border-border";
        return (
          <li key={s.id} className="flex flex-1 items-center gap-2">
            <div className={`inline-flex size-9 items-center justify-center rounded-full border ${color}`}>
              {state === "done" ? <Check className="size-4" /> : <s.icon className="size-4" />}
            </div>
            <span className={`hidden text-xs font-medium md:inline ${state === "todo" ? "text-muted-foreground" : "text-foreground"}`}>
              {s.label}
            </span>
            {i < steps.length - 1 && (
              <div className={`h-px flex-1 ${current > s.id ? "bg-primary" : "bg-border"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function StepSidebar({ current, onJump }: { current: number; onJump: (s: number) => void }) {
  return (
    <ul className="space-y-1">
      {steps.map((s) => {
        const isActive = current === s.id;
        const isDone = current > s.id;
        return (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onJump(s.id)}
              disabled={!isDone && !isActive}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                isActive ? "bg-accent text-primary font-medium"
                : isDone ? "text-foreground hover:bg-secondary"
                : "text-muted-foreground"
              }`}
            >
              <span className={`inline-flex size-7 items-center justify-center rounded-md ${isActive ? "bg-gradient-red text-primary-foreground" : isDone ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`}>
                {isDone ? <Check className="size-3.5" /> : <s.icon className="size-3.5" />}
              </span>
              Step 0{s.id} · {s.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Field({
  label, icon: Icon, children,
}: { label: string; icon?: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {Icon && <Icon className="size-3.5 text-primary" />} {label}
      </span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm transition-colors placeholder:text-muted-foreground/60 focus:border-ring focus:outline-none";

function StepHeader({ icon: Icon, title, desc }: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string }) {
  return (
    <div className="mb-8 flex items-start gap-4">
      <div className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-red text-primary-foreground shadow-soft">
        <Icon className="size-5" />
      </div>
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function StepCompany({ data, update }: { data: FormState; update: (p: Partial<FormState>) => void }) {
  return (
    <div>
      <StepHeader icon={Building2} title="Tell us about your company" desc="The basics — we'll show this on your public profile after verification." />
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Company name" icon={Building2}>
          <input className={inputCls} placeholder="Acme Bangladesh Ltd." value={data.companyName} onChange={(e) => update({ companyName: e.target.value })} />
        </Field>
        <Field label="Website" icon={Globe}>
          <input className={inputCls} placeholder="acme.com" value={data.website} onChange={(e) => update({ website: e.target.value })} />
        </Field>
        <Field label="Industry" icon={Briefcase}>
          <select className={inputCls} value={data.industry} onChange={(e) => update({ industry: e.target.value })}>
            <option value="">Select industry</option>
            {["Software & IT", "Finance", "FMCG", "Telecom", "Healthcare", "Education", "Manufacturing", "Other"].map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </Field>
        <Field label="Company size" icon={User}>
          <select className={inputCls} value={data.size} onChange={(e) => update({ size: e.target.value })}>
            <option value="">Select size</option>
            {["1–10", "11–50", "51–200", "201–500", "500+"].map((i) => <option key={i}>{i}</option>)}
          </select>
        </Field>
      </div>
    </div>
  );
}

function StepVerifyCombined({ data, update }: { data: FormState; update: (p: Partial<FormState>) => void }) {
  return (
    <div>
      <StepHeader icon={ShieldCheck} title="Verify your business" desc="Choose how you want to verify your company. You only need one method." />

      <div className="mb-6 grid grid-cols-2 gap-3">
        {([
          { key: "email" as const, label: "Verify via Email", icon: Mail, desc: "Confirm domain ownership" },
          { key: "document" as const, label: "Verify via Document", icon: FileCheck2, desc: "Upload trade license or registration" },
        ]).map((opt) => {
          const active = data.verifyChoice === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => update({ verifyChoice: opt.key, emailVerified: false, fileName: "" })}
              className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors ${active ? "border-primary bg-accent" : "border-border hover:bg-secondary"}`}
            >
              <div className="flex w-full items-center gap-3">
                <span className={`inline-flex size-9 items-center justify-center rounded-lg ${active ? "bg-gradient-red text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                  <opt.icon className="size-4" />
                </span>
                <span className="text-sm font-medium">{opt.label}</span>
                {active && <CircleDot className="ml-auto size-4 text-primary" />}
              </div>
              <p className="text-xs text-muted-foreground">{opt.desc}</p>
            </button>
          );
        })}
      </div>

      {data.verifyChoice === "email" && <EmailForm data={data} update={update} />}
      {data.verifyChoice === "document" && <DocumentForm data={data} update={update} />}
    </div>
  );
}

function EmailForm({ data, update }: { data: FormState; update: (p: Partial<FormState>) => void }) {
  const [sent, setSent] = useState(false);
  return (
    <div className="grid gap-5">
      <Field label="Work email" icon={Mail}>
        <div className="flex gap-2">
          <input className={inputCls} placeholder="you@yourcompany.com" value={data.workEmail} onChange={(e) => { update({ workEmail: e.target.value, emailVerified: false }); setSent(false); }} disabled={data.emailVerified} />
          <Button type="button" variant="outline" onClick={() => setSent(true)} disabled={!data.workEmail.includes("@") || data.emailVerified}>
            {sent ? "Resend" : "Send code"}
          </Button>
        </div>
      </Field>
      {sent && !data.emailVerified && (
        <Field label="6-digit code" icon={ShieldCheck}>
          <div className="flex gap-2">
            <input className={inputCls + " tracking-[0.5em] font-mono"} maxLength={6} placeholder="••••••" value={data.emailCode} onChange={(e) => update({ emailCode: e.target.value.replace(/\D/g, "") })} />
            <Button type="button" variant="hero" onClick={() => update({ emailVerified: data.emailCode.length === 6 })} disabled={data.emailCode.length !== 6}>
              Verify
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Demo mode — enter any 6 digits to continue.</p>
        </Field>
      )}
      {data.emailVerified && (
        <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-accent p-4 text-sm">
          <BadgeCheck className="size-5 text-primary" />
          <span><strong>{data.workEmail}</strong> verified.</span>
        </div>
      )}
    </div>
  );
}

function DocumentForm({ data, update }: { data: FormState; update: (p: Partial<FormState>) => void }) {
  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3">
        {([
          { key: "license" as const, label: "Trade License", icon: FileCheck2 },
          { key: "registration" as const, label: "Company Registration", icon: Building2 },
        ]).map((opt) => {
          const active = data.verifyMethod === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => update({ verifyMethod: opt.key })}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${active ? "border-primary bg-accent" : "border-border hover:bg-secondary"}`}
            >
              <span className={`inline-flex size-9 items-center justify-center rounded-lg ${active ? "bg-gradient-red text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                <opt.icon className="size-4" />
              </span>
              <span className="text-sm font-medium">{opt.label}</span>
              {active && <CircleDot className="ml-auto size-4 text-primary" />}
            </button>
          );
        })}
      </div>

      <label className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-secondary/40 p-10 text-center transition-colors hover:bg-secondary cursor-pointer">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-gradient-red text-primary-foreground shadow-soft">
          <Upload className="size-5" />
        </span>
        {data.fileName ? (
          <>
            <p className="font-medium text-foreground">{data.fileName}</p>
            <p className="text-xs text-muted-foreground">Click to replace</p>
          </>
        ) : (
          <>
            <p className="font-medium">Drop your document here</p>
            <p className="text-xs text-muted-foreground">PDF, JPG, or PNG · max 10 MB</p>
          </>
        )}
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={(e) => update({ fileName: e.target.files?.[0]?.name || "" })}
        />
      </label>
    </div>
  );
}

function StepContact({ data, update }: { data: FormState; update: (p: Partial<FormState>) => void }) {
  return (
    <div>
      <StepHeader icon={User} title="Primary contact" desc="Who should we coordinate with on jobs, partnerships, and approvals?" />
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Full name" icon={User}>
          <input className={inputCls} placeholder="Jane Rahman" value={data.contactName} onChange={(e) => update({ contactName: e.target.value })} />
        </Field>
        <Field label="Role / title" icon={Briefcase}>
          <input className={inputCls} placeholder="Head of Talent" value={data.contactRole} onChange={(e) => update({ contactRole: e.target.value })} />
        </Field>
        <Field label="Phone (optional)" icon={Mail}>
          <input className={inputCls} placeholder="+880 1XXX XXXXXX" value={data.contactPhone} onChange={(e) => update({ contactPhone: e.target.value })} />
        </Field>
      </div>
    </div>
  );
}

function StepReview({ data }: { data: FormState }) {
  const rows: [React.ComponentType<{ className?: string }>, string, string][] = [
    [Building2, "Company", `${data.companyName || "—"} · ${data.industry || "—"} · ${data.size || "—"}`],
    [Globe, "Website", data.website || "—"],
    ...(data.verifyChoice === "email"
      ? ([[Mail, "Verified email", data.workEmail || "—"]] as [React.ComponentType<{ className?: string }>, string, string][])
      : data.verifyChoice === "document"
        ? ([[FileCheck2, "Document", `${data.verifyMethod === "license" ? "Trade License" : "Company Registration"} — ${data.fileName || "—"}`]] as [React.ComponentType<{ className?: string }>, string, string][])
        : []),
    [User, "Contact", `${data.contactName || "—"} · ${data.contactRole || "—"}`],
  ];
  return (
    <div>
      <StepHeader icon={BadgeCheck} title="Review & submit" desc="Our team reviews submissions within 1 business day. You'll get an email when you're approved." />
      <ul className="divide-y divide-border rounded-xl border border-border bg-background">
        {rows.map(([Icon, k, v]) => (
          <li key={k} className="flex items-center gap-4 px-5 py-4">
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
              <Icon className="size-4" />
            </span>
            <div className="flex-1">
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{k}</p>
              <p className="mt-0.5 text-sm font-medium">{v}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SuccessScreen() {
  const navigate = useNavigate();
  return (
    <PageShell>
      <section className="container-prose flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
        <div className="inline-flex size-16 items-center justify-center rounded-full bg-gradient-red text-primary-foreground shadow-elegant">
          <Check className="size-7" />
        </div>
        <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight md:text-5xl">
          You're <span className="text-gradient-red">in review.</span>
        </h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          We'll email you within one business day once your company is verified. Meanwhile, take a look at your dashboard.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="hero" size="lg" onClick={() => navigate({ to: "/dashboard" })}>
            Go to dashboard <ArrowRight className="size-4" />
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link to="/">Back to home</Link>
          </Button>
        </div>
      </section>
    </PageShell>
  );
}
