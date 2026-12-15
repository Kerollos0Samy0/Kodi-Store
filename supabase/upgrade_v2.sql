-- ============================================================================
-- Kodi Store & Admin — V2 Upgrade Migration (Safe to run on existing DB)
-- ============================================================================

-- 1. Support 'returned' status alongside cancelled/delivered
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check
  check (status in ('new', 'in_progress', 'shipped', 'delivered', 'returned', 'cancelled'));

-- 2. Server-side validation trigger for public store orders
create or replace function public.validate_store_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_phone text;
  elem jsonb;
  calc_sub numeric := 0;
  qty numeric;
  u_price numeric;
begin
  if jsonb_typeof(new.items) <> 'array' or jsonb_array_length(new.items) < 1 or jsonb_array_length(new.items) > 25 then
    raise exception 'Invalid order items';
  end if;

  if new.source = 'store' then
    clean_phone := regexp_replace(coalesce(new.customer_phone, ''), '\D', '', 'g');
    if clean_phone !~ '^(20|0)?1[0125][0-9]{8}$' then
      raise exception 'Invalid Egyptian mobile number';
    end if;

    for elem in select * from jsonb_array_elements(new.items)
    loop
      qty := coalesce((elem->>'quantity')::numeric, 0);
      u_price := coalesce((elem->>'unitPrice')::numeric, 0);
      if qty < 1 or qty > 20 or u_price < 500 then
        raise exception 'Invalid item quantity or price';
      end if;
      calc_sub := calc_sub + (qty * u_price);
    end loop;

    if abs(new.subtotal - calc_sub) > 1 or new.shipping_cost < 50 or abs(new.total - (new.subtotal + new.shipping_cost)) > 1 then
      raise exception 'Order total mismatch';
    end if;

    new.status := 'new';
    new.cost_amount := 0;
    new.deposit_paid := false;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_validate_store_order on public.orders;
create trigger trg_validate_store_order
  before insert on public.orders
  for each row
  execute function public.validate_store_order();

-- 3. Live OnePiece monthly slot counter RPC (zero customer PII exposed)
create or replace function public.get_onepiece_monthly_slots(p_total int default 15)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with used_cte as (
    select count(*)::int as used
    from public.orders
    where has_onepiece = true
      and status <> 'cancelled'
      and created_at >= date_trunc('month', now())
  )
  select jsonb_build_object(
    'total', greatest(p_total, 1),
    'used', used,
    'remaining', greatest(p_total - used, 0)
  )
  from used_cte;
$$;

grant execute on function public.get_onepiece_monthly_slots(int) to anon, authenticated;

-- 4. Enable Realtime notifications on orders for Admin Kodi
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;
