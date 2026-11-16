-- Thèmes de portfolio (app/themes/data.ts)
insert into public.themes (id, label) values
  ('tech',    'Tech'),
  ('design',  'Design'),
  ('photo',   'Photo'),
  ('art',     'Art'),
  ('fashion', 'Fashion');

-- Utilisateurs de démo fictifs (aucune donnée réelle) : le trigger handle_new_user crée leur profil
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data,
                        confirmation_token, recovery_token, email_change_token_new, email_change, created_at, updated_at)
values
    ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated',
     'alex.martin@example.com', '{"provider":"email","providers":["email"]}', '{"full_name":"Alex Martin"}', '', '', '', '', now(), now()),
    ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated',
     'camille.durand@example.com', '{"provider":"email","providers":["email"]}', '{"full_name":"Camille Durand"}', '', '', '', '', now(), now()),
    ('00000000-0000-0000-0000-000000000000', '33333333-3333-3333-3333-333333333333', 'authenticated', 'authenticated',
     'sacha.laurent@example.com', '{"provider":"email","providers":["email"]}', '{"full_name":"Sacha Laurent"}', '', '', '', '', now(), now());

update public.profiles set job = 'SOC Analyst',
                           bio = 'I’m a SOC analyst focused on monitoring security alerts, investigating threats, and helping protect systems from cyberattacks.'
where id = '11111111-1111-1111-1111-111111111111';
update public.profiles set job = 'Designer',
                           bio = 'I’m a fashion designer creating clothing and collections for brands.'
where id = '22222222-2222-2222-2222-222222222222';
update public.profiles set job = 'Dev Web',
                           bio = 'I’m a web developer building modern, responsive websites and applications.'
where id = '33333333-3333-3333-3333-333333333333';

-- Comptes GitHub affichés sur les profils (API GitHub). Comptes publics de démonstration :
-- à remplacer par vos propres pseudos GitHub si vous le souhaitez.
update public.profiles set github_username = 'supabase'     where id = '11111111-1111-1111-1111-111111111111';
update public.profiles set github_username = 'tailwindlabs' where id = '22222222-2222-2222-2222-222222222222';
update public.profiles set github_username = 'vercel'       where id = '33333333-3333-3333-3333-333333333333';

-- Portfolios (reliés à leur auteur par user_id)
insert into public.portfolios (id, user_id, theme_id, title, likes) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'tech',    'Mes projets ECE',        128),
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'tech',    'Mes projets étudiants',   34),
  ('aaaaaaaa-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222', 'fashion', 'Fall 2027 Schiaparelli', 342),
  ('aaaaaaaa-0000-0000-0000-000000000004', '33333333-3333-3333-3333-333333333333', 'design',  'My Website',             215),
  ('aaaaaaaa-0000-0000-0000-000000000005', '33333333-3333-3333-3333-333333333333', 'tech',    'Cybersecurity project',   97);

-- Dépôts GitHub publics liés à des portfolios (format owner/repository)
update public.portfolios set github_repo = 'adaltas/ece-webtech-2026-fall' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
update public.portfolios set github_repo = 'vercel/next.js'                where id = 'aaaaaaaa-0000-0000-0000-000000000004';

-- Dépôts mis en avant sur les profils : les siens (badge Owner) ou ceux d'autres
-- (badge Contributor seulement si GitHub liste le pseudo parmi les contributeurs)
insert into public.featured_repos (user_id, repo) values
  ('11111111-1111-1111-1111-111111111111', 'supabase/supabase-js'),
  ('11111111-1111-1111-1111-111111111111', 'tailwindlabs/tailwindcss'),
  ('33333333-3333-3333-3333-333333333333', 'vercel/next.js');

-- Un message de contact d'exemple
insert into public.contacts (name, email, message) values
  ('Test', 'test@example.com', 'Bonjour, ceci est un message de test.');
