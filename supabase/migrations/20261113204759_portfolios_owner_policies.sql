-- the author of a new portfolio is the signed-in user
alter table public.portfolios alter column user_id set default auth.uid();

-- signed-in users write only these columns: never user_id (set by the default) nor likes
revoke insert, update on public.portfolios from anon, authenticated;
grant insert (title, description, theme_id) on public.portfolios to authenticated;
grant update (title, description, theme_id) on public.portfolios to authenticated;

-- each user creates, edits and deletes only their own portfolios
create policy "owner can insert" on public.portfolios
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "owner can update" on public.portfolios
  for update to authenticated
                        using ((select auth.uid()) = user_id)
      with check ((select auth.uid()) = user_id);

create policy "owner can delete" on public.portfolios
  for delete to authenticated
  using ((select auth.uid()) = user_id);
