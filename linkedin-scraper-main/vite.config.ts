import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { copyFileSync, mkdirSync, readdirSync, statSync } from "fs";

// Plugin to copy public assets (manifest, icons) to dist
function copyPublicAssets() {
  return {
    name: "copy-public-assets",
    closeBundle() {
      const src = resolve(__dirname, "public");
      const dest = resolve(__dirname, "dist");

      function copyDir(srcDir: string, destDir: string) {
        mkdirSync(destDir, { recursive: true });
        const entries = readdirSync(srcDir);
        for (const entry of entries) {
          const srcPath = resolve(srcDir, entry);
          const destPath = resolve(destDir, entry);
          if (statSync(srcPath).isDirectory()) {
            copyDir(srcPath, destPath);
          } else {
            copyFileSync(srcPath, destPath);
          }
        }
      }

      copyDir(src, dest);
    },
  };
}

// Entry keys are load-bearing: they name the emitted files (content.js,
// background.js, chunks/xlsx.js) and the CSS asset (assets/content.css)
// that the manifest and content script expect.
const ENTRIES = {
  content: "src/extension/content/index.tsx",
  background: "src/extension/background/index.ts",
  xlsx: "src/extension/xlsx-bundle.ts",
} as const;

type EntryName = keyof typeof ENTRIES;

// The production build runs ONCE PER ENTRY (`vite build --mode content`,
// then background, then xlsx — see package.json). With a single entry per
// pass, Rollup inlines all shared code (src/core, src/adapters) into that
// output instead of extracting a cross-entry chunk. That matters because
// MV3 loads content.js and background.js as CLASSIC scripts — a static
// `import` of a shared chunk would fail at runtime. Only the first pass
// clears dist/.
export default defineConfig(({ mode }) => {
  const single: EntryName | undefined = (Object.keys(ENTRIES) as EntryName[]).find(
    (k) => k === mode,
  );

  const input = single
    ? { [single]: resolve(__dirname, ENTRIES[single]) }
    : Object.fromEntries(
        (Object.keys(ENTRIES) as EntryName[]).map((k) => [
          k,
          resolve(__dirname, ENTRIES[k]),
        ]),
      );

  return {
    plugins: [react(), copyPublicAssets()],
    resolve: {
      alias: {
        "@": resolve(__dirname, "src"),
      },
    },
    build: {
      outDir: "dist",
      emptyOutDir: single ? single === "content" : true,
      rollupOptions: {
        // Keep the xlsx entry's exports — it is dynamically imported at runtime
        preserveEntrySignatures: "exports-only",
        input,
        output: {
          entryFileNames: (chunk) =>
            chunk.name === "xlsx" ? "chunks/xlsx.js" : "[name].js",
          chunkFileNames: "chunks/[name].js",
          assetFileNames: (assetInfo) => {
            if (assetInfo.name?.endsWith(".css")) return "assets/[name].[ext]";
            return "assets/[name].[hash].[ext]";
          },
        },
      },
    },
  };
});
