-- Reviews table (idempotent)
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  product_id bigint references public.products(id) on delete cascade,
  user_id uuid references auth.users(id),
  user_name text,
  rating int check (rating between 1 and 5),
  comment text,
  created_at timestamptz default now()
);

alter table public.reviews enable row level security;

drop policy if exists "reviews public read" on public.reviews;
drop policy if exists "reviews auth insert" on public.reviews;
drop policy if exists "reviews self delete" on public.reviews;

create policy "reviews public read" on public.reviews for select using (true);
create policy "reviews auth insert" on public.reviews for insert with check (auth.uid() = user_id);
create policy "reviews self delete" on public.reviews for delete using (auth.uid() = user_id);