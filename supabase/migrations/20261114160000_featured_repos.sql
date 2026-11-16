-- The profile shows one list of repositories chosen by the user ("featured"), owned or contributed to,
-- instead of an automatic list plus a list of contributions. Same data: the table is only renamed.
-- RLS policies and privileges follow the table when it is renamed.
alter table public.contributions rename to featured_repos;

-- names of the objects created with the table, so that they match it
alter table public.featured_repos rename constraint contributions_pkey to featured_repos_pkey;
alter table public.featured_repos rename constraint contributions_user_id_fkey to featured_repos_user_id_fkey;
alter table public.featured_repos rename constraint contributions_repo_format to featured_repos_repo_format;
alter index public.contributions_user_repo_key rename to featured_repos_user_repo_key;
alter sequence public.contributions_id_seq rename to featured_repos_id_seq;
