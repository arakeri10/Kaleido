# Project Name: Kaleido

- **Team Members:**
  - Gaétane Bach - gaetanebach
  - Aurélie Jolivet - aureliejlvt
  - Raphaël Perroy - arakeri10
- **Deployed URL:** <https://webtech.arakeri.net> (Vercel + Supabase Cloud)

> Technical details: [docs/AUTH.md](./docs/AUTH.md) and [docs/RENDERING.md](./docs/RENDERING.md). Installation and user guide: [README.md](./README.md).

---

## 1. Concept & User Experience

### Key Features (UI/UX)

*Provide a few screenshots or a short animated GIF demonstrating some of the key features of your application.*

**Pitch.** Kaleido lets anyone create a portfolio in minutes, share it with a single link, and discover what other creators are building, with their GitHub projects.

**Home page**: popular portfolios and browse by theme

![Home page](./docs/screenshots/home.png)

**Portfolio list filtered by theme** (`/portfolios?theme=tech`)

![Portfolio list filtered by theme](./docs/screenshots/portfolios-filter.png)

**Sign-in page**: email + password, GitHub, Discord

![Sign-in page](./docs/screenshots/login.png)

**Dashboard**: my portfolios, statistics and GitHub settings

![Dashboard](./docs/screenshots/dashboard.png)

**Creating a portfolio**

![New portfolio form](./docs/screenshots/portfolio-form.png)

**Portfolio page**: like button and linked GitHub repository

![Portfolio page](./docs/screenshots/portoflio-page.png)

**Public profile**: portfolios and featured GitHub repositories

![Public profile](./docs/screenshots/profile.png)

- **Responsive UI** with Tailwind CSS, and navigation that highlights the current page.
- **Header that follows the session**: "Sign in" for visitors, the user's email + "Sign out" for signed-in users.
- **Color theme switcher** (3 themes), saved in `localStorage`.
- **Loading and error states**: skeletons, error pages with "Try again", custom 404 page.
- **Accessibility**: keyboard support, ARIA attributes, reduced motion.
- **Likes** for signed-in users (one per user, saved in the `likes` table) and a **contact form** (`/contact`).

---

## 2. Full-Stack Functionality

### Authentication

- [x] Sign-up implemented
- [x] Sign-in implemented
- [x] Sign-out implemented
- [x] The UI updates based on user state

**Notes**: Supabase Auth with `@supabase/ssr` (session stored in cookies, refreshed by `proxy.ts`).

- Email + password: `app/login/EmailForm.tsx`.
- GitHub and Discord OAuth: `app/login/actions.ts`, then the callback `app/auth/callback/route.ts`.
- Sign-out and header: `components/UserMenu.tsx`.
- A profile is created automatically for each new user (database trigger). `/dashboard` pages redirect to `/login` when signed out.

**Self-Evaluation:**: Complete: the three sign-in methods are implemented, and the session is checked on the server with `getClaims()`. What is missing: password reset.

### CRUD Operations

- **Main Resource:** Portfolios
- [x] Create
- [x] Read
- [x] Update
- [x] Delete

**Notes**:

- **Create**: `/dashboard/new` (title, description, theme, optional GitHub repository).
- **Read**: `/`, `/portfolios`, `/portfolios/[id]`, `/users/[id]`, `/dashboard`.
- **Update**: `/dashboard/[id]/edit`, only for the author.
- **Delete**: on the edit page, with a confirmation.
- All writes are Server Actions (`app/dashboard/actions.ts`), protected by RLS, followed by `revalidatePath`.

**Self-Evaluation:**: Complete. The four operations work, with server-side validation, error messages and protection by RLS. Limit: the name, job and bio of a profile cannot be edited from the UI.

### Data Relationships

- **Tables Involved:** `profiles` → `portfolios` (one user, many portfolios), `themes` → `portfolios`, `profiles` → `featured_repos`, `auth.users` → `profiles` (1:1)
- [x] Relationship implemented

**Notes**: Real foreign keys: `portfolios.user_id` → `profiles.id`, `portfolios.theme_id` → `themes.id`, `featured_repos.user_id` → `profiles.id` and `profiles.id` → `auth.users.id` (with `on delete cascade`). The joins are used in the queries, for example `.select("id, title, profiles(name), themes(label)")`.

