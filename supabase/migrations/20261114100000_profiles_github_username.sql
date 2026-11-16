-- GitHub username shown on the public profile (repositories fetched from the GitHub API)
-- GitHub rule: 1 to 39 letters, digits or hyphens, not starting with a hyphen.
-- The check also keeps the value safe to put in the API URL.
alter table public.profiles
    add column github_username text
        constraint profiles_github_username_format
        check (github_username ~ '^[A-Za-z0-9][A-Za-z0-9-]{0,38}$');

-- same trigger as before, plus the GitHub username for users who sign up with GitHub
create or replace function public.handle_new_user()
    returns trigger
    language plpgsql
security definer
set search_path = ''
as $$
begin
insert into public.profiles (id, name, github_username)
values (
           new.id,
           coalesce(
                   nullif(new.raw_user_meta_data ->> 'full_name', ''),
                   nullif(new.raw_user_meta_data ->> 'name', ''),
                   nullif(new.raw_user_meta_data ->> 'user_name', ''),
                   split_part(new.email, '@', 1)
           ),
           -- only GitHub's user_name is a GitHub login (Discord also sends one);
           -- an invalid value is ignored so that it never blocks the sign up
           case
               when new.raw_app_meta_data ->> 'provider' = 'github'
                   and new.raw_user_meta_data ->> 'user_name' ~ '^[A-Za-z0-9][A-Za-z0-9-]{0,38}$'
               then new.raw_user_meta_data ->> 'user_name'
           end
       );
return new;
end;
$$;

-- users who already signed up with GitHub
update public.profiles as p
set github_username = u.raw_user_meta_data ->> 'user_name'
from auth.users as u
where p.id = u.id
  and u.raw_app_meta_data ->> 'provider' = 'github'
  and u.raw_user_meta_data ->> 'user_name' ~ '^[A-Za-z0-9][A-Za-z0-9-]{0,38}$';
