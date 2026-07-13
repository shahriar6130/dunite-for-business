// Sync client — pushes scraped profiles to the ingestion backend, plus
// stored-config and synced-link tracking over a KeyValueStore.
// This module is part of the portable core: no chrome.* APIs, no React.

import type { ProfileData, ProfilePayload, StoredSyncConfig, SyncResult } from "./types";
import { SYNC_CONFIG_KEY, SYNCED_LINKS_KEY } from "./types";
import type { ImageFetcher, KeyValueStore } from "./ports";

export interface SyncClientConfig {
  supabaseUrl: string;
  /**
   * Public anon key (RLS-protected, safe to ship). Sent as the JWT so the
   * Edge Function's JWT gate passes; the actual auth is x-scraper-secret.
   */
  anonKey: string;
  /** Shared secret configured on the ingestion backend. */
  scraperSecret: string;
  /** Downloads the profile photo browser-side; omit to sync without a photo. */
  fetchImage?: ImageFetcher;
  /** Override for tests / non-browser hosts. Defaults to global fetch. */
  fetchFn?: typeof fetch;
  functionPath?: string;
}

const DEFAULT_FUNCTION_PATH = "/functions/v1/sync-linkedin-profile";

/** Assembles the wire payload — see ProfilePayload in types.ts for the contract. */
export function buildProfilePayload(
  profile: ProfileData,
  image: { base64: string; contentType: string } | null,
  syncedBy: string,
): ProfilePayload {
  return {
    name: profile.name,
    designation: profile.designation,
    companyName: profile.companyName,
    profileLink: profile.profileLink,
    location: profile.location,
    educationInstitute: profile.educationInstitute,
    degree: profile.degree,
    educationTimeline: profile.educationTimeline,
    profilePicture: profile.profilePicture,
    profilePictureBase64: image?.base64 ?? null,
    profilePictureType: image?.contentType ?? null,
    connectionDegree: profile.connectionDegree,
    syncedBy,
  };
}

/**
 * Push a scraped profile to the ingestion Edge Function.
 * The profile picture is downloaded via cfg.fetchImage (LinkedIn CDN blocks
 * server fetches) and shipped as base64; the backend re-hosts it in Storage
 * and upserts the row.
 */
export async function syncProfile(
  profile: ProfileData,
  cfg: SyncClientConfig,
  syncedBy = "chrome-extension",
): Promise<SyncResult> {
  const doFetch: typeof fetch = cfg.fetchFn ?? ((input, init) => fetch(input, init));
  const functionUrl = `${cfg.supabaseUrl}${cfg.functionPath ?? DEFAULT_FUNCTION_PATH}`;

  const image =
    profile.profilePicture && cfg.fetchImage
      ? await cfg.fetchImage(profile.profilePicture)
      : null;

  try {
    const response = await doFetch(functionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.anonKey}`,
        apikey: cfg.anonKey,
        "x-scraper-secret": cfg.scraperSecret,
      },
      body: JSON.stringify(buildProfilePayload(profile, image, syncedBy)),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorBody.error ?? `Server error (${response.status})`,
      };
    }

    const data = await response.json();
    return { success: true, id: data.id, name: data.name };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

/** Returns null until a scraperSecret has been saved. */
export async function loadSyncConfig(
  store: KeyValueStore,
  defaults: { supabaseUrl: string },
): Promise<StoredSyncConfig | null> {
  const config = await store.get<StoredSyncConfig>(SYNC_CONFIG_KEY);
  if (!config?.scraperSecret) return null;
  return {
    supabaseUrl: config.supabaseUrl || defaults.supabaseUrl,
    scraperSecret: config.scraperSecret,
  };
}

export async function saveSyncConfig(
  store: KeyValueStore,
  config: StoredSyncConfig,
): Promise<void> {
  await store.set(SYNC_CONFIG_KEY, config);
}

/** Track which profiles have been synced (by normalized profile link). */
export async function getSyncedLinks(store: KeyValueStore): Promise<Set<string>> {
  const links = await store.get<string[]>(SYNCED_LINKS_KEY);
  return new Set(links ?? []);
}

export async function markAsSynced(store: KeyValueStore, linkedinUrl: string): Promise<void> {
  const synced = await getSyncedLinks(store);
  synced.add(linkedinUrl);
  await store.set(SYNCED_LINKS_KEY, [...synced]);
}

export async function isProfileSynced(store: KeyValueStore, linkedinUrl: string): Promise<boolean> {
  const synced = await getSyncedLinks(store);
  return synced.has(linkedinUrl);
}
