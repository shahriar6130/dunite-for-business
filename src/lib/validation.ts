import { z } from "zod";

export const jobSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  type: z.string().min(1),
  workMode: z.string().min(1),
  location: z.string().trim().min(2, "Add a location").max(120),
  salary: z.string().trim().max(80).optional().default(""),
  deadline: z.string().optional().default(""),
  description: z.string().trim().min(20, "Description should be at least 20 characters").max(5000),
  channels: z.array(z.enum(["web", "app", "fb_page", "fb_groups"])).min(1, "Pick at least one channel"),
});

export type JobInput = z.infer<typeof jobSchema>;

export const companySchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required").max(120),
  website: z
    .string()
    .trim()
    .min(3, "Website is required")
    .max(120)
    .regex(/^([a-z0-9-]+\.)+[a-z]{2,}(\/.*)?$/i, "Use a domain like acme.com"),
  industry: z.string().min(1, "Pick an industry"),
  size: z.string().min(1, "Pick a company size"),
  workEmail: z.string().trim().email("Enter a valid work email").max(160),
  contactName: z.string().trim().min(2, "Add a contact name").max(80),
  contactRole: z.string().trim().min(2, "Add a role").max(80),
  contactPhone: z.string().trim().max(40).optional().default(""),
});

export const sponsorshipSchema = z.object({
  plan: z.enum(["spotlight", "headline", "patron"]),
  startDate: z.string().min(1, "Pick a start date"),
  clickUrl: z
    .string()
    .trim()
    .url("Enter a full URL like https://acme.com")
    .max(300),
  logoFileName: z.string().min(1, "Upload a logo"),
});

/** Email matches the company website domain (basic ownership check). */
export function emailDomainMatches(email: string, website: string) {
  const at = email.split("@")[1]?.toLowerCase().trim();
  const site = website.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  if (!at || !site) return false;
  return at === site || at.endsWith("." + site);
}
