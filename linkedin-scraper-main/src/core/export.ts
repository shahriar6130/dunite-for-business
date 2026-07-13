// Export builders — pure data-to-text/rows transforms.
// This module is part of the portable core: no chrome.* APIs, no React.
// Download/file-writing mechanics belong to the host (see sidebar lib/utils.ts).

import type { Alumni } from "./types";

/** Column order shared by the CSV and Excel exports. */
export const EXPORT_HEADERS = [
  "Name",
  "Designation",
  "Company",
  "Profile Link",
  "Location",
  "Institute",
  "Degree",
  "Education Timeline",
  "Profile Picture",
  "Connection Degree",
] as const;

export function csvEscape(str: string): string {
  if (!str) return '""';
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Builds the CSV text (no BOM — a caller targeting Excel should prepend
 * "﻿" for UTF-8 compatibility).
 */
export function buildCsv(leads: Alumni[]): string {
  const rows = leads.map((l) => [
    csvEscape(l.name),
    csvEscape(l.designation),
    csvEscape(l.companyName),
    csvEscape(l.profileLink),
    csvEscape(l.location),
    csvEscape(l.educationInstitute),
    csvEscape(l.degree),
    csvEscape(l.educationTimeline),
    csvEscape(l.profilePicture),
    csvEscape(l.connectionDegree),
  ]);

  return [EXPORT_HEADERS.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

/** Rows for a spreadsheet writer (e.g. xlsx json_to_sheet). */
export function buildSheetRows(leads: Alumni[]): Record<string, string>[] {
  return leads.map((l) => ({
    Name: l.name,
    Designation: l.designation,
    Company: l.companyName,
    "Profile Link": l.profileLink,
    Location: l.location,
    Institute: l.educationInstitute,
    Degree: l.degree,
    "Education Timeline": l.educationTimeline,
    "Profile Picture": l.profilePicture,
    "Connection Degree": l.connectionDegree,
  }));
}
