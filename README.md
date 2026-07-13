# DUNITE for Business

The business gateway to the Dhaka University network — companies onboard, post jobs
and scholarships, partner with clubs, and run sponsored campaigns across the DUNITE
app, website, and Facebook channels.

This is a [TanStack Start](https://tanstack.com/start) app (React 19) that deploys to
Cloudflare Workers. It uses [Bun](https://bun.com) for dependencies and scripts.

```bash
bun install      # install dependencies
bun run dev      # start the local site at http://localhost:8080
bun run build    # production build
```

---

## The LinkedIn Alumni feature (in plain English)

DUNITE wants a directory of Dhaka University alumni. Rather than ask people to type
their details in by hand, we **collect them from LinkedIn** and show them inside the
business dashboard. Three pieces work together:

```
   ┌──────────────────┐     ┌────────────────────┐     ┌──────────────────────┐
   │ 1. Chrome         │     │ 2. Supabase        │     │ 3. This website's    │
   │    extension      │ ──▶ │    (the database)  │ ──▶ │    dashboard         │
   │  "grab this       │sync │  stores each       │read │  "LinkedIn Alumni"   │
   │   profile"        │     │  profile safely    │     │   section shows them │
   └──────────────────┘     └────────────────────┘     └──────────────────────┘
      a person clicks           lives in the cloud          you just look at it
```

1. **The scraper extension** — a Chrome extension a team member installs. When they
   open someone's LinkedIn profile and click **Sync to DUNITE**, that person's name,
   role, company, education, location, and photo get saved to the shared database.
   Lives in [`linkedin-scraper-main/`](linkedin-scraper-main/).

2. **Supabase** — the cloud database that holds the collected profiles (in a table
   called `linkedin_scraped_profiles`) and re-hosts each profile photo. **For DUNITE
   this is already set up and running** — you don't need to build it. It only needs
   building from scratch for a brand-new project (see below).

3. **This dashboard** — the **LinkedIn Alumni** section in the sidebar (under
   *Talent*) reads the profiles back out and displays them as cards you can search.

Nothing here posts anything back to LinkedIn — it only reads public profile pages a
person is already looking at.

---

## How to get it working

There are two audiences. Pick the one that's you.

### A) "I just want to see the alumni in the dashboard" (this website)

The website needs **one secret** so it's allowed to read the database: the Supabase
*service-role key*. Think of it as a master password the server uses privately — it
is **never** shown to visitors' browsers.

**Where to find the key:** Supabase dashboard → your project → *Project Settings* →
*API* → copy the **`service_role`** key (a long string starting with `eyJ…`).

**For local testing (on your own computer):**

1. Copy the template: duplicate `.env.example` and rename the copy to `.env`.
2. Open `.env` and paste the key between the quotes:
   ```
   SUPABASE_SERVICE_ROLE_KEY="eyJ…your key…"
   ```
3. Run `bun run dev` and open http://localhost:8080.
4. Complete the short **Onboarding** flow (so a company exists), then in the
   dashboard sidebar click **LinkedIn Alumni**. You'll see whatever profiles have
   been synced so far.

> The `.env` file is private and ignored by Git, so your key never gets uploaded.

**For the live site (Cloudflare):** the same key is set once as a secret instead of
a file. A developer runs:
```bash
wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```
Until that's done, the section politely shows *"Backend not connected yet."*

### B) "I want to collect profiles" (the Chrome extension)

1. Get the extension's `dist/` folder. A developer produces it once with:
   ```bash
   cd linkedin-scraper-main
   npm install
   npm run build      # creates the dist/ folder
   ```
   (Or use the prebuilt `linkedin-alumni-scraper-v2.zip` if a teammate shares it.)
2. In Chrome, go to `chrome://extensions`, turn on **Developer mode** (top-right),
   click **Load unpacked**, and choose the **`dist`** folder.
3. Open any `linkedin.com/in/…` profile. A small blue tab with a people icon appears
   on the right edge — click it to open the sidebar.
4. First time only: click the **gear icon** and paste the **sync secret** (ask a
   DUNITE admin for it — the database URL is already filled in).
5. Click **Sync to DUNITE**. Done — that profile now appears in the dashboard.

Full extension details (for developers): [`linkedin-scraper-main/README.md`](linkedin-scraper-main/README.md).

---

## Setting up the database from scratch (only for a new project)

DUNITE's database is already live, so **skip this** unless you're standing up a
completely new deployment. The scraper ships a ready-to-deploy backend template
(database table, storage for photos, and the sync endpoint). Follow the step-by-step
guide here: [`linkedin-scraper-main/backend/INTEGRATION.md`](linkedin-scraper-main/backend/INTEGRATION.md).

In short, it involves: deploying the template to a Supabase project, setting a shared
"sync secret" the extension will use, and pointing the extension at your project URL
(one file: `linkedin-scraper-main/src/extension/config.ts`).

---

## Where things live

| What | Where |
| --- | --- |
| Dashboard UI (incl. LinkedIn Alumni section) | [`src/routes/dashboard.tsx`](src/routes/dashboard.tsx) |
| Server code that reads the profiles | [`src/lib/scraped-profiles.ts`](src/lib/scraped-profiles.ts) |
| The Chrome extension | [`linkedin-scraper-main/`](linkedin-scraper-main/) |
| Database + endpoint template | [`linkedin-scraper-main/backend/`](linkedin-scraper-main/backend/) |
| The one secret the website needs | `.env` (local) / Cloudflare secret (live) — template in `.env.example` |

---

## A note on privacy

The `/dashboard` page currently has **no login gate**, so anyone who has the address
can see the synced profiles. Before sharing the live site publicly, put the dashboard
(or at least this section) behind a sign-in check. Only collect and store profile
data with a lawful basis and in line with LinkedIn's terms and applicable privacy law.
