-- The café's data, and who may see or change it.
-- Items are hidden, never deleted, so nobody has permission to delete them.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  image_path text not null,
  image_position text,
  sort_order integer not null
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid not null references public.categories (id),
  name text not null check (name <> ''),
  description text not null default '',
  price_cents integer check (price_cents > 0),
  ingredients text[] not null default '{}',
  allergens text[] not null default '{}',
  temperatures text[] not null default '{}' check (temperatures <@ array['hot', 'cold']),
  sweetness text check (sweetness in ('not sweet', 'lightly sweet', 'sweet', 'very sweet', 'savoury')),
  caffeine text check (caffeine in ('none', 'very low', 'low', 'medium', 'high')),
  assistant_notes text not null default '',
  search_terms text[] not null default '{}',
  image_path text,
  is_published boolean not null default false,
  featured_rank integer check (featured_rank > 0), -- place on the homepage; empty means not featured
  sold_out_on date, -- sold out on this date only, in Cambodia time
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint ready_to_publish check (
    not is_published or (description <> '' and price_cents is not null and cardinality(ingredients) > 0)
  )
);

create index on public.menu_items (category_id);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger set_updated_at before update on public.menu_items
for each row execute function public.set_updated_at();

create table public.opening_hours (
  weekday integer primary key check (weekday between 1 and 7), -- 1 is Monday
  opens_at time not null,
  closes_at time not null,
  is_closed boolean not null default false,
  check (closes_at > opens_at)
);

-- Having an account isn't enough to edit. Managers are added here by hand.
create table public.managers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.chat_usage (
  visitor_key text not null,
  window_start timestamptz not null,
  question_count integer not null default 0,
  primary key (visitor_key, window_start)
);

-- Start from no access at all, then allow only what each person needs.
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.opening_hours enable row level security;
alter table public.managers enable row level security;
alter table public.chat_usage enable row level security;

revoke all on public.categories, public.menu_items, public.opening_hours, public.managers, public.chat_usage
from anon, authenticated;

grant select on public.categories, public.menu_items, public.opening_hours to anon, authenticated;
grant insert, update on public.menu_items, public.opening_hours to authenticated;
grant select on public.managers to authenticated;
grant select, insert, update, delete on public.chat_usage to service_role;

create policy "Everyone reads categories" on public.categories
for select to anon, authenticated using (true);

create policy "Everyone reads opening hours" on public.opening_hours
for select to anon, authenticated using (true);

create policy "Everyone reads published items" on public.menu_items
for select to anon, authenticated using (is_published);

create policy "People see only their own manager row" on public.managers
for select to authenticated using (user_id = (select auth.uid()));

create policy "Managers read all items" on public.menu_items
for select to authenticated
using (exists (select 1 from public.managers where user_id = (select auth.uid())));

create policy "Managers add items" on public.menu_items
for insert to authenticated
with check (exists (select 1 from public.managers where user_id = (select auth.uid())));

create policy "Managers change items" on public.menu_items
for update to authenticated
using (exists (select 1 from public.managers where user_id = (select auth.uid())))
with check (exists (select 1 from public.managers where user_id = (select auth.uid())));

-- Saving all seven days at once needs both insert and update.
create policy "Managers add opening hours" on public.opening_hours
for insert to authenticated
with check (exists (select 1 from public.managers where user_id = (select auth.uid())));

create policy "Managers change opening hours" on public.opening_hours
for update to authenticated
using (exists (select 1 from public.managers where user_id = (select auth.uid())))
with check (exists (select 1 from public.managers where user_id = (select auth.uid())));
