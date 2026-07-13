# LinkedIn Alumni Scraper

Chrome extension that collects alumni from LinkedIn profile pages and syncs
them to a Supabase backend (DUNITE's deployment reviews them at
`/admin/linkedin` in the business portal).

The package is built as a **portable module**: a pure scraping/sync core with
zero Chrome or React dependencies, a thin Chrome adapter layer, the extension
UI shell, and a bundled backend template — so the scraper can be re-hosted in
another extension, a Playwright/Node pipeline, or a different backend with
minimal effort. See the [Integration guide](#integration-guide).

## Install (for teammates)

1. Get `linkedin-alumni-scraper-v2.zip` (or the `dist/` folder) and unzip it.
2. Open `chrome://extensions`, enable **Developer mode** (top right).
3. Click **Load unpacked** and select the **`dist`** folder — the folder that
   directly contains `manifest.json`. Never load the repo root; it has no
   manifest and Chrome will refuse it.
4. Visit any `linkedin.com/in/...` profile. A blue tab with a people icon
   appears on the right edge at mid-height — click it to open the sidebar.
5. First time only: click the **gear icon** in the sidebar header and paste
   the sync secret (ask an admin; it lives in `.env.local.scraper` in the
   DUNITE-Admin repo). The Supabase URL is pre-filled.

## Usage

- **Sync to DUNITE** pushes the profile you're viewing to the backend. The
  profile photo is downloaded in your browser and re-hosted in Supabase
  Storage. Re-syncing the same profile updates the existing row.
- **Add Alumni** keeps a local collection you can export as CSV/Excel —
  independent of the backend sync.
- The profile preview shows exactly what will be synced. LinkedIn renders
  lazily, so the scraper polls for a few seconds after the page loads; if a
  field is missing, wait a moment and hit retry.

## Development

```bash
npm install
npm run build       # purity gate + tsc + three per-entry vite builds → dist/
npm test            # vitest suite for the core (contract + serialization locks)
npm run check:core  # purity gate alone
```

Load `dist/` as an unpacked extension. After rebuilding, click the reload
icon on the extension card — already-open LinkedIn tabs get the new copy
injected automatically (no manual refresh needed since v2.1).

## Architecture

Dependencies point strictly downward — `core` imports nothing from the layers
above it (enforced by `npm run check:core`, which the build runs first):

```
src/extension/   Chrome extension shell (content script, service worker, React sidebar)
      │  imports
      ▼
src/adapters/chrome/   chrome.storage / messaging / xlsx-chunk adapters
      │  implements ports from
      ▼
src/core/   PURE, PORTABLE — no chrome.*, no React
```

- **`src/core/`** — the module's public API (`core/index.ts`):
  - `types.ts` — `ProfileData`, `Alumni`, and `ProfilePayload` (the wire
    contract, mirrored in the backend function), plus storage-key constants.
  - `ports.ts` — `KeyValueStore`, `ImageFetcher`, `ScrapeRunner`: the three
    interfaces a host implements.
  - `scrape.ts` — `scrapeProfileFromDOM()` (see constraint below),
    `scoreProfile`, `pollProfileScrape` (LinkedIn renders lazily; the poll
    loop keeps the best-scoring attempt), `normalizeProfileUrl`.
  - `export.ts` — CSV/sheet-row builders. `sync.ts` — the backend client +
    stored-config helpers. `collection.ts` — local lead-list helpers.
- **`src/adapters/chrome/`** — `storage.ts` (KeyValueStore over
  `chrome.storage.local`), `messaging.ts` (typed message constants,
  `requestScrape`, `fetchImageViaBackground`), `xlsx.ts` (loads the xlsx
  chunk by extension URL).
- **`src/extension/`** — `config.ts` (**the one file to edit when
  retargeting deployments**: Supabase URL + anon key), `content/` (Shadow
  DOM sidebar injection), `background/` (service worker: script injection
  into MAIN world, photo download — needs the `media.licdn.com` host
  permission — and SPA-nav detection), `sidebar/` (React UI).
- **`backend/`** — self-contained Supabase ingestion template (edge
  function + migrations) with deploy docs in
  [backend/INTEGRATION.md](backend/INTEGRATION.md). DUNITE's live copy is in
  the admin repo's `supabase/`; this one is for new systems.

### The serialization constraint (do not break)

`scrapeProfileFromDOM` is injected into pages via
`chrome.scripting.executeScript({ func })` — it is **stringified and
re-evaluated**, so it must stay a single self-contained function with no
references to imports or module-scope helpers. Everything it needs is defined
inside its own body. A vitest test re-evaluates it through
`new Function(fn.toString())` and fails on any outer binding.

### Why the build runs once per entry

`content.js` and `background.js` are loaded by MV3 as **classic scripts** —
they cannot execute static `import` statements. A single multi-entry build
would extract the shared `src/core` code into a cross-entry chunk and break
both at runtime. `npm run build` therefore builds each entry separately
(`vite build --mode content|background|xlsx`) so shared code is inlined.

## Integration guide

How to copy this into a new codebase. There are three levels of reuse — pick
the smallest one that fits, then wire up the backend (last section).

### Level 1 — the whole extension, new home

The package is fully self-contained: its own `package.json`, Vite config,
tsconfigs, tests, and backend template. Nothing in it imports from outside
the folder.

1. Copy the entire `linkedin-scraper-main/` folder into the new repo
   (skip `dist/` and `node_modules/` — they're regenerated).
2. `npm install && npm run build && npm test` — all green means the copy
   is intact.
3. Retarget it: edit `src/extension/config.ts` (Supabase URL + anon key).
   **That is the only deployment-specific file** — nothing else in `src/`
   mentions a concrete backend.
4. Deploy the backend template (below), load `dist/` unpacked, paste the
   sync secret via the sidebar's gear icon.

### Level 2 — just the logic (Node, Playwright, a web app, another tool)

`src/core/` is the portable module: **zero runtime dependencies, no
chrome.\*, no React, and only relative `./` imports** — copy the folder into
any TypeScript codebase and it compiles as-is, no path-alias or bundler
setup needed.

1. Copy `src/core/` (7 source files). Keep `__tests__/` if you run vitest —
   the tests need only the `vitest` + `jsdom` devDeps and lock the wire
   contract + the serialization constraint for you.
2. Implement whichever ports (`src/core/ports.ts`) your use case needs:
   - `ScrapeRunner` — how a scrape attempt reaches a LinkedIn page.
   - `ImageFetcher` — must fetch the photo **in browser context** (see
     Gotchas: LinkedIn CDN rejects server-side fetches).
   - `KeyValueStore` — over a `Map`, fs, a DB… only needed if you reuse the
     stored-config / synced-links / collection helpers.
3. Wire it up. Playwright example:

```ts
import {
  scrapeProfileFromDOM, pollProfileScrape, syncProfile,
} from "./core";

const { profile, error } = await pollProfileScrape({
  // the function is self-contained, so page.evaluate can serialize it
  runScrape: () => page.evaluate(scrapeProfileFromDOM),
});
if (!profile) throw new Error(error ?? "scrape failed");

await syncProfile(profile, {
  supabaseUrl, anonKey, scraperSecret,
  // Photo bytes must come from browser context, e.g.:
  fetchImage: async (url) => page.evaluate(fetchAsBase64, url),
});
```

### Level 3 — another extension or a different UI on the same platform

Copy `src/core/` **and** `src/adapters/chrome/` (3 files: storage,
messaging, xlsx). Two caveats:

- The adapters import core via the `@/` alias — either configure
  `@ → src` in your tsconfig/bundler or rewrite the five `@/core/...`
  imports to relative ones.
- If you bundle with Vite for MV3, read
  [Why the build runs once per entry](#why-the-build-runs-once-per-entry)
  first — a naive multi-entry build produces broken classic scripts.

The sidebar UI (`src/extension/sidebar/`) carries over too if you want it,
but it drags in React/framer-motion/lucide and expects the Shadow-DOM
injection from `src/extension/content/`.

### The backend side (all levels)

Whatever consumes the sync needs an endpoint speaking the `ProfilePayload`
contract. Two options:

- **Deploy the bundled template**: `backend/supabase/` is a complete
  Supabase setup (table + RLS, storage bucket, config table, edge
  function). Follow the deploy steps in
  [backend/INTEGRATION.md](backend/INTEGRATION.md), then replace the body
  of `is_scraper_admin()` in the first migration with your app's real
  admin check — it ships as `false` (locked down) on purpose.
- **Implement the contract on your own stack**: INTEGRATION.md is the
  source of truth — endpoint shape, the four request headers, the payload
  JSON with field notes, and response shapes. The vitest contract test
  (`src/core/__tests__/sync.test.ts`) locks the payload keys, so drift
  shows up as a test failure, not a production surprise.

### Post-copy checklist

- `npm test` passes (wire-contract + serialization locks).
- You did **not** rename the storage keys in `src/core/types.ts` or the
  Vite input keys — both are load-bearing (see Gotchas).
- Any change to `scrapeProfileFromDOM` kept it fully self-contained (the
  serialization test fails otherwise).

## Gotchas (learned the hard way)

- LinkedIn CDN photo URLs are **signed** — never rewrite their size segment,
  and servers can't fetch them (403). Photos must travel as bytes from the
  browser.
- Vite tree-shakes extra JS entries to empty files unless
  `preserveEntrySignatures: "exports-only"` is set (see `vite.config.ts`,
  used for the lazily-loaded xlsx chunk).
- Content scripts resolve relative `import()` against the page origin, so
  runtime chunks load via `chrome.runtime.getURL` and must be listed in
  `web_accessible_resources`.
- Vite input keys are load-bearing: the `content` key names both
  `content.js` and `assets/content.css` (fetched by name in the content
  script). Don't rename them.
- Storage keys (`alumni_leads`, `dunite_sync_config`,
  `synced_profile_links`) are pinned in `src/core/types.ts` — changing them
  wipes existing users' collections.
