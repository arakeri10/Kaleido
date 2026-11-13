-- Thèmes de portfolio (app/themes/data.ts)
insert into public.themes (id, label) values
  ('tech',    'Tech'),
  ('design',  'Design'),
  ('photo',   'Photo'),
  ('art',     'Art'),
  ('fashion', 'Fashion');

-- Utilisateurs (app/users/data.ts)
insert into public.profiles (id, name, job, bio) values
  ('11111111-1111-1111-1111-111111111111', 'Aurélie Jolivet', 'SOC Analyst',
   'I’m a SOC analyst focused on monitoring security alerts, investigating threats, and helping protect systems from cyberattacks.'),
  ('22222222-2222-2222-2222-222222222222', 'Gaétane Bach', 'Designer',
   'I’m a fashion designer creating clothing and collections for brands.'),
  ('33333333-3333-3333-3333-333333333333', 'Raphaël Perroy', 'Dev Web',
   'I’m a web developer building modern, responsive websites and applications.');

-- Portfolios (reliés à leur auteur par user_id)
insert into public.portfolios (id, user_id, theme_id, title, likes) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'tech',    'Mes projets ECE',        128),
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'tech',    'Mes projets étudiants',   34),
  ('aaaaaaaa-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222', 'fashion', 'Fall 2027 Schiaparelli', 342),
  ('aaaaaaaa-0000-0000-0000-000000000004', '33333333-3333-3333-3333-333333333333', 'design',  'My Website',             215),
  ('aaaaaaaa-0000-0000-0000-000000000005', '33333333-3333-3333-3333-333333333333', 'tech',    'Cybersecurity project',   97);

-- Un message de contact d'exemple
insert into public.contacts (name, email, message) values
  ('Test', 'test@example.com', 'Bonjour, ceci est un message de test.');
