#!/bin/sh
# Applies supabase/migrations/*.sql in order, then supabase/seed.sql on the first run,
# as the postgres user (like `supabase db reset`).
# Applied migrations are recorded in supabase_migrations.schema_migrations, so restarting
# the stack only applies the new ones.
set -eu

run() { psql -v ON_ERROR_STOP=1 --no-psqlrc -q "$@"; }

run -c "create schema if not exists supabase_migrations;
        create table if not exists supabase_migrations.schema_migrations (version text primary key, name text);"

first_run=$(run -tAc "select count(*) = 0 from supabase_migrations.schema_migrations")

for file in /migrations/*.sql; do
  name=$(basename "$file" .sql)
  version=${name%%_*}
  if [ -z "$(run -tAc "select 1 from supabase_migrations.schema_migrations where version = '$version'")" ]; then
    echo "Applying migration $name"
    run -1 -f "$file"
    run -c "insert into supabase_migrations.schema_migrations (version, name) values ('$version', '$name')"
  fi
done

if [ "$first_run" = "t" ]; then
  echo "Seeding data from seed.sql"
  run -1 -f /seed.sql
fi
