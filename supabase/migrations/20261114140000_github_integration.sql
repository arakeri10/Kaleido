-- GitHub integration: verified login, repository linked to a portfolio, contributions.
-- Only usernames and "owner/repository" references are stored: the rest comes from the GitHub API.

-- same formats as GitHub: login of 1 to 39 characters, repository name of 1 to 100 characters
-- (the checks also keep the values safe to put in an API URL)

-- 1. Profiles: declared username (editable) and verified login (written by the database only)

-- github_username (previous migration) is typed by the user: it proves nothing.
-- github_login is copied from the GitHub sign-in: GitHub has confirmed it belongs to the user.
-- The username is "verified" only when both are equal (compared in the app, case-insensitively).
alter table public.profiles
    add column github_login text
        constraint profiles_github_login_format
        check (github_login ~ '^[A-Za-z0-9][A-Za-z0-9-]{0,38}$');

-- RLS chooses the rows a user can update (their own profile); column privileges choose the columns.
-- Without this, a user could write github_login themselves and fake a verified account.
revoke update on public.profiles from anon, authenticated;
grant update (name, job, bio, github_username) on public.profiles to authenticated;

-- same trigger as before, plus the verified login for GitHub sign-ups.
-- raw_app_meta_data (provider) cannot be changed by the user, unlike raw_user_meta_data,
-- so user_name is only trusted when the account was created through GitHub.
create or replace function public.handle_new_user()
    returns trigger
    language plpgsql
security definer
set search_path = ''
as $$
declare
    github_name text := case
        when new.raw_app_meta_data ->> 'provider' = 'github'
            and new.raw_user_meta_data ->> 'user_name' ~ '^[A-Za-z0-9][A-Za-z0-9-]{0,38}$'
        then new.raw_user_meta_data ->> 'user_name'
    end;
begin
insert into public.profiles (id, name, github_username, github_login)
values (
           new.id,
           coalesce(
                   nullif(new.raw_user_meta_data ->> 'full_name', ''),
                   nullif(new.raw_user_meta_data ->> 'name', ''),
                   nullif(new.raw_user_meta_data ->> 'user_name', ''),
                   split_part(new.email, '@', 1)
           ),
           github_name,   -- pre-filled, the user can change or remove it
           github_name    -- kept as the proof, even if the username is changed
       );
return new;
end;
$$;

-- users who already signed up with GitHub
update public.profiles as p
set github_login = u.raw_user_meta_data ->> 'user_name'
from auth.users as u
where p.id = u.id
  and u.raw_app_meta_data ->> 'provider' = 'github'
  and u.raw_user_meta_data ->> 'user_name' ~ '^[A-Za-z0-9][A-Za-z0-9-]{0,38}$';


-- 2. Portfolios: optional public repository, "owner/repository"

alter table public.portfolios
    add column github_repo text
        constraint portfolios_github_repo_format
        check (github_repo ~ '^[A-Za-z0-9][A-Za-z0-9-]{0,38}/[A-Za-z0-9._-]{1,100}$');

-- the author can write this column too (the previous grants list title, description and theme_id only)
grant insert (github_repo) on public.portfolios to authenticated;
grant update (github_repo) on public.portfolios to authenticated;


-- 3. Contributions: public repositories a user has contributed to (added by hand on their profile)

create table public.contributions (
    id bigint generated always as identity primary key,
    user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
    repo text not null
        constraint contributions_repo_format
        check (repo ~ '^[A-Za-z0-9][A-Za-z0-9-]{0,38}/[A-Za-z0-9._-]{1,100}$'),
    created_at timestamptz not null default now()
);

-- GitHub names are case-insensitive: Owner/Repo and owner/repo are the same repository
create unique index contributions_user_repo_key on public.contributions (user_id, lower(repo));

alter table public.contributions enable row level security;

-- the list is public, like the profile; only the repository is written, never user_id (default: auth.uid())
revoke all on public.contributions from anon, authenticated;
grant select on public.contributions to anon, authenticated;
grant insert (repo) on public.contributions to authenticated;
grant delete on public.contributions to authenticated;

create policy "public read" on public.contributions
  for select to anon, authenticated
  using (true);

create policy "owner can insert" on public.contributions
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "owner can delete" on public.contributions
  for delete to authenticated
  using ((select auth.uid()) = user_id);
