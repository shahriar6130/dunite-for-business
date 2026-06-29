export type Channel = "web" | "app" | "fb_page" | "fb_groups";

export type JobStatus = "draft" | "review" | "live" | "rejected";

export type Job = {
  id: string;
  title: string;
  type: string;
  workMode: string;
  location: string;
  salary: string;
  deadline: string;
  description: string;
  channels: Channel[];
  status: JobStatus;
  createdAt: number;
  views: number;
  applications: number;
};

export type SponsorshipPlanId = "spotlight" | "headline" | "patron";

export type Sponsorship = {
  id: string;
  plan: SponsorshipPlanId;
  startDate: string;
  clickUrl: string;
  logoFileName: string;
  status: "scheduled" | "active" | "ended";
  createdAt: number;
};

export type Company = {
  name: string;
  website: string;
  industry: string;
  size: string;
  workEmail: string;
  emailVerified: boolean;
  businessVerifyMethod?: "email" | "document" | null;
  verifyMethod: "license" | "registration";
  documentName: string;
  contactName: string;
  contactRole: string;
  contactPhone: string;
  verifiedAt: number;
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
};

export type AppState = {
  company: Company | null;
  jobs: Job[];
  sponsorships: Sponsorship[];
  notifications: Notification[];
  onboardingDraft: Partial<Company> & { step?: number } | null;
};
