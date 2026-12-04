create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) > 0),
  phone text not null,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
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

create or replace function public.sync_customer_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_name text := nullif(btrim(new.raw_user_meta_data ->> 'full_name'), '');
  profile_email text := nullif(btrim(new.raw_user_meta_data ->> 'contact_email'), '');
begin
  if new.phone is not null and profile_name is not null then
    insert into public.customer_profiles (user_id, full_name, phone, contact_email)
    values (new.id, profile_name, new.phone, profile_email)
    on conflict (user_id) do update
    set
      full_name = excluded.full_name,
      phone = excluded.phone,
      contact_email = excluded.contact_email,
      updated_at = now();
  else
    delete from public.customer_profiles where user_id = new.id;
  end if;

  return new;
end;
$$;

revoke all on function public.sync_customer_profile() from public, anon, authenticated;

drop trigger if exists sync_customer_profile_on_auth_user_change on auth.users;
create trigger sync_customer_profile_on_auth_user_change
  after insert or update of phone, raw_user_meta_data on auth.users
  for each row execute function public.sync_customer_profile();

insert into public.customer_profiles (user_id, full_name, phone, contact_email)
select
  id,
  btrim(raw_user_meta_data ->> 'full_name'),
  phone,
  nullif(btrim(raw_user_meta_data ->> 'contact_email'), '')
from auth.users
where phone is not null
  and nullif(btrim(raw_user_meta_data ->> 'full_name'), '') is not null
on conflict (user_id) do update
set
  full_name = excluded.full_name,
  phone = excluded.phone,
  contact_email = excluded.contact_email,
  updated_at = now();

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

create table if not exists public.product_likes (
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (product_id, user_id)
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
create index if not exists customer_profiles_phone_idx
  on public.customer_profiles (phone);
create index if not exists product_likes_product_id_idx
  on public.product_likes (product_id);
create unique index if not exists discounts_scope_target_idx
  on public.discounts (scope, coalesce(target_id, ''));

alter table public.admin_users enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.discounts enable row level security;
alter table public.product_likes enable row level security;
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

drop policy if exists "Users can read their own product likes" on public.product_likes;
create policy "Users can read their own product likes"
  on public.product_likes for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "Users can add their own product likes" on public.product_likes;
create policy "Users can add their own product likes"
  on public.product_likes for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "Users can remove their own product likes" on public.product_likes;
create policy "Users can remove their own product likes"
  on public.product_likes for delete to authenticated
  using (user_id = auth.uid());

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

drop policy if exists "Customers can read their own profile" on public.customer_profiles;
create policy "Customers can read their own profile"
  on public.customer_profiles for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "Admins can read customer profiles" on public.customer_profiles;
create policy "Admins can read customer profiles"
  on public.customer_profiles for select to authenticated
  using (public.is_admin());

revoke all on public.customer_profiles from public, anon, authenticated;
grant select on public.customer_profiles to authenticated;
revoke all on public.admin_users, public.categories, public.products, public.discounts, public.site_settings
  from public, anon, authenticated;
grant select on public.categories, public.products, public.discounts, public.site_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.discounts, public.site_settings to authenticated;
grant select on public.admin_users to authenticated;
revoke all on public.product_likes from public, anon, authenticated;
grant select, insert, delete on public.product_likes to authenticated;

create or replace function public.get_product_like_counts()
returns table (product_id uuid, like_count integer)
language sql
stable
security definer
set search_path = public
as $$
  select likes.product_id, count(*)::integer
  from public.product_likes as likes
  group by likes.product_id;
$$;

revoke all on function public.get_product_like_counts() from public;
grant execute on function public.get_product_like_counts() to anon, authenticated;

-- After creating the admin in Supabase Auth, add their UUID and email:
-- insert into public.admin_users (user_id, email)
-- values ('AUTH_USER_UUID', 'admin@example.com');
