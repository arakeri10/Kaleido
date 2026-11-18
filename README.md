# Kaleido

> Create a portfolio in minutes, share it with a single link, and discover what other creators are building.

Kaleido is a portfolio platform built for the ECE Web Technologies 2026 course. Visitors browse portfolios and creator profiles, and filter them by theme. Signed-in users create, edit and delete their own portfolios, link them to public GitHub repositories, and choose the GitHub projects shown on their public profile.

- **Team:** Gaëtane Bach (gaetanebach), Aurélie Jolivet (aureliejlvt), Raphaël Perroy (arakeri10)
- **Live URL:** <https://webtech.arakeri.net> (Vercel + Supabase Cloud, see [Deployment](#deployment))
- **Self-evaluation (ECE criteria):** [PROJECT.md](./PROJECT.md)

## Features

| Status | Feature |
| ------ | ------- |
| ✅ | Sign up / sign in with **email + password**, **GitHub** or **Discord** (Supabase Auth), sign out |
| ✅ | Header that follows the session (Sign in ↔ email + Sign out), private dashboard with redirect to `/login` |
| ✅ | **Portfolio CRUD** from the dashboard: create, edit, delete (with confirmation) |
| ✅ | Portfolio list **filtered by theme** (`/portfolios?theme=tech`) |
| ✅ | Public profiles with their portfolios and **featured GitHub repositories** (GitHub REST API), with an "Owner" / "Contributor" badge checked on GitHub |
| ✅ | Dashboard with my portfolios, statistics (portfolios, likes received) and GitHub settings |
| ✅ | Row Level Security: everyone can read, only the owner can write |
| ✅ | Loading skeletons, error pages with "Try again", custom 404, color theme switcher (saved in the browser) |
| ✅ | **Likes** for signed-in users: one like per user and portfolio, click again to remove it |
| ✅ | **Contact form** (`/contact`, link in the footer), no account needed |
| 🔜 Next steps | Images in portfolios, search by title, password reset, editing name / job / bio from the UI |
| ✅ | **Deployed** on Vercel + Supabase Cloud: <https://webtech.arakeri.net> |

## Tech Stack

| Technology | Role in Kaleido |
| ---------- | --------------- |
| **Next.js 16** (App Router) | routing, layouts, Server and Client Components, Server Actions, ISR / SSR / streaming, `proxy.ts` for the session |
| **React 19** | UI components, `useActionState` for the forms |
| **TypeScript** | typed code, database types generated from the schema (`lib/database.types.ts`) |
| **Tailwind CSS 4** | all the styling, with color themes as CSS variables (`styles/globals.css`) |
| **Supabase** | Auth (email, GitHub, Discord) and the PostgreSQL database, queried with `@supabase/supabase-js` |
| **`@supabase/ssr`** | Supabase session stored in cookies, shared by the server and the browser |
| **PostgreSQL** | tables, foreign keys, trigger and RLS policies, versioned in `supabase/migrations/` |
| **GitHub REST API** | public repository data shown on portfolios and profiles (`lib/github.ts`) |
| **Mocha + Supertest** | route tests (`test/routes.test.js`) against a production build |
| **GitHub Actions** | CI on `main` and `develops`: lint, local Supabase, build, tests, Docker image (`.github/workflows/node.js.yml`) |
| **Docker** | optional: app image (`Dockerfile`) and a full stack with self-hosted Supabase (`docker-compose.yml`) |
| **Vercel** | hosting of the production app, with a Supabase Cloud project for Auth and the database |

## Prerequisites

- **Node.js 24** (the CI runs on Node 24 and 26) and **npm** (the repository uses `package-lock.json`)
- **Git**
- **Docker Desktop**, running: the local Supabase runs in Docker
- **Supabase CLI**: already a dev dependency, used with `npx supabase …`, nothing to install globally
- *Optional, to test OAuth locally:* a GitHub account (for an OAuth App) and a Discord account (for an application in the Discord Developer Portal)

## Local Installation

