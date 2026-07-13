// ── Deployment configuration ──────────────────────────────────────────────────
// This is the ONE file to edit when pointing the extension at a different
// backend deployment. See backend/INTEGRATION.md for the server side.
// ──────────────────────────────────────────────────────────────────────────────

/** DUNITE Ecosystem Supabase project — pre-filled so admins only enter the secret. */
export const DEFAULT_SUPABASE_URL = "https://sjpyksnmzmzoaaryoqrv.supabase.co";

/**
 * Public anon key (RLS-protected, safe to ship — the portal's browser bundle
 * carries the same key). Sent as the JWT so the Edge Function's JWT gate
 * passes; the actual auth is the x-scraper-secret header.
 */
export const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqcHlrc25tem16b2FhcnlvcXJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwNjE0NzAsImV4cCI6MjA3MTYzNzQ3MH0.qN1V8hCSWsL3bg0lPafEaHB9iD6zDz0P84Lw7-hkrzA";

/** Value recorded in the synced_by column of each upserted row. */
export const DEFAULT_SYNCED_BY = "chrome-extension";
