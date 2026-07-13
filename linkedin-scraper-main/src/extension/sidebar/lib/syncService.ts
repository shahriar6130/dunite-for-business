// Thin composition layer: binds the core sync client to the Chrome
// adapters and this extension's deployment config. All logic lives in
// @/core/sync; this file only supplies the wiring.

import type { ProfileData, StoredSyncConfig, SyncResult } from "@/core/types";
import * as core from "@/core/sync";
import { chromeLocalStore } from "@/adapters/chrome/storage";
import { fetchImageViaBackground } from "@/adapters/chrome/messaging";
import {
  DEFAULT_SUPABASE_URL,
  DEFAULT_SYNCED_BY,
  SUPABASE_ANON_KEY,
} from "@/extension/config";

export { DEFAULT_SUPABASE_URL };
export type { StoredSyncConfig as SyncConfig };

export function getSyncConfig(): Promise<StoredSyncConfig | null> {
  return core.loadSyncConfig(chromeLocalStore, { supabaseUrl: DEFAULT_SUPABASE_URL });
}

export function saveSyncConfig(config: StoredSyncConfig): Promise<void> {
  return core.saveSyncConfig(chromeLocalStore, config);
}

/**
 * Push a scraped profile to the DUNITE Supabase Edge Function.
 * The profile picture is downloaded browser-side (LinkedIn CDN blocks
 * server fetches) and shipped as base64; the Edge Function re-hosts it
 * in Storage and upserts the row into linkedin_scraped_profiles.
 */
export async function syncProfileToDunite(
  profile: ProfileData,
  syncedBy = DEFAULT_SYNCED_BY,
): Promise<SyncResult> {
  const config = await getSyncConfig();
  if (!config) {
    return {
      success: false,
      error: "Sync not configured — add the sync secret via the gear icon.",
    };
  }
  return core.syncProfile(
    profile,
    {
      supabaseUrl: config.supabaseUrl,
      anonKey: SUPABASE_ANON_KEY,
      scraperSecret: config.scraperSecret,
      fetchImage: fetchImageViaBackground,
    },
    syncedBy,
  );
}

export function isProfileSynced(linkedinUrl: string): Promise<boolean> {
  return core.isProfileSynced(chromeLocalStore, linkedinUrl);
}

export function markAsSynced(linkedinUrl: string): Promise<void> {
  return core.markAsSynced(chromeLocalStore, linkedinUrl);
}
