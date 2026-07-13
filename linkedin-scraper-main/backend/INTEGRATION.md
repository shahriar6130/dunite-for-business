# Backend Integration Guide

This folder is the **portable ingestion backend** for the LinkedIn scraper
module. Drop it into any Supabase project and the extension (or any other
client of the core sync API) can push scraped profiles into it.

> The DUNITE deployment keeps its own copy of these files in the admin repo's
> `supabase/` directory — that copy is the deployed source of truth for
> DUNITE. This folder is the genericized template for **new** systems.

## What it does

- **`linkedin_scraped_profiles`** — staging table for raw scraped output
  (unique on `linkedin_url`), for your app to review and promote into its
  own domain tables.
- **`sync-linkedin-profile`** — Deno Edge Function: authenticates via shared
  secret, re-hosts the profile photo into Storage, and upserts the row via
  the `upsert_linkedin_profile` RPC (security definer; keeps an existing
  photo when a re-sync arrives without one).
- **`profile-photos`** Storage bucket (public read) with photos at
  `linkedin/<sha256(profileLink)[:16]>.jpg`, keyed on the profile URL so
  re-syncs overwrite in place.
- **`portal_config`** — service-role-only key/value store, used as fallback
  storage for the shared secret when env secrets can't be set.

## Wire contract

```
POST {SUPABASE_URL}/functions/v1/sync-linkedin-profile
```

Headers:

| Header             | Value                                              |
| ------------------ | -------------------------------------------------- |
| `Content-Type`     | `application/json`                                 |
| `Authorization`    | `Bearer <anon key>` — passes the platform JWT gate |
| `apikey`           | `<anon key>`                                       |
| `x-scraper-secret` | the shared secret — this is the **actual auth**    |

(For deployments without the JWT gate, the secret may travel as the Bearer
token instead; `x-scraper-secret` wins when both are present.)

Body — `ProfilePayload` (defined in the extension at `src/core/types.ts` and
mirrored in this function; **keep the two in sync**):

```jsonc
{
  "name": "Jane Doe",                    // required
  "profileLink": "https://www.linkedin.com/in/janedoe", // required, dedupe key
  "designation": "Software Engineer",
  "companyName": "Acme Corp",
  "location": "Dhaka, Bangladesh",
  "educationInstitute": "University of Dhaka",
  "degree": "BSc, Computer Science",
  "educationTimeline": "2015 - 2019",
  "profilePicture": "https://media.licdn.com/...", // raw CDN URL
  "profilePictureBase64": "…",           // preferred: bytes fetched browser-side
  "profilePictureType": "image/jpeg",
  "connectionDegree": "1st",
  "syncedBy": "chrome-extension"
}
```

Why base64? LinkedIn CDN URLs are **signed and reject datacenter IPs** — the
server usually cannot fetch them. The client must download the image in the
browser context and ship the bytes. The function still tries a server-side
fetch of `profilePicture` as a fallback, and the row is upserted with or
without a photo.

URL normalization: the server normalizes `profileLink`
(`trim → strip ?query/#hash → strip trailing slashes → lowercase`). Clients
should send the same normalized form (the core's `normalizeProfileUrl` and
the scrape function already do).

Responses:

| Status | Body                                            |
| ------ | ----------------------------------------------- |
| 200    | `{ "success": true, "id": "<uuid>", "name": "…" }` |
| 400    | `{ "error": "Invalid JSON body" \| "name and profileLink are required" }` |
| 401    | `{ "error": "Unauthorized" }`                   |
| 405    | `{ "error": "Method not allowed" }`             |
| 500    | `{ "error": "Database upsert failed", "detail": "…" }` |

## Deploy

From a directory containing this `supabase/` folder (or after copying its
contents into your project's `supabase/`):

```sh
supabase db push                                  # or run the migrations
supabase functions deploy sync-linkedin-profile
supabase secrets set SCRAPER_SECRET=<your-secret> # preferred
```

If your role cannot set env secrets, insert the fallback row instead (as
service role):

```sql
insert into portal_config (key, value) values ('scraper_secret', '<your-secret>')
on conflict (key) do update set value = excluded.value, updated_at = now();
```

## Adopter obligations

1. **Implement `is_scraper_admin()`** — the first migration creates it
   returning `false` (locked down). Replace its body with your app's admin
   check; it gates all dashboard/API reads of the staging table and the
   optional photo-delete policy. The edge function writes via service role
   regardless.
2. **Bucket/prefix** — to store photos elsewhere, change `PHOTO_BUCKET` /
   `PHOTO_PREFIX` at the top of the function AND the bucket/policies in the
   first migration.
3. **Optional migration** — `20260101000002_admin_wiring.sql` (realtime
   publication + admin photo delete) is only for live admin dashboards; skip
   it otherwise.

## Pointing the extension at your deployment

1. Edit `src/extension/config.ts` in the extension package:
   `DEFAULT_SUPABASE_URL` and `SUPABASE_ANON_KEY`.
2. Build and load the extension, then enter the scraper secret via the gear
   icon in the sidebar (stored in `chrome.storage.local`).

## Keeping the contract in sync

`ProfilePayload` exists in two places by necessity (Deno can't import the
extension's TS): `src/core/types.ts` and this function's `index.ts`. If you
change one, change the other — and update this document. The extension's
test suite locks the payload key set (`src/core/__tests__/sync.test.ts`).
