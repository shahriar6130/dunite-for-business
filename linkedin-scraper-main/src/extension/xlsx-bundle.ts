// Built as its own entry (chunks/xlsx.js) and loaded on demand by
// exportExcel() via chrome.runtime.getURL — see utils.ts.
export { utils, writeFile } from "xlsx";
