// Public API of the portable scraper core.
//
// Everything exported here is host-agnostic: no chrome.* APIs, no React
// (enforced by `npm run check:core`). A host wires it up by implementing
// the interfaces in ports.ts — see src/adapters/chrome/ for the Chrome
// extension's implementation and README.md for a Node/Playwright guide.

export type {
  Alumni,
  ProfileData,
  ProfilePayload,
  ScrapeResponse,
  StoredSyncConfig,
  SyncResult,
} from "./types";
export { ALUMNI_STORAGE_KEY, SYNC_CONFIG_KEY, SYNCED_LINKS_KEY } from "./types";

export type { ImageFetcher, KeyValueStore, ScrapeRunner } from "./ports";

export {
  MAX_SCORE,
  normalizeProfileUrl,
  pollProfileScrape,
  scoreProfile,
  scrapeProfileFromDOM,
} from "./scrape";
export type { PollScrapeOptions, PollScrapeResult } from "./scrape";

export { EXPORT_HEADERS, buildCsv, buildSheetRows, csvEscape } from "./export";

export {
  buildProfilePayload,
  getSyncedLinks,
  isProfileSynced,
  loadSyncConfig,
  markAsSynced,
  saveSyncConfig,
  syncProfile,
} from "./sync";
export type { SyncClientConfig } from "./sync";

export { addUnique, countAddedToday, searchAlumni } from "./collection";
