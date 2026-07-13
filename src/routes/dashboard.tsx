import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  LayoutDashboard, Briefcase, Megaphone, Users, Sparkles, Building2,
  Settings, Bell, Search, Plus, ArrowUpRight, TrendingUp, Eye, MousePointerClick,
  CheckCircle2, Clock, XCircle, Menu, X, LogOut, Trash2, Send,
  Linkedin, GraduationCap, MapPin, RefreshCw, ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useCompany, useJobs, useSponsorships, useNotifications,
  signOut, deleteJob, updateJobStatus,
} from "@/stores/app-store";
import type { Job } from "@/lib/types";
import { getScrapedProfiles, type ScrapedProfile } from "@/lib/scraped-profiles";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — DUNITE for Business" },
      { name: "description", content: "Manage your company's jobs, partnerships, and sponsored placements on the DUNITE network from one workspace." },
      { property: "og:title", content: "Dashboard — DUNITE for Business" },
      { property: "og:description", content: "Manage your company's jobs, partnerships, and sponsored placements on DUNITE." },
      { property: "og:url", content: "/dashboard" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/dashboard" }],
  }),
  component: DashboardPage,
});

const navSections = [
  {
    label: "Workspace",
    items: [
      { to: "#overview", label: "Overview", icon: LayoutDashboard, tone: "primary" as const },
    ],
  },
  {
    label: "Engage",
    items: [
      { to: "#jobs", label: "Jobs & Opportunities", icon: Briefcase, tone: "rose" as const },
      { to: "#distribution", label: "Distribution", icon: Megaphone, tone: "amber" as const },
      { to: "#clubs", label: "Club Partnerships", icon: Users, tone: "violet" as const },
      { to: "#sponsor", label: "Sponsorships", icon: Sparkles, tone: "emerald" as const },
    ],
  },
  {
    label: "Talent",
    items: [
      { to: "#alumni", label: "LinkedIn Alumni", icon: Linkedin, tone: "sky" as const },
    ],
  },
  {
    label: "Account",
    items: [
      { to: "#company", label: "Company Profile", icon: Building2, tone: "slate" as const },
      { to: "#settings", label: "Settings", icon: Settings, tone: "slate" as const },
    ],
  },
];

const toneClasses: Record<string, string> = {
  primary: "bg-accent text-primary",
  rose: "bg-rose-50 text-rose-600",
  amber: "bg-amber-50 text-amber-600",
  violet: "bg-violet-50 text-violet-600",
  emerald: "bg-emerald-50 text-emerald-600",
  sky: "bg-sky-50 text-sky-600",
  slate: "bg-secondary text-foreground",
};

