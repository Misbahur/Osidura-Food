create table if not exists public.discounts (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('product', 'category', 'all')),
  target_id text,
  discount_type text not null check (discount_type in ('percentage', 'amount')),
  value integer not null check (
    value > 0 and (discount_type <> 'percentage' or value <= 100)
  ),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (
    (scope = 'all' and target_id is null) or
    (scope in ('product', 'category') and target_id is not null and target_id <> '')
  )
);

create unique index if not exists discounts_scope_target_idx
  on public.discounts (scope, coalesce(target_id, ''));

alter table public.discounts enable row level security;

drop policy if exists "Public can read discounts" on public.discounts;
create policy "Public can read discounts"
  on public.discounts for select to anon, authenticated using (true);
drop policy if exists "Admins can manage discounts" on public.discounts;
create policy "Admins can manage discounts"
  on public.discounts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.discounts from public, anon, authenticated;
grant select on public.discounts to anon, authenticated;
grant insert, update, delete on public.discounts to authenticated;

update public.products set promo_price = null where promo_price is not null;

notify pgrst, 'reload schema';
