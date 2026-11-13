# Authentication

Supabase Auth with email + password, GitHub and Discord (lab 9).

## OAuth actors

*One line each, written before the first GitHub sign-in, then checked against what really happened.*

- **Resource Owner:** [...]
- **Client:** [...]
- **Authorization Server:** [...]
- **Resource Server:** [...]

**Observed during the GitHub round trip:** [Redirects, the `code` parameter in the URL... What was right or wrong in the predictions above?]

## The two environments

Checklist for every change to the authentication.

| Concern              | Local (Supabase CLI)                                                        | Production (supabase.com)                                                         |
| -------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Schema and policies  | migrations, `npx supabase db reset` or `npx supabase migration up`          | `npx supabase db push`                                                            |
| Auth provider config | `supabase/config.toml`, committed                                           | Dashboard > Authentication > Providers                                            |
| Secrets              | `.env` at the project root, ignored by Git (`GITHUB_*`, `DISCORD_*`)        | Dashboard fields, Vercel environment variables                                    |
| GitHub OAuth app     | callback `http://127.0.0.1:54321/auth/v1/callback`                          | a second GitHub app, callback `https://<project-ref>.supabase.co/auth/v1/callback` |
| Discord OAuth app    | redirect `http://127.0.0.1:54321/auth/v1/callback`                          | [Second redirect `https://<project-ref>.supabase.co/auth/v1/callback`]           |
| Application URLs     | `http://localhost:3000` and `http://127.0.0.1:3000` (`additional_redirect_urls`) | Site URL and redirect allow-list: [Vercel domain]                            |
