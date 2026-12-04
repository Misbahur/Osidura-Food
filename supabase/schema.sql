create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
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

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.categories (
  id text primary key,
  name jsonb not null,
  description jsonb not null default '{"id":"","en":""}'::jsonb,
  icon text not null default '🍽️',
  active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.products (
  id uuid primary key,
  slug text not null unique,
  category_id text not null references public.categories (id) on update cascade on delete restrict,
  name jsonb not null,
  description jsonb not null,
  price integer not null check (price >= 0),
  promo_price integer check (promo_price is null or (promo_price > 0 and promo_price < price)),
  image text not null,
  available boolean not null default true,
  tags text[] not null default '{}'
);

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

create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  name text not null,
  tagline jsonb not null,
  address text not null,
  city text not null,
  whatsapp text not null,
  instagram text not null,
  maps_url text not null,
  open_hours jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_available_idx on public.products (available);
create unique index if not exists discounts_scope_target_idx
  on public.discounts (scope, coalesce(target_id, ''));

alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.discounts enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select to anon, authenticated using (true);
drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
  on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select to anon, authenticated using (true);
drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read discounts" on public.discounts;
create policy "Public can read discounts"
  on public.discounts for select to anon, authenticated using (true);
drop policy if exists "Admins can manage discounts" on public.discounts;
create policy "Admins can manage discounts"
  on public.discounts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings"
  on public.site_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can read their own admin record" on public.admin_users;
create policy "Admins can read their own admin record"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

revoke all on public.admin_users, public.categories, public.products, public.discounts, public.site_settings
  from public, anon, authenticated;
grant select on public.categories, public.products, public.discounts, public.site_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.discounts, public.site_settings to authenticated;
grant select on public.admin_users to authenticated;

-- After creating the admin in Supabase Auth, add their UUID and email:
-- insert into public.admin_users (user_id, email)
-- values ('AUTH_USER_UUID', 'admin@example.com');
