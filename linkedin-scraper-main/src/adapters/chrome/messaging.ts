// Message passing between the sidebar (content script) and the background
// service worker. Both sides import these constants so the message names
// can't drift.

import type { ScrapeResponse } from "@/core/types";
import type { ImageFetcher, ScrapeRunner } from "@/core/ports";

export const MSG_SCRAPE_PROFILE = "SCRAPE_PROFILE";
export const MSG_FETCH_IMAGE = "FETCH_IMAGE";
export const MSG_INJECT_NAV_SCRIPT = "INJECT_NAV_SCRIPT";
export const MSG_TOGGLE_SIDEBAR = "TOGGLE_SIDEBAR";

/**
 * ScrapeRunner over extension messaging: asks the background worker to
 * inject scrapeProfileFromDOM into the active tab. Throws on transport
 * failure (extension reloaded / tab gone) so pollProfileScrape aborts.
 */
export const requestScrape: ScrapeRunner = () => {
  return new Promise<ScrapeResponse>((resolve, reject) => {
    chrome.runtime.sendMessage({ type: MSG_SCRAPE_PROFILE }, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error("Could not connect to page. Try refreshing the tab."));
      } else {
        resolve(response ?? { error: "No result from scraping" });
      }
    });
  });
};

/** Fetch the profile photo via the background worker (has CDN host permission). */
export const fetchImageViaBackground: ImageFetcher = (url) => {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: MSG_FETCH_IMAGE, url }, (response) => {
      if (chrome.runtime.lastError || !response || response.error) {
        resolve(null);
        return;
      }
      resolve(response);
    });
  });
};
