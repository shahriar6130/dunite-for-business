// Scraping core: DOM extraction, attempt scoring, and the polling loop.
// This module is part of the portable core: no chrome.* APIs, no React.

import type { ProfileData, ScrapeResponse } from "./types";
import type { ScrapeRunner } from "./ports";

/**
 * Normalizes a LinkedIn profile URL into the canonical dedupe key:
 * one profile has many URL variants (slash, casing, query params), and this
 * string is the dedupe key locally and on the backend.
 *
 * NOTE: scrapeProfileFromDOM inlines this exact expression (it cannot import
 * anything — see its serialization constraint). A test pins the two in
 * agreement; change both together.
 */
export function normalizeProfileUrl(raw: string): string {
  return raw.split(/[?#]/)[0].replace(/\/+$/, "").toLowerCase();
}

/*
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║ SERIALIZATION CONSTRAINT — READ BEFORE EDITING                        ║
 * ║                                                                        ║
 * ║ scrapeProfileFromDOM is passed to                                      ║
 * ║   chrome.scripting.executeScript({ func: scrapeProfileFromDOM })       ║
 * ║ (and works the same with Playwright's page.evaluate). The function is  ║
 * ║ stringified via Function.toString() and re-evaluated inside the page,  ║
 * ║ so it MUST remain a single self-contained function:                    ║
 * ║   - NO references to imports, module constants, or outside helpers     ║
 * ║   - every helper it needs must be defined INSIDE its own body          ║
 * ║ Type-only imports in its signature are fine (erased at compile time).  ║
 * ║ A vitest serialization test enforces this mechanically.                ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 */
// This function runs in MAIN world on the LinkedIn page
export function scrapeProfileFromDOM(): ScrapeResponse {
  try {
    // Helper: try selectors in order, return the first non-empty text.
    // Defined inside the function body — see serialization constraint above.
    function qs(selectors: string[]): string {
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el) {
          const text = el.textContent?.trim().replace(/\s+/g, " ") || "";
          if (text) return text;
        }
      }
      return "";
    }

    // --- NAME ---
    // LinkedIn logged-in: h2 with hashed classes (no h1 on page)
    // LinkedIn public: h1.top-card-layout__title
    // Classic: h1
    let name = "";

    // Try h1 first (public profile, classic)
    const h1 = document.querySelector("h1");
    if (h1) {
      const h1Text = h1.textContent?.trim().replace(/\s+/g, " ") || "";
      // Skip nav h1s like "0 notifications"
      if (h1Text && h1Text.length > 2 && h1Text.length < 60 && !h1Text.includes("notification")) {
        name = h1Text;
      }
    }

    // Try h2 (new redesign - logged-in view)
    if (!name) {
      const h2s = document.querySelectorAll("h2");
      for (const h2 of h2s) {
        const text = h2.textContent?.trim().replace(/\s+/g, " ") || "";
        // Person name: 2+ words, letters/spaces/hyphens/apostrophes/dots only
        if (
          text.length > 2 &&
          text.length < 60 &&
          /^[A-Za-z\s'\-\.]+$/.test(text) &&
          text.split(/\s+/).length >= 2 &&
          !text.includes("notification") &&
          !text.includes("About") &&
          !text.includes("Activity") &&
          !text.includes("Experience") &&
          !text.includes("Education")
        ) {
          name = text;
          break;
        }
      }
    }

    if (!name) {
      return { error: "No name found. URL: " + window.location.href };
    }

    // Normalized: one profile has many URL variants (slash, casing, params),
    // and this string is the dedupe key locally and on the backend.
    // (Inlined copy of normalizeProfileUrl — this function cannot import.)
    const profileLink = window.location.href
      .split(/[?#]/)[0]
      .replace(/\/+$/, "")
      .toLowerCase();

    // --- LOCATION ---
    // Extract location from profile header area
    let location = "";

    const nameEl = Array.from(document.querySelectorAll("h1, h2")).find(
      (el) => el.textContent?.trim().replace(/\s+/g, " ") === name
    );

    if (nameEl) {
      let container = nameEl.parentElement;
      for (let depth = 0; depth < 5 && container; depth++) {
        const ps = container.querySelectorAll(":scope > p");
        for (const p of ps) {
          const t = p.textContent?.trim().replace(/\s+/g, " ") || "";
          // Location pattern: "City, Country" or contains common location keywords
          if (
            t &&
            t.length > 3 &&
            t.length < 60 &&
            (t.includes(", ") || /city|country|region|division/i.test(t)) &&
            !t.includes("followers") &&
            !t.includes("connections") &&
            !/^·?\s*(1st|2nd|3rd|[4-9]th)\s*$/i.test(t)
          ) {
            location = t;
            break;
          }
        }
        if (location) break;
        container = container.parentElement;
      }
    }

    // Fallback location from classic selectors
    if (!location) {
      location = qs([
        ".text-body-small.inline",
        "[itemprop='address']",
        ".profile-info-subheader > span",
        "main .text-body-small",
      ]);
    }

    // --- EXPERIENCE (Designation + Company) ---
    // Find "Experience" h2, then extract from first experience item's <p> tags
    // Structure: P1=Designation, P2=Company · Type, P3=Timeline
    let designation = "";
    let companyName = "";

    const allH2s = document.querySelectorAll("h2");
    for (const h2 of allH2s) {
      if (h2.textContent?.trim() === "Experience") {
        // Get the section container (parent of h2's parent)
        let section: Element | null = h2.parentElement?.parentElement || null;
        // Find experience item containers
        if (section) {
          // Look for divs that contain P tags (experience items)
          const allDivs = section.querySelectorAll("div");
          for (const item of allDivs) {
            const ps = item.querySelectorAll("p");
            if (ps.length >= 2) {
              const p1 = ps[0].textContent?.trim().replace(/\s+/g, " ") || "";
              const p2 = ps.length > 1 ? ps[1].textContent?.trim().replace(/\s+/g, " ") || "" : "";
              // First P is designation (role title) - should not contain "·"
              if (p1 && p1.length > 1 && p1.length < 100 && !p1.includes("·")) {
                designation = p1;
              }
              // Second P is "Company · Type" - extract company name before the dot
              if (p2 && p2.length > 1 && p2.length < 100) {
                const dotMatch = p2.match(/^(.+?)\s*[·•]\s*(.+)$/);
                companyName = dotMatch ? dotMatch[1].trim() : p2;
              }
              if (designation || companyName) break;
            }
          }
        }
        break;
      }
    }

    // Fallback: try headline area for designation/company. The headline text
    // is found either near the name element (new layout) or via classic
    // selectors, then parsed for "Role at Company" / "Role | Company" shapes.
    if (!designation) {
      let headline = "";

      if (nameEl) {
        let container = nameEl.parentElement;
        for (let depth = 0; depth < 5 && container; depth++) {
          const ps = container.querySelectorAll(":scope > p");
          for (const p of ps) {
            const t = p.textContent?.trim().replace(/\s+/g, " ") || "";
            if (
              t &&
              t.length > 5 &&
              t.length < 150 &&
              !t.includes("followers") &&
              !t.includes("connections") &&
              !/^·?\s*(1st|2nd|3rd|[4-9]th)\s*$/i.test(t) &&
              !t.includes(", ") // Skip location-like text
            ) {
              headline = t;
              break;
            }
          }
          if (headline) break;
          container = container.parentElement;
        }
      }

      if (!headline) {
        headline = qs([
          ".text-body-medium",
          ".pv-text-details__text-body-medium",
          "div.text-body-medium.inline",
          "[itemprop='jobTitle']",
          ".pv-top-card--list .text-body-medium",
          "main .text-body-medium",
        ]);
      }

      if (headline) {
        const atMatch = headline.match(/^(.+?)\s+at\s+(.+)$/i);
        if (atMatch) {
          designation = atMatch[1].trim();
          if (!companyName) companyName = atMatch[2].trim();
        } else {
          const sepMatch = headline.match(/^(.+?)\s*[|·]\s*(.+)$/);
          if (sepMatch) {
            designation = sepMatch[1].trim();
            if (!companyName) companyName = sepMatch[2].trim();
          } else {
            designation = headline;
          }
        }
      }
    }

    // --- PROFILE PICTURE ---
    // The profile photo is in the same profile card container as the name h2,
    // but in a sibling branch (not ancestor). Find the profile card container first.
    let profilePicture = "";

    if (nameEl) {
      // Walk up to find the profile card container (the one that has both name and photo)
      // Based on DOM inspection: name h2 is at D0, profile card is at ~D4-D5
      let cardContainer: Element | null = nameEl;
      for (let d = 0; d < 6 && cardContainer; d++) {
        // Check if this container has a large profile-displayphoto image
        const imgs = cardContainer.querySelectorAll("img[src*='profile-displayphoto']");
        for (const img of imgs) {
          const el = img as HTMLImageElement;
          if (
            el.src &&
            !el.src.includes("emoji") &&
            (el.naturalWidth || 0) >= 150 &&
            (el.naturalHeight || 0) >= 150
          ) {
            profilePicture = el.src;
            break;
          }
        }
        if (profilePicture) break;
        cardContainer = cardContainer.parentElement;
      }
    }

    // Fallback: find the largest profile-displayphoto image on the entire page
    if (!profilePicture) {
      const allImgs = document.querySelectorAll("img[src*='profile-displayphoto']");
      let bestSrc = "";
      let bestArea = 0;
      for (const img of allImgs) {
        const el = img as HTMLImageElement;
        if (el.src && !el.src.includes("emoji")) {
          const area = (el.naturalWidth || 0) * (el.naturalHeight || 0);
          if (area > bestArea && area > 10000) {
            // Only consider images larger than 100x100
            bestArea = area;
            bestSrc = el.src;
          }
        }
      }
      if (bestSrc) profilePicture = bestSrc;
    }

    // Keep the exact src from the DOM — LinkedIn CDN URLs are signed, so
    // rewriting the size segment invalidates the token (403 for everyone).

    // --- EDUCATION ---
    // Find "Education" h2, then extract school + degree + timeline from first education item's <p> tags
    // Structure: P1=Institute, P2=Degree, P3=Timeline
    let educationInstitute = "";
    let degree = "";
    let educationTimeline = "";

    for (const h2 of allH2s) {
      if (h2.textContent?.trim() === "Education") {
        let section: Element | null = h2.parentElement?.parentElement || null;
        if (section) {
          const allDivs = section.querySelectorAll("div");
          for (const item of allDivs) {
            const ps = item.querySelectorAll("p");
            if (ps.length >= 2) {
              const p1 = ps[0].textContent?.trim().replace(/\s+/g, " ") || "";
              const p2 = ps.length > 1 ? ps[1].textContent?.trim().replace(/\s+/g, " ") || "" : "";
              const p3 = ps.length >= 3 ? ps[2].textContent?.trim().replace(/\s+/g, " ") || "" : "";
              // First P is institute name
              if (p1 && p1.length > 3 && p1.length < 120) {
                educationInstitute = p1;
              }
              // Second P is degree
              if (p2 && p2.length > 1 && p2.length < 100 && !p2.match(/^\d{4}/)) {
                degree = p2;
              }
              // Third P is timeline (contains year)
              if (p3 && /\d{4}/.test(p3)) {
                educationTimeline = p3;
              }
              if (educationInstitute || degree) break;
            }
          }
        }
        break;
      }
    }

    // Fallback: classic education selectors
    if (!educationInstitute) {
      educationInstitute = qs([
        "#education-section .pv-entity__school",
        "[data-field='schoolName']",
        ".education-section .pv-entity__secondary-title",
        "section[id*='education'] .pv-entity__secondary-title",
        "section[id*='education'] h3",
        "section[id*='education'] .t-14",
      ]);
    }

    // Fallback: scan section text for education keywords
    if (!educationInstitute) {
      const allSections = document.querySelectorAll("section li, section div.t-14");
      for (const el of allSections) {
        const text = el.textContent?.trim() || "";
        if (text.match(/university|college|institute|bachelor|master|mba|b\.tech|m\.tech|b\.sc|m\.sc/i)) {
          educationInstitute = text.replace(/\s+/g, " ").substring(0, 120);
          break;
        }
      }
    }

    // --- CONNECTION DEGREE ---
    let connectionDegree = "";
    // Try classic selector first
    const badgeEl = document.querySelector(
      ".pv-top-card--list .distance-badge .visually-hidden"
    );
    if (badgeEl) {
      connectionDegree = badgeEl.textContent?.trim() || "";
    }
    // Fallback: look for connection degree span/button near the name element
    if (!connectionDegree && nameEl) {
      let container: Element | null = nameEl;
      for (let d = 0; d < 6 && container; d++) {
        // Look for spans/buttons with "1st", "2nd", "3rd" text
        const candidates = container.querySelectorAll("span, button");
        for (const cand of candidates) {
          const t = cand.textContent?.trim() || "";
          const match = t.match(/^(?:·\s*)?(1st|2nd|3rd|[4-9]th)$/i);
          if (match) {
            connectionDegree = match[1];
            break;
          }
        }
        if (connectionDegree) break;
        container = container.parentElement;
      }
    }

    return {
      name,
      designation,
      companyName,
      profileLink,
      location,
      educationInstitute,
      degree,
      educationTimeline,
      profilePicture,
      connectionDegree,
    };
  } catch (err) {
    return { error: "Scrape error: " + (err instanceof Error ? err.message : String(err)) };
  }
}

/** How many fields the scrape managed to fill — used to keep the best attempt. */
export function scoreProfile(p: ProfileData): number {
  return [
    p.name,
    p.designation,
    p.companyName,
    p.location,
    p.educationInstitute,
    p.degree,
    p.educationTimeline,
    p.profilePicture,
    p.connectionDegree,
  ].filter((v) => v && String(v).trim()).length;
}

export const MAX_SCORE = 9;

export interface PollScrapeOptions {
  /** Runs one scrape attempt. Throw for fatal transport errors (aborts). */
  runScrape: ScrapeRunner;
  maxAttempts?: number;
  delayMs?: number;
  /** Checked between steps; return true to stop (e.g. superseded run). */
  shouldAbort?: () => boolean;
  /** Fires whenever a new best-so-far profile is found. */
  onUpdate?: (profile: ProfileData, score: number) => void;
}

export interface PollScrapeResult {
  /** Best profile found, or null if every attempt failed. */
  profile: ProfileData | null;
  /** Fatal transport message, or the last scrape error when nothing was found. */
  error: string | null;
  /** True when shouldAbort() ended the run. */
  aborted: boolean;
}

/**
 * LinkedIn renders profile sections lazily, so a single scrape right after
 * navigation sees half a page. Poll until the result stops improving:
 * newer wins ties (later renders are more complete), the stale counter
 * resets only on strict improvement, and polling stops at a full score
 * or after 2 attempts without improvement.
 */
export async function pollProfileScrape(opts: PollScrapeOptions): Promise<PollScrapeResult> {
  const { runScrape, maxAttempts = 6, delayMs = 700, shouldAbort, onUpdate } = opts;

  let best: ProfileData | null = null;
  let bestScore = 0;
  let staleAttempts = 0;
  let lastError: string | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (attempt > 0) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
    if (shouldAbort?.()) return { profile: best, error: null, aborted: true };

    let response: ScrapeResponse;
    try {
      response = await runScrape();
    } catch (err) {
      return {
        profile: best,
        error: err instanceof Error ? err.message : String(err),
        aborted: false,
      };
    }
    if (shouldAbort?.()) return { profile: best, error: null, aborted: true };

    if ("error" in response || !response.name) {
      lastError = ("error" in response && response.error) || null;
      continue;
    }

    const score = scoreProfile(response);
    if (score >= bestScore) {
      // Newer wins ties — later renders are more complete
      best = response;
      staleAttempts = score > bestScore ? 0 : staleAttempts + 1;
      bestScore = score;
      onUpdate?.(response, score);
    } else {
      staleAttempts++;
    }

    if (bestScore >= MAX_SCORE || staleAttempts >= 2) break;
  }

  return { profile: best, error: best ? null : lastError, aborted: false };
}
