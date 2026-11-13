# Kaleido

> A platform where anyone can create a portfolio in minutes, share it with a single link, and browse what other creators are building.

- **Self-evaluation:** [PROJECT.md](./PROJECT.md)
- **Design notes:** [architecture](./docs/ARCHITECTURE.md), [rendering strategies](./docs/RENDERING.md), [authentication](./docs/AUTH.md)

### Tech Stack

- **Next.js 16** (App Router, Server Components, Suspense streaming, ISR)
- **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Supabase** (Database integrated, Auth planned)
- **Mocha + Supertest**: route tests, run in GitHub Actions on every push / PR to `main` and `develops`
- **Docker**: image published on Docker Hub from `main`, Docker Compose stack with a self-hosted Supabase

### Run Locally

Prerequisites: Node.js 24 or later, npm, Docker (for the local Supabase).

```bash
npm install
npx supabase start   # local Supabase in Docker, with supabase/migrations and supabase/seed.sql
# write the local URL and key to .env.local
npx supabase status -o env --override-name api.url=NEXT_PUBLIC_SUPABASE_URL --override-name auth.publishable_key=NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | grep '^NEXT_PUBLIC_' > .env.local
npm run dev    # start the dev server on http://localhost:3000
npm run build  # build for production
npm start      # serve the production build on http://localhost:3000 (run npm run build first)
npm test       # build, then run the mocha + supertest route tests
npm run lint   # run ESLint
```

### Run with Docker

The whole stack (the app and a self-hosted Supabase: Postgres, PostgREST, Auth, Studio, API gateway) runs with Docker Compose. The migrations and the seed are applied on the first start.

```bash
cp .env.example .env
sh docker/supabase/generate-keys.sh --update-env   # new secrets and API keys in .env
docker compose up --build -d
```

- App: http://localhost:3000
- Supabase Studio: http://localhost:8000 (`DASHBOARD_USERNAME` / `DASHBOARD_PASSWORD` from `.env`)
- Stop: `docker compose down`, reset the data: `docker compose down -v`

The image published on Docker Hub (`<user>/kaleido`) reads its Supabase URL and key at startup (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).

### User Guide

*How to use Kaleido, step by step: the "Happy Path" of the demo (sign up → create content → interact).*

1. [Sign up or sign in]
2. [Create a portfolio]
3. [Browse, filter and like portfolios]

### Pages

| Route              | Content                                                    | Rendering         |
| ------------------ | ---------------------------------------------------------- | ----------------- |
| `/`                | Landing page: pitch, popular portfolios, themes, steps     | ISR               |
| `/dashboard`       | Personal space: my portfolios and statistics               | SSR + Streaming   |
| `/portfolios`      | List of all portfolios, filterable by theme (`?theme=`)    | SSR               |
| `/portfolios/[id]` | Portfolio details with a like button                       | ISR + Hydration   |
| `/users`           | List of users                                              | SSR               |
| `/users/[id]`      | Public user profile with their portfolios                  | ISR               |
| `/login`           | Sign in page (placeholder until Supabase Auth)             | -                 |

### Project Structure

```
app/
├── layout.tsx              # root layout: Header + page content
├── page.tsx                # /
├── dashboard/page.tsx      # /dashboard
├── portfolios/
│   ├── page.tsx            # /portfolios
│   └── [id]/page.tsx       # /portfolios/:id
└── users/
    ├── page.tsx            # /users
    └── [id]/page.tsx       # /users/:id
components/
└── Header.tsx              # site title + navigation links
styles/
└── globals.css             # Tailwind import
lib/
└── supabase.ts             # single Supabase client
supabase/
├── config.toml             # local Supabase config
├── migrations/             # database schema and RLS policies (versioned)
└── seed.sql                # dummy rows loaded by `supabase db reset`
docker/supabase/            # self-hosted Supabase config used by docker-compose.yml
Dockerfile                  # production image of the app
docker-compose.yml          # app + self-hosted Supabase
test/
├── routes.test.js          # route tests (mocha + supertest)
├── app.test.js             # endpoint specification (I/O)
└── helpers/
    └── fixtures.js         # shared test data
```

The reasons behind each rendering strategy are detailed in `docs/RENDERING.md`.

### Contributors

- Gaëtane Bach - gaetanebach
- Aurélie Jolivet - aureliejlvt
- Raphaël Perroy - arakeri10
