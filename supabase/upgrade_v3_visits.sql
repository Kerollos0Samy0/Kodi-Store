-- ============================================================================
-- Kodi Store + Admin Kodi — Store Visitors Tracking Migration (V3)
-- Safe additive migration (run once in Supabase SQL Editor)
-- ============================================================================

create table if not exists public.store_visits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id text not null
    check (char_length(trim(session_id)) between 8 and 64),
  visitor_id text not null default ''
    check (char_length(visitor_id) <= 64),
  source text not null default 'direct'
    check (char_length(source) <= 40),
  device text not null default 'mobile'
    check (device in ('mobile', 'tablet', 'desktop')),
  landing_path text not null default '/'
    check (char_length(landing_path) <= 120)
);

create unique index if not exists store_visits_session_unique_idx on public.store_visits (session_id);
create index if not exists store_visits_created_at_idx on public.store_visits (created_at desc);

alter table public.store_visits enable row level security;

drop policy if exists "Public can log store visits only" on public.store_visits;
create policy "Public can log store visits only"
  on public.store_visits
  for insert
  to anon, authenticated
  with check (char_length(trim(session_id)) between 8 and 64);

drop policy if exists "Admins can read store visits" on public.store_visits;
create policy "Admins can read store visits"
  on public.store_visits
  for select
  to authenticated
  using (public.is_kodi_admin());

drop policy if exists "Admins can delete store visits" on public.store_visits;
create policy "Admins can delete store visits"
  on public.store_visits
  for delete
  to authenticated
  using (public.is_kodi_admin());

grant insert on table public.store_visits to anon;
grant select, insert, delete on table public.store_visits to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'store_visits'
  ) then
    alter publication supabase_realtime add table public.store_visits;
  end if;
end $$;
