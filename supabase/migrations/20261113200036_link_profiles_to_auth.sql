-- profiles.id is now the id of the Supabase Auth user
alter table public.profiles
    alter column id drop default,
  add constraint profiles_id_fkey foreign key (id) references auth.users (id) on delete cascade;

-- creates the profile of every new user (email, GitHub, Discord)
create function public.handle_new_user()
    returns trigger
    language plpgsql
security definer
set search_path = ''
as $$
begin
insert into public.profiles (id, name)
values (
           new.id,
           coalesce(
                   nullif(new.raw_user_meta_data ->> 'full_name', ''),
                   nullif(new.raw_user_meta_data ->> 'name', ''),
                   nullif(new.raw_user_meta_data ->> 'user_name', ''),
                   split_part(new.email, '@', 1)
           )
       );
return new;
end;
$$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- each user can update only their own profile
create policy "owner can update" on public.profiles
  for update to authenticated
                 using ((select auth.uid()) = id)
      with check ((select auth.uid()) = id);
