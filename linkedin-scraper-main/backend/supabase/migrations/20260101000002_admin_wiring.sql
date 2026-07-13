-- ============================================================================
-- OPTIONAL — admin dashboard wiring for the scraped-profiles table
-- ============================================================================
-- Apply only if you are building a live admin view over the staging table:
-- 1. Admins may delete re-hosted photos, so removing a profile from your
--    dashboard can also clean up its Storage object (no orphans).
-- 2. Publish linkedin_scraped_profiles on the realtime publication, so an
--    admin table updates live when the extension syncs a profile.
-- Both changes are additive and idempotent. Requires is_scraper_admin()
-- from the first migration (with a real body, not the locked-down default).
-- ============================================================================

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'pp_admin_delete'
  ) then
    create policy pp_admin_delete on storage.objects
      for delete to authenticated
      using (
        bucket_id = 'profile-photos'
        and public.is_scraper_admin()
      );
  end if;
end $$;

-- postgres_changes respects RLS, so only admins receive these events.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'linkedin_scraped_profiles'
  ) then
    alter publication supabase_realtime add table public.linkedin_scraped_profiles;
  end if;
end $$;
