# Rendering Strategies

The rendering strategy of each Kaleido page (Next.js 16 App Router) and why we chose it.

## Strategies used

- **SSG** (Static Site Generation): the page is generated once at build time and served as is.
- **ISR** (Incremental Static Regeneration): the page is generated once, served from the cache, and regenerated at most every `revalidate` seconds. It is regenerated right away when a Server Action calls `revalidatePath()`.
- **SSR** (Server-Side Rendering): the page is rendered on the server for each request. Next.js does this as soon as a page reads `cookies()`, `searchParams` or `connection()`, or sets `dynamic = "force-dynamic"`.
- **Streaming**: SSR in pieces with `<Suspense>`. The page appears at once, and each slow part replaces its skeleton when its data is ready.
- **Server Components** (the default) run only on the server and send no JavaScript. **Client Components** (`"use client"`) are hydrated in the browser for interactivity.

A Server Component is not automatically SSR: our public pages are all Server Components, but some are ISR and others are SSR.

## Route by route

| Route | Strategy | Why |
| ----- | -------- | --- |
| `/` | **ISR** (`revalidate = 60`) | Public landing page, the same for everyone. Served from the cache |
| `/portfolios` | **SSR** (`connection()`, `searchParams`) | The list depends on the theme filter (`?theme=photo`) and must stay up to date |
| `/portfolios/[id]` | **ISR** (`revalidate = 60` + `generateStaticParams`) | Public, SEO-friendly and rarely changed. Existing portfolios are prebuilt at build time, new ones at their first visit |
| `/users` | **SSR** (`force-dynamic`) | Always up to date. ISR would also work, since it reads no cookie |
| `/users/[id]` | **ISR** (`revalidate = 60` + `generateStaticParams`) | Public profile, rarely changed |
| `/contact` | **SSG** (static) | No data and no request-time API: generated once at build time. The form posts to a Server Action |
| `/login` | **SSR** (`searchParams`) | Shows an error banner when the URL contains `?error=` |
| `/dashboard` | **SSR + Streaming** | Private data: the session cookie must be read for each request. The 3 cards stream in separately |
| `/dashboard/new`, `/dashboard/[id]/edit` | **SSR** | Private forms that post to Server Actions |
| `/dashboard/profile` | **SSR + Streaming** | Private page. The list of GitHub repositories streams in last |
| `/auth/callback` | **Route Handler** (dynamic) | Exchanges the OAuth code for the session cookies |

## Key choices

- **Public vs. private pages.** Public pages use a Supabase client **without cookies** (`lib/supabase/index.ts`), so Next.js can cache them (ISR). Private pages use the cookie-based client (`lib/supabase/server.ts`), which makes them SSR.
- **The user menu is a Client Component.** If the root layout read the session on the server, *every* page would become dynamic and lose ISR. So `components/UserMenu.tsx` reads the session in the browser.
- **Revalidation after a change.** The Server Actions in `app/dashboard/actions.ts` call `revalidatePath()` on `/`, `/portfolios/[id]` and `/users/[id]` after a create, update or delete. The change appears at once instead of after 60 s.
- **External API cache.** GitHub calls (`lib/github.ts`) are cached for 1 hour (`next: { revalidate: 3600 }`) to stay under the 60 requests/hour limit.

```ts
// app/portfolios/[id]/page.tsx: ISR
export const revalidate = 60
export async function generateStaticParams() { /* ids of the existing portfolios */ }
```

## Client Components

Only the interactive parts run in the browser:

- `Nav` (`usePathname`), `ThemeSwitcher` (`localStorage`), `UserMenu` (session, sign-out)
- `EmailForm`, `ContactForm`, `PortfolioForm`, `DeleteButton`, `ProfileField` (form state, `useActionState`)
- `LikeButton` (`useState`, `useTransition`): calls the Server Action `toggleLike`, which saves the like in the `likes` table
- the `error.tsx` files (error boundaries must be Client Components)

## Loading and errors

- `loading.tsx` skeletons on every route that loads data, plus `<Suspense>` skeletons inside the pages.
- `error.tsx` pages with a "Try again" button, `global-error.tsx` when the root layout itself fails, and a custom 404 (`not-found.tsx`).

## Limits

- ISR pages can be up to 60 s old when data is changed outside the app. GitHub data can be up to 1 h old.
- `generateStaticParams` queries Supabase during the build, so the build needs a reachable database (the CI starts a local Supabase first).
- These strategies come from reading the code. To check them, run `npm run build` with Supabase started: the build output marks each route as static (○), prerendered (●) or dynamic (ƒ).
