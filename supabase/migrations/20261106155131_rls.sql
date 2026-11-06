alter table public.profiles   enable row level security;
alter table public.themes     enable row level security;
alter table public.portfolios enable row level security;
alter table public.contacts   enable row level security;

-- lecture publique, aucune écriture
create policy "public read" on public.profiles   for select to anon, authenticated using (true);
create policy "public read" on public.themes     for select to anon, authenticated using (true);
create policy "public read" on public.portfolios for select to anon, authenticated using (true);

-- contacts : tout le monde peut écrire, personne ne peut lire
create policy "anyone can send" on public.contacts for insert to anon, authenticated with check (true);
