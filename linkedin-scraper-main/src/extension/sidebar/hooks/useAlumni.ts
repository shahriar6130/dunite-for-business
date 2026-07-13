import { useState, useEffect, useCallback } from "react";
import type { Alumni, ProfileData } from "@/core/types";
import { ALUMNI_STORAGE_KEY } from "@/core/types";
import { addUnique, countAddedToday, searchAlumni as searchList } from "@/core/collection";
import { chromeLocalStore } from "@/adapters/chrome/storage";

export function useAlumni() {
  const [alumni, setAlumni] = useState<Alumni[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    chromeLocalStore.get<Alumni[]>(ALUMNI_STORAGE_KEY).then((stored) => {
      if (stored) setAlumni(stored);
      setLoaded(true);
    });
  }, []);

  // Persist to storage on change
  useEffect(() => {
    if (loaded) {
      chromeLocalStore.set(ALUMNI_STORAGE_KEY, alumni);
    }
  }, [alumni, loaded]);

  const addAlumni = useCallback(
    (data: ProfileData): boolean => {
      const { added } = addUnique(alumni, data);
      if (added) {
        setAlumni((prev) => addUnique(prev, data).list);
      }
      return added;
    },
    [alumni]
  );

  const removeAlumni = useCallback((profileLink: string) => {
    setAlumni((prev) => prev.filter((a) => a.profileLink !== profileLink));
  }, []);

  const clearAll = useCallback(() => {
    setAlumni([]);
  }, []);

  const isAdded = useCallback(
    (profileLink: string) => {
      return alumni.some((a) => a.profileLink === profileLink);
    },
    [alumni]
  );

  const searchAlumni = useCallback(
    (query: string) => searchList(alumni, query),
    [alumni]
  );

  const todayCount = countAddedToday(alumni);

  return {
    alumni,
    loaded,
    addAlumni,
    removeAlumni,
    clearAll,
    isAdded,
    searchAlumni,
    totalCount: alumni.length,
    todayCount,
  };
}
