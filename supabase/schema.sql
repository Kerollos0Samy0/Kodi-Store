-- ============================================================================
-- Kodi Store + Kodi Admin — Supabase Schema & Strict Security (RLS)
-- ============================================================================
-- 1) Public storefront (anon / publishable key) can ONLY INSERT new orders
--    and upload compressed OnePiece artwork files (cannot read/edit/delete).
-- 2) Only authenticated users listed in public.admin_users can read/manage
--    orders, costs, business expenses, and view/download/delete artworks.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Admin allowlist table (link to Supabase Auth user UUID)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Admins can read own membership" on public.admin_users;
create policy "Admins can read own membership"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Security-definer helper so RLS policies can verify admin membership cleanly
create or replace function public.is_kodi_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- 2. Orders table (text-only lightweight JSON items — zero image bloat in DB)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'shipped', 'delivered', 'cancelled')),
  customer_name text not null
    check (char_length(trim(customer_name)) between 2 and 120),
  customer_phone text not null
    check (char_length(trim(customer_phone)) between 6 and 40),
  governorate text not null default '',
  address text not null
    check (char_length(trim(address)) between 3 and 300),
  payment_method text not null default '',
  notes text not null default '',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null check (subtotal >= 0),
  shipping_cost numeric not null default 0 check (shipping_cost >= 0),
  total numeric not null check (total >= 0),
  cost_amount numeric not null default 0 check (cost_amount >= 0),
  deposit_amount numeric not null default 0 check (deposit_amount >= 0),
  deposit_paid boolean not null default false,
  has_onepiece boolean not null default false,
  source text not null default 'store' check (source in ('store', 'manual')),
  lang text not null default 'ar'
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

alter table public.orders enable row level security;

drop policy if exists "Public can insert store orders only" on public.orders;
create policy "Public can insert store orders only"
  on public.orders
  for insert
  to anon, authenticated
  with check (
    status = 'new'
    and source = 'store'
    and cost_amount = 0
    and deposit_paid = false
  );

drop policy if exists "Admins can select all orders" on public.orders;
create policy "Admins can select all orders"
  on public.orders
  for select
  to authenticated
  using (public.is_kodi_admin());

drop policy if exists "Admins can insert manual orders" on public.orders;
create policy "Admins can insert manual orders"
  on public.orders
  for insert
  to authenticated
  with check (public.is_kodi_admin());

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders
  for update
  to authenticated
  using (public.is_kodi_admin())
  with check (public.is_kodi_admin());

drop policy if exists "Admins can delete orders" on public.orders;
create policy "Admins can delete orders"
  on public.orders
  for delete
  to authenticated
  using (public.is_kodi_admin());

-- 3. Expenses table for business accounting (strictly admin-only)
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  expense_date date not null default current_date,
  category text not null default 'production'
    check (category in ('production', 'printing', 'packaging', 'ads', 'shipping', 'other')),
  title text not null check (char_length(trim(title)) between 1 and 160),
  amount numeric not null check (amount >= 0),
  notes text not null default ''
);

create index if not exists expenses_date_idx on public.expenses (expense_date desc);

alter table public.expenses enable row level security;

drop policy if exists "Admins can manage expenses" on public.expenses;
create policy "Admins can manage expenses"
  on public.expenses
  for all
  to authenticated
  using (public.is_kodi_admin())
  with check (public.is_kodi_admin());

-- 4. Private Storage Bucket for compressed OnePiece custom artworks (2 MB limit)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'onepiece-artworks',
  'onepiece-artworks',
  false,
  2097152,
  array['image/png', 'image/webp', 'image/jpeg']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/png', 'image/webp', 'image/jpeg'];

drop policy if exists "Public can upload OnePiece artworks only" on storage.objects;
create policy "Public can upload OnePiece artworks only"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'onepiece-artworks');

drop policy if exists "Admins can view OnePiece artworks" on storage.objects;
create policy "Admins can view OnePiece artworks"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'onepiece-artworks' and public.is_kodi_admin());

drop policy if exists "Admins can delete OnePiece artworks" on storage.objects;
create policy "Admins can delete OnePiece artworks"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'onepiece-artworks' and public.is_kodi_admin());

-- 5. Explicit table & schema grants (required when auto-grant is disabled)
grant usage on schema public to anon, authenticated;
grant select on table public.admin_users to authenticated;
grant insert on table public.orders to anon;
grant select, insert, update, delete on table public.orders to authenticated;
grant select, insert, update, delete on table public.expenses to authenticated;
