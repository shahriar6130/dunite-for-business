// Core data model for the LinkedIn scraper.
// This module is part of the portable core: no chrome.* APIs, no React.

/** The 10 fields a scrape extracts from a LinkedIn profile page. */
export interface ProfileData {
  name: string;
  designation: string;
  companyName: string;
  profileLink: string;
  location: string;
  educationInstitute: string;
  degree: string;
  educationTimeline: string;
  profilePicture: string;
  connectionDegree: string;
}

/** A locally collected lead: scraped profile + when it was added. */
export interface Alumni extends ProfileData {
  addedAt: number;
}

/** Result of a single scrape attempt. */
export type ScrapeResponse = (ProfileData & { error?: never }) | { error: string };

/**
 * Wire contract for POST {supabaseUrl}/functions/v1/sync-linkedin-profile.
 *
 * Mirrored (deliberately duplicated — the Deno edge function cannot import
 * from this package) in backend/supabase/functions/sync-linkedin-profile/index.ts.
 * Keep both in sync; the contract is documented in backend/INTEGRATION.md.
 *
 * The photo travels as base64 because LinkedIn CDN URLs are signed and
 * reject datacenter IPs — the server cannot fetch them itself.
 */
export interface ProfilePayload extends ProfileData {
  profilePictureBase64?: string | null;
  profilePictureType?: string | null;
  syncedBy?: string;
}

/** Sync backend configuration persisted in extension storage. */
export interface StoredSyncConfig {
  supabaseUrl: string;
  scraperSecret: string;
}

/** Outcome of pushing one profile to the backend. */
export interface SyncResult {
  success: boolean;
  id?: string;
  name?: string;
  error?: string;
}

// Storage keys — values are load-bearing: existing installs already hold
// data under these names, so they must never change.
export const ALUMNI_STORAGE_KEY = "alumni_leads";
export const SYNC_CONFIG_KEY = "dunite_sync_config";
export const SYNCED_LINKS_KEY = "synced_profile_links";
