-- New Supabase projects no longer grant the API roles access to new tables:
-- grant explicitly what the app uses (RLS still filters the rows).
grant select on public.themes to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant select on public.portfolios to anon, authenticated;
grant delete on public.portfolios to authenticated;
grant insert on public.contacts to anon, authenticated;
