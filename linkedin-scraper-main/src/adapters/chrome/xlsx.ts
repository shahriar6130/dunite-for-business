// Excel export for the extension. The sheet data comes from the core;
// only loading the xlsx chunk by extension URL is chrome-specific.

import type { Alumni } from "@/core/types";
import { buildSheetRows } from "@/core/export";

export async function exportExcelChrome(leads: Alumni[]) {
  // Content scripts resolve bare relative imports against the page origin
  // (linkedin.com), so the chunk must be loaded via its extension URL.
  const XLSX = (await import(
    /* @vite-ignore */ chrome.runtime.getURL("chunks/xlsx.js")
  )) as Pick<typeof import("xlsx"), "utils" | "writeFile">;
  const ws = XLSX.utils.json_to_sheet(buildSheetRows(leads));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Alumni");
  XLSX.writeFile(wb, `linkedin-alumni-${Date.now()}.xlsx`);
}
