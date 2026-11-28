-- Admin support (idempotent)
alter table public.profiles add column if not exists is_admin boolean default false;

drop policy if exists "admins manage products" on public.products;
drop policy if exists "admins manage categories" on public.categories;
drop policy if exists "admins manage orders" on public.orders;

create policy "admins manage products" on public.products for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
);
create policy "admins manage categories" on public.categories for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
);
create policy "admins manage orders" on public.orders for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
);