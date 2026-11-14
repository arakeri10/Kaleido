-- one like per member and portfolio; portfolios.likes stays the counter read by the pages
create table public.likes (
                              user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
                              portfolio_id uuid not null references public.portfolios(id) on delete cascade,
                              created_at timestamptz not null default now(),
                              primary key (user_id, portfolio_id)
);

-- the primary key starts with user_id: this index serves the lookups and the cascade by portfolio
create index likes_portfolio_id_idx on public.likes (portfolio_id);

alter table public.likes enable row level security;

-- signed-in users read, add and remove only their own likes, never update them; visitors get nothing
revoke all on public.likes from anon, authenticated;
grant select, delete on public.likes to authenticated;
grant insert (portfolio_id) on public.likes to authenticated;

create policy "owner can read" on public.likes
  for select to authenticated
                 using ((select auth.uid()) = user_id);

create policy "owner can insert" on public.likes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "owner can delete" on public.likes
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- keeps portfolios.likes in sync: security definer, because users may not write that column
create function public.update_portfolio_likes()
    returns trigger
    language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
update public.portfolios set likes = likes + 1 where id = new.portfolio_id;
else
update public.portfolios set likes = greatest(likes - 1, 0) where id = old.portfolio_id;
end if;
return null;
end;
$$;

create trigger on_like_change
    after insert or delete on public.likes
  for each row execute function public.update_portfolio_likes();