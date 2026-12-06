-- Only the super admin can save, change, read or delete pipeline leads.
-- Other signed-in users can search and view public map results in the app, but cannot store or export anything.
create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'super_admin');
$$;
revoke all on function public.is_super_admin() from public, anon;
grant execute on function public.is_super_admin() to authenticated;

drop policy if exists "leads: select own" on public.leads;
drop policy if exists "leads: insert own" on public.leads;
drop policy if exists "leads: update own" on public.leads;
drop policy if exists "leads: delete own" on public.leads;

create policy "leads: super admin reads" on public.leads for select to authenticated
  using ((select public.is_super_admin()) and (select auth.uid()) = owner);
create policy "leads: super admin inserts" on public.leads for insert to authenticated
  with check ((select public.is_super_admin()) and (select auth.uid()) = owner);
create policy "leads: super admin updates" on public.leads for update to authenticated
  using ((select public.is_super_admin()) and (select auth.uid()) = owner)
  with check ((select public.is_super_admin()) and (select auth.uid()) = owner);
create policy "leads: super admin deletes" on public.leads for delete to authenticated
  using ((select public.is_super_admin()) and (select auth.uid()) = owner);
