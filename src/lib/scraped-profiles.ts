import { createServerFn } from "@tanstack/react-start";

// ── LinkedIn scraped profiles ────────────────────────────────────────────────
// Read-only view over the `linkedin_scraped_profiles` staging table that the
// LinkedIn scraper extension (see /linkedin-scraper-main) syncs into Supabase.
//
// The service-role key bypasses RLS, so we read it server-side only and never
// ship it to the browser. Configure it as:
//   - dev:  SUPABASE_SERVICE_ROLE_KEY in .env  (Nitro loads it into process.env)
//   - prod: `wrangler secret put SUPABASE_SERVICE_ROLE_KEY`

/** The project URL is public (it's already in the extension bundle), so a
 *  default is fine — only the service key is a secret. */
const DEFAULT_SUPABASE_URL = "https://sjpyksnmzmzoaaryoqrv.supabase.co";

/** One row as the dashboard consumes it (camelCased from the DB columns). */
export interface ScrapedProfile {
  id: string;
  name: string;
  designation: string | null;
  companyName: string | null;
  linkedinUrl: string;
  location: string | null;
  educationInstitute: string | null;
  degree: string | null;
  educationTimeline: string | null;
  profilePictureUrl: string | null;
  connectionDegree: string | null;
  syncedBy: string;
  createdAt: string;
}

/** Shape returned to the client — either rows, or a reason the list is empty. */
export interface ScrapedProfilesResult {
  profiles: ScrapedProfile[];
  configured: boolean;
}

interface ProfileRow {
  id: string;
  name: string;
  designation: string | null;
  company_name: string | null;
  linkedin_url: string;
  location: string | null;
  education_institute: string | null;
  degree: string | null;
  education_timeline: string | null;
  profile_picture_url: string | null;
  connection_degree: string | null;
  synced_by: string | null;
  created_at: string;
}

const SELECT_COLUMNS = [
  "id",
  "name",
  "designation",
  "company_name",
  "linkedin_url",
  "location",
  "education_institute",
  "degree",
  "education_timeline",
  "profile_picture_url",
  "connection_degree",
  "synced_by",
  "created_at",
].join(",");

function toProfile(row: ProfileRow): ScrapedProfile {
  return {
    id: row.id,
    name: row.name,
    designation: row.designation,
    companyName: row.company_name,
    linkedinUrl: row.linkedin_url,
    location: row.location,
    educationInstitute: row.education_institute,
    degree: row.degree,
    educationTimeline: row.education_timeline,
    profilePictureUrl: row.profile_picture_url,
    connectionDegree: row.connection_degree,
    syncedBy: row.synced_by ?? "anonymous",
    createdAt: row.created_at,
  };
}

export const getScrapedProfiles = createServerFn({ method: "GET" }).handler(
  async (): Promise<ScrapedProfilesResult> => {
    const supabaseUrl = process.env.SUPABASE_URL ?? DEFAULT_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // No key configured → tell the UI so it can show a setup hint instead of an error.
    if (!serviceKey) {
      return { profiles: [], configured: false };
    }

    const url =
      `${supabaseUrl}/rest/v1/linkedin_scraped_profiles` +
      `?select=${encodeURIComponent(SELECT_COLUMNS)}` +
      `&order=created_at.desc&limit=500`;

    const res = await fetch(url, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(
        `Supabase read failed (${res.status})${detail ? `: ${detail.slice(0, 200)}` : ""}`,
      );
    }

    const rows = (await res.json()) as ProfileRow[];
    return { profiles: rows.map(toProfile), configured: true };
  },
);
