-- ============================================================================
-- portal_config — generic service-role-only key/value secret store
-- ============================================================================
-- The sync-linkedin-profile edge function reads the shared scraper secret
-- from the SCRAPER_SECRET env secret first; this table is the fallback for
-- projects whose role cannot set Edge Function env secrets (403 on the
-- secrets endpoint). Prefer the env secret when you can.
--
-- RLS is enabled with NO policies: anon/authenticated cannot read anything;
-- only the service role (which bypasses RLS) can — i.e. edge functions.
--
-- The table name is kept as `portal_config` so this migration and the
-- bundled edge function never drift apart.
-- ============================================================================

create table if not exists public.portal_config (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.portal_config enable row level security;

revoke all on public.portal_config from anon, authenticated;
