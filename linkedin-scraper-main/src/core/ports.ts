// Ports — the interfaces a host environment implements to run the core.
// The Chrome extension provides adapters in src/adapters/chrome/; any other
// host (Node, Playwright, another extension) supplies its own.

import type { ScrapeResponse } from "./types";

/** Async key/value persistence (chrome.storage.local, fs, DB, Map, ...). */
export interface KeyValueStore {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
}

/**
 * Downloads an image and returns its bytes as base64, or null on failure.
 * Must run with the page's credentials/IP — LinkedIn CDN URLs are signed
 * and reject server-side fetches.
 */
export type ImageFetcher = (
  url: string,
) => Promise<{ base64: string; contentType: string } | null>;

/**
 * Runs one scrape attempt against the current page.
 * Resolve with a ScrapeResponse (including `{ error }` for recoverable
 * misses — polling continues); THROW only for fatal transport failures
 * (polling aborts immediately and surfaces the thrown message).
 */
export type ScrapeRunner = () => Promise<ScrapeResponse>;