function DashboardPage() {
  const navigate = useNavigate();
  const company = useCompany();
  const jobs = useJobs();
  const sponsorships = useSponsorships();
  const { items: notifs, unread, markAllRead } = useNotifications();
  const [hydrated, setHydrated] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [active, setActive] = useState("#overview");
  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    if (hydrated && !company) {
      toast.error("Onboard your company first");
      navigate({ to: "/onboarding" });
    }
  }, [hydrated, company, navigate]);

  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  };

  const initial = (company?.name?.[0] ?? "·").toUpperCase();
  const filteredJobs = useMemo(() => {
    if (!query.trim()) return jobs;
    const q = query.toLowerCase();
    return jobs.filter(
      (j) => j.title.toLowerCase().includes(q) || j.type.toLowerCase().includes(q) || j.location.toLowerCase().includes(q),
    );
  }, [jobs, query]);

  const activeSponsorship = sponsorships[0];

  return (
    <div className="flex min-h-screen bg-secondary/30">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 transform border-r border-border bg-background transition-transform md:relative md:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-16 items-center justify-between border-b border-border px-6">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="font-display text-lg font-semibold tracking-tight">DUNITE</span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-primary">Business</span>
          </Link>
          <button className="md:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex flex-col gap-6 p-5">
          {navSections.map((sec) => (
            <div key={sec.label}>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{sec.label}</p>
              <ul className="mt-2 space-y-0.5">
                {sec.items.map((item) => {
                  const isActive = active === item.to;
                  return (
                    <li key={item.to}>
                      <button
                        onClick={() => { setActive(item.to); setSidebarOpen(false); }}
                        className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${isActive ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
                      >
                        <span className={`inline-flex size-7 items-center justify-center rounded-md ${toneClasses[item.tone]} ${isActive ? "ring-2 ring-primary/20" : ""}`}>
                          <item.icon className="size-3.5" />
                        </span>
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <div className="mt-auto border-t border-border pt-4">
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <span className="inline-flex size-7 items-center justify-center rounded-md bg-secondary"><LogOut className="size-3.5" /></span>
              Sign out
            </button>
          </div>
        </nav>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-foreground/20 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-border bg-background/80 px-4 backdrop-blur-xl md:px-8">
          <button className="md:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <div className="relative hidden flex-1 max-w-md md:block">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); if (e.target.value && active !== "#jobs") setActive("#jobs"); }}
              className="h-10 w-full rounded-lg border border-input bg-secondary/40 pl-10 pr-3 text-sm focus:border-ring focus:outline-none"
              placeholder="Search posts by title, type, location…"
              aria-label="Search"
            />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => { setNotifOpen((o) => !o); if (!notifOpen) markAllRead(); }}>
                <Bell className="size-4" />
                {hydrated && unread > 0 && (
                  <span className="absolute right-1.5 top-1.5 inline-flex size-2 rounded-full bg-primary" />
                )}
              </Button>
              {notifOpen && (
                <div className="absolute right-0 top-12 z-30 w-80 rounded-xl border border-border bg-card shadow-elegant">
                  <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <p className="text-sm font-medium">Notifications</p>
                    <button onClick={() => setNotifOpen(false)} className="text-xs text-muted-foreground hover:text-foreground">Close</button>
                  </div>
                  <ul className="max-h-80 divide-y divide-border overflow-auto">
                    {notifs.length === 0 && <li className="px-4 py-6 text-center text-xs text-muted-foreground">You're all caught up.</li>}
                    {notifs.map((n) => (
                      <li key={n.id} className="px-4 py-3 text-sm">
                        <p className="font-medium">{n.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{n.body}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <Button variant="hero" size="sm" asChild>
              <Link to="/jobs/new"><Plus className="size-4" /> New post</Link>
            </Button>
            <div className="hidden items-center gap-3 border-l border-border pl-4 md:flex">
              <div className="size-9 rounded-full bg-gradient-red text-primary-foreground font-display text-sm font-semibold flex items-center justify-center">{initial}</div>
              <div className="text-xs">
                <p className="font-medium">{hydrated ? company?.name ?? "—" : "—"}</p>
                <p className="text-muted-foreground">In review</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-8 md:px-8">
          {active === "#overview" && <OverviewSection jobs={jobs} sponsorship={activeSponsorship} company={company} hydrated={hydrated} onJump={setActive} />}
          {active === "#jobs" && <JobsSection jobs={filteredJobs} query={query} />}
          {active === "#distribution" && <DistributionSection />}
          {active === "#clubs" && <ClubsSection />}
          {active === "#alumni" && <AlumniSection />}
          {active === "#sponsor" && <SponsorSection sponsorship={activeSponsorship} />}
          {active === "#company" && <CompanySection company={company} />}
          {active === "#settings" && <SettingsSection onSignOut={handleSignOut} />}
        </main>
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, desc, action }: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex items-start gap-4">
        <span className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-red text-primary-foreground shadow-soft">
          <Icon className="size-5" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, delta, tone }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; delta?: string; tone: keyof typeof toneClasses }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className={`inline-flex size-9 items-center justify-center rounded-lg ${toneClasses[tone]}`}>
          <Icon className="size-4" />
        </span>
        {delta && <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600"><TrendingUp className="size-3" /> {delta}</span>}
      </div>
      <p className="mt-4 font-display text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function fmtNum(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}

import type { Sponsorship, Company } from "@/lib/types";

function OverviewSection({
  jobs, sponsorship, company, hydrated, onJump,
}: { jobs: Job[]; sponsorship: Sponsorship | undefined; company: Company | null; hydrated: boolean; onJump: (s: string) => void }) {
  const live = jobs.filter((j) => j.status === "live").length;
  const review = jobs.filter((j) => j.status === "review").length;
  const totalReach = jobs.reduce((acc, j) => acc + j.views, 0);
  const totalApps = jobs.reduce((acc, j) => acc + j.applications, 0);
  const greeting = hydrated ? `Welcome back, ${company?.name?.split(" ")[0] ?? "team"}.` : "Welcome back.";

  return (
    <div>
      <SectionHeader
        icon={LayoutDashboard}
        title={greeting}
        desc="Here's what's happening across your DUNITE workspace."
        action={<Button variant="hero" size="lg" asChild><Link to="/jobs/new"><Plus className="size-4" /> New job post</Link></Button>}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard icon={Briefcase} label="Active posts" value={String(live + review)} delta={review ? `${review} in review` : undefined} tone="rose" />
        <StatCard icon={Eye} label="Total reach" value={fmtNum(totalReach)} tone="amber" />
        <StatCard icon={MousePointerClick} label="Applications" value={fmtNum(totalApps)} tone="violet" />
        <StatCard icon={Sparkles} label="Sponsorship" value={sponsorship ? "1 active" : "0"} tone="emerald" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Posts table */}
        <div className="rounded-2xl border border-border bg-card shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 className="font-display text-lg font-semibold">Recent posts</h2>
            <button onClick={() => onJump("#jobs")} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View all <ArrowUpRight className="size-3" />
            </button>
          </div>
          <ul className="divide-y divide-border">
            {jobs.length === 0 && (
              <li className="px-6 py-12 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-accent text-primary"><Briefcase className="size-5" /></span>
                <p className="mt-4 text-sm font-medium">No posts yet</p>
                <p className="mt-1 text-xs text-muted-foreground">Create your first job, internship, or scholarship.</p>
                <Button variant="hero" size="sm" className="mt-4" asChild><Link to="/jobs/new"><Plus className="size-4" /> New post</Link></Button>
              </li>
            )}
            {jobs.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center gap-4 px-6 py-4">
                <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
                  <Briefcase className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.title}</p>
                  <p className="text-xs text-muted-foreground">{p.type} · {p.location}</p>
                </div>
                <span className="hidden text-xs text-muted-foreground md:inline">{p.views ? fmtNum(p.views) : "—"}</span>
                <StatusPill status={p.status} />
              </li>
            ))}
          </ul>
        </div>

        {/* Activity */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-semibold">Distribution</h2>
          <p className="mt-1 text-xs text-muted-foreground">Across selected channels</p>
          <ul className="mt-5 space-y-4">
            {(() => {
              const counts = { fb_page: 0, fb_groups: 0, app: 0, web: 0 } as Record<string, number>;
              for (const j of jobs) for (const c of j.channels) counts[c] = (counts[c] ?? 0) + 1;
              const rows: { icon: any; label: string; value: string; tone: keyof typeof toneClasses }[] = [
                { icon: Megaphone, label: "Facebook page", value: `${counts.fb_page} post${counts.fb_page === 1 ? "" : "s"}`, tone: "amber" },
                { icon: Users, label: "DU groups", value: `${counts.fb_groups} post${counts.fb_groups === 1 ? "" : "s"}`, tone: "violet" },
                { icon: Briefcase, label: "App listings", value: `${counts.app} active`, tone: "rose" },
                { icon: Sparkles, label: "Loading-screen", value: sponsorship ? "Scheduled" : "Add-on", tone: "emerald" },
              ];
              return rows.map((c) => (
                <li key={c.label} className="flex items-center gap-3">
                  <span className={`inline-flex size-8 items-center justify-center rounded-lg ${toneClasses[c.tone]}`}>
                    <c.icon className="size-4" />
                  </span>
                  <div className="flex-1 text-sm">
                    <p className="font-medium">{c.label}</p>
                    <p className="text-xs text-muted-foreground">{c.value}</p>
                  </div>
                </li>
              ));
            })()}
          </ul>
          <Button variant="outline" className="mt-6 w-full" onClick={() => onJump("#distribution")}>View distribution</Button>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }> = {
    live: { label: "Live", cls: "bg-emerald-50 text-emerald-700", icon: CheckCircle2 },
    review: { label: "In review", cls: "bg-amber-50 text-amber-700", icon: Clock },
    draft: { label: "Draft", cls: "bg-secondary text-muted-foreground", icon: Clock },
    rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700", icon: XCircle },
  };
  const s = map[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${s.cls}`}>
      <s.icon className="size-3" /> {s.label}
    </span>
  );
}

function JobsSection({ jobs, query }: { jobs: Job[]; query: string }) {
  const handleDelete = (id: string, title: string) => {
    if (confirm(`Delete "${title}"? This cannot be undone.`)) {
      deleteJob(id);
      toast.success("Post deleted");
    }
  };
  const handlePublish = (id: string) => {
    updateJobStatus(id, "live");
    toast.success("Marked as live (demo)");
  };
  return (
    <div>
      <SectionHeader
        icon={Briefcase}
        title="Jobs & Opportunities"
        desc="Post and manage roles, internships, fellowships, and scholarships."
        action={<Button variant="hero" asChild><Link to="/jobs/new"><Plus className="size-4" /> New post</Link></Button>}
      />
      <div className="rounded-2xl border border-border bg-card p-2 shadow-soft md:p-6">
        {jobs.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-primary"><Briefcase className="size-6" /></span>
            <p className="mt-5 font-display text-lg font-semibold">{query ? "No matching posts" : "No posts yet"}</p>
            <p className="mt-1 text-sm text-muted-foreground">{query ? "Try a different keyword." : "Your first post takes about 2 minutes."}</p>
            {!query && <Button variant="hero" className="mt-5" asChild><Link to="/jobs/new"><Plus className="size-4" /> Create your first post</Link></Button>}
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {jobs.map((j) => (
              <li key={j.id} className="flex items-center gap-4 px-4 py-4">
                <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-primary"><Briefcase className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{j.title}</p>
                  <p className="text-xs text-muted-foreground">{j.type} · {j.workMode} · {j.location}</p>
                </div>
                <span className="hidden text-[11px] text-muted-foreground md:inline">{j.channels.length} channel{j.channels.length === 1 ? "" : "s"}</span>
                <StatusPill status={j.status} />
                {j.status === "review" ? (
                  <Button variant="ghost" size="sm" onClick={() => handlePublish(j.id)}>
                    <Send className="size-3.5" /> Publish
                  </Button>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => toast.info("Editing coming soon")}>Manage</Button>
                )}
                <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => handleDelete(j.id, j.title)}>
                  <Trash2 className="size-4 text-muted-foreground" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function DistributionSection() {
  return (
    <div>
      <SectionHeader icon={Megaphone} title="Distribution" desc="Push approved posts to DUNITE app, website, and Facebook channels." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: Megaphone, t: "Official Facebook page", d: "Designed creative posted by our team.", tone: "amber" as const, on: true },
          { icon: Users, t: "DU Facebook groups", d: "Distributed across 25+ verified groups.", tone: "violet" as const, on: true },
          { icon: Briefcase, t: "DUNITE app listing", d: "Push-notified to relevant student segments.", tone: "rose" as const, on: true },
          { icon: Sparkles, t: "Loading-screen branding", d: "Premium placement on the DUNITE app.", tone: "emerald" as const, on: false },
        ].map((c) => (
          <div key={c.t} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-start justify-between">
              <span className={`inline-flex size-9 items-center justify-center rounded-lg ${toneClasses[c.tone]}`}><c.icon className="size-4" /></span>
              <span className={`text-[11px] font-medium ${c.on ? "text-emerald-600" : "text-muted-foreground"}`}>{c.on ? "Enabled" : "Add-on"}</span>
            </div>
            <p className="mt-4 font-medium">{c.t}</p>
            <p className="mt-1 text-sm text-muted-foreground">{c.d}</p>
            <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
              <Link to={c.on ? "/jobs/new" : "/sponsorships"}>{c.on ? "Configure" : "Enable"}</Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ClubsSection() {
  return (
    <div>
      <SectionHeader icon={Users} title="Club Partnerships" desc="Co-host events with 120+ Dhaka University clubs and societies." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {["DU Computer Club", "DU Career Club", "DU Debating Society", "DU Robotics", "DU Marketing Club", "DU Finance Club"].map((c) => (
          <div key={c} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600"><Users className="size-5" /></span>
            <p className="mt-4 font-medium">{c}</p>
            <p className="mt-1 text-xs text-muted-foreground">Active · 2k+ members</p>
            <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => toast.success(`Partnership requested with ${c}`)}>
              Request to partner
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "·";
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function AlumniProfileCard({ p }: { p: ScrapedProfile }) {
  const education = [p.educationInstitute, p.degree].filter(Boolean).join(" · ");
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-start gap-4">
        {p.profilePictureUrl ? (
          <img
            src={p.profilePictureUrl}
            alt={p.name}
            loading="lazy"
            className="size-14 shrink-0 rounded-full object-cover ring-2 ring-border"
          />
        ) : (
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-red font-display text-lg font-semibold text-primary-foreground">
            {initialsOf(p.name)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-medium">{p.name}</p>
            {p.connectionDegree && (
              <span className="shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-600">
                {p.connectionDegree}
              </span>
            )}
          </div>
          {(p.designation || p.companyName) && (
            <p className="mt-0.5 truncate text-sm text-muted-foreground">
              {p.designation}
              {p.designation && p.companyName ? " · " : ""}
              {p.companyName}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
        {education && (
          <p className="flex items-center gap-1.5">
            <GraduationCap className="size-3.5 shrink-0" />
            <span className="truncate">{education}</span>
            {p.educationTimeline && <span className="shrink-0 text-muted-foreground/70">({p.educationTimeline})</span>}
          </p>
        )}
        {p.location && (
          <p className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{p.location}</span>
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <span className="text-[11px] text-muted-foreground">
          Synced {relativeTime(p.createdAt)}
        </span>
        <a
          href={p.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View profile <ExternalLink className="size-3" />
        </a>
      </div>
    </div>
  );
}

function AlumniSection() {
  const [query, setQuery] = useState("");
  const { data, isLoading, isError, error, isFetching, refetch } = useQuery({
    queryKey: ["scraped-profiles"],
    queryFn: () => getScrapedProfiles(),
    staleTime: 30_000,
  });

  const profiles = useMemo(() => data?.profiles ?? [], [data]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter((p) =>
      [p.name, p.designation, p.companyName, p.location, p.educationInstitute]
        .filter(Boolean)
        .some((f) => f!.toLowerCase().includes(q)),
    );
  }, [profiles, query]);

  return (
    <div>
      <SectionHeader
        icon={Linkedin}
        title="LinkedIn Alumni"
        desc="Profiles collected from LinkedIn by the DUNITE scraper extension and synced to the network."
        action={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh
          </Button>
        }
      />

      {/* Not configured — service key missing on the server */}
      {data && !data.configured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
          <p className="font-medium">Backend not connected yet</p>
          <p className="mt-1 text-amber-700/90">
            Set <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">SUPABASE_SERVICE_ROLE_KEY</code> in{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">.env</code> (dev) or as a Wrangler secret
            (prod) to load synced profiles.
          </p>
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-sm">
          <p className="font-medium text-destructive">Couldn't load profiles</p>
          <p className="mt-1 text-muted-foreground">{(error as Error)?.message ?? "Unknown error."}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => refetch()}>Try again</Button>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      )}

      {/* Loaded */}
      {data?.configured && !isLoading && !isError && (
        <>
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{profiles.length}</span>{" "}
              profile{profiles.length === 1 ? "" : "s"} synced
              {query && ` · ${filtered.length} match${filtered.length === 1 ? "" : "es"}`}
            </p>
            {profiles.length > 0 && (
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-secondary/40 pl-10 pr-3 text-sm focus:border-ring focus:outline-none"
                  placeholder="Search by name, company, school…"
                  aria-label="Search alumni"
                />
              </div>
            )}
          </div>

          {profiles.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card px-4 py-16 text-center shadow-soft">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600"><Linkedin className="size-6" /></span>
              <p className="mt-5 font-display text-lg font-semibold">No profiles yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Install the scraper extension, open a LinkedIn profile, and hit <span className="font-medium">Sync to DUNITE</span>.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card px-4 py-16 text-center shadow-soft">
              <p className="font-display text-lg font-semibold">No matches</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a different keyword.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => <AlumniProfileCard key={p.id} p={p} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SponsorSection({ sponsorship }: { sponsorship: Sponsorship | undefined }) {
  return (
    <div>
      <SectionHeader icon={Sparkles} title="Sponsorships" desc="Place your brand at the heart of the DUNITE network." />
      {sponsorship && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="size-5" />
          <div>
            <p className="font-medium capitalize">{sponsorship.plan} placement scheduled</p>
            <p className="text-xs text-emerald-700/80">Starts {sponsorship.startDate} · {sponsorship.logoFileName}</p>
          </div>
        </div>
      )}
      <div className="rounded-3xl border border-border bg-gradient-red p-8 text-primary-foreground md:p-12">
        <Sparkles className="size-7" />
        <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight md:text-3xl">Loading-screen branding</h2>
        <p className="mt-3 max-w-xl text-primary-foreground/80">Featured on every DUNITE app + website session, daily. Booked in 14-day windows.</p>
        <Button variant="outline" className="mt-6 border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10" asChild>
          <Link to="/sponsorships">{sponsorship ? "Book another window" : "Configure sponsorship"}</Link>
        </Button>
      </div>
    </div>
  );
}

function CompanySection({ company }: { company: Company | null }) {
  const initial = (company?.name?.[0] ?? "·").toUpperCase();
  const verifiedDate = company?.verifiedAt ? new Date(company.verifiedAt).toLocaleDateString() : "—";
  return (
    <div>
      <SectionHeader icon={Building2} title="Company Profile" desc="What students and alumni see when they discover your company." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
          <div className="flex items-center gap-4">
            <div className="size-16 rounded-2xl bg-gradient-red text-primary-foreground font-display text-2xl font-semibold flex items-center justify-center shadow-soft">{initial}</div>
            <div>
              <p className="font-display text-xl font-semibold">{company?.name ?? "—"}</p>
              <p className="text-sm text-muted-foreground">{company?.industry ?? "—"} · {company?.size ?? "—"} · {company?.website ?? "—"}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              { l: "Industry", v: company?.industry ?? "—" },
              { l: "Verification method", v: company?.verifyMethod === "license" ? "Trade License" : "Company Registration" },
              { l: "Document", v: company?.documentName ?? "—" },
              { l: "Verified email", v: company?.workEmail ?? "—" },
              { l: "Primary contact", v: company ? `${company.contactName} · ${company.contactRole}` : "—" },
              { l: "Phone", v: company?.contactPhone || "—" },
            ].map((r) => (
              <div key={r.l} className="rounded-lg border border-border bg-secondary/40 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{r.l}</p>
                <p className="mt-1 text-sm font-medium">{r.v}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <span className="inline-flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><Clock className="size-5" /></span>
          <p className="mt-4 font-medium">In review</p>
          <p className="mt-1 text-sm text-muted-foreground">Submitted on {verifiedDate}. We'll email you within one business day once you're verified.</p>
        </div>
      </div>
    </div>
  );
}

function SettingsSection({ onSignOut }: { onSignOut: () => void }) {
  return (
    <div>
      <SectionHeader icon={Settings} title="Settings" desc="Workspace, billing, team access, and notification preferences." />
      <div className="grid gap-4 md:grid-cols-2">
        {[
          { icon: Users, t: "Team & access", d: "Invite teammates, set roles." },
          { icon: Bell, t: "Notifications", d: "Email and in-app preferences." },
          { icon: Building2, t: "Workspace", d: "Logo, domain, public profile." },
          { icon: Sparkles, t: "Plan & billing", d: "Manage your DUNITE plan." },
        ].map((s) => (
          <button
            key={s.t}
            onClick={() => toast.info(`${s.t} — coming soon`)}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 text-left shadow-soft transition-colors hover:bg-secondary/40"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-primary"><s.icon className="size-5" /></span>
            <div className="flex-1">
              <p className="font-medium">{s.t}</p>
              <p className="text-sm text-muted-foreground">{s.d}</p>
            </div>
            <ArrowUpRight className="size-4 text-muted-foreground" />
          </button>
        ))}
      </div>
      <div className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/5 p-5">
        <p className="font-medium text-destructive">Sign out of this workspace</p>
        <p className="mt-1 text-sm text-muted-foreground">You'll be returned to the homepage. Your local draft data will be cleared on this device.</p>
        <Button variant="outline" className="mt-4 border-destructive/40 text-destructive hover:bg-destructive/10" onClick={onSignOut}>
          <LogOut className="size-4" /> Sign out
        </Button>
      </div>
    </div>
  );
}
