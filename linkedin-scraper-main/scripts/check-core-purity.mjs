// Enforces the core purity rule: src/core must not touch chrome.* APIs,
// UI libraries, or the adapter/extension layers. Runs as part of
// `npm run check:core` (which the build depends on).

import { readdirSync, readFileSync, statSync } from "fs";
import { join, relative } from "path";
import { fileURLToPath } from "url";

const root = fileURLToPath(new URL("..", import.meta.url));
const coreDir = join(root, "src", "core");

const RULES = [
  { pattern: /\bchrome\./, message: "chrome.* API reference" },
  {
    pattern: /from\s+["'](react|react-dom|framer-motion|lucide-react|xlsx)["'/]/,
    message: "UI/runtime library import",
  },
  {
    pattern: /from\s+["']@\/(adapters|extension)\//,
    message: "import from a non-core layer",
  },
];

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (/\.(ts|tsx)$/.test(entry)) yield full;
  }
}

let failed = false;
for (const file of walk(coreDir)) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    // Comments may legitimately mention chrome.* (e.g. the purity rule
    // itself) — only scan code.
    if (/^\s*(\*|\/\*)/.test(line)) return;
    const code = line.replace(/\/\/.*$/, "");
    for (const rule of RULES) {
      if (rule.pattern.test(code)) {
        console.error(
          `PURITY VIOLATION ${relative(root, file)}:${i + 1} — ${rule.message}\n  ${line.trim()}`,
        );
        failed = true;
      }
    }
  });
}

if (failed) {
  console.error("\nsrc/core must stay portable: no chrome.*, no React, no adapter/extension imports.");
  process.exit(1);
}
console.log("core purity check passed");