**Self-Evaluation:**: Complete. The relationships are used both for display (author, theme, a user's portfolios) and for security (ownership checked by RLS).

### Search & Filtering

- [ ] Search implemented
- [x] Filter implemented, available options: by theme (Tech, Design, Photo, Art, Fashion) on `/portfolios?theme=<id>`

**Notes**: One link per theme on `/portfolios`, filtered on the server. There is no search by title.

**Self-Evaluation:**: Complete for the requirement ("search and/or filter"): the theme filter runs on the server, highlights the active theme and is tested. A search by title would be the next step.

### External API Integration

- **API Used:** GitHub REST API (<https://docs.github.com/en/rest>)
- **Data fetched:** public repositories (name, description, language, stars, last update), a user's repositories, and the number of commits of a user in a repository

**Notes**: Calls are made on the server only (`lib/github.ts`) and cached for 1 hour, because of the limit of 60 requests/hour. The data is shown on the portfolio page (linked repository), on the public profile (featured repositories with an "Owner" / "Contributor" badge) and in the profile settings. GitHub errors (unknown repository, rate limit) show a message without breaking the page.

**Self-Evaluation:**: Complete. The API has a real role in the product, inputs are validated and errors are handled. Limit: without a token, the quota is low.

---

## 3. Engineering & Architecture

### Database Schema

*Provide a screenshot of your Supabase Table Editor or a text description of your tables and relationships.*

![Database schema (Supabase Schema Visualizer)](./docs/screenshots/db-schema.png)

**Notes**: Schema built by `supabase/migrations/`, demo data in `supabase/seed.sql`.

| Table | Role | Main columns |
| ----- | ---- | ------------ |
| `profiles` | user profile | `id` (→ `auth.users`), `name`, `job`, `bio`, `github_username`, `github_login` |
| `themes` | portfolio categories | `id`, `label` |
| `portfolios` | main resource | `id`, `user_id` (→ `profiles`), `theme_id` (→ `themes`), `title`, `description`, `likes`, `github_repo` |
| `featured_repos` | GitHub repositories shown on a profile | `id`, `user_id` (→ `profiles`), `repo` |
| `likes` | one like per user and portfolio (a trigger updates `portfolios.likes`) | `user_id` (→ `auth.users`), `portfolio_id` (→ `portfolios`) |
| `contacts` | messages sent with the contact form (`/contact`) | `id`, `name`, `email`, `message` |

**Self-Evaluation:**: Solid. A small, normalized schema, versioned in migrations, with foreign keys, constraints and a trigger.

### Row Level Security (RLS)

*Provide a screenshot of the **Supabase Authentication > Policies** dashboard showing your active policies. This is mandatory.*

![RLS policies: contacts, featured_repos and likes](./docs/screenshots/rls-policies1.png)

![RLS policies: portfolios, profiles and themes](./docs/screenshots/rls-policies2.png)

**Notes**: RLS is enabled on every table.

| Table | Read | Write |
| ----- | ---- | ----- |
| `portfolios` | everyone | insert / update / delete only if `auth.uid() = user_id` |
| `profiles` | everyone | update own profile only |
| `featured_repos` | everyone | insert / delete own rows only |
| `themes` | everyone | nobody |
| `likes` | own likes only | insert / delete own likes only |
| `contacts` | nobody | insert only (anyone, through the contact form) |

In addition, users cannot write `user_id` or `likes` of a portfolio: `user_id` is filled automatically with `auth.uid()`. Details: [docs/AUTH.md](./docs/AUTH.md#5-security).

**Self-Evaluation:**: Solid: public data is readable by everyone, and each user can only change their own data.

### Server vs. Client Components

*Identify one significant Server Component and one Client Component in your app.*

**Server Component:** `app/dashboard/page.tsx`
    - *Why?* It checks the session on the server and loads the user's private data (portfolios, stats, GitHub card) in three `<Suspense>` blocks that stream in with skeletons. No data request goes through the browser.

**Client Component:** `components/UserMenu.tsx`
    - *Why?* It listens to the session in the browser to show "Sign in" or "Sign out". If the root layout read the session on the server, every page would become dynamic and lose ISR.

---

## 4. Self-Reflection & Feedback

*This section must be completed **individually** by each team member.*

<!--
Reminders, delete once answered:
Proudest Achievement: feature you are proudest of, hardest problem, what you learned.
What Would You Improve?: e.g. images in portfolios, title search, password reset.
Course Feedback: what you liked, what could be improved.
-->

### Proudest Achievement

*What is the technically most difficult or most polished feature you built?*

Gaétane Bach: I’m proud of building the user list and individual profile pages, including handling users that don’t exist. The main challenge was getting familiar with Next.js routing and understanding how to display the right user’s information on each profile. This was also my first experience with TypeScript. With help from my teammates, I learned to use GitHub more confidently, including branches, commits and pushing changes. It took some time to get used to the workflow, but seeing my pages work together and contributing to the app was rewarding. 

Aurélie Jolivet: The GitHub integration (`lib/github.ts`, linked repository on a portfolio, featured repositories on the profile, profile settings). The hardest part was trust: a GitHub username typed by a user proves nothing, so I added a `github_login` column that only the database trigger fills from the GitHub sign-in. Column privileges stop users from writing it, and a profile is shown as "verified" only when both values match. I also had to deal with the 60 requests/hour limit of the API (1-hour cache) and handle every failure case without breaking the page. I learned how RLS and column privileges work together, how Next.js caching works, and when to use Server or Client Components. I also set up the first Supabase backend (migrations, seed, RLS) and the loading and error states of the app.

Raphaël Perroy: At first one of the most difficult parts was to synchronize our environments across the team. We had different versions of Node and npm, different OS, and so different tools.  
After this part was resolved, a second difficulty was to prioritize some features to create a "final" app that would be ready by the due date.  
But personally I had issues with the Vercel deployment with environment variables that weren't properly set up with the right scope.

### What Would You Improve?

*If you had more time, what would you add or improve in your project?*

Gaétane Bach: I joined the project a little after it started because of my commitments to a student association. Looking back, I would have liked to be involved earlier and take on more responsibilities as I became more comfortable with the tools. I’m happy with what I contributed and what we achieved as a team,  With more time, I would have enjoyed contributing to more parts of the app.

Aurélie Jolivet: For now our portfolios feel rather empty: they only have a title, a description, a theme and a GitHub repository, and there is no way to add images. My main improvement would be to let users upload photos to their portfolios, for example with Supabase Storage and RLS policies so that only the owner can add or delete their images. A portfolio is above all something visual, so this would make Kaleido feel much more like a real product.

Raphaël Perroy: As Aurélie said, the lack of freedom in the design of the user's portfolio is a big area for improvement.  
A first improvement could be to let the user use Markdown to style their portfolio a bit more and let them integrate images.  
We could also improve the dashboard page by adding an admin panel to manage the app and letting the users propose new tags (or themes) which would be created once an admin approves them.

### Course Feedback (Bonus)

*What did you enjoy about this course? What could be improved for next year?*

Gaétane Bach: I enjoyed the course and the friendly atmosphere. I especially liked creating our own questions for the exam, as it made revision more engaging. Coming in with little experience in web development, I sometimes felt the pace was better suited to students who were already familiar with the subject. A few more reminders of the basics and explanations of technical terms would have helped me follow along more comfortably. 

Aurélie Jolivet: I really enjoyed this course. I understood many web concepts that we had not covered in ING2. I also liked writing the multiple-choice questions for the final exam ourselves: it made me read the course every week. One idea for next year: during the review session, the questions could be given to all the students so that everyone answers them live. It would be a direct practice for the exam, and we would feel more involved, as it is easy to get distracted during a video call.

Raphaël Perroy: The main advantage of the course is that the labs let us work on our project instead of doubling our work by doing a lab, submitting it and redoing the same thing for the project. We also had the freedom to choose our subject, which let us create an app that we think is useful (even though it's not finished and so not really useful for now).  
I think one possible improvement would be to better connect the DevOps course and Advanced Webtech (some project requirements are the same), for example by adding a deployment section to let us learn how to really deploy a service (client side and server side).
