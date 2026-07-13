import { useState, useEffect, useCallback, useRef } from "react";
import type { ProfileData } from "@/core/types";
import { pollProfileScrape } from "@/core/scrape";
import { requestScrape } from "@/adapters/chrome/messaging";

export function useProfile() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const runRef = useRef(0);

  const scrapeProfile = useCallback(async () => {
    const runId = ++runRef.current;
    setLoading(true);
    setError(null);
    setProfile(null);

    const result = await pollProfileScrape({
      runScrape: requestScrape,
      shouldAbort: () => runRef.current !== runId,
      onUpdate: (best) => {
        setProfile(best);
        setLoading(false);
      },
    });

    if (result.aborted) return; // superseded by a newer scrape

    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else if (!result.profile) {
      setError(
        "Could not read profile data. Make sure you're on a LinkedIn profile page.",
      );
    }
  }, []);

  // Auto-scrape on mount
  useEffect(() => {
    scrapeProfile();
  }, [scrapeProfile]);

  // Re-scrape when LinkedIn navigates to a new profile (SPA navigation)
  useEffect(() => {
    const handler = () => {
      scrapeProfile();
    };
    window.addEventListener("alumni-sidebar-url-change", handler);
    return () => window.removeEventListener("alumni-sidebar-url-change", handler);
  }, [scrapeProfile]);

  return { profile, loading, error, refetch: scrapeProfile };
}
