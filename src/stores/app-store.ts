import { setState, useAppState, resetAll } from "@/lib/storage";
import type {
  Channel, Company, Job, JobStatus, Notification, Sponsorship, SponsorshipPlanId,
} from "@/lib/types";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

// ── Notifications ────────────────────────────────────────────────────────────
function pushNotification(n: Omit<Notification, "id" | "createdAt" | "read">) {
  setState((s) => ({
    ...s,
    notifications: [
      { id: uid(), createdAt: Date.now(), read: false, ...n },
      ...s.notifications,
    ].slice(0, 50),
  }));
}

export function useNotifications() {
  const items = useAppState((s) => s.notifications);
  const unread = items.filter((n) => !n.read).length;
  return {
    items,
    unread,
    markAllRead: () =>
      setState((s) => ({
        ...s,
        notifications: s.notifications.map((n) => ({ ...n, read: true })),
      })),
    clear: () => setState((s) => ({ ...s, notifications: [] })),
  };
}

// ── Onboarding draft ─────────────────────────────────────────────────────────
export function useOnboardingDraft() {
  return useAppState((s) => s.onboardingDraft);
}

export function saveOnboardingDraft(patch: Partial<Company> & { step?: number }) {
  setState((s) => ({ ...s, onboardingDraft: { ...(s.onboardingDraft ?? {}), ...patch } }));
}

export function clearOnboardingDraft() {
  setState((s) => ({ ...s, onboardingDraft: null }));
}

// ── Company ──────────────────────────────────────────────────────────────────
export function useCompany() {
  return useAppState((s) => s.company);
}

export function submitCompany(input: Omit<Company, "verifiedAt">) {
  const company: Company = { ...input, verifiedAt: Date.now() };
  setState((s) => ({ ...s, company, onboardingDraft: null }));
  pushNotification({
    title: "Company submitted for review",
    body: `${company.name} is in the verification queue. We'll email ${company.workEmail} within 1 business day.`,
  });
  return company;
}

export function signOut() {
  resetAll();
}

// ── Jobs ─────────────────────────────────────────────────────────────────────
export function useJobs() {
  return useAppState((s) => s.jobs);
}

export function createJob(input: {
  title: string; type: string; workMode: string; location: string;
  salary: string; deadline: string; description: string; channels: Channel[];
}): Job {
  const job: Job = {
    id: uid(),
    ...input,
    status: "review",
    createdAt: Date.now(),
    views: 0,
    applications: 0,
  };
  setState((s) => ({ ...s, jobs: [job, ...s.jobs] }));
  pushNotification({
    title: "Post submitted for review",
    body: `"${job.title}" will publish to ${job.channels.length} channel${job.channels.length === 1 ? "" : "s"} once approved.`,
  });
  return job;
}

export function updateJobStatus(id: string, status: JobStatus) {
  setState((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, status } : j)) }));
}

export function deleteJob(id: string) {
  setState((s) => ({ ...s, jobs: s.jobs.filter((j) => j.id !== id) }));
}

// ── Sponsorships ─────────────────────────────────────────────────────────────
export function useSponsorships() {
  return useAppState((s) => s.sponsorships);
}

export function createSponsorship(input: {
  plan: SponsorshipPlanId; startDate: string; clickUrl: string; logoFileName: string;
}): Sponsorship {
  const sponsorship: Sponsorship = {
    id: uid(),
    ...input,
    status: "scheduled",
    createdAt: Date.now(),
  };
  setState((s) => ({ ...s, sponsorships: [sponsorship, ...s.sponsorships] }));
  pushNotification({
    title: "Sponsorship confirmed",
    body: `${input.plan[0].toUpperCase() + input.plan.slice(1)} placement scheduled to start ${input.startDate}.`,
  });
  return sponsorship;
}
