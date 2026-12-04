create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) > 0),
  phone text not null,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customer_profiles_phone_idx
  on public.customer_profiles (phone);

alter table public.customer_profiles enable row level security;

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
