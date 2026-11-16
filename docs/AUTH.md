# Authentication

How sign-in, sessions and data protection work in Kaleido.

## 1. What we use

- **Supabase Auth** with three methods: **email + password**, **GitHub** and **Discord** (OAuth).
- **`@supabase/ssr`**: the session (a JWT access token + a refresh token) is stored in **cookies**, so both the server and the browser can read it.
- **Row Level Security (RLS)** in PostgreSQL: the database itself decides who can read or write each row.

## 2. Supabase clients and session

| File | Where | Role |
| ---- | ----- | ---- |
| `lib/supabase/server.ts` | Server Components, Server Actions, Route Handlers | client with the user's session, read from the cookies |
| `lib/supabase/client.ts` | browser (Client Components) | email sign-in / sign-up, sign-out, header menu |
| `lib/supabase/index.ts` | public pages | client **without cookies** (`anon` role), so that public pages can be cached (ISR) |

**`proxy.ts`** (the Next.js 16 name for Middleware) runs before every request. It calls `supabase.auth.getClaims()`, which refreshes the expired access token and writes the new cookies. It does not redirect anyone.

On the server, we always check the user with `getClaims()`, which verifies the JWT signature. We do not use `getSession()`, which just reads the cookie, and a cookie can be forged.

## 3. Sign-in flows

| Flow | Where | Supabase function |
| ---- | ----- | ----------------- |
| Sign up with email | `app/login/EmailForm.tsx` | `signUp()` (the name is sent as `full_name`) |
| Sign in with email | `app/login/EmailForm.tsx` | `signInWithPassword()` |
| GitHub / Discord | Server Action `signInWithProvider` in `app/login/actions.ts` | `signInWithOAuth()` |
| OAuth callback | `app/auth/callback/route.ts` | `exchangeCodeForSession(code)` |
| Sign out | `components/UserMenu.tsx` | `signOut()` |

**OAuth flow (GitHub or Discord):**

1. The user clicks *Continue with GitHub* → the Server Action redirects to Supabase, which redirects to GitHub.
2. The user accepts → GitHub sends them back to the **Supabase** callback (`…/auth/v1/callback`).
3. Supabase redirects to our `/auth/callback?code=…`, which exchanges the code for a session (PKCE flow), sets the cookies and redirects to `/dashboard`. On failure, it redirects to `/login?error=oauth`.

**OAuth roles (lab 9):** Resource Owner = the user. Client = Supabase Auth, acting for Kaleido. Authorization Server = GitHub / Discord. Resource Server = the GitHub / Discord API that returns the user's identity.

**Observed during the GitHub round trip:** [TODO: written by the team]

**The UI follows the session:** `UserMenu` shows *Sign in* for visitors, and the user's email plus *Sign out* for signed-in users.

## 4. Protected pages

- Every page under `/dashboard` is private. `app/dashboard/layout.tsx` and each dashboard page call `getClaims()` and `redirect("/login")` when there is no session.
- The route tests (`test/routes.test.js`) check these redirects.
- Even without these checks, the data stays protected: RLS refuses any write without a valid session.

## 5. Security

**Authentication** answers *who is the user?* (Supabase Auth). **Authorization** answers *what may they do?* (RLS, with `auth.uid()` = the user id in the JWT).

**`auth.users` ↔ `profiles`.** `profiles.id` references `auth.users.id`. The trigger `on_auth_user_created` creates the profile of every new user automatically, with their name (and their GitHub login for GitHub sign-ups).

**RLS policies:**

| Table | Read | Write |
| ----- | ---- | ----- |
| `portfolios` | everyone | insert / update / delete only if `auth.uid() = user_id` |
| `profiles` | everyone | update own profile only (`auth.uid() = id`) |
| `featured_repos` | everyone | insert / delete own rows only |
| `themes` | everyone | nobody |
| `contacts` | nobody | insert only |

Column privileges add a second layer. A user can only write `title`, `description`, `theme_id` and `github_repo` of a portfolio: **never `user_id` or `likes`**. `user_id` is filled automatically with `auth.uid()`. So a user can only create, edit or delete their own data.

## 6. Local vs. production

| Item | Local | Production |
| ---- | ----- | ---------- |
| Supabase | Supabase CLI in Docker (`npx supabase start`), API `http://127.0.0.1:54321` | Supabase Cloud: **not set up yet** |
| Site URL | `http://127.0.0.1:3000` (`supabase/config.toml`) | [TODO: Vercel URL] |
| Allowed redirects | `http://127.0.0.1:3000/auth/callback`, `http://localhost:3000/auth/callback` | `https://<vercel-domain>/auth/callback` |
| GitHub / Discord callback | `http://127.0.0.1:54321/auth/v1/callback` | `https://<project-ref>.supabase.co/auth/v1/callback` |
| OAuth apps | one GitHub OAuth App + one Discord app for development | the same GitHub OAuth App and Discord app, with the production callback added (both accept several redirect URIs) |
| Provider config | `[auth.external.github]` and `[auth.external.discord]` in `supabase/config.toml` | Supabase dashboard › Authentication › Providers |
| Secrets | `GITHUB_CLIENT_ID`, `GITHUB_SECRET`, `DISCORD_CLIENT_ID`, `DISCORD_SECRET` in a git-ignored `.env`, read through `env(...)` | typed in the Supabase dashboard |
| App variables | `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the same two in Vercel |
| Email confirmation | disabled | enabled by default in Supabase Cloud |

Secrets are never committed: `config.toml` only contains `env(...)` references, and `.env*` files are ignored by Git.

## 7. Known limits

- Not deployed yet: the production OAuth apps and Supabase Cloud still have to be configured.
- No password reset, and sign-out happens only in the browser.
- Self-hosted (`docker-compose.yml`, see [DEPLOY-PI.md](./DEPLOY-PI.md)): the Supabase URL and key are built into the app image, so it must be rebuilt when they change; GitHub / Discord need their own OAuth app or redirect, with the callback `https://<API_DOMAIN>/auth/v1/callback`.
- Common errors: wrong callback URL in GitHub / Discord (it must be the **Supabase** one), or a missing redirect URL in Supabase. In both cases you end up on `/login?error=oauth` or on the site root.
