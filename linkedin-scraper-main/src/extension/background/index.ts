// Background service worker - handles message passing and extension icon click

import { scrapeProfileFromDOM } from "@/core/scrape";
import {
  MSG_FETCH_IMAGE,
  MSG_INJECT_NAV_SCRIPT,
  MSG_SCRAPE_PROFILE,
  MSG_TOGGLE_SIDEBAR,
} from "@/adapters/chrome/messaging";

// On install/update, inject into LinkedIn profile tabs that are already open.
// Without this, tabs opened before the extension (re)load keep a stale,
// invisible copy of the sidebar until the user manually refreshes.
chrome.runtime.onInstalled.addListener(async () => {
  const tabs = await chrome.tabs.query({ url: "*://www.linkedin.com/in/*" });
  for (const tab of tabs) {
    if (!tab.id) continue;
    chrome.scripting
      .executeScript({ target: { tabId: tab.id }, files: ["content.js"] })
      .catch((err) => console.warn("[BG] Re-inject skipped:", err?.message));
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id && tab.url?.includes("linkedin.com/in/")) {
    chrome.tabs.sendMessage(tab.id, { type: MSG_TOGGLE_SIDEBAR });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === MSG_INJECT_NAV_SCRIPT) {
    const tabId = sender.tab?.id;
    if (tabId) {
      chrome.scripting.executeScript({
        target: { tabId },
        world: "MAIN" as const,
        func: injectNavInterceptor,
      }).catch((err) => console.error("[BG] Nav script injection failed:", err));
    }
    return false;
  }

  if (message.type === MSG_FETCH_IMAGE) {
    // LinkedIn CDN URLs are signed and often reject datacenter IPs, so the
    // server can't download them — fetch here (host permission grants CORS)
    // and hand back base64 for the sync payload.
    (async () => {
      try {
        const resp = await fetch(message.url, { credentials: "include" });
        if (!resp.ok) {
          sendResponse({ error: `Image fetch failed (${resp.status})` });
          return;
        }
        const contentType = resp.headers.get("content-type") || "image/jpeg";
        const buffer = await resp.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = "";
        const CHUNK = 0x8000;
        for (let i = 0; i < bytes.length; i += CHUNK) {
          binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
        }
        sendResponse({ base64: btoa(binary), contentType });
      } catch (err) {
        sendResponse({
          error: err instanceof Error ? err.message : "Image fetch failed",
        });
      }
    })();
    return true;
  }

  if (message.type === MSG_SCRAPE_PROFILE) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.id) {
        sendResponse({ error: "No active tab found" });
        return;
      }
      chrome.scripting
        .executeScript({
          target: { tabId: tab.id },
          world: "MAIN" as const,
          func: scrapeProfileFromDOM,
        })
        .then((results) => {
          const result = results?.[0]?.result;
          if (result && "error" in result && result.error) {
            console.error("[BG] Scrape error:", result.error);
          }
          sendResponse(result ?? { error: "No result from scraping" });
        })
        .catch((err) => {
          console.error("[BG] Script injection failed:", err);
          sendResponse({ error: `Injection failed: ${err.message || err}` });
        });
    });
    return true;
  }
});

// Runs in MAIN world to intercept SPA navigation
function injectNavInterceptor() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (function (this: any) {
    var origPush = history.pushState;
    var origReplace = history.replaceState;
    history.pushState = function (this: any, ...args: any[]) {
      origPush.apply(this, args as any);
      window.dispatchEvent(new CustomEvent("alumni-nav-detected"));
    };
    history.replaceState = function (this: any, ...args: any[]) {
      origReplace.apply(this, args as any);
      window.dispatchEvent(new CustomEvent("alumni-nav-detected"));
    };
  })();
}
