import type { Alumni } from "@/core/types";
import { buildCsv } from "@/core/export";
import { exportExcelChrome } from "@/adapters/chrome/xlsx";

export function exportCSV(leads: Alumni[]) {
  // Add BOM for Excel UTF-8 compatibility
  const blob = new Blob(["﻿" + buildCsv(leads)], {
    type: "text/csv;charset=utf-8;",
  });
  downloadBlob(blob, `linkedin-alumni-${Date.now()}.csv`);
}

export async function exportExcel(leads: Alumni[]) {
  await exportExcelChrome(leads);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function truncate(str: string, max: number): string {
  if (!str) return "";
  return str.length > max ? str.substring(0, max) + "..." : str;
}

export function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
