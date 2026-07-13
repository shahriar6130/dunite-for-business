// Pure helpers for the local Alumni collection.
// This module is part of the portable core: no chrome.* APIs, no React.

import type { Alumni, ProfileData } from "./types";

/**
 * Prepends a new lead unless one with the same profileLink exists.
 * Returns the (possibly unchanged) list and whether it was added.
 */
export function addUnique(
  list: Alumni[],
  data: ProfileData,
  now = Date.now(),
): { list: Alumni[]; added: boolean } {
  const exists = list.some((a) => a.profileLink === data.profileLink);
  if (exists) return { list, added: false };
  return { list: [{ ...data, addedAt: now }, ...list], added: true };
}

export function searchAlumni(list: Alumni[], query: string): Alumni[] {
  if (!query.trim()) return list;
  const q = query.toLowerCase();
  return list.filter(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.companyName.toLowerCase().includes(q) ||
      a.designation.toLowerCase().includes(q) ||
      a.location.toLowerCase().includes(q),
  );
}

export function countAddedToday(list: Alumni[], now = new Date()): number {
  return list.filter((a) => {
    const added = new Date(a.addedAt);
    return (
      added.getDate() === now.getDate() &&
      added.getMonth() === now.getMonth() &&
      added.getFullYear() === now.getFullYear()
    );
  }).length;
}
