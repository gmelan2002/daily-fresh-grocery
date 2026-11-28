-- RESET: drop existing tables (safe, no data yet) then recreate
-- Run in Supabase SQL Editor

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

drop table if exists public.order_items cascade;
drop table if exists public.orders cascade;
drop table if exists public.products cascade;
drop table if exists public.categories cascade;
drop table if exists public.profiles cascade;

-- Now recreate (same as supabase_schema.sql)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  created_at timestamptz default now()
);

create table public.categories (
  id text primary key,
  name text not null,
  icon text,
  image text
);

create table public.products (
  id bigint primary key,
  name text not null,
  category text references public.categories(id),
  price numeric not null,
  unit text,
  image text,
  rating numeric,
  stock int default 0,
  description text
);

create table public.orders (
  id text primary key,
  user_id uuid references auth.users(id),
  total numeric not null,
  customer_name text,
  customer_address text,
  customer_phone text,
  status text default 'Placed',
  created_at timestamptz default now()
);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id text references public.orders(id) on delete cascade,
  product_id bigint,
  product_name text,
  price numeric,
  qty int
);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "categories public read" on public.categories for select using (true);
create policy "products public read" on public.products for select using (true);

create policy "profiles self read" on public.profiles for select using (auth.uid() = id);
create policy "profiles self update" on public.profiles for update using (auth.uid() = id);
create policy "profiles self insert" on public.profiles for insert with check (auth.uid() = id);

create policy "orders self read" on public.orders for select using (auth.uid() = user_id);
create policy "orders self insert" on public.orders for insert with check (auth.uid() = user_id or user_id is null);

create policy "order_items read via order" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or o.user_id is null))
);
create policy "order_items insert via order" on public.order_items for insert with check (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or o.user_id is null))
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)), new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();