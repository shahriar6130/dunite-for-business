-- ============================================================================
-- LinkedIn Scraped Profiles — staging table for the scraper extension
-- ============================================================================
-- Holds the raw scraped output so your app can review, search, and promote
-- individual profiles into its own domain tables.
--
-- Part of the LinkedIn scraper module's portable backend template.
-- See ../../INTEGRATION.md for deploy steps and adopter obligations.
-- ============================================================================

-- ── 0. Admin gate ────────────────────────────────────────────────────────────
-- !!! REPLACE THE BODY of this function with your app's admin check (e.g. a
-- role lookup against your users/roles tables). It defaults to FALSE so the
-- table ships locked down: rows are written by the service-role edge function
-- regardless of RLS; this function only gates dashboard/API reads and writes
-- by authenticated users.
create or replace function public.is_scraper_admin()
returns boolean
language sql
stable
set search_path to 'pg_catalog', 'public'
as $$
  select false
$$;

-- ── 1. linkedin_scraped_profiles ────────────────────────────────────────────
create table public.linkedin_scraped_profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text,
  company_name text,
  linkedin_url text not null unique,
  location text,
  education_institute text,
  degree text,
  education_timeline text,
  profile_picture_url text,          -- Supabase Storage URL (re-hosted)
  original_picture_url text,         -- Raw LinkedIn CDN URL
  connection_degree text,            -- "1st", "2nd", "3rd"
  synced_by text not null default 'anonymous',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index linkedin_scraped_profiles_name_idx on public.linkedin_scraped_profiles (name);
create index linkedin_scraped_profiles_company_idx on public.linkedin_scraped_profiles (company_name);
create index linkedin_scraped_profiles_location_idx on public.linkedin_scraped_profiles (location);
create index linkedin_scraped_profiles_created_idx on public.linkedin_scraped_profiles (created_at desc);

alter table public.linkedin_scraped_profiles enable row level security;

-- Admins can do everything
create policy lsp_admin_select on public.linkedin_scraped_profiles
  for select to authenticated
  using (public.is_scraper_admin());

create policy lsp_admin_insert on public.linkedin_scraped_profiles
  for insert to authenticated
  with check (public.is_scraper_admin());

create policy lsp_admin_update on public.linkedin_scraped_profiles
  for update to authenticated
  using (public.is_scraper_admin())
  with check (public.is_scraper_admin());

create policy lsp_admin_delete on public.linkedin_scraped_profiles
  for delete to authenticated
  using (public.is_scraper_admin());

-- ── 2. Storage bucket for re-hosted LinkedIn profile photos ─────────────────
-- If you change the bucket or folder, also change PHOTO_BUCKET/PHOTO_PREFIX
-- in the sync-linkedin-profile edge function.
insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', true)
on conflict (id) do nothing;

-- Anyone authenticated can upload to the linkedin/ folder
create policy pp_linkedin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = 'linkedin');

-- Public read for all profile photos
create policy pp_public_select on storage.objects
  for select to public
  using (bucket_id = 'profile-photos');

-- ── 3. Upsert function for the Edge Function (service-role gated) ───────────
create or replace function public.upsert_linkedin_profile(
  p_name text,
  p_linkedin_url text,
  p_designation text default null,
  p_company_name text default null,
  p_location text default null,
  p_education_institute text default null,
  p_degree text default null,
  p_education_timeline text default null,
  p_profile_picture_url text default null,
  p_original_picture_url text default null,
  p_connection_degree text default null,
  p_synced_by text default 'anonymous'
)
returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $$
declare
  v_row public.linkedin_scraped_profiles%rowtype;
begin
  insert into public.linkedin_scraped_profiles (
    name, designation, company_name, linkedin_url, location,
    education_institute, degree, education_timeline,
    profile_picture_url, original_picture_url, connection_degree, synced_by
  )
  values (
    p_name, p_designation, p_company_name, p_linkedin_url, p_location,
    p_education_institute, p_degree, p_education_timeline,
    p_profile_picture_url, p_original_picture_url, p_connection_degree, p_synced_by
  )
  on conflict (linkedin_url) do update set
    name = excluded.name,
    designation = excluded.designation,
    company_name = excluded.company_name,
    location = excluded.location,
    education_institute = excluded.education_institute,
    degree = excluded.degree,
    education_timeline = excluded.education_timeline,
    profile_picture_url = coalesce(excluded.profile_picture_url, public.linkedin_scraped_profiles.profile_picture_url),
    original_picture_url = excluded.original_picture_url,
    connection_degree = excluded.connection_degree,
    synced_by = excluded.synced_by,
    updated_at = now()
  returning * into v_row;

  return jsonb_build_object('success', true, 'id', v_row.id, 'name', v_row.name);
end;
$$;