```bash
# 1. Clone the repository
git clone https://github.com/arakeri10/ece-webtech-107.git
cd ece-webtech-107

# 2. Install the dependencies
npm install

# 3. (optional) OAuth secrets for GitHub / Discord sign-in, see docs/AUTH.md
#    Create a git-ignored .env file with GITHUB_CLIENT_ID, GITHUB_SECRET, DISCORD_CLIENT_ID, DISCORD_SECRET

# 4. Start the local Supabase (Docker).
#    On the first start, it applies supabase/migrations/ and loads supabase/seed.sql
npx supabase start

# 5. Write the local Supabase URL and publishable key to .env.local (Git Bash, macOS or Linux shell)
npx supabase status -o env --override-name api.url=NEXT_PUBLIC_SUPABASE_URL --override-name auth.publishable_key=NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | grep '^NEXT_PUBLIC_' > .env.local

# 6. Start the Next.js dev server
npm run dev
```

Then open **<http://127.0.0.1:3000>**. That is the `site_url` configured in Supabase; `http://localhost:3000` also works, but stay on the same host for an OAuth sign-in.

Useful commands:

| Command | What it does |
| ------- | ------------ |
| `npx supabase db reset` | recreates the local database: all migrations + seed |
| `npx supabase status` | shows the local URLs and keys (Studio: <http://127.0.0.1:54323>) |
| `npx supabase stop` | stops the local Supabase |
| `npm run build` / `npm start` | production build / serve it on port 3000 |
| `npm test` | builds (`pretest`), then runs the Mocha + Supertest route tests. Needs the local Supabase with the seed |
| `npm run lint` | ESLint |

> On Windows without Git Bash, run `npx supabase status` and copy the API URL and the publishable key into `.env.local` by hand (see below).
>
> The demo users of the seed have no password: create your own account to sign in.

### Run with Docker (optional)

`docker-compose.yml` runs the whole project on one server: the app, a self-hosted Supabase (Postgres, Auth, PostgREST, Studio, API gateway) and Caddy for HTTPS. It applies the migrations, and the seed on the first start:

```bash
cp .env.example .env
sh docker/supabase/generate-keys.sh --update-env   # new secrets and API keys in .env
# set the domains, the URLs and the OAuth apps in .env
docker compose up -d --build                        # app on https://APP_DOMAIN
```

The full guide (Raspberry Pi 5, Ubuntu 24.04: Docker, DNS, router, OAuth, backups) is in [docs/DEPLOY-PI.md](./docs/DEPLOY-PI.md).

## Environment Variables

Never commit real values. Every `.env*` file except `.env.example` is ignored by Git.

| Name | Purpose | Required | Where |
| ---- | ------- | -------- | ----- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL of the Supabase API, e.g. `http://127.0.0.1:54321` locally | **Yes** | `.env.local` (dev, tests); Vercel (production, build + runtime); CI (from `supabase status`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public (publishable / anon) key of the Supabase project, e.g. `sb_publishable_xxxxxxxx` | **Yes** | same as above |
| `GITHUB_CLIENT_ID`, `GITHUB_SECRET` | GitHub OAuth App, read by the Supabase CLI through `env(...)` in `supabase/config.toml` | Only for GitHub sign-in in local dev | git-ignored `.env` file. In production: Supabase dashboard, not Vercel |
| `DISCORD_CLIENT_ID`, `DISCORD_SECRET` | Discord application, same mechanism | Only for Discord sign-in in local dev | same as above |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | runtime override used by the Docker image for public reads (`lib/supabase/index.ts`) | No | `docker-compose.yml` |
| Other variables of `.env.example` (`POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, …) | configuration of the self-hosted Supabase stack | Only for Docker Compose | `.env`, generated by `docker/supabase/generate-keys.sh` |

Example `.env.local` (placeholders):

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-local-publishable-key>
```

## User Guide

The "happy path" of the demo: sign up → create a portfolio → interact.

1. **Create an account.** Click **Sign in** in the header (or **Get started** on the home page). On `/login`, choose **Create an account** and enter your name, email and a password (6 characters minimum), or use **Continue with GitHub** / **Continue with Discord**. Your profile is created automatically.
2. **Sign in.** On `/login`, use the **Sign in** tab with your email and password, or one of the OAuth buttons. You land on your dashboard, and the header shows your email and **Sign out**.
3. **Explore portfolios.** **Portfolios** in the header lists every portfolio, most liked first. Open one to see its description, author, theme and linked GitHub repository. **Users** lists the creators; a profile shows their portfolios and featured repositories.
4. **Filter portfolios.** On `/portfolios`, click a theme (Tech, Design, Photo, Art, Fashion) or **All**. The theme links on the home page and on a portfolio page open the same filtered list.
5. **Create a portfolio.** In the **Dashboard**, click **New portfolio**, fill in the title, an optional description, a theme and an optional public GitHub repository (`owner/repository` or a github.com link), then **Create the portfolio**.
6. **Edit a portfolio.** In the dashboard, click **Edit** next to the portfolio, change the fields, then **Save changes**. You can only edit your own portfolios.
7. **Delete a portfolio.** On the edit page, click **Delete this portfolio**, then **Yes, delete it**. This cannot be undone.
8. **Like a portfolio.** On a portfolio page, click the **♥** button (you must be signed in, otherwise you are sent to `/login`). Click again to remove your like.
9. **Use your dashboard.** `/dashboard` shows your portfolios, statistics (number of portfolios, likes received) and GitHub card. **Profile settings** (`/dashboard/profile`) lets you set your GitHub username and choose up to 6 featured repositories for your public profile.
10. **Contact us.** Click **Contact** in the footer, fill in your name, email and message, then **Send the message**.
11. **Sign out.** Click **Sign out** in the header. You return to the home page.

## Architecture

```text
app/                      Next.js App Router: one folder per route
├── layout.tsx            root layout (header, footer, theme script)
├── page.tsx              /                     (ISR)
├── login/                /login                email form, OAuth Server Action
├── contact/              /contact              contact form (SSG + Server Action)
├── auth/callback/        /auth/callback        OAuth / email callback (Route Handler)
├── portfolios/           /portfolios, /portfolios/[id]
├── users/                /users, /users/[id]
├── dashboard/            private pages: dashboard, new, [id]/edit, profile; Server Actions in actions.ts
├── error.tsx, global-error.tsx, not-found.tsx
components/               shared UI (Header, UserMenu, Nav, ThemeSwitcher, PortfolioCard, GithubRepoCard, Skeleton, RouteError)
lib/
├── supabase/             server.ts (cookies), client.ts (browser), index.ts (public, cookie-less)
├── github.ts             GitHub REST API calls, input parsing, caching
├── errors.ts             database error helpers
└── database.types.ts     generated types
proxy.ts                  refreshes the Supabase session before each request
supabase/                 config.toml, migrations/ (schema + RLS), seed.sql
test/                     Mocha + Supertest route tests
docker/, Dockerfile, docker-compose.yml   optional Docker setup
```

- Data is read in **Server Components** and written by **Server Actions**. Security is enforced by **RLS** in PostgreSQL.
- Public pages use a cookie-less Supabase client so that they can be cached (ISR). Private pages use the cookie-based client (SSR).

## Deployment

**Production: <https://webtech.arakeri.net>**

| Part | Service |
| ---- | ------- |
| Next.js app | **Vercel**, built from the GitHub repository |
| Auth + database | **Supabase Cloud** project |

How it is set up:

1. **Supabase Cloud**: the schema and the RLS policies come from the migrations:

   ```bash
   npx supabase link --project-ref <project-ref>
   npx supabase db push        # applies the new files of supabase/migrations/
   ```

   Run `db push` again after each new migration. The seed is not loaded in production.
2. **Vercel**: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set to the Cloud values in the project settings. They are needed at build time too, because `generateStaticParams` queries Supabase.
3. **Auth** (details in [docs/AUTH.md](./docs/AUTH.md#6-local-vs-production)): in Supabase › Authentication › URL Configuration, the Site URL is `https://webtech.arakeri.net` and `https://webtech.arakeri.net/auth/callback` is an allowed redirect. GitHub and Discord are enabled in Authentication › Providers, with the callback `https://<project-ref>.supabase.co/auth/v1/callback` registered in both OAuth apps.

**Self-hosted instance (bonus).** The same app also runs on a Raspberry Pi with Docker Compose, a self-hosted Supabase and Caddy for HTTPS: <https://kaleido.arakeri.net:56552>. The guide is `docs/DEPLOY-PI.md`.

## Further Documentation

- [PROJECT.md](./PROJECT.md): ECE evaluation criteria and self-evaluation
- [docs/AUTH.md](./docs/AUTH.md): authentication, sessions, OAuth configuration, RLS, troubleshooting
- [docs/RENDERING.md](./docs/RENDERING.md): rendering strategy of each route

## License

[MIT](./LICENSE)
