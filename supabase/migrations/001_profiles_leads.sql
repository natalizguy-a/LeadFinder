-- LeadFinder: profiles with roles + saved leads, with row level security.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  role text not null default 'user' check (role in ('user', 'super_admin')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "profiles: read own row" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
-- No insert/update/delete policies: users can never change their own role.

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  osm_id text not null,
  name text not null,
  tier smallint not null check (tier between 1 and 3),
  area text,
  score smallint,
  status text not null default 'new' check (status in ('new','contacted','meeting','proposal','won','lost')),
  website text, phone text, email text, address text,
  notes text,
  created_at timestamptz not null default now(),
  unique (owner, osm_id)
);
alter table public.leads enable row level security;
create policy "leads: select own" on public.leads for select to authenticated using ((select auth.uid()) = owner);
create policy "leads: insert own" on public.leads for insert to authenticated with check ((select auth.uid()) = owner);
create policy "leads: update own" on public.leads for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "leads: delete own" on public.leads for delete to authenticated using ((select auth.uid()) = owner);
create index if not exists leads_owner_idx on public.leads (owner);
