create table if not exists public.product_likes (
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (product_id, user_id)
);

create index if not exists product_likes_product_id_idx
  on public.product_likes (product_id);

alter table public.product_likes enable row level security;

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

revoke all on public.product_likes from public, anon, authenticated;
grant select, insert, delete on public.product_likes to authenticated;
